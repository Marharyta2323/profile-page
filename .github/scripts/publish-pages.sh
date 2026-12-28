#!/usr/bin/env bash
# Updates the gh-pages branch.
#   publish-pages.sh site <build-dir>              main site (keeps previews)
#   publish-pages.sh preview <pr-number> <build-dir>
#   publish-pages.sh remove <pr-number>
# PAGES_REMOTE is the git URL to push to.
set -euo pipefail

mode=$1
pr='' src=''
case $mode in
  site) src=$2 ;;
  preview) pr=$2 src=$3 ;;
  remove) pr=$2 ;;
  *) echo "Unknown mode: $mode" >&2; exit 2 ;;
esac
if [[ $mode != site && ! $pr =~ ^[0-9]+$ ]]; then
  echo "Bad PR number: $pr" >&2
  exit 2
fi
if [[ -n $src && ! -f $src/index.html ]]; then
  echo "No build found in: $src" >&2
  exit 2
fi

# Another workflow may push to gh-pages at the same time, so retry from scratch.
for attempt in 1 2 3 4 5 6; do
  dir=$(mktemp -d)
  git init -q "$dir"
  git -C "$dir" remote add origin "${PAGES_REMOTE:?}"

  status=0
  git -C "$dir" ls-remote --exit-code --heads origin gh-pages >/dev/null || status=$?
  if [[ $status == 0 ]]; then
    git -C "$dir" fetch -q --depth 1 origin gh-pages
    git -C "$dir" checkout -q -b gh-pages FETCH_HEAD
  elif [[ $status == 2 ]]; then
    git -C "$dir" checkout -q --orphan gh-pages
  else
    exit "$status"
  fi

  case $mode in
    site)
      find "$dir" -mindepth 1 -maxdepth 1 ! -name .git ! -name pr-preview -exec rm -rf {} +
      cp -R "$src"/. "$dir"/
      ;;
    preview)
      rm -rf "$dir/pr-preview/pr-$pr"
      mkdir -p "$dir/pr-preview/pr-$pr"
      cp -R "$src"/. "$dir/pr-preview/pr-$pr"/
      ;;
    remove)
      rm -rf "$dir/pr-preview/pr-$pr"
      ;;
  esac

  touch "$dir/.nojekyll"
  git -C "$dir" add -A
  if git -C "$dir" diff --cached --quiet; then
    echo "Nothing to change."
    exit 0
  fi
  git -C "$dir" -c user.name='github-actions[bot]' \
    -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit -q -m "Pages: $mode ${pr:+PR #$pr}"
  if git -C "$dir" push -q origin gh-pages; then
    exit 0
  fi
  echo "Push rejected (attempt $attempt), retrying..."
  sleep $((attempt * 3))
done

echo "Could not update gh-pages." >&2
exit 1
