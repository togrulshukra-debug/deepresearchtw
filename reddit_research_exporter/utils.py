"""Shared utilities: logging setup, anonymization, IO helpers."""

from __future__ import annotations

import csv
import hashlib
import json
import logging
import os
from pathlib import Path
from typing import Any, Iterable, Mapping


def setup_logging(verbose: bool = False) -> logging.Logger:
    """Configure root logger and return a package logger."""
    level = logging.DEBUG if verbose else logging.INFO
    # Only configure once; respect existing handlers if user already configured.
    root = logging.getLogger()
    if not root.handlers:
        logging.basicConfig(
            level=level,
            format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
            datefmt="%Y-%m-%dT%H:%M:%S",
        )
    else:
        root.setLevel(level)
    return logging.getLogger("reddit_research_exporter")


def ensure_dir(path: str | os.PathLike[str]) -> Path:
    """Create directory ``path`` if it does not exist and return it as Path."""
    p = Path(path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def anonymize_author(author: str | None, salt: str = "rre") -> str:
    """Return a stable, irreversible pseudonymous handle for an author.

    Real usernames are never written when anonymization is on. We hash with a
    salt so the same author maps to the same anonymous id within one run.
    """
    if not author:
        return "anon"
    digest = hashlib.sha256(f"{salt}:{author}".encode("utf-8")).hexdigest()
    return f"user_{digest[:10]}"


def write_json(path: str | os.PathLike[str], data: Any) -> Path:
    """Write ``data`` as pretty-printed UTF-8 JSON. Returns the path written."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open("w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=2, default=str)
    return p


def write_csv(
    path: str | os.PathLike[str],
    rows: Iterable[Mapping[str, Any]],
    fieldnames: list[str],
) -> Path:
    """Write ``rows`` to a CSV file with the given header. Returns the path."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open("w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow(row)
    return p


def write_text(path: str | os.PathLike[str], text: str) -> Path:
    """Write a plain text file."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    return p
