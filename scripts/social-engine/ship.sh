#!/bin/bash
# Release a pull request, and do not call it released until the live page serves it.
#
#   scripts/social-engine/ship.sh <pr-number>
#
# 1. keeps the pull request level with main (branch protection asks for it) and waits for its checks; bypasses none of them
# 2. waits until nobody else is releasing and the build machines are fairly quiet
# 3. squash-merges, then watches the "Workers Builds" check on the merge commit: that is what puts the site live. It gives
#    main's own ci, TC and Boardworld runs fifteen minutes (scripts/release-wait.mjs) and refuses the build after that
# 4. compares the live build.json with the one that was merged, then runs cloudflare-production.yml as the acceptance test
#    (which passes on an older build as well: it does not look at this game's files)
#
# exit 0: live | 1: checks failed | 2: conflicts with main | 3: merged, but the build was refused: the next merge whose
# checks finish in time carries it. Needs an authenticated `gh`. Never cancels anybody else's run.
cd "$(dirname "$0")/../.."
N=$1; R=tayaz-maker/tariklab
say() { echo "$(date +%H:%M) $*"; }
q() { gh api "$@" 2>/dev/null; }
head_of() { q repos/$R/pulls/$N --jq '.head.sha'; }
checks() { q "repos/$R/commits/$1/check-runs?per_page=100" --paginate --jq '.check_runs[]|"\(.status) \(.conclusion) \(.name)"' | sort | uniq; }
behind() { q "repos/$R/compare/main...$1" --jq '.behind_by'; }
releasing() { q "repos/$R/actions/workflows/cloudflare-production.yml/runs?per_page=10" --jq '[.workflow_runs[]|select(.status!="completed")]|length'; }
jobs_busy() { # workflow runs of anybody that are queued or running
  local a b; a=$(q "repos/$R/actions/runs?status=in_progress&per_page=100" --jq '.total_count'); b=$(q "repos/$R/actions/runs?status=queued&per_page=100" --jq '.total_count'); echo $((${a:-9} + ${b:-9})); }
live_digest() { curl -s -m 20 "https://www.tariklab.com/games/social-engine/build.json?t=$RANDOM$RANDOM" | grep -o '"sourceDigest": "[a-f0-9]*"'; }
main_digest() { q "repos/$R/contents/public/games/social-engine/build.json?ref=$1" --jq '.content' | base64 -d | grep -o '"sourceDigest": "[a-f0-9]*"'; }
settled() { # main's own workflows are done (or its Cloudflare build has already ended), so that a new merge does not cut anybody off
  local M run; M=$(q repos/$R/commits/main --jq .sha)
  run=$(q "repos/$R/commits/$M/check-runs?per_page=100" --jq '[.check_runs[]|select(.name=="Workers Builds: tariklab")|.status]|first')
  [ "$run" = "completed" ] && return 0
  W="main ${M:0:8}: its Cloudflare build is ${run:-not started}"; return 1
}
i=0; waited=0
while :; do
  i=$((i + 1)); H=$(head_of); [ -z "$H" ] && { sleep 20; continue; }
  st=$(q repos/$R/pulls/$N --jq '.mergeable_state')
  [ "$st" = "dirty" ] && { say "PULL REQUEST CONFLICTS WITH MAIN"; exit 2; }
  if [ "$(behind $H)" != "0" ]; then
    say "main has moved: bringing #$N level"
    gh api -X PUT repos/$R/pulls/$N/update-branch -f expected_head_sha=$H >/dev/null 2>&1 || say "update refused"
    sleep 45; continue
  fi
  c=$(checks $H)
  bad=$(echo "$c" | grep -c "completed failure\|completed cancelled\|completed timed_out"); run=$(echo "$c" | grep -vc "^completed")
  [ "$bad" != "0" ] && { say "CHECKS FAILED on ${H:0:8}"; echo "$c" | grep "failure\|cancelled\|timed_out"; exit 1; }
  if [ "$run" = "0" ] && [ -n "$c" ] && [ "$(echo "$c" | wc -l)" -gt 8 ]; then
    W=""
    if [ "$(releasing)" != "0" ]; then W="somebody is releasing"
    elif settled; then
      b=$(jobs_busy)
      if [ "$b" -le 3 ] || [ $waited -gt 8 ]; then
        say "checks green on ${H:0:8}, $b runs elsewhere: merging #$N"
        if gh api -X PUT repos/$R/pulls/$N/merge -f merge_method=squash -f sha=$H >/tmp/merge-$N.txt 2>&1; then break; fi
        say "merge refused: $(head -c 160 /tmp/merge-$N.txt)"; sleep 20; continue
      fi
      waited=$((waited + 1)); W="green; waiting for the machines to be quieter ($b runs)"
    fi
    [ $((i % 8)) = 1 ] && say "$W"
  else
    [ $((i % 12)) = 1 ] && say "checks still running on ${H:0:8}: $run"
  fi
  sleep 25
done
S=$(q repos/$R/pulls/$N --jq .merge_commit_sha); say "merged $S"
D=$(main_digest $S)
for k in $(seq 1 120); do
  sleep 20
  x=$(q "repos/$R/commits/$S/check-runs?per_page=100" --jq '[.check_runs[]|select(.name=="Workers Builds: tariklab")|"\(.status) \(.conclusion)"]|first')
  [ "${x%% *}" = "completed" ] && break
done
say "Cloudflare build: $x"
L=$(live_digest); say "live has $L, main has $D"
[ "$x" = "completed success" ] || { say "REFUSED: main's checks did not finish in time"; exit 3; }
for k in $(seq 1 20); do [ "$(live_digest)" = "$D" ] && break; sleep 15; done
[ "$(live_digest)" = "$D" ] && say "LIVE: the page serves this build" || say "the page still serves another build"
# main's workflows must all be done before the acceptance run takes its artifact
for k in $(seq 1 120); do
  r=$(q "repos/$R/actions/runs?head_sha=$S&event=push&per_page=50" --jq '[.workflow_runs[]|select(.name!="cloudflare-production")|select(.status!="completed")]|length'); [ "$r" = "0" ] && break; sleep 15; done
[ "$(q repos/$R/commits/main --jq .sha)" = "$S" ] || { say "main moved on; the next release accepts this one too"; exit 0; }
gh api -X POST repos/$R/actions/workflows/cloudflare-production.yml/dispatches -f ref=main -f "inputs[expected_sha]=$S" && sleep 30
ID=$(q "repos/$R/actions/workflows/cloudflare-production.yml/runs?per_page=1" --jq '.workflow_runs[0].id')
for k in $(seq 1 90); do
  p=$(q repos/$R/actions/runs/$ID/jobs --paginate --jq '[.jobs[]|select(.name|test("production"))|"\(.name) \(.status) \(.conclusion)"]|join("; ")')
  [ -n "$p" ] && ! echo "$p" | grep -q 'in_progress\|queued\|waiting' && break; sleep 10; done
say "acceptance: $p"
