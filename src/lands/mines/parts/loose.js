import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { size } from '../../kit/tiles.js'
import { drift, speck } from '../../kit/paint/raster.js'

// Loose rock: solid until the low voice shakes it down. A crack in a zigzag, and dust that keeps trickling.
const R = Math.round
// So long it trembles before it goes, which is long enough to see it and too short to get off it.
const trembles = 0.35

function draw(b, left, top, w, h) {
  const { d } = b
  for (let u = 0; u < w; u += 2)
    for (let v = 0; v < h; v += 2) {
      const n = drift((left + u) * 0.07, (top + v) * 0.09, 31)
      const edge = Math.min(v, h - 2 - v)
      d(
        v < 2 ? '#a9a2c0' : v < 6 ? '#605878' : edge < 4 ? '#262a4c' : n > 0.55 ? '#2d2c4e' : '#1f2344',
        left + u,
        top + v,
        2,
        2,
      )
    }
  // Its blocks no longer sit tight.
  const long = w > h
  const most = long ? w : h
  for (let n = 0; n < most; n++) {
    const zig = Math.abs((n % 22) - 11) - 5
    const at = R((long ? h : w) / 2 + zig * 0.9)
    if (long) {
      d(ink, left + n, top + at, 1, 3)
      d('#605878', left + n, top + at + 3, 1, 1)
    } else {
      d(ink, left + at, top + n, 3, 1)
      d('#605878', left + at + 3, top + n, 1, 1)
    }
  }
  for (let n = 26; n < most - 8; n += 30 + 8 * speck(n, 1, 3)) {
    const at = R(n)
    if (long) b.line(ink, left + at, top, left + at + 5, top + h, 2)
    else b.line(ink, left, top + at, left + w, top + at + 6, 2)
  }
}

// The one slab in the floor that has no crack, no dust and no scratch.
const layers = ['#a9a2c0', '#605878', '#3a3656', '#262a4c', '#1a2140', '#11172f']
const depths = [0, 2, 5, 9, 16, 24]
function smooth({ d }, left, top, w, h) {
  d(ink, left, top, w, h)
  for (const [n, from] of depths.entries()) d(layers[n], left + 1, top + from, w - 2, h - from)
}

// It comes down in pieces, each a little later than the one beside it, and bursts on what lies below.
const gravity = 900
function pieces(it, w) {
  const wide = it.w > it.h
  const many = Math.max(3, R((wide ? it.w : it.h) / 18))
  return Array.from({ length: many }, (_, n) => {
    const u = (n + 0.5) / many - 0.5
    const x = it.x + (wide ? u * it.w : 0)
    const y = it.y - it.h / 2 + (wide ? 0 : u * it.h)
    const below = surfaceFrom(w, x, it.y + 6, 60 * size) ?? it.y + 40 * size
    const side = wide ? 16 : it.w - 4
    return {
      x,
      y,
      w: side + 4 * speck(n, 3, 1),
      h: 18 + 6 * speck(n, 4, 1),
      below,
      late: speck(n, 5, 1) * 0.16,
    }
  })
}
const downOf = (it, w, { late }) => (gravity / 2) * Math.max(0, w.time - it.fell - late) ** 2

function shake(it, w) {
  if (it.fallen || it.shaken) return
  it.shaken = w.time
  w.noise('rubble', it.x, it.y, { volume: 0.7 })
}

function fall(it, w) {
  it.fallen = 1
  it.fell = w.time
  it.pieces = pieces(it, w)
  w.call('crack', it.x, it.y - it.h / 2, it, 260)
  w.puff({
    x: it.x,
    y: it.y - it.h / 2,
    wide: it.w / 2,
    tall: it.h / 2,
    count: 34,
    spread: 60,
    gravity: 320,
    size: 3,
    colors: ['#605878', '#3a3656', '#262a4c'],
  })
}

function land(it, w) {
  for (const one of it.pieces) {
    if (one.y + downOf(it, w, one) < one.below - one.h / 2) continue
    it.pieces = it.pieces.filter((other) => other !== one)
    w.call('thud', one.x, one.below - 4, it, 140)
    w.puff({
      x: one.x,
      y: one.below - 2,
      wide: 9,
      spread: 60,
      vy: -50,
      count: 9,
      gravity: 300,
      size: 2,
      colors: ['#605878', '#3a3656', '#262a4c'],
    })
  }
}

const kind = {
  start(it, w) {
    it.fallen = w.meets(it) ? 1 : 0
    it.shaken = 0
    it.pieces = []
  },
  // The low voice shakes it down, when it gets here.
  hear(it, w, { voice }) {
    if (it.shakes && voice === 'low') shake(it, w)
  },
  box: (it) =>
    it.fallen ? null : { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y },
  mark: (it) => (it.fallen ? null : 'left'),
  step(it, w) {
    if (it.pieces.length) land(it, w)
    if (it.fallen) return
    // What else came loose with it follows, even if no sound has reached it.
    if (!it.shaken && w.meets(it)) it.shaken = w.time + (it.shakes ? 0.5 : 0)
    if (it.shaken && w.time - it.shaken > trembles) {
      fall(it, w)
      if (it.sets) done(w, it)
    } else if (!it.clean && w.ticks % 150 === 0)
      w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 1, vy: 12, gravity: 160, colors: ['#a9a2c0'] })
  },
  paint(it, b, w) {
    if (!it.fallen) {
      const trembling = !w.reduced && it.shaken && w.time > it.shaken
      const aside = trembling ? ((w.ticks >> 2) % 3) - 1 : 0
      const left = R(it.x - it.w / 2) + aside
      const top = it.y - it.h
      ;(it.clean ? smooth : draw)(b, left, top, it.w, it.h)
      if (!it.shakes || !it.shaken || w.time < it.shaken) return
      // Dust shakes out of the split before the two faces part. It
      // catches the same violet as the low stone, even on a still screen.
      const yard = Math.max(it.w,it.h)
      const wide = it.w > it.h
      for(let i=0;i<yard;i+=2) {
        const zig = Math.abs((i % 22) - 11) - 5
        const across = R(Math.min(it.w,it.h)/2 + zig*0.9)
        b.d('#d9b8f2', left+(wide?i:across),top+(wide?across:i),2,2)
      }
      return
    }
    for (const one of it.pieces) {
      const y = R(one.y + downOf(it, w, one) - one.h / 2)
      const [x, wide, tall] = [R(one.x - one.w / 2), R(one.w), R(one.h)]
      b.d(ink, x - 1, y - 1, wide + 2, tall + 2)
      b.d('#262a4c', x, y, wide, tall)
      b.d('#3a3656', x, y, R(wide * 0.6), R(tall * 0.6))
      b.d('#605878', x, y, wide, 2)
      b.d('#a9a2c0', x, y, R(wide * 0.5), 1)
    }
  },
}

/**
 * `wide`, `tall` squares; its square is the lowest one in the middle, or left of the middle. The squares are
 * open in the map. `when` is the signal with which it lies below for good. With `shakes` a low voice brings it
 * down and sets that signal; without, it waits for somebody else to set it.
 * `clean` is for the slab nobody has ever stepped on.
 */
export const loose = ({ when, wide, tall, ...more }) => ({
  kind,
  when,
  sets: more.shakes ? when : undefined,
  w: wide * size,
  h: tall * size,
  dx: wide % 2 ? 0 : size / 2,
  era: 'now',
  free: true,
  ...more,
})
