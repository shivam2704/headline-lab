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
  const [done, setDone] = useState(0)
  const [counts, setCounts] = useState({})

  async function run() {
    setRunning(true)
    setDone(0)
    setCounts({})
    const batch = 10
    for (let start = 0; start < n; start += batch) {
      const size = Math.min(batch, n - start)
      const res = await Promise.allSettled(
        Array.from({ length: size }, (_, k) => simulateVisitor(start + k)),
      )
      setDone((prev) => prev + size)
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

  const total = Object.values(counts).reduce((sum, v) => sum + v, 0)
  const pct = n > 0 ? Math.min(100, Math.round((done / n) * 100)) : 0

  return (
    <section className="card">
      <div className="card-header">
        <h2>Traffic Simulator</h2>
        <span className="muted">Synthetic exposure + conversion pipeline</span>
      </div>
      <p className="muted" style={{ marginTop: 0 }}>
        Generates synthetic visitors with preset conversion rates (10% control, 16% benefit, 12% urgency)
        so you can populate Flagsmith&apos;s Bayesian experiment results quickly.
      </p>

      <div className="sim-controls">
        <label className="muted">
          Visitors:{' '}
          <input
            type="number"
            min="10"
            max="2000"
            value={n}
            onChange={(e) => setN(Math.max(10, Math.min(2000, +e.target.value || 10)))}
            disabled={running}
          />
        </label>
        <button className="btn btn-primary" onClick={run} disabled={running}>
          {running ? `Simulating (${done}/${n})...` : 'Run Simulation'}
        </button>
      </div>

      {(running || total > 0) && (
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      )}

      {total > 0 && (
        <table className="sim-table">
          <thead>
            <tr>
              <th>Variation</th>
              <th>Exposed Visitors</th>
              <th>Traffic Share</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(counts).map(([variant, count]) => (
              <tr key={variant}>
                <td><code>{variant}</code></td>
                <td>{count}</td>
                <td>{Math.round((count / total) * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="hint">
        After running, run <code>./scripts/results.sh</code> or open the Flagsmith dashboard at{' '}
        <code>http://localhost:8100</code> and click <strong>Refresh results</strong>.
      </div>
    </section>
  )
}
