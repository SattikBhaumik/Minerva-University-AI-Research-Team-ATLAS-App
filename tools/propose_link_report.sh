#!/usr/bin/env bash
# Propose this month's data/catalog/link-report.json as one pull request from
# the bot-owned branch $BRANCH into $BASE, then start the checks main requires
# (a pull request opened with GITHUB_TOKEN starts no workflow by itself).
# Called by .github/workflows/link-check.yml. Needs GH_TOKEN, BRANCH, BASE,
# and links.txt (the checker's printed report) in the working directory.
set -euo pipefail
REPORT=data/catalog/link-report.json

if [ ! -f "$REPORT" ]; then echo "nothing to propose (no report was written)"; exit 0; fi
if git ls-files --error-unmatch "$REPORT" >/dev/null 2>&1 && git diff --quiet -- "$REPORT"; then
  echo "no change in the report"; exit 0
fi

git config user.name  "github-actions[bot]"
git config user.email "github-actions[bot]@users.noreply.github.com"
git checkout -B "$BRANCH"
git add "$REPORT"
git commit -q -m "Link report: monthly check"
# The branch belongs to this workflow: each month's report replaces the last.
git push --force origin "$BRANCH"

{
  echo "The monthly check of the third-party links ATLAS shows (\`.github/workflows/link-check.yml\`)."
  echo
  echo "Merge it to keep the dated report on \`$BASE\`. The merge is also what keeps the scheduled checks alive: GitHub switches them off after 60 days without repository activity."
  echo
  echo '```'
  head -c 60000 links.txt 2>/dev/null || echo "(the printed report is in the run's summary)"
  echo '```'
} > pr-body.md

num="$(gh pr list --head "$BRANCH" --base "$BASE" --state open --json number --jq '.[0].number // empty')"
if [ -n "$num" ]; then
  gh pr edit "$num" --body-file pr-body.md
  echo "updated pull request #$num"
elif gh pr create --base "$BASE" --head "$BRANCH" --title "Link report: monthly check" --body-file pr-body.md; then
  echo "opened a pull request"
else
  echo "::error title=ATLAS links::The report is on branch $BRANCH, but no pull request could be opened. If the message above says GitHub Actions may not create pull requests, turn on Settings > Actions > General > Allow GitHub Actions to create and approve pull requests, then run this workflow again."
  exit 1
fi

# The checks main requires, started on the branch so they report on the
# pull request's commit. A dispatch that cannot start only warns.
bash tools/gh_dispatch.sh unit-tests.yml --ref "$BRANCH"
bash tools/gh_dispatch.sh browser-checks.yml --ref "$BRANCH"
