import { useState } from 'react'
import { useExperiment, useFlagsmith } from '@flagsmith/flagsmith/react'
import { CONVERSION_EVENT, FLAG, HEADLINES } from './config.js'
import Simulator from './Simulator.jsx'

export default function App() {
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

  return (
    <main style={{ maxWidth: 640, margin: '4rem auto', fontFamily: 'system-ui', padding: '0 1rem' }}>
      <h1>{flag ? headline : ' '}</h1>
      <p>HeadlineLab: a tiny landing page with an A/B test powered by Flagsmith Experimentation.</p>
      <button onClick={onSignup} disabled={!flag || clicked} style={{ padding: '0.7rem 1.4rem', fontSize: '1rem' }}>
        {clicked ? 'Thanks!' : 'Sign up free'}
      </button>
      <p style={{ color: '#666', fontSize: '0.85rem' }}>
        You are seeing variation: <code>{flag ? variant : 'loading'}</code>
      </p>
      <hr style={{ margin: '3rem 0' }} />
      <Simulator />
    </main>
  )
}
