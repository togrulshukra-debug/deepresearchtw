"""Tests for the local HTML parser (MODE 2). No network required."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from reddit_research_exporter.local_mode import (
    discover_html_files,
    parse_html_file,
    run_local_mode,
)


# --------------------------------------------------------------------------- #
# Fixtures: synthetic Reddit-style HTML
# --------------------------------------------------------------------------- #

OLD_REDDIT_HTML = """\
<!DOCTYPE html>
<html>
<head>
  <title>Best Master programmes in Germany : studying_in_germany</title>
  <link rel="canonical" href="https://old.reddit.com/r/studying_in_germany/comments/abc123/best_master_programmes_in_germany/" />
  <meta property="og:title" content="Best Master programmes in Germany" />
  <meta property="og:description" content="Looking for advice on Master programmes." />
</head>
<body>
  <div class="content">
    <p class="title"><a class="title" href="/r/studying_in_germany/comments/abc123/">Best Master programmes in Germany</a></p>
    <div class="expando">
      <div class="usertext-body">
        <div class="md">
          <p>I want to study Data Science. Has anyone been to TUM? Avoid private universities like IU, they are a scam.</p>
        </div>
      </div>
    </div>

    <div class="comment">
      <div class="entry">
        <div class="usertext-body">
          <div class="md"><p>TUM is great. The German language requirement is B2 though.</p></div>
        </div>
      </div>
    </div>

    <div class="comment">
      <div class="entry">
        <div class="usertext-body">
          <div class="md"><p>Be careful with blocked account scams. Use Fintiba or Expatrio only.</p></div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
"""

NEW_REDDIT_HTML = """\
<!DOCTYPE html>
<html>
<head>
  <title>Werkstudent jobs for IT students</title>
  <link rel="canonical" href="https://www.reddit.com/r/studying_in_germany/comments/def456/werkstudent_jobs_for_it_students/" />
</head>
<body>
  <shreddit-post>
    <h1 slot="title">Werkstudent jobs for IT students</h1>
    <div slot="text-body">
      <p>Werkstudent and internship search has been hard. Any tips for the IT job market?</p>
    </div>
  </shreddit-post>

  <shreddit-comment>
    <div slot="comment"><p>The IT job market is tough right now but tutoring is a good student job.</p></div>
  </shreddit-comment>
  <shreddit-comment>
    <div slot="comment"><p>Housing in Munich (WG-Zimmer) is expensive. Beware of Kaution scams.</p></div>
  </shreddit-comment>
</body>
</html>
"""

EMPTY_HTML = "<html><head><title>Empty</title></head><body></body></html>"


@pytest.fixture
def saved_threads(tmp_path: Path) -> Path:
    d = tmp_path / "saved_threads"
    d.mkdir()
    (d / "old_thread.html").write_text(OLD_REDDIT_HTML, encoding="utf-8")
    (d / "new_thread.html").write_text(NEW_REDDIT_HTML, encoding="utf-8")
    (d / "empty.html").write_text(EMPTY_HTML, encoding="utf-8")
    # A non-html file should be ignored
    (d / "notes.txt").write_text("ignore me", encoding="utf-8")
    return d


# --------------------------------------------------------------------------- #
# Unit tests
# --------------------------------------------------------------------------- #

def test_discover_html_files_only_html(saved_threads: Path):
    files = discover_html_files(saved_threads)
    names = {p.name for p in files}
    assert names == {"old_thread.html", "new_thread.html", "empty.html"}


def test_parse_old_reddit_html(saved_threads: Path):
    t = parse_html_file(saved_threads / "old_thread.html")
    assert "Best Master programmes in Germany" in t.title
    assert "Data Science" in t.selftext
    assert t.permalink and "old.reddit.com" in t.permalink
    bodies = [c.body for c in t.comments]
    assert any("TUM is great" in b for b in bodies)
    assert any("blocked account" in b.lower() for b in bodies)


def test_parse_new_reddit_html(saved_threads: Path):
    t = parse_html_file(saved_threads / "new_thread.html")
    assert "Werkstudent" in t.title
    assert "IT job market" in t.selftext
    assert t.permalink and "reddit.com" in t.permalink
    bodies = [c.body for c in t.comments]
    assert any("tutoring" in b.lower() for b in bodies)
    assert any("wg-zimmer" in b.lower() for b in bodies)


def test_parse_empty_html_is_robust(saved_threads: Path):
    t = parse_html_file(saved_threads / "empty.html")
    # Title falls back to <title>; selftext + comments should be empty.
    assert t.title == "Empty"
    assert t.selftext == ""
    assert t.comments == []


def test_run_local_mode_writes_outputs(saved_threads: Path, tmp_path: Path):
    out = tmp_path / "output"
    result = run_local_mode(saved_threads, out, out_name="threads")
    assert result["threads"] == 3
    assert result["comments"] >= 4  # 2 from old + 2 from new
    json_path = Path(result["json"])
    assert json_path.exists()
    parsed = json.loads(json_path.read_text(encoding="utf-8"))
    assert isinstance(parsed, list)
    assert len(parsed) == 3
    csv_path = Path(result["csv"])
    assert csv_path.exists()
    summary_path = Path(result["summary"])
    assert summary_path.exists()
    assert "Files parsed: 3" in summary_path.read_text(encoding="utf-8")


def test_run_local_mode_missing_dir_raises(tmp_path: Path):
    with pytest.raises(NotADirectoryError):
        run_local_mode(tmp_path / "does-not-exist", tmp_path / "out")
