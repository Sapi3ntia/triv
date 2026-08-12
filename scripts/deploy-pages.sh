#!/usr/bin/env bash
# Build the static site with the correct base path and publish it to the
# `gh-pages` branch. GitHub Pages serves that branch at
#   https://<user>.github.io/<repo>/
#
# Usage:  npm run deploy        (run from the repo root, on a clean-ish tree)
#
# Everything is derived from the `origin` remote, so renaming the repo or
# forking it needs no edits here. Auth uses your normal git credentials for
# `origin` (e.g. a credential helper or an https token) — no secrets live in
# this file or the committed history.
set -euo pipefail

REPO_URL=$(git config --get remote.origin.url)
if [ -z "${REPO_URL:-}" ]; then
	echo "✗ no 'origin' remote — add one first: git remote add origin <url>" >&2
	exit 1
fi
REPO_NAME=$(basename -s .git "$REPO_URL")
USER_NAME=$(printf '%s' "$REPO_URL" | sed -E 's#.*github.com[:/]+([^/]+)/.*#\1#')

# Author the deploy commit as whoever this repo is configured for. Hardcoding a
# name here once attributed every deploy to an unrelated GitHub account: the
# legacy `<name>@users.noreply.github.com` form resolves to whoever holds that
# username, which is not necessarily you.
COMMIT_NAME=$(git config user.name || true)
COMMIT_EMAIL=$(git config user.email || true)
if [ -z "${COMMIT_NAME:-}" ] || [ -z "${COMMIT_EMAIL:-}" ]; then
	echo "✗ no git identity — set user.name and user.email for this repo first" >&2
	exit 1
fi

echo "▶ building with BASE_PATH=/$REPO_NAME"
BASE_PATH="/$REPO_NAME" npm run build
cp build/index.html build/404.html   # SPA deep-link fallback
touch build/.nojekyll                 # keep SvelteKit's _app/ (skip Jekyll)

echo "▶ publishing build/ → gh-pages"
tmp=$(mktemp -d)
cp -r build/. "$tmp/"
(
	cd "$tmp"
	git init -q
	git checkout -q -b gh-pages
	git add -A
	git -c user.name="$COMMIT_NAME" -c user.email="$COMMIT_EMAIL" \
		commit -qm "deploy $(date -u +%FT%TZ)"
	git push -qf "$REPO_URL" gh-pages
)
rm -rf "$tmp"

echo "✓ deployed → https://${USER_NAME}.github.io/${REPO_NAME}/"
