import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// A round window in the last wall there is. What is outside hangs from above, and the stars are underneath.
const ink = '#0e1530'
const r = 34
const rim = 7
const size = 2 * (r + rim) + 6

let image = null
function drawn() {
  const made = canvas(size, size)
  const b = brush(made.getContext('2d'))
  const mid = size / 2
  const pane = canvas(2 * r, 2 * r)
  const p = brush(pane.getContext('2d'), 77)
  // Dusk lies the wrong way round: the ground is dark and above, the light has sunk to the bottom.
  for (const [tone, from] of /** @type {[string, number][]} */ ([
    ['#183a4e', 0],
    ['#205466', 18],
    ['#2f7f8c', 31],
    ['#245a70', 42],
    ['#1b3a5c', 51],
  ]))
    p.d(tone, 0, from, 2 * r, 2 * r - from)
  for (const [x, long, tone] of /** @type {[number, number, string][]} */ ([
    [8, 24, '#174658'],
    [50, 27, '#174658'],
    [31, 38, '#10283c'],
    [62, 33, '#10283c'],
    [17, 31, '#10283c'],
  ])) {
    p.d(tone, x, 0, 2, long)
    for (let v = 6; v < long; v++) {
      const wide = Math.round((((v - 6) % 8) / 8) * 3 + (long - v) * 0.2)
      p.d(tone, x - wide, v, 2 * wide + 2)
    }
  }
  p.d('#10283c', 0, 0, 2 * r, 8)
  p.d('#5fb7c6', 0, 8, 2 * r, 1)
  for (const [x, y] of [
    [12, 52],
    [23, 60],
    [33, 49],
    [40, 58],
    [52, 54],
    [46, 64],
    [28, 66],
  ])
    p.d('#dff7f4', x, y, 1, 1)
  b.disk(ink, mid, mid, r + rim + 1)
  b.disk('#605878', mid, mid, r + rim)
  b.disk('#a9a2c0', mid - 1, mid - 1, r + rim - 2)
  b.disk('#7d7497', mid, mid, r + rim - 2)
  b.disk(ink, mid, mid, r + 1)
  for (let v = 0; v < 2 * r; v++) {
    const half = Math.round(Math.sqrt(r * r - (v - r + 0.5) ** 2))
    b.ctx.drawImage(pane, r - half, v, 2 * half, 1, mid - half, mid - r + v, 2 * half, 1)
  }
  for (let n = 0; n < 8; n++) {
    const a = ((n + 0.5) * Math.PI) / 4
    const [x, y] = [mid + (r + 4) * Math.cos(a), mid + (r + 4) * Math.sin(a)]
    b.d(ink, x - 1, y - 1, 3, 3)
    b.d('#fff3d6', x - 1, y - 1, 2, 2)
  }
  return made
}

// Out there somebody goes for a walk on what is the ground for him.
const [every, stops, lifts] = [47, 4, 1.1]
const pace = 9

const pane = {
  layer: 1,
  start: (it) => ((it.walk = -8), (it.stood = 0)),
  step(it, w, dt) {
    if (w.reduced) return void ((it.walk = 0), (it.stood = Math.floor(w.time / 12) % 2 ? 2 : 0))
    // In the middle he stops and takes his helmet off to whoever looks in, for as long as they sit there.
    const seated = w.quiet >= 1 && Math.abs(w.hero.x - it.x) < 220 && Math.abs(w.hero.y - it.y) < 170
    if (it.walk >= 0 && it.stood < stops) {
      it.stood = seated ? Math.min(it.stood + dt, stops / 2) : it.stood + dt
      return
    }
    it.walk += dt * pace
    if (it.walk > r + 14 && it.stood) {
      it.stood = 0
      it.walk = -r - 14 - every * pace * 0.6
    }
  },
  paint(it, b) {
    image ??= drawn()
    b.ctx.drawImage(image, Math.round(it.x - size / 2), Math.round(it.y - size / 2))
    diver(it, b)
  },
}

/** He is upside down and sees no reason to think so. */
function diver(it, b) {
  const x = Math.round(it.x + it.walk)
  const inside = (u, v, wide, high, tone) => {
    // Only what is behind the glass.
    for (let j = v; j < v + high; j++) {
      const half = Math.floor(Math.sqrt(Math.max(0, (r - 1) ** 2 - (j - it.y) ** 2)))
      const [from, to] = [Math.max(u, it.x - half), Math.min(u + wide, it.x + half)]
      if (to > from) b.d(tone, from, j, to - from, 1)
    }
  }
  const top = Math.round(it.y) - r + 10
  const swing = it.stood > 0 && it.stood < stops ? 0 : Math.floor(it.walk / 4) % 2
  inside(x - 4 + swing, top, 3, 7, '#c9a08a')
  inside(x + 2 - swing, top, 3, 7, '#c9a08a')
  inside(x - 5, top, 4, 2, '#605878')
  inside(x + 2, top, 4, 2, '#605878')
  inside(x - 5, top + 6, 11, 11, '#c9a08a')
  inside(x - 5, top + 6, 2, 11, '#ffcc87')
  inside(x + 5, top + 8, 3, 6, '#605878')
  const off = Math.round(7 * Math.max(0, Math.min(1, it.stood / lifts, (stops - it.stood) / lifts)))
  if (off > 2) {
    inside(x - 2, top + 17, 5, 5, '#f0b48e')
    inside(x - 2, top + 20, 5, 2, '#3a2c4c')
  }
  inside(x - 5, top + 17 + off, 11, 8, '#d49a5f')
  inside(x - 5, top + 17 + off, 11, 1, '#ffcc87')
  inside(x - 3, top + 19 + off, 7, 4, '#8fd4e0')
}

/** Its place is the middle of the pane. */
export const porthole = (more = {}) => ({ kind: pane, w: size, h: size, free: true, ...more })
