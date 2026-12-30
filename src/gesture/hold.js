// Turns a noisy per-frame gesture label into single, deliberate triggers:
// hold a sign to fire it once, then lower your hand before the next one.
const NEUTRAL_MS = 300 // how long the hand must be away to re-arm
const DROPOUT_MS = 150 // tolerated flicker while holding
const STALL_MS = 500 // a gap this long (hidden tab) cancels the hold

export const initialHold = { armed: true, name: null, since: 0, seen: 0, neutralSince: null, last: 0 }

export function stepHold(prev, name, now, durationFor) {
  const state = { ...prev, last: now }
  const result = (fired = null, progress = 0) => ({ state, fired, progress })

  if (prev.last && now - prev.last > STALL_MS) {
    state.name = null
    state.neutralSince = null
  }

  if (!state.armed) {
    if (name) state.neutralSince = null
    else {
      state.neutralSince ??= now
      if (now - state.neutralSince >= NEUTRAL_MS) state.armed = true
    }
    return result()
  }

  if (!name) {
    if (state.name && now - state.seen <= DROPOUT_MS) {
      return result(null, Math.min((now - state.since) / durationFor(state.name), 0.99))
    }
    state.name = null
    return result()
  }

  if (name !== state.name) {
    state.name = name
    state.since = now
  }
  state.seen = now
  const progress = Math.min((now - state.since) / durationFor(name), 1)
  if (progress < 1) return result(null, progress)

  Object.assign(state, { armed: false, name: null, neutralSince: null })
  return result(name, 1)
}
