#!/usr/bin/env bash
# Refresh and print experiment results (refresh is rate-limited to once per 5 min).
set -euo pipefail
cd "$(dirname "$0")/.."; source flagsmith.env
B=http://localhost:8100/api/v1/environments/$ENVKEY/experiments/$EXPERIMENT_ID
curl -s -X POST $B/results/refresh/ -H "Authorization: Token $TOKEN" -H 'Content-Type: application/json' -d '{}' >/dev/null
sleep 5
curl -s $B/results/ -H "Authorization: Token $TOKEN" | python3 -c '
import sys,json
m=json.load(sys.stdin)["results"]["payload"]["metrics"][0]
for k,v in m["variants"].items(): print(f"{k:8} exposed={v[\"n\"]:4} converted={int(v[\"sum\"])}")
for k,v in (m["inference"] or {}).items():
    if v: print(f"{k:8} lift={v[\"lift\"]:+.0%} chance_to_beat_control={v[\"chance_to_win\"]:.0%}")'
