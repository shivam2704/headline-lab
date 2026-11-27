# HeadlineLab

Landing page that A/B tests its hero headline with **Flagsmith Experimentation**. Hackathon Track 01.

- **Hypothesis:** a benefit-led headline lifts `signup_click` by 20%+ over the control.
- **Flag:** `hero_headline` (multivariate). Values: `control`, `benefit`, `urgency`. Every variation needs a key.
- **Metric:** `signup_click` (occurrence, higher is better).
- **Code:** `useExperiment` records the exposure, `flagsmith.trackEvent` records the conversion.
- **Simulator:** the in-app button sends synthetic visitors with made-up conversion rates, so results demo the pipeline, not a real finding.

## Setup
1. In Flagsmith (Cloud or self-hosted), connect a warehouse for the environment.
2. Create the flag, metric and experiment (see docs.flagsmith.com/experimentation).
3. `cp .env.example .env` and set `VITE_FLAGSMITH_ENV_ID` to the client-side key.
4. `npm install && npm run dev`
5. Click "Simulate", wait, then press "Refresh results" in the dashboard.

Self-hosted: also set `VITE_FLAGSMITH_API` and `VITE_FLAGSMITH_EVENTS_API` in `.env`.

## Local Flagsmith (what this repo was tested against)
Self-hosted via the official `docker-compose.yml`, ports remapped to 8100/8101 (port 8000 was taken). Experimentation is on by default in the compose file; the environment uses the "Flagsmith database" warehouse. `.env` points at `http://localhost:8100`.
