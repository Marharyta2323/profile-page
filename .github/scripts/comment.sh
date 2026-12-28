#!/usr/bin/env bash
# Creates or updates the single preview comment on a pull request.
#   comment.sh <pr-number> <text>
set -euo pipefail

marker='<!-- pr-preview -->'
body="$marker
$2"

id=$(gh api --paginate "repos/$GITHUB_REPOSITORY/issues/$1/comments" \
  --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"$marker\"))) | .id" | head -n 1)

if [[ -n $id ]]; then
  gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -f body="$body" >/dev/null
else
  gh api "repos/$GITHUB_REPOSITORY/issues/$1/comments" -f body="$body" >/dev/null
fi
