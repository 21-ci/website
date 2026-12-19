#!/usr/bin/env bash
# Loopback-only local launcher: disposable rt node + demo gateway serving website/dist.
# Usage: website/scripts/local-demo.sh   (build first: VITE_PUBLIC_DEMO_ENABLED=true npm run build)
# Site: http://localhost:4174   Session hosts: http://s<hex>.localhost:4174
set +x
set -euo pipefail
umask 077

HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
WEB=$(dirname "$HERE")
PORT=4174
RT_PUBLIC=18080 RT_CONTROL=18081 RT_METRICS=19090
RT_PID="" GW_PID="" D=""

die() { echo "local-demo: $*" >&2; exit 1; }

cleanup() {
  trap - EXIT INT TERM
  for p in "$GW_PID" "$RT_PID"; do
    [ -n "$p" ] && kill "$p" 2>/dev/null || true
  done
  for p in "$GW_PID" "$RT_PID"; do
    [ -n "$p" ] && wait "$p" 2>/dev/null || true
  done
  case "$D" in /tmp/21cloud-local-demo.*|"${TMPDIR:-/tmp}"/21cloud-local-demo.*) rm -rf -- "$D" ;; esac
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for c in rt node curl jq openssl; do command -v "$c" >/dev/null || die "missing command: $c"; done
[ -f "$WEB/dist/index.html" ] || die "website/dist missing; run: VITE_PUBLIC_DEMO_ENABLED=true npm run build (in website/)"
grep -rlq 'demo-admin' "$WEB/dist/assets" 2>/dev/null || die "dist was built without VITE_PUBLIC_DEMO_ENABLED=true; rebuild it"
[ -f "$WEB/demo/server.mjs" ] || die "demo/server.mjs missing"

for p in $PORT $RT_PUBLIC $RT_CONTROL $RT_METRICS; do
  if lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1; then die "port $p already in use"; fi
done

D=$(mktemp -d "${TMPDIR:-/tmp}/21cloud-local-demo.XXXXXX")
D=${D%/}
chmod 700 "$D"
# unix socket paths are short-limited; keep it under the temp dir only if it fits
SOCK="$D/rt.sock"
[ ${#SOCK} -lt 100 ] || SOCK="/tmp/21cloud-rt.$$.sock"

ROOT=$(openssl rand -hex 24)
MK=$(openssl rand -hex 32)

env -i PATH="$PATH" HOME="$D" DO_NOT_TRACK=1 \
  RT_ROOT_TOKEN="$ROOT" RT_MASTER_KEY="$MK" \
  RT__NODE__DATA_DIR="$D/data" \
  RT__LISTENERS__PUBLIC="127.0.0.1:$RT_PUBLIC" \
  RT__LISTENERS__CONTROL="127.0.0.1:$RT_CONTROL" \
  RT__LISTENERS__METRICS="127.0.0.1:$RT_METRICS" \
  RT__LISTENERS__INTERNAL="unix:$SOCK" \
  RT__SECURITY__REQUIRE_V8_SANDBOX=false \
  rt serve >"$D/rt.log" 2>&1 &
RT_PID=$!

ctl() { # method path [json]; root bearer passed via curl config on stdin, not argv
  local m=$1 p=$2 body=${3:-}
  if [ -n "$body" ]; then
    printf 'header = "authorization: Bearer %s"\n' "$ROOT" | curl -sS -f -K - -X "$m" "http://127.0.0.1:$RT_CONTROL$p" -H 'content-type: application/json' -d "$body"
  else
    printf 'header = "authorization: Bearer %s"\n' "$ROOT" | curl -sS -f -K - -X "$m" "http://127.0.0.1:$RT_CONTROL$p"
  fi
}

ready=0
for _ in $(seq 1 60); do
  kill -0 "$RT_PID" 2>/dev/null || die "rt exited early (see rt.log; not preserved)"
  if curl -s -o /dev/null "http://127.0.0.1:$RT_CONTROL/"; then ready=1; break; fi
  sleep 0.5
done
[ "$ready" = 1 ] || die "rt control API did not come up"

T=$(ctl POST /v1/tenants '{"name":"demo","plan":"free"}' | jq -er '.id // .tenant.id') || die "tenant creation failed"
mk() { ctl POST "/v1/tenants/$T/keys" "$1" | jq -er .secret; }
CTL_KEY=$(mk '{"name":"demo-control","scopes":["services:read","services:write","deploy"]}') || die "control key failed"
INV_KEY=$(mk '{"name":"demo-invoke","scopes":["invoke"]}') || die "invoke key failed"
case "$CTL_KEY$INV_KEY" in *rtk_*rtk_*) ;; *) die "unexpected key format" ;; esac
[ "$CTL_KEY" != "$INV_KEY" ] || die "keys not distinct"

# Gateway gets only scoped keys; root token and master key stay with rt.
env -i PATH="$PATH" HOME="$D" \
  DEMO_DEV_LOCAL=1 \
  DEMO_HOST=127.0.0.1 \
  DEMO_ORIGIN="http://localhost:$PORT" \
  DEMO_PUBLIC_BASE_ORIGIN="http://localhost:$PORT" \
  DEMO_PORT="$PORT" \
  DEMO_DB_PATH="$D/demo.db" \
  DEMO_SEAL_KEY="$(openssl rand -base64 32)" \
  DEMO_GLOBAL_LIMIT=20 DEMO_IP_LIMIT=5 DEMO_CREATE_RATE_LIMIT=10 DEMO_CREATE_RATE_WINDOW_SECONDS=60 \
  DEMO_RUNTIME_CONTROL_ORIGIN="http://127.0.0.1:$RT_CONTROL" \
  DEMO_RUNTIME_INVOKE_ORIGIN="http://127.0.0.1:$RT_PUBLIC" \
  DEMO_RUNTIME_TENANT_ID="$T" \
  DEMO_RUNTIME_TENANT_TOKEN="$CTL_KEY" \
  DEMO_RUNTIME_INVOKE_TOKEN="$INV_KEY" \
  node "$WEB/demo/server.mjs" &
GW_PID=$!
unset ROOT MK CTL_KEY INV_KEY

sleep 1
kill -0 "$GW_PID" 2>/dev/null || die "gateway failed to start"
echo "local-demo: ready at http://localhost:$PORT (session hosts *.localhost:$PORT). Ctrl-C to stop."

# Exit as soon as either process dies.
while kill -0 "$RT_PID" 2>/dev/null && kill -0 "$GW_PID" 2>/dev/null; do sleep 1; done
die "a child process exited"
