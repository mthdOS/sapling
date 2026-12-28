#!/bin/sh
# Prepares a CI machine: fetches Compose, installs the packages and builds Compose's icons. The last two start from what
# the workflow's cache restored.
set -eu
cd "$(dirname "$0")/.."

# Tangled's checkout leaves compose/ empty.
git submodule --quiet update --init --depth 1

# Inside node_modules, so that Bun links packages instead of copying them, and no check reads the cache.
export BUN_INSTALL_CACHE_DIR="$PWD/node_modules/.bun-cache"
bun install --frozen-lockfile

# The cache is restored before compose/ is fetched, which needs an empty folder, so the icons are kept outside it.
cache=node_modules/.icons
symbols=compose/packages/symbols
source=$(git -C compose rev-parse HEAD:packages/symbols HEAD:packages/tsconfig HEAD:bun.lock)

if [ -d "$cache" ]; then cp -R "$cache/." "$symbols/"; fi
# The build empties dist/ first, so this file never outlives the build it describes.
if [ "$(cat "$symbols/dist/.built-from" 2>/dev/null)" = "$source" ]; then
  echo "The cached icons are up to date."
  exit
fi

bun run symbols
echo "$source" > "$symbols/dist/.built-from"
rm -rf "$cache"
mkdir -p "$cache"
cp -R "$symbols/src" "$symbols/dist" "$symbols/.cache-manifest.json" "$cache/"
