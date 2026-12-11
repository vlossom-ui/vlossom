set -euo pipefail
branch="$BRANCH"
result="$RUNNER_TEMP/result"
status=$(cat "$result/status")
[[ "$status" == ready || "$status" == blocked ]]
gh auth setup-git
if [[ "$MODE" == "issue" ]]; then
  if [[ "$(gh api "repos/$GH_REPO/issues/$ISSUE" --jq '.milestone.number // empty')" != "$MILESTONE" ]]; then
    echo "Issue milestone changed during the run. Retry against the current milestone." >&2
    exit 1
  fi
fi
git fetch --no-tags origin "refs/heads/$TARGET"
remote=$(git ls-remote --heads origin "refs/heads/$branch" | cut -f1)
if [[ "$remote" != "$EXISTING" ]]; then
  echo "Work branch changed during the run. Retry against the latest commit." >&2
  exit 1
fi
if [[ -n "$remote" ]]; then
  git fetch --no-tags origin "$branch"
fi
git switch --detach "$START"
if [[ -s "$result/changes.patch" ]]; then
  git apply --index --binary "$result/changes.patch"
  if ! git diff --cached --quiet -- .github; then
    echo "Agent-generated changes to GitHub automation require a maintainer." >&2
    exit 1
  fi
  if [[ "$MODE" == "issue" ]]; then
    commit_msg="fix: address issue #$ISSUE"
  else
    commit_msg="fix: address review feedback on PR #$THREAD"
  fi
  git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m "$commit_msg"
  git push --force-with-lease="refs/heads/$branch:$EXISTING" origin "HEAD:refs/heads/$branch"
fi
if [[ "$status" == blocked ]]; then
  gh issue comment "$THREAD" --body-file "$result/summary.md"
  exit 0
fi
if [[ "$MODE" == "issue" ]]; then
  pr=$(gh pr list --base "$TARGET" --head "$branch" --json number --jq '.[0].number // empty')
  if [[ -n "$pr" ]]; then
    gh pr comment "$pr" --body-file "$result/summary.md"
  else
    gh pr create --draft --base "$TARGET" --head "$branch" \
      --title "$(cat "$result/pr-title.txt")" --body-file "$result/pr-body.md"
  fi
else
  gh pr comment "$THREAD" --body-file "$result/summary.md"
fi
