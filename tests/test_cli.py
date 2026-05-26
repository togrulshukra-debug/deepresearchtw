"""End-to-end smoke tests for the CLI. Network is never used."""

from __future__ import annotations

import json
from pathlib import Path

from reddit_exporter import main


SIMPLE_NEW_HTML = """\
<!DOCTYPE html>
<html><head><title>Test</title>
<link rel="canonical" href="https://www.reddit.com/r/studying_in_germany/comments/x/y/" />
</head><body>
<shreddit-post>
  <h1 slot="title">Visa appointment delays</h1>
  <div slot="text-body"><p>Visa rejection is awful, avoid waiting until the last minute.</p></div>
</shreddit-post>
<shreddit-comment><div slot="comment"><p>Sperrkonto with Fintiba was smooth and great.</p></div></shreddit-comment>
</body></html>
"""


def test_cli_local_then_analyze(tmp_path: Path):
    saved = tmp_path / "saved"
    saved.mkdir()
    (saved / "thread.html").write_text(SIMPLE_NEW_HTML, encoding="utf-8")
    out = tmp_path / "out"

    rc = main(["local", "--input", str(saved), "--out", str(out), "--name", "smoke"])
    assert rc == 0

    json_path = out / "smoke.json"
    assert json_path.exists()
    data = json.loads(json_path.read_text(encoding="utf-8"))
    assert isinstance(data, list) and len(data) == 1
    assert "Visa appointment" in data[0]["title"]

    report = out / "smoke_report.md"
    rc2 = main(["analyze", "--input", str(json_path), "--out", str(report)])
    assert rc2 == 0
    assert report.exists()
    text = report.read_text(encoding="utf-8")
    assert "visa/blocked account" in text


def test_cli_local_missing_input_returns_2(tmp_path: Path):
    rc = main(["local", "--input", str(tmp_path / "nope"), "--out", str(tmp_path / "o")])
    assert rc == 2


def test_cli_analyze_missing_input_returns_2(tmp_path: Path):
    rc = main(["analyze", "--input", str(tmp_path / "missing.json"), "--out", str(tmp_path / "r.md")])
    assert rc == 2
