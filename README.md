# reddit_research_exporter

A small, **read-only** Python tool for collecting recent posts and comments
from a public subreddit (defaults to `r/studying_in_germany`) for personal
research, plus a simple analysis report.

> **Ethics & scope.** This tool uses only legitimate methods:
> - It uses the official Reddit API via [PRAW](https://praw.readthedocs.io)
>   when credentials are provided.
> - As a fallback, it parses Reddit thread HTML files **you have manually
>   saved** from your browser. It never fetches them.
> - It **does not** bypass Reddit blocks, use proxies, evade anti-bot, solve
>   CAPTCHAs, or fake browsers.
> - It is read-only: it never posts, votes, messages users, or otherwise
>   interacts with Reddit.
> - It does not collect private data and does not deanonymize anyone. An
>   `--anonymize` flag replaces usernames with stable pseudonyms.

## Project layout

```
.
├── reddit_exporter.py              # CLI entry point
├── reddit_research_exporter/       # Package
│   ├── __init__.py
│   ├── api_mode.py                 # MODE 1: PRAW API export
│   ├── local_mode.py               # MODE 2: local saved-HTML parser
│   ├── analysis.py                 # Themes, sentiment, categories report
│   └── utils.py                    # Logging, IO, anonymization
├── tests/                          # pytest tests for parser + analysis + CLI
├── requirements.txt
├── .env.example
└── README.md
```

`output/` is created on demand and is gitignored.

## Setup

Requires Python 3.11+.

```bash
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

For MODE 1, copy the env template and fill it in:

```bash
cp .env.example .env
# then edit .env with your Reddit app credentials
```

Get credentials from <https://www.reddit.com/prefs/apps> (create a "script"
app).

## Usage

### MODE 1 — Reddit API (PRAW)

```bash
python reddit_exporter.py api \
    --subreddit studying_in_germany \
    --limit 100 \
    --out output/
```

Optional flag:

- `--anonymize` — replace usernames with stable pseudonyms
  (e.g. `user_3a8f1c0b22`). Recommended for any analysis you publish.

Outputs in `output/`:

- `studying_in_germany.json` — nested posts with comments
- `studying_in_germany_comments.csv` — one row per comment with post metadata
- `studying_in_germany_summary.txt` — counts and file paths

### MODE 2 — Local saved HTML

Save Reddit thread pages from your browser (right-click → Save Page As) into
a folder, then:

```bash
python reddit_exporter.py local \
    --input saved_threads/ \
    --out output/
```

This mode never makes network requests. It tries selectors for both old and
new Reddit layouts, falling back to `<title>` / `<meta>` tags when the page
markup is unfamiliar.

Outputs:

- `local_threads.json`
- `local_threads_comments.csv`
- `local_threads_summary.txt`

### Analysis

```bash
python reddit_exporter.py analyze \
    --input output/studying_in_germany.json \
    --out output/report.md
```

Produces a Markdown report with:

- top repeated themes (word frequencies, with stopwords removed)
- common warnings (e.g. *avoid*, *scam*, *be careful*, *red flag*)
- sentiment distribution: positive, negative, mixed, neutral
- topic-tagged short snippets (no usernames) for:
  - student jobs
  - IT/Data Science job market
  - German language
  - private universities
  - visa/blocked account
  - housing/cost
  - programme choice
  - internships/Werkstudent

The analysis is heuristic / lexicon-based, deterministic, and runs offline.

## Logging & rate limits

- Logs to stderr at INFO by default; pass `-v` for DEBUG.
- API mode sleeps briefly between posts and relies on PRAW's built-in
  respect for Reddit's rate-limit headers.
- API mode runs in PRAW's read-only / app-only auth mode.

## Tests

```bash
pip install -r requirements.txt
pytest -q
```

Tests cover the local HTML parser (both old and new Reddit markup), the
analysis pipeline, and the CLI smoke path. They never touch the network.

## Example end-to-end

```bash
# 1) collect
python reddit_exporter.py api --subreddit studying_in_germany --limit 100 --out output/ --anonymize

# 2) report
python reddit_exporter.py analyze --input output/studying_in_germany.json --out output/report.md
```
