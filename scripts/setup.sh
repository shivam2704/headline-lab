#!/usr/bin/env bash
# Bootstraps a fresh local Flagsmith (docker/docker-compose.yml, port 8100) with the
# flag, metric and experiment used by HeadlineLab, then writes ../.env.
# Needs: docker compose, curl, python3. Run from the repo root: ./scripts/setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."

B=http://localhost:8100/api/v1
H='Content-Type: application/json'
jget() { python3 -c "import sys,json;print(json.load(sys.stdin)$1)"; }

echo "Starting Flagsmith..."
docker compose -f docker/docker-compose.yml up -d
until curl -sf http://localhost:8100/health/liveness/ >/dev/null; do sleep 3; done

if curl -s http://localhost:8100/version/ | grep -q '"has_users": true'; then
  echo "Flagsmith already has users. Run 'docker compose -f docker/docker-compose.yml down -v' for a clean start." >&2
  exit 1
fi

PW=$(openssl rand -hex 12)
# Liveness can pass before migrations finish, so retry the first write.
TOKEN=""
for _ in $(seq 1 40); do
  TOKEN=$(curl -s -X POST $B/auth/users/ -H "$H" -d "{\"email\":\"admin@example.com\",\"password\":\"$PW\",\"re_password\":\"$PW\",\"first_name\":\"Admin\",\"last_name\":\"Local\",\"superuser\":true}" | python3 -c 'import sys,json
try: print(json.load(sys.stdin).get("key",""))
except Exception: print("")')
  [ -n "$TOKEN" ] && break
  sleep 5
done
[ -n "$TOKEN" ] || { echo "Could not create the admin user" >&2; exit 1; }
A="Authorization: Token $TOKEN"
post() {
  local out; out=$(curl -s -w '\n%{http_code}' -X POST "$B/$1" -H "$H" -H "$A" -d "$2")
  local code=${out##*$'\n'}
  if [ "${code:0:1}" != 2 ]; then echo "POST $1 failed ($code): ${out%$'\n'*} BODY=[$2]" >&2; exit 1; fi
  printf '%s' "${out%$'\n'*}"
}

ORG=$(post organisations/ '{"name":"HeadlineLab"}' | jget '["id"]')
PROJ=$(post projects/ "{\"name\":\"headline-lab\",\"organisation\":$ORG}" | jget '["id"]')
ENVKEY=$(post environments/ "{\"name\":\"Development\",\"project\":$PROJ}" | jget '["api_key"]')

# Warehouse: events are stored in Flagsmith's own database.
post environments/$ENVKEY/warehouse-connections/ '{"warehouse_type":"postgres","config":{"source":"flagsmith_database"}}' >/dev/null

# Multivariate flag. 'control' is the flag value; every variation needs a key.
FID=$(post projects/$PROJ/features/ '{"name":"hero_headline","type":"MULTIVARIATE","initial_value":"control","default_enabled":true}' | jget '["id"]')
OPT=()
for v in benefit urgency; do
  body="{\"feature\":$FID,\"type\":\"unicode\",\"string_value\":\"$v\",\"default_percentage_allocation\":0,\"key\":\"$v\"}"
  id=$(post projects/$PROJ/features/$FID/mv-options/ "$body" | jget '["id"]')
  OPT+=("$id")
done

MID=$(post environments/$ENVKEY/experiment-metrics/ '{"name":"Signup Click","aggregation":"occurrence","direction":"up","definition":{"version":1,"event":"signup_click"}}' | jget '["id"]')
EID=$(post environments/$ENVKEY/experiments/ "{\"feature\":$FID,\"name\":\"Hero headline test\",\"hypothesis\":\"A benefit-led headline lifts signup_click by 20%+ over control within 30 days\",\"metrics\":[{\"metric\":$MID,\"expected_direction\":\"increase\"}],\"experiment_rollout\":{\"enabled\":true,\"rollout_percentage\":100,\"feature_state_value\":{\"type\":\"string\",\"value\":\"control\"},\"multivariate_feature_state_values\":[{\"multivariate_feature_option\":${OPT[0]},\"percentage_allocation\":33},{\"multivariate_feature_option\":${OPT[1]},\"percentage_allocation\":33}]}}" | jget '["id"]')
post environments/$ENVKEY/experiments/$EID/start/ '{}' >/dev/null

cat > .env <<ENV
VITE_FLAGSMITH_ENV_ID=$ENVKEY
VITE_FLAGSMITH_API=http://localhost:8100/api/v1/
VITE_FLAGSMITH_EVENTS_API=http://localhost:8100/api/
ENV
# Admin credentials for the dashboard + results script (gitignored).
cat > flagsmith.env <<ENV
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=$PW
TOKEN=$TOKEN
ENVKEY=$ENVKEY
EXPERIMENT_ID=$EID
ENV
echo "Done. Dashboard: http://localhost:8100 (admin@example.com / see flagsmith.env). Next: npm install && npm run dev"
