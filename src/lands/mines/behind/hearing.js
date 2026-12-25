// What the rings of the mine do to whoever lives behind it. They go by the same clock as everywhere else, so
// one can watch a ring go through the dark where nothing else would show it.

/** The place in the world where something in a layer appears, from where she is now. */
export function appears(it, w, dx = 0, dy = 0) {
  const away = 1 - it.layer.rate
  return { x: it.x + dx + w.hero.x * away, y: it.y + dy + (w.hero.y - 44) * away }
}

/** Seconds since a ring has gone over a place, or a large number. Her feet do not count. */
export function passed(w, x, y, loud = 160) {
  let least = 99
  for (const { x: u, y: v, at, range, wave } of w.waves) {
    if (range < loud) continue
    const far = Math.hypot(x - u, y - v)
    const since = w.time - at - far / wave.law.speed
    if (far < range && since >= 0 && since < least) least = since
  }
  return least
}

/** The voice of the last great stone that has begun to sound since `since`, or null. */
export function great(w, since, range = 480) {
  const one = w.waves.findLast((call) => call.voice && call.range >= range && call.at > since)
  return one ? one.voice : null
}

/** Rings of short dashes round a place, as they are drawn in the mine, for a painter in a layer. */
export function dashes({ d }, color, x, y, radius, apart = 12, wide = 2, flat = 1) {
  if (radius < 2) return
  const many = Math.max(8, Math.round((2 * Math.PI * radius) / apart))
  for (let n = 0; n < many; n++) {
    const a = (n / many) * 2 * Math.PI
    const [c, s] = [Math.cos(a), Math.sin(a)]
    for (const k of [-1.5, 0.5]) d(color, x + radius * c - s * k, y + radius * s * flat + c * k, wide, 1)
  }
}
