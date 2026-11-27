import { useState } from 'react'
import { useExperiment, useFlagsmith } from '@flagsmith/flagsmith/react'
import { CONVERSION_EVENT, FLAG, HEADLINES } from './config.js'
import Simulator from './Simulator.jsx'

export default function App({ visitorId }) {
  const flagsmith = useFlagsmith()
  // Records the exposure when rendered. null until flags load.
  const flag = useExperiment(FLAG)
  const [clicked, setClicked] = useState(false)

  const variant = flag?.value ?? 'control'
  const headline = HEADLINES[variant] ?? HEADLINES.control

  function onSignup() {
    flagsmith.trackEvent(CONVERSION_EVENT)
    setClicked(true)
  }

  function onResetVisitor() {
    const nextId = 'visitor_' + crypto.randomUUID()
    localStorage.setItem('visitor_id', nextId)
    window.location.reload()
  }

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <span>HeadlineLab</span>
        </div>
        <span className="track-badge">Toggle Wars · Track 01</span>
      </header>

      <section className="hero">
        <span className="hero-eyebrow">Live Multivariate Experiment</span>
        <h1>{flag ? headline : '\u00A0'}</h1>
        <p className="hero-sub">
          Release with confidence using feature flags, targeted rollouts, and real-time
          Bayesian experimentation powered by Flagsmith.
        </p>
        <div className="cta-row">
          <button
            className={`btn ${clicked ? 'btn-converted' : 'btn-primary'}`}
            onClick={onSignup}
            disabled={!flag || clicked}
          >
            {clicked ? `Converted (${CONVERSION_EVENT} tracked)` : 'Sign up free'}
          </button>
          <button className="btn btn-secondary" onClick={onResetVisitor} disabled={!flag}>
            New Visitor (Re-roll)
          </button>
        </div>
      </section>

      <div className="grid">
        <section className="card">
          <div className="card-header">
            <h2>Experiment Inspector</h2>
            <span className="muted">Evaluated live via Flagsmith SDK</span>
          </div>
          <dl className="meta-list">
            <div className="meta-item">
              <dt className="meta-label">Flag Key</dt>
              <dd className="meta-value"><code>{FLAG}</code></dd>
            </div>
            <div className="meta-item">
              <dt className="meta-label">Assigned Variation</dt>
              <dd className="meta-value"><code>{flag ? variant : 'loading...'}</code></dd>
            </div>
            <div className="meta-item">
              <dt className="meta-label">Conversion Metric</dt>
              <dd className="meta-value"><code>{CONVERSION_EVENT}</code></dd>
            </div>
            <div className="meta-item">
              <dt className="meta-label">Visitor Identity</dt>
              <dd className="meta-value">
                <code className="visitor-id" title={visitorId}>
                  {visitorId.slice(0, 14)}…
                </code>
              </dd>
            </div>
          </dl>
        </section>

        <Simulator />
      </div>
    </main>
  )
}
