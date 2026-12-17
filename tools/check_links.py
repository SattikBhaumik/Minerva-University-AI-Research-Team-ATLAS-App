#!/usr/bin/env python3
"""Link check over the third-party URLs ATLAS shows.

Usage:
  python3 tools/check_links.py [--catalog DIR] [--out PATH] [--delay SECONDS] [--budget SECONDS]
Opens every url in scholarships.json, scholarship-sites.json, stories.json and
editorial.json (the browser help links)
(one request per distinct url, a pause between requests) and writes the ones
that do not answer 200, or that answer 200 from somewhere else after a
redirect, to data/catalog/link-report.json with the date. A reporter: it
always exits 0, because a dead third-party page is a finding, not a broken
build. If no url answered at all (no network), the previous report is left
alone, since a report that blames every link would bury the real ones.
Stdlib only. Monthly run: .github/workflows/link-check.yml, whose commit of
the dated report is also what keeps GitHub's 60-day inactivity rule from
switching the scheduled checks off.
"""
import argparse
import datetime
import json
import pathlib
import sys
import time
import urllib.parse

from check_freshness import fetch

CATALOG = pathlib.Path(__file__).resolve().parents[1] / "data" / "catalog"
FILES = ("scholarships.json", "scholarship-sites.json", "stories.json", "editorial.json")


def collect(catalog):
    """Return {url: [labels]} for every http url under a "url" or "source" key."""
    found = {}

    def walk(node, file):
        if isinstance(node, dict):
            label = node.get("name") or node.get("title") or node.get("label") or "(source)"
            for k, v in node.items():
                if k in ("url", "source") and isinstance(v, str) and v.startswith("http"):
                    found.setdefault(v, []).append(f"{file}: {label}")
                else:
                    walk(v, file)
        elif isinstance(node, list):
            for v in node:
                walk(v, file)

    for f in FILES:
        walk(json.loads((pathlib.Path(catalog) / f).read_text()), f)
    return found


def same_place(a, b):
    """True when a redirect only changed scheme, a leading www., case of the host,
    a default port, a trailing slash or a fragment."""
    def key(u):
        p = urllib.parse.urlsplit(u)
        port = p.port if p.port not in (80, 443) else None
        return (p.hostname or "").removeprefix("www."), port, p.path.rstrip("/"), p.query
    return key(a) == key(b)


def check(urls, fetch=fetch, sleep=time.sleep, delay=1.0, budget=None, clock=time.monotonic):
    """Return (problems, answered). A problem is one dict per url. With a budget
    in seconds, no url is opened once that much time has passed."""
    problems, answered = [], 0
    start = clock()
    for i, (url, labels) in enumerate(urls.items()):
        if budget is not None and clock() - start >= budget:
            break
        if i:
            sleep(delay)
        status, final, detail = fetch(url)
        base = {"url": url, "labels": labels}
        if status is None:
            problems.append({**base, "kind": "unreachable", "detail": detail})
            continue
        answered += 1
        if status != 200:
            problems.append({**base, "kind": "http", "detail": f"HTTP {status}"})
        elif not same_place(url, final):
            problems.append({**base, "kind": "redirected", "detail": final})
    return problems, answered


def main(argv=None, fetch=fetch, sleep=time.sleep, today=None, clock=time.monotonic):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--catalog", default=str(CATALOG))
    ap.add_argument("--out", default=str(CATALOG / "link-report.json"))
    ap.add_argument("--delay", type=float, default=1.0)
    ap.add_argument("--budget", type=float, default=None,
                    help="stop opening urls after this many seconds, so the report is still written")
    a = ap.parse_args(argv)
    urls = collect(a.catalog)
    problems, answered = check(urls, fetch, sleep, a.delay, a.budget, clock)
    tried = answered + sum(p["kind"] == "unreachable" for p in problems)
    if not answered:
        print(f"No url answered ({len(urls)} tried): no network? The report was not rewritten.")
        return 0
    report = {"checkedOn": today or datetime.date.today().isoformat(),
              "checked": tried, "of": len(urls), "answered": answered, "problems": problems}
    pathlib.Path(a.out).write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    print(f"Checked {tried} of {len(urls)} urls, {answered} answered, {len(problems)} to look at.")
    for p in problems:
        print(f"- {p['kind']}: {p['url']} ({p['detail']}) <- {'; '.join(p['labels'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
