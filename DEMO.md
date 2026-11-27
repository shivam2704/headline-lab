# HeadlineLab Demo Walkthrough (2–3 Minutes)

Target length: **2:00 – 2:45** (Toggle Wars judging: ~25% weight on demo video).

## 0:00 – 0:20 | The Problem
- **Say:** "Landing page headlines have a huge impact on signups, but teams often ship copy based on guesswork. HeadlineLab solves this by running a real multivariate A/B test on our hero headline using **Flagsmith Experimentation**."
- **Show:** The HeadlineLab landing page (`http://localhost:5173`).

## 0:20 – 1:10 | Live App & Flagsmith Integration
- **Show:** The hero headline, **Experiment Inspector** card, and **Sign up free** button.
- **Do:**
  1. Point out the assigned variation (`control`, `benefit`, or `urgency`) and `visitor_id` in the inspector.
  2. Click **Sign up free** to show `signup_click` conversion tracking.
  3. Click **New Visitor (Re-roll)** once or twice to show Flagsmith assigning a new anonymous visitor to a different variation.
- **Say:** "Every visitor gets a stable anonymous ID. `useExperiment('hero_headline')` evaluates the multivariate flag and records the exposure, and clicking the CTA calls `flagsmith.trackEvent('signup_click')`."

## 1:10 – 1:50 | Traffic Simulation
- **Do:** Scroll to **Traffic Simulator**, keep `200` visitors, and click **Run Simulation**.
- **Say:** "To demonstrate the full statistical pipeline quickly, the simulator sends 200 synthetic visitors through the exact same Flagsmith SDK exposure and conversion calls."

## 1:50 – 2:30 | Flagsmith Dashboard & Bayesian Results
- **Show:** Flagsmith dashboard (`http://localhost:8100`) → **Hero headline test** experiment (or run `./scripts/results.sh` in terminal).
- **Do:** Click **Refresh results** in Flagsmith to show exposures, conversions, lift, and **chance to beat control**.
- **Say:** "Inside Flagsmith, we see exposures and conversions per variation alongside Bayesian lift and win probability—so we can promote the winning headline with real data."
