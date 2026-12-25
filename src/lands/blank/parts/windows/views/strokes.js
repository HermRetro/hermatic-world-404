// What several of the small pictures need. Each is 80 by 48 pixels; `u` runs to the right and `v` down.
export const wide = 80
export const tall = 48

/** Flat bands from above to below: `[tone, first row]`. */
export function bands(b, list) {
  list.forEach(([tone, from], n) => b.d(tone, 0, from, wide, (list[n + 1]?.[1] ?? tall) - from))
}

/** Everything below a line that `top(u)` gives, with a lighter edge if there is one. */
export function ridge(b, tone, top, { edge = null, to = tall, from = 0, until = wide } = {}) {
  for (let u = from; u < until; u++) {
    const v = Math.round(top(u))
    b.d(tone, u, v, 1, to - v)
    if (edge) b.d(edge, u, v, 1, 1)
  }
}

export function dots(b, tone, list, w = 1, h = 1) {
  for (const [u, v] of list) b.d(tone, u, v, w, h)
}

/** A circle that is only a line, `thick` pixels wide. */
export function hoop(b, tone, x, y, r, thick = 1) {
  const count = Math.ceil(r * 7)
  for (let n = 0; n < count; n++) {
    const a = (n / count) * Math.PI * 2
    b.d(tone, Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), thick, thick)
  }
}

/** Something that goes past every `every` seconds and takes `takes`: 0 to 1 on its way, or null. */
export const passing = (t, every, takes, since = 0) => {
  const u = ((((t + since) % every) + every) % every) / takes
  return u < 1 ? u : null
}
