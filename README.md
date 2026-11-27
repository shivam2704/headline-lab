# HeadlineLab

A landing page that A/B tests its own hero headline with **Flagsmith Experimentation**.
Built for the WeMakeDevs *Toggle Wars* hackathon, **Track 01: Test Something Real**.

Flagsmith does the real work here: the flag decides which headline a visitor sees, the SDK records
who saw what and who clicked, and Flagsmith's Bayesian engine tells you which headline wins.

## The experiment

| | |
|---|---|
| **Hypothesis** | A benefit-led headline lifts `signup_click` by 20%+ over the control within 30 days. |
| **Flag** | `hero_headline` (multivariate): `control` "Ship features faster.", `benefit` "Cut your release time in half.", `urgency` "Stop shipping blind. Start today." |
| **Metric** | `signup_click`: occurrence, higher is better. |
| **Rollout** | 100% of visitors, split about evenly across the three variations. |

## How Flagsmith is used

- `src/main.jsx`: `FlagsmithProvider` with `enableEvents: true` and a stable anonymous identity per visitor.
- `src/App.jsx`: `useExperiment('hero_headline')` evaluates the flag and records the **exposure**; `flagsmith.trackEvent('signup_click')` records the **conversion**.
- `scripts/setup.sh`: creates the flag (with variation keys), metric, experiment and warehouse connection through the Flagsmith REST API.
- `scripts/simulate.mjs`: sends synthetic visitors through the same SDK calls.
- `scripts/results.sh`: refreshes and prints results.

## Run it

Needs Docker (with Compose), Node 18+, `curl`, `python3`.

```bash
./scripts/setup.sh     # starts Flagsmith on http://localhost:8100 and creates the experiment, writes .env
npm install
npm run dev            # app on http://localhost:5173
```

- **App:** http://localhost:5173
- **Flagsmith dashboard:** http://localhost:8100 (login `admin@example.com`, password in `flagsmith.env`)

Then open the app and click **Run Simulation** (or run `node scripts/simulate.mjs 300` after `set -a; source .env; set +a`).
Wait a moment, then run `./scripts/results.sh` or open the experiment in the dashboard and press **Refresh results**
(allowed once every 5 minutes).

Port 8100 is used instead of Flagsmith's default 8000 to avoid clashes. To reset: `docker compose -f docker/docker-compose.yml down -v`.

To use Flagsmith Cloud instead, create the same flag, metric and experiment in the dashboard, connect a warehouse,
and put your client-side key in `.env` (see `.env.example`).

## About the numbers

The Simulate button and `scripts/simulate.mjs` generate **synthetic visitors with made-up conversion rates**
(10% control, 16% benefit, 12% urgency). They exist to demonstrate the full pipeline (exposure, conversion,
results) quickly. The lifts and win probabilities they produce are **not a real finding**.
A real run would replace the simulator with real traffic; nothing else changes.

## License

MIT
