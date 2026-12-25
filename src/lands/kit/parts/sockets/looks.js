import { ink, plum, violet, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { still } from '../../paint/decor.js'
import { mouthX, mouthY, currents } from '../../gear/plugs.js'
import { brass, glass } from './tones.js'
import { send } from './flow.js'
import { prompts } from '../../../words.js'

const R = Math.round
const S = Math.sin
const dim = '#242644'

const mouth = [
  '..kkkkk..',
  '.kaabbbk.',
  'kaakkkbbk',
  'kakkkkkbk',
  'kbkskskck',
  'kbkkkkkck',
  'kbbkkkcck',
  '.kbcccck.',
  '..kkkkk..',
]
const tones = { k: ink, a: '#ffcc87', b: brass[1], c: brass[2], s: '#d48a59' }

export function stamp(b, rows, map, x, y) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) if (map[row[i]]) b.d(map[row[i]], x + i, y + j)
}
const brassMouth = still(9, 9, (b) => stamp(b, mouth, tones, 0, 0))

/** The brass ring every plug fits, with a glint in its slots while current is on it. */
export function socketAt(b, it, w) {
  const x = R(mouthX(it))
  const y = R(mouthY(it))
  brassMouth(b.ctx, x + 0.5, y + 5)
  const live = it.charge ?? (it.fed ? (it.heard?.what ?? 'power') : null)
  if (!live) return
  const pulse = w.reduced || S(w.time * 5 + it.x) > -0.4
  const [core, halo] = currents[live]
  b.d(pulse ? core : halo, x - 1, y, 1, 1)
  b.d(pulse ? core : halo, x + 1, y, 1, 1)
  b.d(halo, x, y + 5, 1, 1)
}

function box(b, x, y, w, h, [light, face, shade, dark] = brass) {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(face, x, y, w, h)
  b.d(light, x, y, w, 1)
  b.d(shade, x, y + h - 2, w, 2)
  b.d(shade, x + w - 2, y + 1, 2, h - 1)
  b.d(dark, x + w - 1, y + 2, 1, h - 2)
}
const rivet = (b, x, y) => {
  b.d(brass[3], x, y, 2, 2)
  b.d(cream, x, y, 1, 1)
}

const steel = ['#8d88a8', violet, plum, dim]

// On a short iron post of its own.
const postArt = still(22, 34, (b) => {
  b.d(ink, 4, 30, 14, 4)
  b.d(violet, 5, 30, 12, 1)
  b.d(plum, 5, 31, 12, 2)
  b.d(ink, 8, 16, 6, 15)
  b.d(plum, 9, 16, 4, 14)
  b.d(violet, 9, 16, 1, 14)
  b.d('#8d88a8', 9, 24, 3, 1)
  box(b, 3, 3, 16, 15)
  b.d(peach, 3, 3, 16, 1)
  for (const x of [4, 16]) for (const y of [5, 15]) rivet(b, x, y - 1)
})

// Screwed to the wall, with its wires in a thin tube down to the floor.
const plateArt = still(20, 32, (b) => {
  b.d(ink, 8, 18, 4, 14)
  b.d(brass[2], 9, 18, 2, 14)
  b.d(brass[1], 9, 18, 1, 14)
  b.d(ink, 6, 26, 8, 4)
  b.d(brass[1], 7, 27, 6, 2)
  b.d(peach, 7, 27, 5, 1)
  box(b, 3, 3, 14, 17, steel)
  b.d(ink, 3, 3, 1, 1)
  b.d(ink, 16, 3, 1, 1)
  for (const x of [5, 13]) for (const y of [5, 17]) b.d('#c3bfd6', x, y, 1, 1)
})

// Out of the roof on an iron stem.
const hangArt = still(20, 26, (b) => {
  b.d(ink, 4, 0, 12, 4)
  b.d(plum, 5, 0, 10, 3)
  b.d('#8d88a8', 6, 1, 1, 1)
  b.d('#8d88a8', 13, 1, 1, 1)
  b.d(ink, 7, 3, 6, 7)
  b.d(plum, 8, 3, 4, 7)
  b.d(violet, 8, 3, 1, 7)
  box(b, 3, 8, 14, 13)
  b.d(peach, 3, 8, 14, 1)
  b.d(ink, 5, 22, 10, 2)
  b.d(brass[3], 6, 22, 8, 1)
})

// Only a bolted flange, for the side of something that moves.
const bareArt = still(15, 15, (b) => {
  box(b, 1, 1, 13, 13, steel)
  for (const x of [2, 12]) for (const y of [2, 12]) b.d('#c3bfd6', x, y, 1, 1)
})

// Two glass jars on a tray, joined on top by a copper bow.
const batteryArt = still(40, 46, (b) => {
  b.d(ink, 1, 38, 38, 8)
  b.d('#6d3945', 2, 39, 36, 5)
  b.d('#9f514b', 2, 39, 36, 2)
  b.d(peach, 2, 39, 36, 1)
  b.d(ink, 5, 44, 5, 2)
  b.d(ink, 30, 44, 5, 2)
  for (const x of [4, 25]) {
    b.d(ink, x - 1, 17, 13, 22)
    b.d(glass[2], x, 18, 11, 20)
    b.d('#1c3357', x, 30, 11, 8)
    b.d(glass[1], x, 18, 1, 20)
    b.d(glass[0], x + 1, 20, 1, 9)
    b.d(glass[0], x + 1, 31, 1, 3)
    b.d(brass[3], x + 4, 20, 3, 15)
    b.d(brass[1], x + 4, 20, 1, 15)
    box(b, x - 1, 13, 13, 5)
  }
  b.d(ink, 8, 5, 3, 9)
  b.d(ink, 29, 5, 3, 9)
  b.d(brass[1], 9, 5, 1, 8)
  b.d(brass[1], 30, 5, 1, 8)
  b.d(ink, 9, 3, 22, 3)
  b.d(brass[0], 10, 4, 20, 1)
  b.d(ink, 17, 20, 6, 18)
  box(b, 14, 21, 12, 13)
})

const dynamoArt = still(56, 44, (b) => {
  b.d(ink, 2, 36, 52, 8)
  b.d(plum, 3, 37, 50, 5)
  b.d(violet, 3, 37, 50, 1)
  for (const x of [6, 48]) b.d('#8d88a8', x, 39, 2, 2)
  // The drum, wound with copper, held by two iron cheeks.
  b.d(ink, 23, 10, 28, 27)
  b.d(brass[3], 24, 11, 26, 25)
  for (let x = 25; x < 49; x += 3) {
    b.d(brass[2], x, 12, 2, 23)
    b.d(brass[1], x, 13, 2, 10)
    b.d(brass[0], x, 14, 1, 5)
  }
  for (const x of [22, 47]) box(b, x, 9, 5, 28, steel)
  b.d(ink, 28, 5, 18, 5)
  b.d(brass[2], 29, 6, 16, 4)
  b.d(peach, 29, 6, 16, 1)
  box(b, 30, 16, 15, 14)
})

// The flywheel is drawn at eight angles by plotting its spokes.
const wheels = Array.from({ length: 8 }, (_, n) =>
  still(27, 27, (b) => {
    b.disk(ink, 13, 13, 13)
    b.disk(brass[1], 13, 13, 12)
    b.disk(brass[3], 13, 13, 10)
    b.disk(ink, 13, 13, 9)
    for (let y = -12; y <= 12; y++)
      for (let x = -12; x <= 12; x++)
        if (Math.hypot(x, y) > 11 && Math.hypot(x, y) < 12.4 && y + x * 0.6 < -4)
          b.d(peach, 13 + x, 13 + y)
    for (let k = 0; k < 3; k++) {
      const a = (n / 8 + k) * (Math.PI / 3)
      const dx = Math.cos(a) * 9
      const dy = S(a) * 9
      b.line(brass[2], 13 - dx, 13 - dy, 13 + dx, 13 + dy, 2)
    }
    b.disk(ink, 13, 13, 4)
    b.disk(brass[1], 13, 13, 3)
    b.d(cream, 12, 11, 2, 1)
  }),
)

const tankArt = still(62, 46, (b) => {
  b.d(ink, 4, 40, 8, 6)
  b.d(ink, 50, 40, 8, 6)
  b.d(brass[3], 5, 41, 6, 4)
  b.d(brass[3], 51, 41, 6, 4)
  b.d(ink, 1, 8, 60, 34)
  b.d(brass[3], 2, 9, 58, 32)
  b.d(ink, 5, 12, 40, 26)
  b.d('#16365c', 6, 13, 38, 24)
  b.d('#1f4f74', 6, 13, 38, 9)
  b.d(glass[1], 6, 15, 38, 1)
  b.d('#23344f', 6, 33, 38, 4)
  for (const [x, w] of [
    [8, 6],
    [19, 4],
    [31, 9],
  ])
    b.d('#3d4f6e', x, 33, w, 2)
  // Weed, a pebble or two, and a small flowerpot nobody lives in.
  for (const x of [10, 12, 38]) b.line('#2f8f83', x, 33, x + 1, 25 + (x % 3) * 2)
  b.d(brass[2], 24, 30, 5, 4)
  b.d(brass[1], 23, 29, 7, 1)
  for (const y of [8, 39]) {
    b.d(brass[1], 2, y, 58, 2)
    b.d(peach, 2, y, 58, 1)
  }
  for (const x of [2, 44, 58]) {
    b.d(brass[2], x, 9, 2, 31)
    b.d(brass[0], x, 9, 1, 31)
  }
  b.d(ink, 47, 11, 11, 28)
  b.d(brass[2], 48, 12, 9, 26)
  b.d(brass[1], 48, 12, 9, 5)
  for (const x of [3, 45, 59]) for (const y of [12, 36]) b.d(cream, x - 1, y, 1, 1)
  // A lid that never quite closed.
  b.d(ink, 12, 3, 28, 6)
  b.d(brass[2], 13, 4, 26, 4)
  b.d(peach, 13, 4, 26, 1)
  b.d(ink, 23, 0, 7, 4)
  b.d(brass[1], 24, 1, 5, 2)
})

const bellArt = still(34, 50, (b) => {
  b.d(ink, 9, 45, 16, 5)
  b.d('#6d3945', 10, 46, 14, 3)
  b.d(peach, 10, 46, 14, 1)
  b.d(ink, 14, 24, 6, 22)
  b.d('#6d3945', 15, 24, 4, 22)
  b.d('#9f514b', 15, 24, 1, 22)
  // A board, two gongs, and the little hammer between them.
  b.d(ink, 4, 7, 26, 29)
  b.d('#6d3945', 5, 8, 24, 27)
  b.d('#9f514b', 5, 8, 24, 2)
  b.d(peach, 5, 8, 24, 1)
  b.d('#4b2a3d', 5, 20, 24, 1)
  for (const x of [10, 24]) {
    b.disk(ink, x, 12, 7)
    b.disk(brass[2], x, 12, 6)
    b.disk(brass[1], x, 11, 5, 4)
    b.d(peach, x - 3, 8, 4, 1)
    b.d(cream, x - 3, 9, 2, 1)
    b.d(ink, x, 12, 1, 1)
  }
  b.d(ink, 15, 15, 5, 4)
})

const hornArt = still(38, 54, (b) => {
  b.d(ink, 11, 49, 16, 5)
  b.d(plum, 12, 50, 14, 3)
  b.d(violet, 12, 50, 14, 1)
  b.d(ink, 16, 34, 6, 16)
  b.d(plum, 17, 34, 4, 16)
  b.d(violet, 17, 34, 1, 16)
  box(b, 12, 29, 14, 13)
  // The throat bends up and opens like a morning glory.
  for (let i = 0; i < 24; i++) {
    const u = i / 23
    const wide = R(2 + 13 * u ** 2.4)
    const y = 29 - i
    const x = 19 - R(5 * S(u * 2.4))
    b.d(ink, x - wide - 1, y, 2 * wide + 3, 1)
    b.d(brass[2], x - wide, y, 2 * wide + 1, 1)
    b.d(brass[1], x - wide, y, wide + 1, 1)
    b.d(brass[0], x - wide + 1, y, Math.max(1, wide >> 1), 1)
  }
  b.disk(ink, 15, 6, 16, 5)
  b.disk(peach, 15, 6, 15, 4)
  b.disk(brass[2], 15, 6, 13, 3)
  b.disk('#372946', 15, 7, 9, 2)
})

// A plain picture with a mouth in it.
const plain = (art, w, h, at) => ({
  w,
  h,
  mouth: at,
  paint(it, b, w) {
    art(b.ctx, it.x, it.y)
    socketAt(b, it, w)
  },
})

const eelTones = ['#17304d', '#5fb7a2', '#d9f7c4']
/** @type {Record<string, any>} */
export const looks = {
  post: plain(postArt, 18, 34, [0, -24]),
  plate: plain(plateArt, 18, 30, [0, -21]),
  bare: plain(bareArt, 14, 14, [0, -8]),
  hang: plain((ctx, x, y) => hangArt(ctx, x, y + 26), 18, 22, [0, 14]),

  battery: {
    ...plain(batteryArt, 38, 44, [0, -19]),
    paint(it, b, w) {
      const x = R(it.x)
      const y = R(it.y)
      batteryArt(b.ctx, x, y)
      if (it.live) {
        // Slow bubbles, and a glow that has settled at the bottom of the jars.
        for (const [n, at] of [-14, 7].entries()) {
          b.d('#5fb7a2', x + at, y - 13, 7, 4)
          b.d('#d9f7c4', x + at + 1, y - 13, 4, 1)
          const rise = w.reduced ? 6 : (w.time * 9 + n * 8) % 17
          b.d('#d9f7c4', x + at + 1 + (n ? 0 : 4), y - 11 - rise, 1, 1)
        }
        emit(b.ctx, x, y - 14, 30, undefined, 0.5)
      }
      socketAt(b, it, w)
    },
  },

  generator: {
    ...plain(dynamoArt, 50, 42, [10, -21]),
    step(it, w, dt) {
      it.rate = (it.rate ?? 0) + ((it.live ? 1 : 0) - (it.rate ?? 0)) * Math.min(1, dt * 1.5)
      it.turn += it.rate * dt * (w.reduced ? 2 : 13)
    },
    paint(it, b, w) {
      dynamoArt(b.ctx, it.x, it.y)
      wheels[Math.floor(it.turn) % 8](b.ctx, it.x - 14, it.y - 5)
      socketAt(b, it, w)
    },
  },

  // It dozes when it is left in peace, and then nothing comes out of it.
  eel: {
    ...plain(tankArt, 60, 44, [22, -20]),
    word: prompts.tap,
    tap(it, w) {
      rouse(it, w)
      w.noise('tap', it.x, it.y - 20)
      return 'operate'
    },
    hear: rouse,
    step(it, w, dt) {
      const h = w.hero
      const peace = w.quiet > 0.9 && Math.hypot(h.x - it.x, h.y - it.y) < 130
      it.calm = peace ? (it.calm ?? 0) + dt : 0
      if (it.calm > 1.5) it.dozing = Math.min(1, it.dozing + dt * 0.8)
      it.turn += dt * (1 - it.dozing * 0.8) * (it.charge ? 1 : 0.5)
    },
    paint(it, b, w) {
      tankArt(b.ctx, it.x, it.y)
      eel(it, b, w)
      socketAt(b, it, w)
    },
  },

  bell: {
    ...plain(bellArt, 28, 46, [0, -21]),
    word: prompts.ring,
    tap(it, w) {
      strike(it, w)
      send(it, w, { what: 'sound', name: 'bell', steps: 0 })
      return 'bell'
    },
    // A sound makes it strike once, current keeps it ringing.
    voice: (it, w) => strike(it, w),
    step(it, w) {
      const running = it.hops > 0 && it.hops < Infinity
      if (running && it.fed && w.time - (it.struck ?? -9) > 1.3) strike(it, w)
    },
    paint(it, b, w) {
      bellArt(b.ctx, it.x, it.y)
      const x = R(it.x)
      const y = R(it.y)
      const since = w.time - (it.struck ?? -9)
      const way = since < 0.5 && !w.reduced ? (Math.floor(since * 12) % 2 ? 1 : -1) : 0
      b.line(ink, x, y - 33, x + way * 3, y - 40, 2)
      b.d(peach, x + way * 3 - 1, y - 42, 3, 3)
      socketAt(b, it, w)
    },
  },

  // Whatever is said to one of these comes out of the other.
  horn: {
    ...plain(hornArt, 32, 50, [0, -18]),
    voice(it, w, { name, call: after }) {
      it.spoke = w.time
      w.call(name, it.x - 4, it.y - 48, it, 300, { after })
    },
    paint(it, b, w) {
      hornArt(b.ctx, it.x, it.y)
      const age = w.time - Math.max(it.spoke ?? -9, it.sent.at(-1)?.at ?? -9)
      if (age < 0.7) {
        const n = w.reduced ? 1 : Math.floor(age * 8) % 3
        for (const side of [-1, 1]) {
          const x = R(it.x) - 4 + side * (17 + n * 3)
          b.d(currents.sound[1], x, R(it.y) - 53 - n, 1, 5 + 2 * n)
          b.d(currents.sound[0], x + side, R(it.y) - 52 - n, 1, 3 + 2 * n)
        }
      }
      socketAt(b, it, w)
    },
  },
}

function rouse(it, w) {
  if (it.dozing > 0.5) w.puff({ x: it.x - 6, y: it.y - 24, count: 5, colors: eelTones, gravity: -20 })
  it.dozing = it.calm = 0
}

function strike(it, w) {
  it.struck = w.time
  w.call('bell', it.x, it.y - 38, it, 300)
}

function eel(it, b, w) {
  const x = R(it.x) - 25
  const y = R(it.y) - 33
  const wake = 1 - it.dozing
  const u = it.turn * 0.35
  const way = Math.floor(u) % 2 ? -1 : 1
  const along = way > 0 ? u % 1 : 1 - (u % 1)
  const head = 11 + along * 21
  const beat = w.reduced ? 0 : it.turn * 7
  for (let i = 12; i >= 0; i--) {
    const px = R(x + Math.max(1, Math.min(35, head - way * i * 1.7)))
    const py = R(y + 9 + it.dozing * 9 + 2.6 * wake * S(beat - i * 0.75) + i * 0.08)
    const thick = i > 10 ? 1 : i > 7 ? 2 : 3
    b.d(eelTones[0], px - 1, py - 1, 3, thick + 2)
    b.d(eelTones[1], px, py, 2, thick)
    if (i % 3 === 0 && it.charge && wake > 0.5) b.d(eelTones[2], px, py, 1, 1)
  }
  const hx = R(x + head + way * 2)
  const hy = R(y + 9 + it.dozing * 9 + 2.6 * wake * S(beat))
  b.d(eelTones[1], hx - 1, hy - 1, 4, 4)
  b.d(it.dozing > 0.5 ? eelTones[0] : cream, hx + (way > 0 ? 1 : 0), hy, it.dozing > 0.5 ? 2 : 1, 1)
  if (it.charge && wake > 0.5) emit(b.ctx, x + head, hy, 28, undefined, 0.45)
}
