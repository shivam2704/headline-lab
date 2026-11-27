import { useState } from 'react'
import { createFlagsmithInstance } from '@flagsmith/flagsmith'
import { CONVERSION_EVENT, FLAG, flagsmithOptions } from './config.js'

// Synthetic conversion rates per variation. These are made up, so the
// experiment results demo the pipeline, not a real-world finding.
const RATES = { control: 0.10, benefit: 0.16, urgency: 0.12 }

async function simulateVisitor(i) {
  const fs = createFlagsmithInstance()
  await fs.init(flagsmithOptions({ identity: `sim_${Date.now()}_${i}` }))
  const flag = fs.getExperimentFlag(FLAG) // records exposure
  const variant = flag?.value ?? 'control'
  if (Math.random() < (RATES[variant] ?? RATES.control)) fs.trackEvent(CONVERSION_EVENT)
  await fs.flushEvents()
  return variant
}

export default function Simulator() {
  const [n, setN] = useState(200)
  const [running, setRunning] = useState(false)
  const [counts, setCounts] = useState({})

  async function run() {
    setRunning(true)
    setCounts({})
    const batch = 10
    for (let start = 0; start < n; start += batch) {
      const size = Math.min(batch, n - start)
      const res = await Promise.allSettled(Array.from({ length: size }, (_, k) => simulateVisitor(start + k)))
      setCounts((c) => {
        const next = { ...c }
        for (const r of res) {
          const v = r.status === 'fulfilled' ? r.value : 'error'
          next[v] = (next[v] ?? 0) + 1
        }
        return next
      })
    }
    setRunning(false)
  }

  return (
    <section>
      <h2>Traffic simulator</h2>
      <p>Sends synthetic visitors (exposure + optional conversion) so results fill in quickly.</p>
      <label>
        Visitors:{' '}
        <input type="number" min="10" max="2000" value={n} onChange={(e) => setN(+e.target.value)} />
      </label>{' '}
      <button onClick={run} disabled={running}>{running ? 'Running...' : 'Simulate'}</button>
      <pre>{JSON.stringify(counts, null, 2)}</pre>
    </section>
  )
}
