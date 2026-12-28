#!/bin/sh
# Publishes a Cloudflare Worker from its settings file. Does nothing for a pull request, or a branch other than main. A
# release tag publishes too, because the workflow then builds the newest main.
set -eu
cd "$(dirname "$0")/.."

if [ "${TANGLED_PIPELINE_KIND:-}" = pull_request ] ||
  { [ "${TANGLED_REF_TYPE:-}" != tag ] && [ "${TANGLED_REF_NAME:-}" != main ]; }; then
  echo "Only main is published."
  exit
fi
if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
  echo "Add the secret CLOUDFLARE_API_TOKEN in this repository's Settings > Pipelines, then run this again." >&2
  exit 1
fi

export WRANGLER_SEND_METRICS=false
export BUN_INSTALL_CACHE_DIR="$PWD/node_modules/.bun-cache"
bunx wrangler@4.177.0 deploy --config "$1"
