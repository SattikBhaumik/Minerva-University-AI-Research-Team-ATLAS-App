#!/usr/bin/env python3
"""Time passes: fail when a dated dataset has run out.

ATLAS quotes one admissions cycle, one academic calendar and one cost year.
Nothing on screen says when they expire, so this does, as a red check:
  - the last dated row in data/catalog/admissions.json is before today,
  - the last event in data/catalog/calendar.json ended before today,
  - the cost year in data/catalog/costs.json has already begun (its fall
    starts on 1 September of the first year, so applicants are now looking at
    the next year's costs).
A date equal to today is not past. TODAY=YYYY-MM-DD overrides the clock.

    python3 tools/test_staleness.py
    TODAY=2027-09-01 python3 tools/test_staleness.py    # fails, on purpose

check_freshness.py imports stale() so the weekly job reports the same findings
in its one issue.
"""
import json
import os
import pathlib
import re
import sys
import datetime

CATALOG = pathlib.Path(__file__).resolve().parents[1] / "data" / "catalog"


def _load(name):
    return json.loads((CATALOG / name).read_text())


def _starts(node):
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "start" and isinstance(v, str):
                yield v
            else:
                yield from _starts(v)
    elif isinstance(node, list):
        for v in node:
            yield from _starts(v)


def stale(today):
    """Return one sentence per dataset that has run out as of today (YYYY-MM-DD)."""
    out = []
    last = max(_starts(_load("admissions.json")))
    if last < today:
        out.append(f"admissions.json: its last dated row is {last}, already past; "
                   "re-read Minerva's admissions and financial aid pages for the next cycle")
    events = _load("calendar.json")["events"]
    last = max(e.get("end") or e["start"] for e in events)
    if last < today:
        out.append(f"calendar.json: its last event ends {last}, already past; "
                   "re-read Minerva's academic calendar for the next year")
    year = _load("costs.json")["academicYear"]
    m = re.fullmatch(r"(\d{4})/(\d{4})", year)
    if not m:
        out.append(f"costs.json: academicYear {year!r} is not YYYY/YYYY")
    elif f"{m.group(1)}-08-31" < today:
        out.append(f"costs.json: cost year {year} has begun; "
                   "re-read Minerva's tuition and financial aid page for the next year")
    return out


def main():
    today = os.environ.get("TODAY") or datetime.date.today().isoformat()
    found = stale(today)
    # Negative control: the check must be able to fail, or a pass means nothing.
    far = stale("2099-01-01")
    if len(far) != 3:
        print(f"FAIL  the check cannot fail: 2099-01-01 gave {len(far)} of 3 findings")
        return 1
    for line in found:
        print(f"FAIL  {line}")
    if not found:
        print(f"PASS  no dataset has run out as of {today}")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
