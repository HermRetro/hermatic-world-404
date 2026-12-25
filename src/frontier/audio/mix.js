import { createSoundscape } from '@hermretro/hermatic-engine/core/soundscape'

// The road, score and nearby sounds all meet here. A straight line up to
// -8 dB, then a rounded shoulder below -2 dB. No release to make the air
// swell after a loud sound. The curve is odd, with an exact zero at rest.
export function limit(sample) {
  const level = Math.abs(sample) * 5
  const over = Math.max(0, level - 0.4)
  return Math.sign(sample) * (Math.min(level, 0.4) + 0.38 * Math.tanh(over / 0.38))
}

// The engine takes its destination from the supplied context. Keep the
// browser's own receiver for the clock, constructors and resume().
export function master(context) {
  const out = context.createWaveShaper()
  out.curve = Float32Array.from({ length: 4097 }, (_, i) => limit(i / 2048 - 1))
  out.connect(context.destination)
  return new Proxy(context, {
    get(target, key) {
      if (key === 'destination') return out
      const value = Reflect.get(target, key, target)
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
}

// The desktop mixer has no final insert. Spend its spare bus gain first,
// then lift individual notes more modestly to leave room for overlaps.
export function mix(context, score) {
  if (context) return createSoundscape({ context, bpm: 82, score })
  const lift = (note) => ({ ...note, gain: Math.min(0.42, (note.gain ?? 0.08) * 1.75) })
  const sound = createSoundscape({
    bpm: 82,
    score: (tick, state, eighth) => score(tick, state, eighth).map(lift),
  })
  return {
    ...sound,
    update: (dt, state) => sound.update(dt, { ...state, volume: 1 }),
    note: (note, where) => sound.note(lift(note), where),
  }
}
