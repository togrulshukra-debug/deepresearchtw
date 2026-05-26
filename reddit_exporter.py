#!/usr/bin/env python3
"""reddit_exporter.py — CLI entry point for reddit_research_exporter.

Subcommands:
    api      Use Reddit's official API (PRAW) to export recent posts + comments.
    local    Parse Reddit thread HTML files saved manually from a browser.
    analyze  Produce a Markdown analysis report from an exported JSON file.

This tool is read-only. It does not post, vote, message users, bypass blocks,
use proxies, evade anti-bot, or scrape behind blocks. Use the API mode when
you have credentials; use local mode for HTML files you have lawfully saved.
"""

from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

from reddit_research_exporter.utils import setup_logging


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="reddit_exporter",
        description=(
            "Read-only Reddit research exporter. Two collection modes "
            "(API via PRAW, or local saved HTML) plus an analysis step."
        ),
    )
    parser.add_argument(
        "-v", "--verbose", action="store_true", help="Enable debug logging."
    )

    sub = parser.add_subparsers(dest="command", required=True)

    # --- api -----------------------------------------------------------------
    p_api = sub.add_parser(
        "api",
        help="Export from a subreddit using the Reddit API (PRAW).",
    )
    p_api.add_argument(
        "--subreddit",
        default="studying_in_germany",
        help="Subreddit name (no r/ prefix). Default: studying_in_germany",
    )
    p_api.add_argument(
        "--limit", type=int, default=100, help="Number of recent posts. Default: 100"
    )
    p_api.add_argument(
        "--out", default="output/", help="Output directory. Default: output/"
    )
    p_api.add_argument(
        "--anonymize",
        action="store_true",
        help="Replace authors with stable pseudonyms (e.g. user_abc1234567).",
    )

    # --- local ---------------------------------------------------------------
    p_local = sub.add_parser(
        "local",
        help="Parse Reddit thread HTML files saved manually from your browser.",
    )
    p_local.add_argument(
        "--input",
        required=True,
        help="Folder containing .html / .htm files saved from Reddit threads.",
    )
    p_local.add_argument(
        "--out", default="output/", help="Output directory. Default: output/"
    )
    p_local.add_argument(
        "--name",
        default="local_threads",
        help="Base filename for outputs. Default: local_threads",
    )

    # --- analyze -------------------------------------------------------------
    p_analyze = sub.add_parser(
        "analyze",
        help="Generate a Markdown analysis report from a previously exported JSON.",
    )
    p_analyze.add_argument(
        "--input", required=True, help="Path to a JSON file produced by api/local mode."
    )
    p_analyze.add_argument(
        "--out", required=True, help="Path to the Markdown report to write."
    )

    return parser


def _cmd_api(args: argparse.Namespace, log: logging.Logger) -> int:
    try:
        from reddit_research_exporter.api_mode import run_api_mode
    except ImportError as exc:
        log.error(
            "PRAW is not installed. Run: pip install -r requirements.txt  (%s)", exc
        )
        return 2

    try:
        result = run_api_mode(
            subreddit=args.subreddit,
            limit=args.limit,
            out_dir=args.out,
            anonymize=args.anonymize,
        )
    except RuntimeError as exc:
        # missing credentials, etc. — user-actionable
        log.error("%s", exc)
        return 2
    except Exception as exc:
        log.exception("API export failed: %s", exc)
        return 1

    log.info(
        "API export complete: %d posts, %d comments. JSON: %s",
        result["posts"],
        result["comments"],
        result["json"],
    )
    return 0


def _cmd_local(args: argparse.Namespace, log: logging.Logger) -> int:
    from reddit_research_exporter.local_mode import run_local_mode

    if not Path(args.input).is_dir():
        log.error("Input folder does not exist: %s", args.input)
        return 2
    try:
        result = run_local_mode(
            input_dir=args.input, out_dir=args.out, out_name=args.name
        )
    except Exception as exc:
        log.exception("Local parse failed: %s", exc)
        return 1

    log.info(
        "Local parse complete: %d threads, %d comments. JSON: %s",
        result["threads"],
        result["comments"],
        result["json"],
    )
    return 0


def _cmd_analyze(args: argparse.Namespace, log: logging.Logger) -> int:
    from reddit_research_exporter.analysis import analyze_file

    in_path = Path(args.input)
    if not in_path.is_file():
        log.error("Input JSON does not exist: %s", in_path)
        return 2

    try:
        result = analyze_file(in_path, args.out)
    except Exception as exc:
        log.exception("Analysis failed: %s", exc)
        return 1

    log.info(
        "Analysis complete: %d items analyzed. Report: %s",
        result["items"],
        result["report"],
    )
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)
    log = setup_logging(verbose=args.verbose)

    if args.command == "api":
        return _cmd_api(args, log)
    if args.command == "local":
        return _cmd_local(args, log)
    if args.command == "analyze":
        return _cmd_analyze(args, log)

    parser.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
