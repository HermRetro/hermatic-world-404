// What the drawings of the small things have in common.
export const S = Math.sin
export const R = Math.round
export const says = (word) => () => word
/** 0 to 1 and back again. */
export const swell = (u) => (u === null ? 0 : S(u * Math.PI))
export const shake = (u, n = 5, far = 2) => (u === null ? 0 : R(far * (1 - u) * S(u * n * 2 * Math.PI)))
/** Dust that has waited for somebody. */
export const puff = (w, x, y, more) =>
  w.puff({
    x,
    y,
    vy: -16,
    spread: 26,
    wide: 8,
    count: 8,
    gravity: 24,
    colors: ['#e8cf98', '#fff3bb', '#a08263'],
    ...more,
  })
/** What rises in the sea when something is startled there. */
export const bubbles = (w, x, y, more) =>
  w.puff({
    x,
    y,
    vy: -46,
    spread: 16,
    wide: 6,
    count: 8,
    gravity: -26,
    life: 1.6,
    size: 2,
    colors: ['#d5f2dc', '#5fb3ae', '#b7e3d0'],
    ...more,
  })
