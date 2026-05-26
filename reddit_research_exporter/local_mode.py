"""MODE 2: Local HTML parser for Reddit thread pages saved manually.

This mode never makes network requests. It only reads ``.html`` / ``.htm``
files from a local directory the user supplied. It tries to extract:

- the post title
- the post body / selftext (when visible in the saved page)
- visible comment text (best effort)

Reddit ships at least two HTML layouts (old.reddit.com and the newer
shreddit-based reddit.com). We try a few selectors and gracefully fall back to
a minimal extraction so the user still gets *something* even from unusual
pages. We never deanonymize anyone: we ignore usernames entirely in this mode.
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterable

from bs4 import BeautifulSoup, Tag

from .utils import ensure_dir, write_csv, write_json, write_text

logger = logging.getLogger(__name__)

HTML_EXTENSIONS = {".html", ".htm"}


@dataclass
class ParsedComment:
    body: str
    score: str | None = None  # raw text, e.g. "12 points"; layouts vary

    def to_dict(self) -> dict[str, Any]:
        return {"body": self.body, "score": self.score}


@dataclass
class ParsedThread:
    source_file: str
    title: str
    selftext: str
    permalink: str | None
    comments: list[ParsedComment] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "source_file": self.source_file,
            "title": self.title,
            "selftext": self.selftext,
            "permalink": self.permalink,
            "comments": [c.to_dict() for c in self.comments],
        }


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #

def _clean_text(value: str | None) -> str:
    if not value:
        return ""
    # collapse whitespace, strip
    return re.sub(r"\s+", " ", value).strip()


def _first_text(soup: BeautifulSoup, selectors: Iterable[str]) -> str:
    for sel in selectors:
        el = soup.select_one(sel)
        if el and _clean_text(el.get_text(" ", strip=True)):
            return _clean_text(el.get_text(" ", strip=True))
    return ""


def _extract_permalink(soup: BeautifulSoup) -> str | None:
    # canonical link or og:url -- doesn't expose private data, just the URL
    canonical = soup.find("link", rel="canonical")
    if isinstance(canonical, Tag) and canonical.get("href"):
        return str(canonical["href"]).strip()
    og = soup.find("meta", attrs={"property": "og:url"})
    if isinstance(og, Tag) and og.get("content"):
        return str(og["content"]).strip()
    return None


def _extract_title(soup: BeautifulSoup) -> str:
    # Try a series of selectors: new reddit, old reddit, and OG metadata.
    selectors = [
        # new reddit shreddit
        "shreddit-post [slot='title']",
        "h1[slot='title']",
        # old reddit
        "a.title",
        "p.title a",
        # generic
        "h1",
    ]
    title = _first_text(soup, selectors)
    if title:
        return title
    # Fall back to og:title / <title>
    og = soup.find("meta", attrs={"property": "og:title"})
    if isinstance(og, Tag) and og.get("content"):
        return _clean_text(str(og["content"]))
    if soup.title and soup.title.string:
        return _clean_text(soup.title.string)
    return ""


def _extract_selftext(soup: BeautifulSoup) -> str:
    # Try common selectors for the post body text.
    candidates = [
        # new reddit
        "shreddit-post div[slot='text-body']",
        "div[slot='text-body']",
        "div[data-post-click-location='text-body']",
        # old reddit selftext is inside a div with class usertext-body
        "div.expando div.usertext-body",
        "div.usertext-body div.md",
        # generic fallback: meta description
    ]
    for sel in candidates:
        el = soup.select_one(sel)
        if el:
            text = _clean_text(el.get_text(" ", strip=True))
            if text:
                return text
    og = soup.find("meta", attrs={"property": "og:description"})
    if isinstance(og, Tag) and og.get("content"):
        return _clean_text(str(og["content"]))
    return ""


def _extract_comments(soup: BeautifulSoup) -> list[ParsedComment]:
    comments: list[ParsedComment] = []
    seen: set[str] = set()

    # Try new reddit shreddit-comment elements first.
    for el in soup.select("shreddit-comment"):
        # The visible text body lives in a slot; fall back to full element text.
        body_el = el.select_one("[slot='comment'], [slot='body'], div.md") or el
        body = _clean_text(body_el.get_text(" ", strip=True))
        if body and body not in seen:
            seen.add(body)
            comments.append(ParsedComment(body=body))

    # Old reddit fallback: each comment has a usertext-body inside .entry
    if not comments:
        for el in soup.select("div.comment div.entry div.usertext-body"):
            body = _clean_text(el.get_text(" ", strip=True))
            if body and body not in seen:
                seen.add(body)
                comments.append(ParsedComment(body=body))

    # Generic last-resort: any element flagged as a comment body
    if not comments:
        for el in soup.select(
            "[data-testid='comment'], div.Comment, div[class*='Comment']"
        ):
            body = _clean_text(el.get_text(" ", strip=True))
            if body and body not in seen:
                seen.add(body)
                comments.append(ParsedComment(body=body))

    return comments


# --------------------------------------------------------------------------- #
# Public API
# --------------------------------------------------------------------------- #

def parse_html_file(path: str | Path) -> ParsedThread:
    """Parse a single saved Reddit thread HTML file.

    Never makes network requests. Uses lxml when available, falls back to the
    stdlib parser if lxml isn't installed.
    """
    p = Path(path)
    raw = p.read_text(encoding="utf-8", errors="ignore")

    try:
        soup = BeautifulSoup(raw, "lxml")
    except Exception:
        soup = BeautifulSoup(raw, "html.parser")

    thread = ParsedThread(
        source_file=str(p),
        title=_extract_title(soup),
        selftext=_extract_selftext(soup),
        permalink=_extract_permalink(soup),
        comments=_extract_comments(soup),
    )
    logger.debug(
        "Parsed %s -> title=%r, selftext=%d chars, %d comments",
        p.name,
        thread.title[:60],
        len(thread.selftext),
        len(thread.comments),
    )
    return thread


def discover_html_files(input_dir: str | Path) -> list[Path]:
    """Return all .html / .htm files in ``input_dir`` (non-recursive sort)."""
    d = Path(input_dir)
    if not d.is_dir():
        raise NotADirectoryError(f"Input path is not a directory: {d}")
    files = [
        p for p in sorted(d.iterdir())
        if p.is_file() and p.suffix.lower() in HTML_EXTENSIONS
    ]
    return files


def run_local_mode(
    input_dir: str | Path,
    out_dir: str | Path,
    out_name: str = "local_threads",
) -> dict[str, Any]:
    """Parse all saved HTML files in ``input_dir`` and write JSON + CSV."""
    out = ensure_dir(out_dir)
    files = discover_html_files(input_dir)
    if not files:
        logger.warning("No .html/.htm files found in %s", input_dir)

    threads: list[dict[str, Any]] = []
    flat_rows: list[dict[str, Any]] = []
    total_comments = 0

    for f in files:
        try:
            t = parse_html_file(f)
        except Exception as exc:
            logger.exception("Failed to parse %s: %s", f, exc)
            continue
        d = t.to_dict()
        threads.append(d)
        for c in t.comments:
            flat_rows.append(
                {
                    "source_file": d["source_file"],
                    "title": d["title"],
                    "permalink": d["permalink"],
                    "comment_body": c.body,
                    "comment_score": c.score,
                }
            )
        total_comments += len(t.comments)
        logger.info("Parsed %s -- %d comments", f.name, len(t.comments))

    json_path = write_json(out / f"{out_name}.json", threads)
    csv_path = write_csv(
        out / f"{out_name}_comments.csv",
        flat_rows,
        ["source_file", "title", "permalink", "comment_body", "comment_score"],
    )
    summary_text = (
        f"Local HTML parse summary\n"
        f"Input dir: {input_dir}\n"
        f"Files parsed: {len(threads)}\n"
        f"Comments extracted: {total_comments}\n"
        f"JSON: {json_path}\n"
        f"CSV: {csv_path}\n"
    )
    summary_path = write_text(out / f"{out_name}_summary.txt", summary_text)
    logger.info(
        "Local mode done. %d threads, %d comments. Wrote %s, %s, %s",
        len(threads),
        total_comments,
        json_path,
        csv_path,
        summary_path,
    )
    return {
        "threads": len(threads),
        "comments": total_comments,
        "json": str(json_path),
        "csv": str(csv_path),
        "summary": str(summary_path),
    }
