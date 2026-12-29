// A small gesture at the start of a conversation, followed by a pause
// for the listener. Keep all of it tied to speech time, not the world clock.
export function reply(g, style) {
  const t = g.reduced ? 1 : g.time - g.speech.began
  const n = Math.floor(t * 5) % 8
  const nod = (t > 0.39 && t < 0.64) || (t > 1.83 && t < 2.04)
  const speaking = t < 1.34 || (t > 1.74 && t < 3.02)
  // Pass through the same low diagonal on the way up and down.
  const act = t >= 0.92 ? 'idle' : t < 0.1 || t >= 0.78 ? 'lift' : style
  return { act, n, seen: true, blink: nod, gaze: nod ? -1 : 0, mouth: speaking && n % 2 === 1 ? 1 : 0 }
}

export function blink(t, seed) {
  const span = 3.5 + Math.abs(seed % 13) * 0.13
  const f = (t + Math.abs(seed) * 0.111) % span
  return f < 0.13 || (seed % 3 === 0 && f > 0.27 && f < 0.38)
}
