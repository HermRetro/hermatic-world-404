// What the small things are painted with: a body, its lit edge and its shaded one.
export const ink = '#0e1530'
export const brass = ['#b98a4e', '#fff3bb', '#7a5a44']
export const red = ['#9f514b', '#ff8a66', '#694459']
export const wood = ['#7a6480', '#c9a08a', '#4d4060']
export const slate = ['#3a3656', '#a9a2c0', '#242644']
export const pale = ['#a9bfd6', '#e4f0f5', '#6f86ad']
export const cream = ['#e4d9c4', '#fff3d6', '#b9a3a0']
export const teal = ['#2f7f97', '#a5f3ee', '#1b3a63']
export const letterTones = ['#ffcc87', '#c9a08a', '#7ea6e6', '#fff3bb', '#9f514b']

export const R = Math.round

/**
 * A thing with an outline, light from above. `x`, `y` is its upper left corner.
 * @param {any} b @param {number} x @param {number} y @param {number} w @param {number} h @param {string[]} tones
 */
export function box({ d }, x, y, w, h, [body, lit, shade]) {
  d(ink, x, y, w, h)
  d(body, x + 1, y + 1, w - 2, h - 2)
  d(shade, x + 1, y + h - 2, w - 2, 1)
  d(lit, x + 1, y + 1, w - 2, 1)
}

/**
 * Something round, light from above left.
 * @param {any} b @param {number} x @param {number} y @param {number} r @param {string[]} tones
 */
export function knob(b, x, y, r, [body, lit]) {
  b.disk(ink, x, y, r + 1)
  b.disk(body, x, y, r)
  if (r > 1) b.d(lit, x - R(r / 2), y - R(r / 2), Math.max(1, r - 1), 1)
}

/** There and back while `u` goes from 0 to 1. */
export const out = (u) => Math.sin(Math.PI * u)
/** To and fro `n` times, less each time. */
export const wobble = (u, n = 3) => Math.sin(u * 2 * Math.PI * n) * (1 - u)
/** 0 before `from`, 1 after `to`, and evenly in between. */
export const part = (u, from, to) => Math.max(0, Math.min(1, (u - from) / (to - from)))
