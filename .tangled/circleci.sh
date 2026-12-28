#!/usr/bin/env bash
# circleci.sh <owner/repository>: copies the change that started this run to its mirror on GitHub, then waits for
# CircleCI to build it there and fails if CircleCI does.
set -euo pipefail
mirror=$1
branch=${TANGLED_PR_SOURCE_BRANCH:-${TANGLED_REF_NAME:-main}}
sha=$TANGLED_SHA

if [ -z "${GITHUB_MIRROR_TOKEN:-}" ]; then
  echo "This run has no GITHUB_MIRROR_TOKEN. Add the secret in this repository's Settings > Pipelines. A pull request" >&2
  echo "from a fork never gets it: push the change to a branch of this repository instead." >&2
  exit 1
fi

# The checkout has only the newest commit, and GitHub needs the ones before it.
work=$(mktemp -d)
cd "$work"
git clone --quiet --bare "$TANGLED_REPO_URL" .
# Git asks this helper for the sign-in, which keeps the token out of the address and the log.
github() {
  git -c credential.helper='!f() { echo username=x-access-token; echo "password=$GITHUB_MIRROR_TOKEN"; }; f' "$@"
}
url="https://github.com/$mirror.git"

if [ "${TANGLED_REF_TYPE:-branch}" = tag ]; then
  github push "$url" "refs/tags/$branch"
  exit
fi

if [ "$branch" = main ]; then
  # Never forced, so this fails if someone has committed to main on GitHub instead of here.
  github push "$url" "$sha:refs/heads/main" 'refs/tags/*'
  # Branches that were merged and then deleted here.
  github ls-remote --heads "$url" | while read -r tip ref; do
    if [ "$ref" != refs/heads/main ] && ! git show-ref --quiet --verify "$ref" &&
      git merge-base --is-ancestor "$tip" "$sha" 2>/dev/null; then
      github push --quiet "--force-with-lease=$ref:$tip" "$url" ":$ref" && echo "Deleted ${ref#refs/heads/} on GitHub."
    fi
  done
else
  github push --force "$url" "$sha:refs/heads/$branch"
fi

api=https://circleci.com/api/v2
get() { curl --fail --silent --show-error --retry 5 --retry-all-errors "$@"; }

echo "Waiting for CircleCI."
pipeline=
for _ in $(seq 36); do
  pipeline=$(get --get --data-urlencode "branch=$branch" "$api/project/gh/$mirror/pipeline" |
    jq -c --arg sha "$sha" '[.items[] | select(.vcs.revision == $sha)][0] // empty')
  [ -z "$pipeline" ] || break
  sleep 5
done
if [ -z "$pipeline" ]; then
  echo "CircleCI did not start within 3 minutes. Is $mirror set up as a project there?" >&2
  exit 1
fi
id=$(jq -r .id <<<"$pipeline")
echo "https://app.circleci.com/pipelines/github/$mirror/$(jq -r .number <<<"$pipeline")"

while :; do
  if get "$api/pipeline/$id" | jq -e '.errors | length > 0' >/dev/null; then
    get "$api/pipeline/$id" | jq -r '.errors[].message' >&2
    exit 1
  fi
  # A rerun adds a workflow with the same name, and the newest one counts.
  workflows=$(get "$api/pipeline/$id/workflow" |
    jq -c '[.items | group_by(.name)[] | max_by(.created_at) | {id, name, status}]')
  case $(jq -r 'if length == 0 or any(.[]; .status | IN("running", "on_hold", "failing")) then "wait"
    elif all(.[]; .status == "success") then "pass" else "fail" end' <<<"$workflows") in
    pass) echo "CircleCI passed."; exit ;;
    fail) break ;;
  esac
  sleep 10
done

jq -r '.[] | select(.status != "success") | "\(.id) \(.name) \(.status)"' <<<"$workflows" |
  while read -r workflow name status; do
    echo "The CircleCI workflow \"$name\" ended as $status." >&2
    get "$api/workflow/$workflow/job" | jq -r '.items[] | select(.status == "failed") | "  Failed: \(.name)"' >&2
  done
exit 1
