import { lakebed } from '../../../trails/regions/lantern-hollow.js'
import { emit } from '../../../lighting/lights.js'
import { ink, peach } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { greatHole } from '../../kit/parts/squares/great-hole.js'
import * as art from '../../kit/parts/rides/art.js'
import { speck } from '../../kit/paint/raster.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { afloat, filled, moving } from '../vehicles/barrel.js'
import { lift } from '../vehicles/shaft.js'
import { afterwards, birds, ground, landmark, homeOf } from './landmark.js'
import { planks, sounds } from '../bridge.js'
import { water } from './water.js'

// The lake. Something has fallen out of its floor, and the light from below shines up through the water. Nell has tied
// a canvas over it. Whole again it is clear to the bottom, and a boat on a rope goes from under the bridge down
// to the Sunken Wharf.
const R = Math.round
const { wood, iron } = art
const [west, east] = [171, 331]
const [skin, bed] = [260, 304]
/** How deep it is there: its floor is the roof of Lantern Hollow. */
const floor = (x) => R(lakebed(x)) - 12
const middle = 251

// ---- the canvas, and the hole under it

const pulled = 1.4
const cloth = { left: 201, right: 301, top: skin, bottom: 326 }
const canvas = {
  reach: 26,
  sign: { x: 0, y: -26 },
  mark: (it, w) => (w.kept(it) ? null : 'bar'),
  start(it, w) {
    it.off = w.kept(it) || w.on(it.land, homeOf('overflow')) ? Infinity : null
  },
  step(it, w, dt) {
    if (it.off !== null) it.off += dt
    else if (w.on(it.land, homeOf('overflow'))) it.off = 0
  },
  prompt: (it) => (it.off === null ? prompts.pull : null),
  use(it, w) {
    if (it.off !== null) return null
    it.off = 0
    w.keep(it)
    w.noise('slide', it.x, it.y)
    w.call('splash', middle + 30, skin + 20, it, 160)
    return 'operate'
  },
  paint(it, b, w) {
    const { left, right, top, bottom } = cloth
    const at = edge(it, w)
    const wide = Math.min(right - left, east + 6 - at)
    const tied = it.off === null || it.off < pulled
    if (tied) {
      // Only its upper hand of cloth is seen. Below that it is a darker place in the water with a fold or two.
      for (let x = 0; x < wide; x += 2) {
        const fold = Math.sin(x * 0.21) + Math.sin(x * 0.083 + 2)
        const sag = R(3 * Math.sin((x / (right - left)) * Math.PI))
        b.d('#22294a', at + x, top + sag, 2, bottom - top - sag)
        b.d(fold > 0.9 ? '#46486a' : fold > -0.5 ? '#3a3d5e' : '#303452', at + x, top + sag, 2, 11)
        b.d('#6d6d8c', at + x, top + sag, 2, 1)
        if (fold > 1.2) b.d('#2b3154', at + x, top + sag + 11, 2, 26)
      }
      for (let x = 4; x < wide - 4; x += 9) b.d('#94404f', at + x, top + 6, 4, 1)
      for (const x of [2, 32, 64, 94]) if (x < wide + 2) float(b, at + x, top + 4 + bob(w, x))
      // To the right of the middle, where whoever stands on the bridge has her mirror image.
      if (it.off === null) board(b, at + 79, top + 3 + bob(w, 79))
      art.cord(b, at + wide, top + 4, 340, 246, 3)
    } else roll(b, 334, 252)
  },
}
/** How far to the right the left edge of the cloth has been pulled. */
function edge(it, w) {
  const u = it.off === null ? 0 : Math.min(1, it.off / pulled)
  return R(cloth.left + (w.reduced ? R(u) : u * u * (3 - 2 * u)) * (east + 4 - cloth.left))
}
const bob = (w, n) => (w.reduced ? 0 : R(Math.sin(w.time * 1.3 + n) * 0.8))

function float(b, x, y) {
  b.d(ink, x - 6, y - 7, 13, 16)
  b.d(wood.dark, x - 5, y - 6, 11, 14)
  b.d(wood.face, x - 5, y - 6, 7, 14)
  b.d(peach, x - 5, y - 6, 9, 1)
  for (const v of [-3, 4]) b.d(iron.face, x - 5, y + v, 11, 2)
}
// It hangs over the edge of the bank in a bundle.
function roll(b, x, y) {
  b.d(ink, x - 6, y, 13, 34)
  b.d('#574f6a', x - 5, y + 1, 11, 32)
  b.d('#6f6680', x - 5, y + 1, 7, 32)
  b.d('#8a7f96', x - 4, y + 1, 2, 32)
  for (const v of [6, 24]) b.d('#c8434f', x - 6, y + v, 13, 2)
}
// Her board is nailed across two of the barrels.
function board(b, x, y) {
  b.d(ink, x - 20, y - 1, 41, 20)
  b.d(wood.dark, x - 19, y, 39, 18)
  b.d(wood.deep, x - 19, y + 9, 39, 1)
  b.d(wood.face, x - 19, y, 39, 1)
  for (const [n, line] of signs.canvas.split('\n').entries())
    write(b, line, x, y + 2 + n * 8, { font: 'small', align: 'center', color: '#e0b48c' })
}

// Of the hole only what lies in the water is seen: the bridge hangs before it.
const plain = greatHole({ art: 'overflow' })
const hole = {
  ...plain,
  kind: {
    ...plain.kind,
    paint(it, b, w, t) {
      const { ctx } = b
      const cover = it.land.things.find((one) => one.kind === canvas)
      const seen = it.filled ? 110 : edge(cover, w) - 200
      if (seen < 2) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(200, skin - 1, Math.min(110, seen), 80)
      ctx.clip()
      plain.kind.paint(it, b, w, t)
      ctx.restore()
      if (it.filled) return
      const drift = w.reduced ? 0 : t
      for (let n = 0; n < 6; n++) {
        const x = 213 + n * 13
        b.d(water.light, x + R(2 * Math.sin(drift + n)), skin + (n % 2), 8, 1)
      }
      emit(ctx, middle, skin + 20, 110, '#9fdcff', 0.5)
    },
  },
}

// ---- the lake as it was meant

const lake = landmark('overflow', {
  mend(it, w) {
    it.nextPlank = 0
    w.noise('water', middle, skin, { size: 1.6 })
  },
  step(it, w) {
    if (it.nextPlank < planks.length && w.time - it.at >= 0.35 + it.nextPlank * 0.19) {
      sounds(w, planks[it.nextPlank], { by: it })
      it.nextPlank++
    }
  },
  x: middle,
  y: bed,
  w: 180,
  h: 60,
  whole: {
    paint(it, b, w, t, age) {
      const { ctx } = b
      const clear = Math.min(1, age / 3)
      const flow = w.reduced ? 0 : t
      const alpha = ctx.globalAlpha
      ctx.globalAlpha = alpha * 0.34 * clear
      for (let x = west; x < east; x += 2) b.d(water.face, x, skin + 6, 2, floor(x) - skin - 6)
      ctx.globalAlpha = alpha * clear
      // Down there: pale stones, weed that leans with the water, and those who live between it.
      for (let x = west + 2, n = 0; x < east - 6; n++, x += 7 + R(speck(n, 2) * 5)) {
        const r = 2 + R(speck(n, 3) * 3)
        const y = floor(x + 3)
        b.d(n % 3 ? '#4f7f93' : '#7fb0b4', x, y - r, 5 + r, r)
        b.d('#a5d6cf', x + 1, y - r, 2 + r, 1)
        if (n % 3) continue
        const high = 11 + R(speck(n, 5) * 14)
        for (let v = 0; v < high; v++)
          b.d(
            v % 4 ? '#3f8f76' : '#7fc79a',
            x + 3 + R(Math.sin(v * 0.3 + flow * 0.9 + n) * (v / 9)),
            y - v,
            2,
            1,
          )
      }
      for (let n = 0; n < 5; n++) {
        const span = east - west - 24
        const p = (flow * (5 + n * 2) + n * 53) % (2 * span)
        const way = p < span ? 1 : -1
        const x = R(west + 12 + (p < span ? p : 2 * span - p))
        const y = skin + 14 + n * 6 + R(Math.sin(flow + n * 2))
        b.d(n % 2 ? '#ed965b' : '#e6dfb4', x - 3, y, 7, 3)
        b.d(n % 2 ? '#c8614f' : '#a8a890', x - way * 5, y - 1 + (R(flow * 5) % 2), 2, 4)
        b.d(ink, x + way * 2, y, 1, 1)
      }
      ctx.globalAlpha = alpha
      emit(ctx, middle, bed - 12, 90, '#8fe6dc', 0.3 * clear)
    },
  },
})

// ---- the boat

const inside = art.sprite(52, 22, (b) => {
  for (let u = 2; u < 50; u++) {
    const top = 9 - R(8 * (Math.abs(u - 25.5) / 25) ** 3)
    b.d(ink, u, top, 1, 9)
    b.d(wood.deep, u, top + 1, 1, 8)
  }
  b.d(ink, 15, 9, 13, 4)
  b.d(wood.light, 16, 10, 11, 2)
})
const outside = art.sprite(52, 22, (b) => {
  for (let u = 1; u < 51; u++) {
    const k = Math.abs(u - 25.5) / 25
    const [top, foot] = [11 - R(8 * k ** 3), 21 - R(9 * k ** 4)]
    b.d(ink, u, top - 1, 1, foot - top + 2)
    b.d(wood.dark, u, top, 1, foot - top)
    b.d(wood.face, u, top, 1, R((foot - top) * 0.6))
    b.d(peach, u, top, 1, 1)
    b.d('#c8434f', u, top + 2, 1, 1)
  }
})

// Where it lies under the bridge it lies deeper than the planks she steps off.
const sunk = (it) => Math.max(0, 1 - it.s / 60) * 24
const quay = 300
// Under the lake come its bed, the open air of Lantern Hollow and rock again.
const cave = { top: 338, bottom: 462 }
const rock = (x, y) => (y > bed && y < cave.top) || y > cave.bottom

/** Through the cave it goes in a tall wooden trough that hangs from the bed of the lake and stands on the floor. */
function trough(b, from, to) {
  for (let y = Math.max(cave.top - 8, from); y < Math.min(cave.bottom + 10, to); y++) {
    b.d('#1f3f63', quay - 26, y, 52, 1)
    for (const x of [quay - 30, quay + 26]) {
      b.d(ink, x - 1, y, 7, 1)
      b.d(y % 31 ? wood.face : ink, x, y, 5, 1)
      b.d(y % 31 ? wood.light : ink, x, y, 2, 1)
    }
    if (y % 62 < 5) {
      b.d(y % 62 ? iron.face : iron.light, quay - 32, y, 64, 1)
      if (y % 62 === 4) b.d(ink, quay - 32, y + 1, 64, 1)
    }
  }
}

const vessel = lift({
  ...afloat,
  w: 46,
  h: 22,
  word: (_, which) => (which ? prompts.ride : prompts.climbIn),
  seat: { y: 4 },
  step(it, w) {
    afloat.step(it, w)
    it.dy += sunk(it) + (w.reduced ? 0 : Math.sin(w.time * 1.7) * 1.2)
  },
  track(b, it, from, to, w) {
    const { y } = it.ends[0]
    if (from < cave.bottom - y + 10 && to > cave.top - y - 10) trough(b, from + y, to + y)
    filled(b, it, Math.max(from, bed + 10 - y), to, w)
  },
  live(it, b, w, t) {
    moving(b, it, bed + 10 - it.ends[0].y, it.line.length, w, t)
    // The rope it is let down by, as long as it is to be seen from the bridge.
    const [end, x] = [it.ends[1], R(it.x)]
    if (it.y < cave.bottom) {
      b.d('#452b3e', x - 1, it.ends[0].y - 22, 3, R(it.y) - it.ends[0].y + 8)
      b.d('#d48a59', x, it.ends[0].y - 22, 1, R(it.y) - it.ends[0].y + 8)
    }
    art.lamp(b, end.x - 26, end.y - 48)
    emit(b.ctx, end.x - 26, end.y - 40, 56)
  },
  paint: (it, b) => inside(b.ctx, it.x, it.y + 3),
  near(it, b) {
    outside(b.ctx, it.x, it.y + 5)
    for (const u of [-22, -6, 10]) b.d(water.light, it.x + u, R(it.y) + 3, 11, 1)
    b.d(water.dark, it.x - 24, R(it.y) + 4, 48, 2)
  },
})

export const overflow = [
  hole,
  { kind: canvas, id: 'canvas', x: 312, y: ground(312), w: 44, h: 30, free: true },
  lake,
  birds('overflow', middle, 220),
  afterwards('overflow', [
    vessel({
      id: 'lakeboat',
      x: quay,
      y: ground(quay),
      free: true,
      bore: rock,
      to: [
        { x: quay, y: 520, bend: 90 },
        { x: 390, y: 650, bend: 80 },
        { trail: 'Sunken Wharf', x: 476 },
      ],
    }),
  ]),
]
