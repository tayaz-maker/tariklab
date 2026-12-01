#!/bin/bash
# Merge a pull request and release it, with every gate the repository asks for.
#
#   scripts/social-engine/ship.sh <pr-number> <head-sha>
#
# 1. squash-merges as soon as the required checks allow it (keeps trying; never bypasses them)
# 2. waits until every push workflow on the merge commit has finished and passed
# 3. dispatches cloudflare-production.yml for exactly that commit
# 4. waits for both "production" jobs and prints their result
#
# Needs an authenticated `gh`. One release at a time: the production workflow refuses a commit that is no
# longer the head of main, so do not merge a second pull request while this is running. To put two pieces of
# work out together, stop this script after "merged", open the second pull request, and run the script for that.
cd "$(dirname "$0")/../.."
N=$1; H=$2; R=tayaz-maker/tariklab
for i in $(seq 1 120); do
  m=$(gh api repos/$R/pulls/$N --jq '[.merged,.merge_commit_sha]|@tsv')
  if echo "$m" | grep -q "^true"; then break; fi
  gh api -X PUT repos/$R/pulls/$N/merge -f merge_method=squash -f sha=$H >/dev/null 2>&1
  sleep 15
done
S=$(echo "$m" | cut -f2); echo "merged $S $(date +%H:%M)"
echo "$m" | grep -q "^true" || { echo "MERGE FAILED"; exit 1; }
sleep 60
for i in $(seq 1 200); do
  r=$(gh api "repos/$R/actions/runs?head_sha=$S&event=push&per_page=50" --jq '[.workflow_runs[]|select(.name!="cloudflare-production")|{n:.name,s:.status,c:.conclusion}]|{t:length,run:[.[]|select(.s!="completed")|.n],bad:[.[]|select(.c!=null and .c!="success" and .c!="skipped")|.n]}' | tr -d '\n')
  if echo "$r" | grep -q '"run":\[\]' && ! echo "$r" | grep -q '"t":0'; then break; fi
  sleep 10
done
echo "main $r $(date +%H:%M)"
echo "$r" | grep -q '"bad":\[\]' || { echo "MAIN FAILED"; exit 1; }
gh api -X POST repos/$R/actions/workflows/cloudflare-production.yml/dispatches -f ref=main -f "inputs[expected_sha]=$S" || { echo "DISPATCH FAILED"; exit 1; }
sleep 30
ID=$(gh api "repos/$R/actions/workflows/cloudflare-production.yml/runs?per_page=1" --jq '.workflow_runs[0].id')
for i in $(seq 1 90); do
  p=$(gh api repos/$R/actions/runs/$ID/jobs --paginate --jq '[.jobs[]|select(.name|test("production"))|{n:.name,s:.status,c:.conclusion}]' | tr -d '\n')
  if [ "$p" != "[]" ] && ! echo "$p" | grep -q 'in_progress\|queued\|waiting'; then break; fi
  sleep 10
done
echo "production $p $(date +%H:%M)"
