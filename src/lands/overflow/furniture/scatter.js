import { letters } from '../look/letters.js'

// The heap is loose. Whoever comes down on it throws up a fan of alphabet, and running over it sets a button
// hopping here and there. It all lies down again.
const R = Math.round
const tones = ['#fff3bb', '#ffcc87', '#c9a08a', '#c57351', '#a9a2c0']
const names = [...'abdeghknorstuwxz&'].filter((name) => letters.has(name))
const heap = 4
const pull = 620
const hop = 46

const kind = {
  always: true,
  layer: 2,
  start(it) {
    it.up = []
    it.count = it.ran = 0
    it.aloft = false
  },
  step(it, w, dt) {
    const h = w.hero
    const on = !!h.ground && w.plane.stuffAt(h.x, h.y + 3) === heap
    if (on && it.aloft && h.impact > 170) {
      const many = Math.min(14, R(h.impact / 34))
      for (let n = 0; n < many; n++) toss(it, h, (n / (many - 1) - 0.5) * 2, h.impact / 540)
      w.noise('coin', h.x, h.y, { volume: 0.5, note: -3 })
      w.noise('rubble', h.x, h.y, { volume: 0.4 })
    }
    it.aloft = !h.ground
    if (on) it.ran += Math.abs(h.vx) * dt
    if (it.ran > hop) {
      it.ran = 0
      toss(it, h, -h.dir * 0.4, 0.3)
    }
    for (const one of it.up) {
      one.vy += pull * dt
      one.x += one.vx * dt
      one.y += one.vy * dt
    }
    if (it.up.length) it.up = it.up.filter(({ y, foot, vy }) => vy < 0 || y < foot)
  },
  paint(it, { d }, w) {
    if (w.reduced) return
    for (const { x, y, name, tone, vy } of it.up) {
      if (!name) {
        d('#2b2a4d', x - 3, y - 6, 6, 6)
        d(tone, x - 2, y - 5, 4, vy < 0 ? 4 : 2)
        continue
      }
      // They turn over at the top of their way.
      const rows = letters.get(name)
      const flip = vy > 0
      rows.forEach((row, j) =>
        [...row].forEach((sign, i) => {
          if (sign === '#') d(tone, x + i * 2 - row.length, y - 2 * (flip ? j : rows.length - j), 2, 2)
        }),
      )
    }
  },
}

function toss(it, h, side, force) {
  const n = it.count++
  it.up.push({
    x: h.x + side * 14,
    y: h.y - 2,
    foot: h.y + 4,
    vx: side * (60 + ((n * 37) % 50)) * (0.5 + force),
    vy: -(90 + ((n * 53) % 90)) * (0.4 + force),
    name: n % 3 === 2 ? null : names[(n * 7) % names.length],
    tone: tones[(n * 3) % tones.length],
  })
}

/** Belongs to all of the heap within its size; it stands in the middle of it. */
export const scatter = (place) => ({ kind, free: true, ...place })
