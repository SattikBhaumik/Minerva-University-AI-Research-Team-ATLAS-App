#!/usr/bin/env python3
"""check_links.py reports the right urls, never fails, and spares the old report
when nothing answered. fetch is stubbed: most hosts are blocked from CI-less
sandboxes, and a test should not depend on third parties being up.

    python3 tools/test_check_links.py
"""
import json
import pathlib
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import check_links as c

fails = []


def check(ok, what):
    print(f"  {'PASS' if ok else 'FAIL'}  {what}")
    if not ok:
        fails.append(what)


def write(d, name, obj):
    (pathlib.Path(d) / name).write_text(json.dumps(obj))


with tempfile.TemporaryDirectory() as d:
    write(d, "scholarships.json", {"source": {"label": "Minerva", "url": "https://www.minerva.edu/scholarships"},
          "items": [{"name": "Good", "url": "https://good.example/"},
                    {"name": "Gone", "url": "https://gone.example/x"},
                    {"name": "Moved", "url": "https://moved.example/grants"},
                    {"name": "Down", "url": "https://down.example/"},
                    {"name": "Shared", "url": "https://shared.example/"}]})
    write(d, "scholarship-sites.json", {"groups": [{"items": [
        {"name": "Same page, tidier", "url": "http://www.tidy.example/a/"},
        {"name": "Shared again", "url": "https://shared.example/"}]}]})
    write(d, "stories.json", {"source": "https://www.minerva.edu/majors/", "colleges": {"AH": [
        {"title": "A story", "url": "https://www.minerva.edu/blog/s/"}]}})
    write(d, "editorial.json", {"language": {}})

    urls = c.collect(d)
    write(d, "editorial.json", {"language": {"browsers": [{"label": "A browser", "url": "https://help.example/translate"}]}})
    check(c.collect(d).get("https://help.example/translate") == ["editorial.json: A browser"], "the browser help links in editorial.json are collected")
    write(d, "editorial.json", {"language": {}})
    check(len(urls) == 9, "every distinct url in the four files is collected once (9)")
    check(urls["https://shared.example/"] == ["scholarships.json: Shared", "scholarship-sites.json: Shared again"],
          "a url used twice is fetched once and keeps both labels")

    answers = {
        "https://good.example/": (200, "https://good.example/", ""),
        "https://gone.example/x": (404, "https://gone.example/x", ""),
        "https://moved.example/grants": (200, "https://moved.example/", ""),
        "https://down.example/": (None, "https://down.example/", "URLError: timed out"),
        "http://www.tidy.example/a/": (200, "https://TIDY.example:443/a#top", ""),
    }
    asked, pauses = [], []

    def fake(url):
        asked.append(url)
        return answers.get(url, (200, url, ""))

    problems, answered = c.check(urls, fake, pauses.append, 0.5)
    kinds = {p["url"]: p["kind"] for p in problems}
    check(kinds == {"https://gone.example/x": "http",
                    "https://moved.example/grants": "redirected",
                    "https://down.example/": "unreachable"},
          "404, a redirect to another page and no answer are reported; 200, and a redirect that only tidies the url, are not")
    check(answered == 8, "eight of nine urls answered")
    check(len(asked) == 9 and len(pauses) == 8 and set(pauses) == {0.5}, "one polite pause between each pair of requests")

    out = pathlib.Path(d) / "report.json"
    rc = c.main(["--catalog", d, "--out", str(out), "--delay", "0"], fake, lambda s: None, "2026-12-12")
    rep = json.loads(out.read_text())
    check(rc == 0, "a report with problems still exits 0")
    check(rep["checkedOn"] == "2026-12-12" and rep["checked"] == 9 and len(rep["problems"]) == 3,
          "the report carries the date, the count and the three problems")

    out.write_text('{"keep": true}')
    rc = c.main(["--catalog", d, "--out", str(out), "--delay", "0"],
                lambda u: (None, u, "offline"), lambda s: None, "2027-01-01")
    check(rc == 0 and json.loads(out.read_text()) == {"keep": True},
          "when nothing answers, exit 0 and leave the previous report alone")

    # A time budget: the job has a hard limit, and a run cut off there commits nothing.
    ticks = iter(range(0, 10000, 100))
    asked.clear()
    _, got = c.check(urls, fake, lambda s: None, 0, budget=250, clock=lambda: next(ticks))
    check(len(asked) == 2 and got == 2, "past the time budget no further url is fetched (2 of 9 at 100 s a tick, 250 s budget)")
    asked.clear()
    c.check(urls, fake, lambda s: None, 0)
    check(len(asked) == 9, "control: without a budget every url is fetched")
    rc = c.main(["--catalog", d, "--out", str(out), "--delay", "0", "--budget", "250"], fake, lambda s: None, "2027-02-01",
                clock=iter(range(0, 10000, 100)).__next__)
    rep = json.loads(out.read_text())
    check(rc == 0 and rep["checked"] == 2 and rep["of"] == 9 and rep["checkedOn"] == "2027-02-01",
          "a run stopped by the budget still writes its dated report, saying how many of how many it checked")
    check("--budget 2100" in (pathlib.Path(__file__).resolve().parents[1] / ".github/workflows/link-check.yml").read_text(),
          "the monthly workflow stops checking at 35 minutes, inside its 45-minute limit")

    # Negative control: the classifier is not just returning "fine".
    bad, _ = c.check({"https://x.example/": ["l"]}, lambda u: (500, u, ""), lambda s: None, 0)
    check(bad and bad[0]["kind"] == "http", "negative control: a 500 is reported")

print("FAILED" if fails else "ALL PASS")
sys.exit(1 if fails else 0)
