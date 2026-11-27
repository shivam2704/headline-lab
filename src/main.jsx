import React from 'react'
import { createRoot } from 'react-dom/client'
import flagsmith from '@flagsmith/flagsmith'
import { FlagsmithProvider } from '@flagsmith/flagsmith/react'
import App from './App.jsx'
import { flagsmithOptions } from './config.js'
import './styles.css'

// Stable anonymous identity: exposures and conversions must share it.
function visitorId() {
  let id = localStorage.getItem('visitor_id')
  if (!id) {
    id = 'visitor_' + crypto.randomUUID()
    localStorage.setItem('visitor_id', id)
  }
  return id
}

const currentVisitorId = visitorId()

createRoot(document.getElementById('root')).render(
  <FlagsmithProvider flagsmith={flagsmith} options={flagsmithOptions({ identity: currentVisitorId })}>
    <App visitorId={currentVisitorId} />
  </FlagsmithProvider>,
)
