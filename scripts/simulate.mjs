import { createFlagsmithInstance } from '@flagsmith/flagsmith/isomorphic'
const RATES = { control: 0.10, benefit: 0.16, urgency: 0.12 }
const counts = {}
for (let i = 0; i < +(process.argv[2] || 150); i++) {
  const fs = createFlagsmithInstance()
  await fs.init({ environmentID: process.env.VITE_FLAGSMITH_ENV_ID, api: 'http://localhost:8100/api/v1/', enableEvents: true,
    eventProcessorConfig: { eventsApiUrl: 'http://localhost:8100/api/' }, identity: 'node_sim_' + Date.now() + '_' + i })
  const f = fs.getExperimentFlag('hero_headline')
  const v = f?.value ?? 'control'
  counts[v] = (counts[v] || 0) + 1
  if (Math.random() < (RATES[v] ?? 0.1)) fs.trackEvent('signup_click')
  await fs.flushEvents()
}
console.log(counts)
