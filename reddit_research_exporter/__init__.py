"""reddit_research_exporter

Read-only tool for collecting public Reddit subreddit posts and comments for
personal research. Two modes:

- ``api`` mode: uses the official Reddit API via PRAW.
- ``local`` mode: parses Reddit thread HTML files saved manually from a browser.

This package never bypasses Reddit blocks, never uses proxies / CAPTCHA bypass /
fake-browser tricks, and never posts, votes, messages, or otherwise writes to
Reddit. It is read-only.
"""

__version__ = "0.1.0"
