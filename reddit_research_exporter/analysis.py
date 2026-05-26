"""Analysis module: themes, warnings, sentiment, and topic categories.

The analysis is intentionally simple and deterministic: keyword/lexicon-based.
It works on JSON produced by either ``api`` or ``local`` mode. It never
includes usernames in snippets and never deanonymizes anyone.
"""

from __future__ import annotations

import json
import logging
import re
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable

from .utils import write_text

logger = logging.getLogger(__name__)


# --------------------------------------------------------------------------- #
# Lexicons
# --------------------------------------------------------------------------- #

# Topic categories. Each maps to a list of regex-friendly substrings (matched
# case-insensitively). Keep simple; this is heuristic, not ML.
CATEGORIES: dict[str, list[str]] = {
    "student jobs": [
        "student job", "studentenjob", "minijob", "mini-job", "part-time",
        "part time", "side job", "tutor", "kellner", "kassierer",
    ],
    "IT/Data Science job market": [
        "it job", "tech job", "data science", "data scientist", "machine learning",
        "ml engineer", "software engineer", "developer", "swe", "faang",
        "java", "python", "react", "frontend", "backend", "devops",
    ],
    "German language": [
        "german language", "deutsch ", "b1", "b2", "c1", "c2", "a2",
        "language course", "sprachkurs", "telc", "goethe", "testdaf",
    ],
    "private universities": [
        "private university", "private uni", "iu ", "iubh", "gisma", "srh",
        "eu business school", "tuition fee", "expensive university",
    ],
    "visa/blocked account": [
        "visa", "blocked account", "sperrkonto", "expatrio", "fintiba",
        "embassy", "consulate", "residence permit", "aufenthaltstitel",
        "visa appointment", "visa rejection",
    ],
    "housing/cost": [
        "housing", "wg ", "wg-zimmer", "wohnung", "apartment", "rent",
        "miete", "studentenwohnheim", "dorm", "cost of living",
        "lebenshaltungskosten",
    ],
    "programme choice": [
        "master", "masters", "bachelor", "programme", "program", "course",
        "curriculum", "specialization", "specialisation", "field of study",
    ],
    "internships/Werkstudent": [
        "internship", "praktikum", "werkstudent", "werk student",
        "working student", "intern ",
    ],
}

# Sentiment lexicons (intentionally small, English + German hints).
POSITIVE_WORDS = {
    "great", "good", "love", "amazing", "awesome", "happy", "helpful",
    "easy", "best", "recommend", "thanks", "thank you", "wonderful",
    "fantastic", "positive", "lucky", "smooth", "kind", "friendly",
    "gut", "super", "toll",
}
NEGATIVE_WORDS = {
    "bad", "terrible", "awful", "hate", "horrible", "scam", "rip off",
    "rip-off", "expensive", "rejected", "rejection", "hard", "difficult",
    "stuck", "frustrating", "frustrated", "worse", "worst", "warning",
    "avoid", "fraud", "lie", "lying", "stress", "stressful", "depressed",
    "depression", "schlecht", "schlimm",
}
WARNING_PATTERNS = [
    r"\bdo not\b",
    r"\bdon'?t\b.*\b(go|apply|trust|use)\b",
    r"\bavoid\b",
    r"\bbeware\b",
    r"\bwarning\b",
    r"\bscam\b",
    r"\bfraud\b",
    r"\bbe careful\b",
    r"\bnot recommend(ed)?\b",
    r"\bstay away\b",
    r"\bred flag\b",
]

# Common stopwords for "top themes" word frequency. Small list, English + a
# few German function words.
STOPWORDS = {
    "the", "a", "an", "and", "or", "but", "if", "of", "in", "on", "to",
    "for", "with", "is", "are", "was", "were", "be", "been", "being",
    "i", "you", "we", "they", "he", "she", "it", "this", "that", "these",
    "those", "my", "your", "our", "their", "his", "her", "its", "as",
    "at", "by", "from", "so", "not", "no", "yes", "do", "does", "did",
    "have", "has", "had", "can", "could", "should", "would", "will",
    "just", "also", "than", "then", "there", "here", "what", "which",
    "who", "whom", "how", "when", "where", "why", "about", "any", "some",
    "all", "more", "most", "other", "same", "such", "only", "own", "very",
    "much", "many", "now", "even", "ever", "still", "out", "up", "down",
    "into", "over", "under", "again", "too", "well", "want", "need",
    "like", "get", "got", "go", "going", "make", "made", "take", "took",
    "know", "think", "see", "saw", "find", "found", "use", "using",
    "people", "thing", "things", "way", "lot", "really",
    "https", "http", "www", "com", "reddit", "amp",
    "ich", "du", "er", "sie", "es", "wir", "ihr", "ist", "sind", "war",
    "und", "oder", "aber", "der", "die", "das", "ein", "eine", "nicht",
    "auch", "schon", "noch", "auf", "mit", "von", "fr", "fur",
}


# --------------------------------------------------------------------------- #
# Data shape helpers
# --------------------------------------------------------------------------- #

@dataclass
class TextItem:
    """One unit of text we analyze (a post body or a comment body)."""
    kind: str  # "post" or "comment"
    text: str


def _iter_text_items(data: Any) -> Iterable[TextItem]:
    """Yield TextItem objects from either api-mode or local-mode JSON.

    We accept the union of both shapes:
      [
        {"title": "...", "selftext": "...", "comments": [{"body": "..."}, ...]},
        ...
      ]
    """
    if not isinstance(data, list):
        return
    for entry in data:
        if not isinstance(entry, dict):
            continue
        title = (entry.get("title") or "").strip()
        body = (entry.get("selftext") or "").strip()
        post_text = (title + "\n" + body).strip()
        if post_text:
            yield TextItem(kind="post", text=post_text)
        for c in entry.get("comments") or []:
            if not isinstance(c, dict):
                continue
            ctext = (c.get("body") or "").strip()
            if ctext:
                yield TextItem(kind="comment", text=ctext)


# --------------------------------------------------------------------------- #
# Scoring
# --------------------------------------------------------------------------- #

_WORD_RE = re.compile(r"[A-Za-zÄÖÜäöüß]{3,}")


def _tokenize(text: str) -> list[str]:
    return [w.lower() for w in _WORD_RE.findall(text)]


def _classify_sentiment(text: str) -> str:
    lower = text.lower()
    pos = sum(1 for w in POSITIVE_WORDS if w in lower)
    neg = sum(1 for w in NEGATIVE_WORDS if w in lower)
    if pos == 0 and neg == 0:
        return "neutral"
    if pos > 0 and neg > 0 and abs(pos - neg) <= 1:
        return "mixed"
    return "positive" if pos > neg else "negative"


def _matches_warning(text: str) -> bool:
    lower = text.lower()
    return any(re.search(pat, lower) for pat in WARNING_PATTERNS)


def _categorize(text: str) -> list[str]:
    lower = text.lower()
    hits: list[str] = []
    for cat, keywords in CATEGORIES.items():
        if any(k in lower for k in keywords):
            hits.append(cat)
    return hits


def _short_snippet(text: str, max_len: int = 220) -> str:
    """Return a short, single-line snippet. Strips URLs and trims length."""
    s = re.sub(r"https?://\S+", "", text)
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > max_len:
        s = s[: max_len - 1].rstrip() + "…"
    return s


# --------------------------------------------------------------------------- #
# Public entry point
# --------------------------------------------------------------------------- #

def analyze_file(input_path: str | Path, out_path: str | Path) -> dict[str, Any]:
    """Read JSON at ``input_path``, write a Markdown report to ``out_path``."""
    src = Path(input_path)
    data = json.loads(src.read_text(encoding="utf-8"))

    items = list(_iter_text_items(data))
    if not items:
        logger.warning("No text items found in %s; report will be empty.", src)

    # Top themes (word frequency, minus stopwords)
    word_counts: Counter[str] = Counter()
    for it in items:
        for tok in _tokenize(it.text):
            if tok in STOPWORDS:
                continue
            word_counts[tok] += 1
    top_themes = word_counts.most_common(25)

    # Sentiment counts + per-category buckets with snippets
    sentiment_counts = Counter({"positive": 0, "negative": 0, "mixed": 0, "neutral": 0})
    category_snippets: dict[str, list[str]] = {c: [] for c in CATEGORIES}
    warnings: list[str] = []

    for it in items:
        sentiment = _classify_sentiment(it.text)
        sentiment_counts[sentiment] += 1

        if _matches_warning(it.text):
            warnings.append(_short_snippet(it.text))

        for cat in _categorize(it.text):
            if len(category_snippets[cat]) < 5:
                category_snippets[cat].append(_short_snippet(it.text))

    # ---- Build Markdown report ----
    lines: list[str] = []
    lines.append(f"# Reddit research report")
    lines.append("")
    lines.append(f"Source: `{src}`")
    lines.append("")
    lines.append(f"- Total items analyzed: **{len(items)}**")
    lines.append(
        f"- Posts: {sum(1 for i in items if i.kind == 'post')} | "
        f"Comments: {sum(1 for i in items if i.kind == 'comment')}"
    )
    lines.append("")

    lines.append("## Top repeated themes")
    lines.append("")
    if top_themes:
        for word, count in top_themes:
            lines.append(f"- {word} — {count}")
    else:
        lines.append("_No themes found._")
    lines.append("")

    lines.append("## Sentiment distribution")
    lines.append("")
    total = max(sum(sentiment_counts.values()), 1)
    for label in ("positive", "negative", "mixed", "neutral"):
        n = sentiment_counts[label]
        pct = 100.0 * n / total
        lines.append(f"- {label}: {n} ({pct:.1f}%)")
    lines.append("")

    lines.append("## Common warnings")
    lines.append("")
    if warnings:
        # Show up to 10 unique warning snippets
        seen: set[str] = set()
        unique_warnings: list[str] = []
        for w in warnings:
            if w not in seen:
                seen.add(w)
                unique_warnings.append(w)
            if len(unique_warnings) >= 10:
                break
        for w in unique_warnings:
            lines.append(f"- {w}")
    else:
        lines.append("_No warning-style language detected._")
    lines.append("")

    lines.append("## Categories")
    lines.append("")
    for cat in CATEGORIES:
        snippets = category_snippets[cat]
        lines.append(f"### {cat}")
        lines.append("")
        if snippets:
            for s in snippets:
                lines.append(f"- {s}")
        else:
            lines.append("_No items matched._")
        lines.append("")

    report = "\n".join(lines)
    out = write_text(out_path, report)
    logger.info("Wrote analysis report to %s", out)

    return {
        "items": len(items),
        "report": str(out),
        "sentiment": dict(sentiment_counts),
        "top_themes": top_themes,
    }
