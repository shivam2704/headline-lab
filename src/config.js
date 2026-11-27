const env = import.meta.env

export const FLAG = 'hero_headline'
export const CONVERSION_EVENT = 'signup_click'

export function flagsmithOptions(extra = {}) {
  const opts = {
    environmentID: env.VITE_FLAGSMITH_ENV_ID,
    enableEvents: true,
    ...extra,
  }
  if (env.VITE_FLAGSMITH_API) opts.api = env.VITE_FLAGSMITH_API
  if (env.VITE_FLAGSMITH_EVENTS_API) {
    opts.eventProcessorConfig = { eventsApiUrl: env.VITE_FLAGSMITH_EVENTS_API }
  }
  return opts
}

// Variation values the flag can hold. 'control' is the flag's own value.
export const HEADLINES = {
  control: 'Ship features faster.',
  benefit: 'Cut your release time in half.',
  urgency: 'Stop shipping blind. Start today.',
}
