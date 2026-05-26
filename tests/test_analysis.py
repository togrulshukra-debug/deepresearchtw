"""Tests for the analysis module."""

from __future__ import annotations

import json
from pathlib import Path

from reddit_research_exporter.analysis import analyze_file


SAMPLE = [
    {
        "post_id": "p1",
        "title": "Avoid private universities like IU",
        "selftext": (
            "I had a terrible experience with a private university in Germany. "
            "Avoid IU, it was a scam. The tuition fee was huge."
        ),
        "comments": [
            {"body": "TUM is great. German language B2 is required though."},
            {"body": "Be careful with blocked account scams. Use Fintiba."},
            {"body": "Werkstudent jobs are hard to find in IT right now."},
            {
                "body": (
                    "Housing in Munich (WG-Zimmer) is very expensive. "
                    "Cost of living is high."
                )
            },
        ],
    },
    {
        "post_id": "p2",
        "title": "Best Master programmes for Data Science?",
        "selftext": "I love TUM. Recommend it. Great curriculum.",
        "comments": [
            {"body": "Internship and Praktikum hunting is stressful but possible."},
        ],
    },
]


def test_analyze_file_writes_report_and_categories(tmp_path: Path):
    src = tmp_path / "in.json"
    src.write_text(json.dumps(SAMPLE), encoding="utf-8")
    out = tmp_path / "report.md"

    result = analyze_file(src, out)

    assert result["items"] >= 2 + 5  # 2 posts + 5 comments
    assert out.exists()
    text = out.read_text(encoding="utf-8")

    # Sections
    assert "# Reddit research report" in text
    assert "## Top repeated themes" in text
    assert "## Sentiment distribution" in text
    assert "## Common warnings" in text
    assert "## Categories" in text

    # Categories that should be triggered by SAMPLE
    for cat in [
        "private universities",
        "visa/blocked account",
        "housing/cost",
        "internships/Werkstudent",
        "German language",
        "IT/Data Science job market",
        "programme choice",
    ]:
        assert f"### {cat}" in text

    # Warnings should be detected (avoid / scam / be careful)
    assert "Avoid" in text or "scam" in text.lower() or "careful" in text.lower()

    # Sentiment must include both positive and negative items
    sentiment = result["sentiment"]
    assert sentiment["negative"] >= 1
    assert sentiment["positive"] >= 1
