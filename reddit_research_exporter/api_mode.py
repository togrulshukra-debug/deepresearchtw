"""MODE 1: PRAW-based read-only export of a subreddit's recent posts + comments.

This module is strictly read-only. It never posts, votes, messages users, or
performs any write action. It uses the official Reddit API via PRAW with
credentials supplied through environment variables (.env file).
"""

from __future__ import annotations

import logging
import os
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .utils import (
    anonymize_author,
    ensure_dir,
    write_csv,
    write_json,
    write_text,
)

logger = logging.getLogger(__name__)


@dataclass
class ApiConfig:
    subreddit: str
    limit: int
    out_dir: Path
    anonymize: bool
    client_id: str
    client_secret: str
    user_agent: str
    sleep_between_posts: float = 0.5  # be gentle on the API


def _load_credentials_from_env() -> tuple[str, str, str]:
    """Load Reddit credentials from environment / .env. Raises if missing."""
    # Lazy import so the package is importable without python-dotenv installed
    # (e.g. when only running local-mode or tests).
    try:
        from dotenv import load_dotenv  # type: ignore

        load_dotenv()
    except ImportError:  # pragma: no cover - dotenv is in requirements.txt
        logger.debug("python-dotenv not installed; relying on process env vars only")

    client_id = os.getenv("REDDIT_CLIENT_ID", "").strip()
    client_secret = os.getenv("REDDIT_CLIENT_SECRET", "").strip()
    user_agent = os.getenv("REDDIT_USER_AGENT", "").strip()

    missing = [
        name
        for name, val in [
            ("REDDIT_CLIENT_ID", client_id),
            ("REDDIT_CLIENT_SECRET", client_secret),
            ("REDDIT_USER_AGENT", user_agent),
        ]
        if not val
    ]
    if missing:
        raise RuntimeError(
            "Missing required environment variables for Reddit API: "
            + ", ".join(missing)
            + ". Copy .env.example to .env and fill in your credentials."
        )
    return client_id, client_secret, user_agent


def _build_reddit_client(cfg: ApiConfig):
    """Build a read-only PRAW Reddit instance."""
    import praw  # local import so missing praw doesn't break local mode

    reddit = praw.Reddit(
        client_id=cfg.client_id,
        client_secret=cfg.client_secret,
        user_agent=cfg.user_agent,
        # No username/password: app-only auth -> read-only by construction.
    )
    # Defensive: explicitly mark the instance read-only. PRAW respects this.
    try:
        reddit.read_only = True
    except Exception:  # pragma: no cover
        pass
    return reddit


def _serialize_comment(comment: Any, anonymize: bool) -> dict[str, Any]:
    author_name = None
    try:
        if comment.author is not None:
            author_name = str(comment.author)
    except Exception:
        author_name = None

    return {
        "comment_id": getattr(comment, "id", None),
        "parent_id": getattr(comment, "parent_id", None),
        "body": getattr(comment, "body", "") or "",
        "score": getattr(comment, "score", None),
        "created_utc": getattr(comment, "created_utc", None),
        "is_submitter": bool(getattr(comment, "is_submitter", False)),
        "author": anonymize_author(author_name) if anonymize else author_name,
    }


def _serialize_post(submission: Any) -> dict[str, Any]:
    return {
        "post_id": getattr(submission, "id", None),
        "title": getattr(submission, "title", "") or "",
        "selftext": getattr(submission, "selftext", "") or "",
        "permalink": f"https://www.reddit.com{getattr(submission, 'permalink', '')}",
        "url": getattr(submission, "url", "") or "",
        "score": getattr(submission, "score", None),
        "upvote_ratio": getattr(submission, "upvote_ratio", None),
        "num_comments": getattr(submission, "num_comments", None),
        "created_utc": getattr(submission, "created_utc", None),
    }


def run_api_mode(
    subreddit: str,
    limit: int,
    out_dir: str | os.PathLike[str],
    anonymize: bool = False,
) -> dict[str, Any]:
    """Execute MODE 1 and write outputs. Returns a small summary dict."""
    client_id, client_secret, user_agent = _load_credentials_from_env()
    cfg = ApiConfig(
        subreddit=subreddit,
        limit=limit,
        out_dir=ensure_dir(out_dir),
        anonymize=anonymize,
        client_id=client_id,
        client_secret=client_secret,
        user_agent=user_agent,
    )

    logger.info(
        "Starting API export: r/%s, limit=%d, anonymize=%s, out=%s",
        cfg.subreddit,
        cfg.limit,
        cfg.anonymize,
        cfg.out_dir,
    )

    reddit = _build_reddit_client(cfg)
    sub = reddit.subreddit(cfg.subreddit)

    posts: list[dict[str, Any]] = []
    flat_rows: list[dict[str, Any]] = []
    total_comments = 0

    for idx, submission in enumerate(sub.new(limit=cfg.limit), start=1):
        try:
            post_data = _serialize_post(submission)

            # Expand comments. replace_more(limit=None) follows all "load more"
            # links via the official API. Be friendly: this can be slow for
            # very large threads, but PRAW handles rate limiting internally.
            try:
                submission.comments.replace_more(limit=None)
            except Exception as exc:  # pragma: no cover - network failure
                logger.warning(
                    "replace_more failed for post %s: %s", post_data["post_id"], exc
                )

            comments: list[dict[str, Any]] = []
            for comment in submission.comments.list():
                serialized = _serialize_comment(comment, cfg.anonymize)
                comments.append(serialized)
                flat_rows.append({**post_data, **serialized})

            post_data["comments"] = comments
            posts.append(post_data)
            total_comments += len(comments)

            logger.info(
                "[%d/%d] %s -- %d comments",
                idx,
                cfg.limit,
                post_data["post_id"],
                len(comments),
            )
        except Exception as exc:
            logger.exception("Failed to process a submission: %s", exc)
            continue

        # Tiny pause to be a polite API client even though PRAW already
        # respects Reddit's rate limit headers.
        time.sleep(cfg.sleep_between_posts)

    # ----- write outputs -----
    base = cfg.out_dir / cfg.subreddit
    json_path = write_json(base.with_suffix(".json"), posts)

    csv_fields = [
        "post_id",
        "title",
        "permalink",
        "url",
        "score",
        "upvote_ratio",
        "num_comments",
        "created_utc",
        "comment_id",
        "parent_id",
        "body",
        "is_submitter",
        "author",
    ]
    # Comment-level CSV: one row per comment with post metadata joined.
    csv_path = write_csv(
        cfg.out_dir / f"{cfg.subreddit}_comments.csv", flat_rows, csv_fields
    )

    summary_text = (
        f"Subreddit: r/{cfg.subreddit}\n"
        f"Posts exported: {len(posts)}\n"
        f"Comments exported: {total_comments}\n"
        f"Anonymized authors: {cfg.anonymize}\n"
        f"JSON: {json_path}\n"
        f"CSV: {csv_path}\n"
    )
    summary_path = write_text(cfg.out_dir / f"{cfg.subreddit}_summary.txt", summary_text)

    logger.info(
        "Done. %d posts, %d comments. Wrote %s, %s, %s",
        len(posts),
        total_comments,
        json_path,
        csv_path,
        summary_path,
    )

    return {
        "posts": len(posts),
        "comments": total_comments,
        "json": str(json_path),
        "csv": str(csv_path),
        "summary": str(summary_path),
    }
