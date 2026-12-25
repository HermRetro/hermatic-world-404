import { ink, peach, cream } from '../../../src/art/brush.js'
import { earth, masonry, timber, plate, backing } from '../../../src/lands/kit/paint/matter.js'
import { fittings, growth } from '../../../src/lands/kit/paint/fittings.js'
import { buried, layered } from '../../../src/lands/kit/paint/sunk.js'
import { decor, still } from '../../../src/lands/kit/paint/decor.js'
import { drift, speck, tint } from '../../../src/lands/kit/paint/raster.js'
import * as far from '../../../src/lands/kit/behind/index.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { gate } from '../../../src/lands/kit/parts/gates/gate.js'
import { sings } from '../../../src/lands/kit/parts/tapes/sings.js'
import { source } from '../../../src/lands/sound/source.js'
import { changed, own, phrases } from '../../../src/lands/sound/phrases.js'

// The dye works, a land that does not exist: the look and the recipes of docs/parts/look-and-sound.md.
// What stands between two rules here stands there as well.

// ---- salt
// A ground of one's own: `up`, `down`, `across` are the pixels to the open above, below and beside.
const salt = {
  soft: true,
  deep: '#1c2440',
  tone(x, y, up, down, across) {
    if (up < 3) return tint(up ? '#d5dcec' : '#fff3bb')
    if (Math.min(up, down, across) > 26) return tint(salt.deep)
    return tint(
      speck(x, y, 5) > 0.97 ? '#8d86a8' : drift(x * 0.04, y * 0.3) > 0.5 ? '#414a72' : '#333b60',
    )
  },
}

// ---- look
// Fired tiles before a wall: `wall` is what `backing` made, `tone(x, y, gap)` the colour of one pixel.
const tiled = (wall, joint) => ({
  tone(x, y, gap) {
    const row = Math.floor((y - 4) / 12)
    const v = y - 4 - row * 12
    const u = (((x + (row % 2) * 10) % 20) + 20) % 20
    return gap > 6 && (v === 0 || u === 0) ? tint(joint) : wall.tone(x, y, gap)
  },
})

// Strips of cloth hung up to dry under a natural roof, one in seven squares.
function washing(b, s, k) {
  if (!s.matter().soft) return
  if (!(s.flags & k.solid) || !s.open(0, 1) || !s.open(0, 2) || !s.open(0, 3)) return
  if (s.is(0, 1, k.air | k.water) || s.chance() > 0.15) return
  const top = s.roof(8) - 2
  const long = 20 + Math.round(s.chance() * 14)
  const [dark, light] = s.chance() < 0.5 ? ['#6d3945', '#a45658'] : ['#26505c', '#3f8a8a']
  b.d(ink, s.x - 6, top, 12, 3)
  b.d(ink, s.x - 5, top + 2, 10, long + 1)
  b.d(dark, s.x - 4, top + 3, 8, long - 1)
  b.d(light, s.x - 4, top + 3, 3, long - 1)
}
washing.along = 4
washing.across = 1

// ---- sunk
// Each draws itself around `x`, `y`, no farther than half of `size` away. `tones` are body, shade, light.
const hoop = (b, { x, y, size, tones: [body, shade, light] }) => {
  b.disk(body, x, y, size / 2)
  b.disk(shade, x, y, size / 2 - 3)
  b.d(light, x - 4, y - Math.round(size / 2) + 1, 8, 1)
  for (const [w, h] of [
    [size - 6, 2],
    [2, size - 6],
  ])
    b.d(body, x - w / 2, y - h / 2, w, h)
}
const crate = (b, { x, y, size, turn, tones: [body, shade, light] }) => {
  const [w, h] = [Math.round(size * 0.8), Math.round(size * (0.4 + 0.3 * turn))]
  b.d(body, x - w / 2, y - h / 2, w, h)
  for (let v = 5; v < h; v += 6) b.d(shade, x - w / 2, y - h / 2 + v, w, 1)
  b.d(light, x - w / 2, y - h / 2, w, 1)
}
const jug = (b, { x, y, size, turn, tones: [body, shade, light] }) => {
  const [w, h] = [Math.round(size * 0.6), Math.round(size * 0.9)]
  const leans = turn < 0.5 ? -1 : 1
  for (let v = 0; v < h; v++) {
    const u = x - w / 2 + Math.round((leans * (v - h / 2)) / 4)
    b.d(v % 9 === 4 ? shade : body, u, y - h / 2 + v, w, 1)
    b.d(light, u, y - h / 2 + v, 1, 1)
  }
}
export const heap = buried({
  things: [hoop, crate, jug],
  often: 0.8,
  stuff: [4],
  tones: ['#241f40', '#1c1833', '#332b52'],
})

// ---- the look
export const look = {
  materials: {
    1: earth({ floor: ['#ffcc87', '#c98446', '#7a4a4e', '#46324a'], deep: '#17142b' }),
    2: masonry({
      face: '#2b4a58',
      light: '#3b6d72',
      rim: '#5fa89c',
      mortar: '#14233a',
      worn: '#243d4d',
      cap: ['#d5f2dc', '#6fb0a5'],
      deep: '#111c33',
    }),
    3: timber(),
    4: earth({ floor: ['#d5f2dc', '#6fb0a5', '#3f5f72', '#2c3f5a'], deep: '#17142b' }),
    5: salt,
    6: plate({ face: '#6d4148', light: '#a5643c', rim: '#ffcc87', seam: '#2a1c33', dark: '#54344a' }),
  },
  back: backing({ tones: ['#17152f', '#1d1a38', '#251f41', '#2d254a'] }),
  backs: {
    tiles: tiled(
      backing({ tones: ['#16203a', '#1a2844', '#1f314e', '#253b58'], grain: 0.5 }),
      '#141c35',
    ),
  },
  passes: [
    fittings(),
    growth({ roots: 0.12, floor: (b, s) => s.chance() < 0.3 && b.tuft(s.x, s.floor(8), 4) }),
    washing,
    heap,
  ],
  // The same rooms after the dye has run out: only what is named here is different.
  pages: { dyed: { back: backing({ tones: ['#2b1733', '#3a1c3c', '#4b2445', '#5c2f4b'] }) } },
}

// ---- 1
// A way along the floor, a way up, and one thing to reach.
const readable = `
########################################
########......############..........####
####................####.............###
###................................#####
##..........................------$-####
##................................$..###
##........-------.................$...##
##................................$...##
##......................###.......$...##
##.....................#####......$...##
##.......####.........#######.....$...##
########################################
########################################
########################################
`

// ---- 2
const table = decor({
  w: 56,
  h: 26,
  layer: -2,
  paint({ d }, w, h) {
    d(ink, 0, 4, w, 7)
    d('#9f514b', 1, 5, w - 2, 5)
    d(peach, 1, 5, w - 2, 1)
    for (const x of [5, w - 10]) {
      d(ink, x, 11, 6, h - 11)
      d('#6d3945', x + 1, 11, 3, h - 11)
    }
    // Two folded cloths on it, the light one in front of the dark wall.
    d(ink, 13, 0, 18, 4)
    d('#c98446', 14, 1, 16, 3)
    d(cream, 14, 1, 16, 1)
  },
})
const vat = decor({
  w: 48,
  h: 34,
  paint({ d }, w, h) {
    d(ink, 0, 2, w, h - 2)
    d('#54344a', 1, 3, w - 2, h - 4)
    d('#8a4d4c', 1, 3, 14, h - 4)
    d(peach, 0, 2, w, 1)
    for (const y of [10, 25]) d(ink, 0, y, w, 2)
    d('#97f5e7', 4, 0, w - 8, 3)
  },
  // Only what is warm (`hot`) lights a wick; `color` is a number, as for `emit`.
  light: { y: -36, radius: 58, color: 0x67e6cf, power: 0.8 },
  live(it, b, w, t) {
    const n = w.reduced ? 1 : Math.floor(t * 2 + it.homeX) % 3
    b.d('#e9fffb', it.x - 12 + n * 10, it.y - 35, 3, 1)
  },
})
const workroom = {
  back: 'tiles',
  map: `
========================================
========================================
=..............l.................l.....=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
........................................
........................................
......t................v.....v..........
========================================
========================================
========================================
`,
  things: {
    t: { kind: table, w: 56, h: 26 },
    v: { kind: vat, w: 48, h: 34 },
    l: { ...lamp({ look: 'bulb', cord: 34 }) },
  },
}

// ---- 3
// The frame covers the hard edge between `.` and `:`. It is as large as the hole and 6 px more on each side.
const frame = (cols, rows) => {
  const [wide, tall] = [cols * 16 + 12, rows * 16 + 12]
  return {
    w: wide,
    h: tall,
    kind: decor({
      w: wide,
      h: tall,
      layer: -3,
      paint({ d }, w, h) {
        const bar = (x, y, u, v) => {
          d(ink, x, y, u, v)
          d('#8a4d4c', x + 1, y + 1, u - 2, v - 2)
          d(peach, x + 1, y + 1, u - 2, 1)
        }
        for (const x of [0, w / 2 - 3, w - 7]) bar(x, 0, 7, h)
        bar(0, 0, w, 7)
        bar(0, h - 8, w, 8)
      },
    }),
  }
}
const window = {
  back: 'tiles',
  map: `
========================================
========================================
=......................................=
=......................................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=......................................=
........................................
........................................
.................w......................
========================================
========================================
========================================
`,
  // The hole is five squares high; its lower edge lies three squares above the foot of the letter's square.
  things: { w: { ...frame(10, 5), dx: 8, dy: -58 } },
}

// ---- 4
const furnace = decor({
  w: 40,
  h: 44,
  paint({ d }, w, h) {
    d(ink, 0, 4, w, h - 4)
    d('#54344a', 1, 5, w - 2, h - 6)
    d(peach, 1, 5, w - 2, 1)
    d(ink, 10, 18, 20, 18)
    d('#c5553f', 11, 19, 18, 16)
    d('#ff994c', 13, 25, 14, 10)
    d(cream, 16, 30, 8, 5)
  },
  light: { y: -16, radius: 84, hot: true },
})
const cellar = {
  dark: 0.85,
  map: `
########################################
########################################
###......#####............######......##
##........................######...l...#
##.....................................#
##.....................................#
........................................
...........................####.........
.....f........###.........######........
########################################
########################################
########################################
`,
  things: { f: { kind: furnace, w: 40, h: 44 }, l: lamp({ look: 'lantern', cord: 16 }) },
}

// ---- 5
const gallery = `
########################################
####::::::::::::::::::::::::::::::######
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
::::::::::::::::::::::::::::::::::::::##
::::::::::::::______________::::::::::##
:::::::::::::::::::::::::::::::::::::::#
::::::::::::::::::::::::::::::::::::::::
########################################
########################################
########################################
`
/** What lies behind the window and the gallery, and who passes before the gallery. */
const country = ({ window, gallery }) => ({
  layers: [
    ...[window, gallery].flatMap(({ name, floor }) => [
      // The far ones are lifted, or their ground hides behind the nearer ones.
      {
        name: name + ' air',
        rooms: name,
        depth: 0.88,
        y: floor - 60,
        art: far.hollow({ air: far.airs.dusk.far }),
      },
      {
        name: name + ' hills',
        rooms: name,
        depth: 0.72,
        y: floor - 80,
        art: far.hills({ air: far.airs.dusk.far, high: 34 }),
      },
    ]),
    {
      name: 'arches',
      rooms: gallery.name,
      depth: 0.5,
      y: gallery.floor - 24,
      art: far.ruins({ air: far.airs.dusk.mid }),
    },
  ],
  front: [
    far.bough({ x: gallery.left + 96, y: gallery.floor - 236 }),
    far.leaves({ rooms: gallery.name, comes: { after: 2, rest: 20 } }),
  ],
})

// ---- 6
const engine = {
  start(it) {
    it.speed = it.turn = 0
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    it.speed += Math.max(-dt / 2, Math.min(dt / 2, goal - it.speed))
    if (!it.speed) return
    // Asked for in every step; it falls silent by itself when nobody asks any more.
    w.hold('motor', {
      id: it.id,
      pitch: 7 * it.speed,
      gain: it.speed,
      x: it.x,
      y: it.y - 20,
      range: 700,
    })
    it.turn += it.speed * dt
    if (it.turn < 1) return
    it.turn -= 1
    w.noise('steam', it.x, it.y - 40, { volume: 0.5 })
    w.puff({ x: it.x + 16, y: it.y - 46, count: 3, colors: ['#8d86a8'], gravity: -30, life: 0.8 })
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [it.x, it.y]
    d(ink, x - 26, y - 14, 52, 14)
    d('#54344a', x - 25, y - 13, 50, 12)
    d(peach, x - 25, y - 13, 50, 1)
    d(ink, x + 13, y - 44, 8, 31)
    d('#8a4d4c', x + 14, y - 43, 3, 30)
    disk(ink, x - 5, y - 25, 16)
    disk('#6d4148', x - 5, y - 25, 14)
    disk('#2a1c33', x - 5, y - 25, 9)
    const a = w.reduced ? 0.6 : it.turn * 2 * Math.PI
    disk(peach, x - 5 + 11 * Math.cos(a), y - 25 + 11 * Math.sin(a), 2)
  },
}
const engines = {
  map: `
########################################
####...................#################
##.........................#############
##...................................###
##....................................##
##....................................##
##....................................##
........................................
........................................
.......l..................e.............
++++++++++++++++++++++++++++++++++++++++
########################################
########################################
`,
  things: {
    l: lever({ sets: 'steam' }),
    e: { kind: engine, when: 'steam', w: 52, h: 46 },
  },
}

// ---- 7
const den = {
  dark: 0.35,
  // `air` is a name from sound/airs.js. The music of the land comes through the wall and has no beat here.
  air: 'den',
  music: { room: 'wall', mix: { beat: 0, run: 0 } },
  map: `
########################################
########################################
########################################
##########......l..........#############
########.....................###########
########.....................###########
########....................############
........................................
........................................
.................t.....s................
########################################
########################################
########################################
`,
  things: {
    l: lamp({ look: 'paper', cord: 20 }),
    t: { kind: table, w: 56, h: 26 },
    // Under the floor somebody snores. Only who sits still hears it, and sees where.
    s: source({ sound: 'snore', every: 4, hidden: true, dy: 34, free: true }),
  },
}

// ---- 8
const bridge = {
  // Whatever has a `box` is wood under her feet unless it says something else.
  steps: 'metal',
  box: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }),
  paint(it, { d }) {
    d(ink, it.x - it.w / 2, it.y - it.h, it.w, it.h)
    d('#5b7590', it.x - it.w / 2, it.y - it.h, it.w, 3)
    d('#a9d3d8', it.x - it.w / 2, it.y - it.h, it.w, 1)
    for (let u = 4; u < it.w; u += 8) d('#2c3654', it.x - it.w / 2 + u, it.y - it.h + 4, 3, it.h - 5)
  },
}
const floors = {
  map: `
########################################
########################################
####................................####
##....................................##
##....................................##
##....................................##
##....................................##
........................................
........................................
........................................
..........................b.............
########%%%%%%%%++++++++...&&&&&&&&&&&&&
########################...&&&&&&&&&&&&&
########################################
`,
  // The bridge spans three squares and lies with its top level with the floor.
  things: { b: { kind: bridge, w: 48, h: 9, dy: 9, free: true } },
}

// ---- 9
const jar = (note) => ({
  kind: {
    prompt: () => 'Tap',
    use(it, w) {
      it.at = w.time
      // It is heard, called out for whoever listens, and shown at its height, all at once.
      w.play(it, note, { name: 'jar', sound: 'glass-note', over: 34 })
      return 'operate'
    },
    paint(it, { d }, w) {
      const lit = w.time - (it.at ?? -9) < 0.5
      const tall = 26 - note * 4
      d(ink, it.x - 8, it.y - tall, 16, tall)
      // Amber before blue tiles. In the green of the tiles nobody would find them.
      d('#a5643c', it.x - 7, it.y - tall + 1, 14, tall - 2)
      d(lit ? cream : '#ffb978', it.x - 6, it.y - tall + 5, 4, tall - 8)
      d(peach, it.x - 7, it.y - tall, 14, 1)
    },
  },
  w: 16,
  h: 26 - note * 4,
})
const jars = {
  back: 'tiles',
  map: `
========================================
========================================
=...............................========
=...............................========
=...............................========
=...............................========
=...............................========
=.......................................
........................................
........a.....b..s..c............g......
========================================
========================================
========================================
`,
  things: {
    a: jar(4),
    b: jar(0),
    c: jar(2),
    // Unseen: it listens for `jar` and sets the name of the song it heard.
    s: sings({ id: 'jars', order: [], to: 'jar', songs: { open: [0, 2, 4] }, keep: true }),
    g: gate({ when: 'open', tall: 3 }),
  },
}

// ---- 10
const knocking = {
  map: `
########################################
########################################
####.....................###############
##.........................#############
##..........................############
##..........................??,,,,######
##..........................??,,,,,#####
............................??,,,,,,####
............................??,,,,,,####
............................??,,k,,,####
########################################
########################################
########################################
`,
  // The sound comes through rock only to somebody who listens: 900 pixels are for that.
  things: { k: source({ sound: 'knock', every: 2.2, hidden: true, range: 900 }) },
}

// ---- 11
const dyed = {
  map: `
########################################
######...............###################
####....................################
###.........................############
##...................................###
##....................................##
##....................................##
........................................
........................................
.................l......................
########################################
########################################
########################################
`,
  // A page needs a map, and a blank one changes nothing: here only the look is another.
  pages: { dyed: [{ at: [0, 0], map: ' ' }] },
  things: { l: lever({ sets: 'dye', style: 'brass' }) },
}
/** Which page shows where: goes into the definition of the land, with `fresh: { dyed: 0 }`. */
const pageOf = ({ left, right, top, bottom }) => ({
  fresh: { dyed: 0 },
  page: (x, y, w, { kept }) =>
    kept.dyed && x >= left && x < right && y >= top && y < bottom ? 'dyed' : 'now',
  step(land, w) {
    const wanted = Number(w.on(land, 'dye'))
    if (land.kept.dyed !== wanted) w.change(land, { dyed: wanted })
  },
})

// ---- 12
const pendulum = {
  layer: -2,
  paint(it, { d, disk, line }, w) {
    // `w.bar` runs from 0 to 1 through every bar of the music, so this never has a pace of its own.
    const u = w.reduced ? 0 : Math.round(16 * Math.sin(w.bar * 2 * Math.PI))
    const top = it.y - it.h
    d(ink, it.x - 14, top, 28, 6)
    d('#8a4d4c', it.x - 13, top + 1, 26, 4)
    d(peach, it.x - 13, top + 1, 26, 1)
    line(ink, it.x - 1, top + 6, it.x + u - 1, it.y - 14, 3)
    line('#c98446', it.x, top + 6, it.x + u, it.y - 14, 1)
    disk(ink, it.x + u, it.y - 9, 9)
    disk('#a5643c', it.x + u, it.y - 9, 8)
    disk(peach, it.x + u - 2, it.y - 11, 3)
  },
}
const band = {
  // A function is asked once a frame. Levels glide by themselves, so 0 and 1 are enough.
  music: (w, land) => ({
    mix: { second: w.on(land, 'strings') ? 1 : 0, beat: w.on(land, 'drum') ? 1 : 0 },
  }),
  map: `
########################################
########################################
####................................####
##................p...................##
##....................................##
##....................................##
##....................................##
##....................................##
........................................
........................................
.........a.................b............
########################################
########################################
########################################
`,
  things: {
    a: lever({ sets: 'strings', style: 'wood' }),
    b: lever({ sets: 'drum', style: 'wood' }),
    // Bolted to the roof: `hang` puts its foot there, `dy` lets it down to its full length.
    p: { kind: pendulum, w: 40, h: 84, hang: true, dy: 84 },
  },
}

// ---- 13
const curtain = {
  shaded: true,
  start(it) {
    it.solid = 1
  },
  step(it, w, dt) {
    // Whoever stands behind it is seen through it.
    const behind = Math.abs(w.hero.x - it.x) < it.w / 2 + 10 && w.hero.y > it.y - 60
    const goal = behind ? 0.35 : 1
    it.solid += Math.max(-dt * 3, Math.min(dt * 3, goal - it.solid))
  },
  near(it, b) {
    const { d } = b
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    d(ink, left - 6, top - 2, it.w + 12, 5)
    d('#8a4d4c', left - 5, top - 1, it.w + 10, 2)
    for (const x of [left - 6, left + it.w + 2]) d(ink, x, top, 4, it.h)
    const before = b.ctx.globalAlpha
    b.ctx.globalAlpha = before * it.solid
    d('#26505c', left, top + 3, it.w, it.h - 16)
    for (let u = 3; u < it.w; u += 11) d('#1b3a4c', left + u, top + 3, 3, it.h - 16)
    d('#3f8a8a', left, top + 3, it.w, 2)
    b.ctx.globalAlpha = before
  },
}
// Under the roof: a little wind, and now and then something settles. The last word says when.
const loft = {
  breath: [700, 1, 0.03],
  small: [
    ['creak', 9, 0.4],
    ['pigeon', 14, 0.5, 'day'],
    ['behind:clock', 41, 0.5],
  ],
  music: 0.8,
}
const drying = {
  air: loft,
  map: `
########################################
########################################
####...............................#####
##....................................##
##....................................##
##....................................##
........................................
........................................
.............c...........c..............
########################################
########################################
########################################
`,
  things: { c: { kind: curtain, w: 60, h: 62 } },
}

// ---- small
const pegs = still(60, 14, ({ d }) => {
  d('#9f514b', 0, 2, 60, 2)
  for (let x = 4; x < 60; x += 12) d(peach, x, 0, 3, 8)
})
/** Goes into `look.life`: three rows of pegs on the wall, wherever they are in sight. */
const life = (ctx) => {
  for (const n of [0, 1, 2]) pegs(ctx, places.Scraps.left + 200 + n * 90, places.Scraps.floor - 60)
}
const post = decor({
  w: 8,
  h: 40,
  paint({ d }, w, h) {
    d(ink, 0, 0, w, h)
    d('#9f514b', 1, 1, 3, h - 2)
    d(peach, 0, 0, w, 1)
  },
})
const flapping = {
  prompt: () => 'Shake',
  use(it, w) {
    // Whoever has `hear` within 300 px gets it. She hears it too, and while she is quiet a ring shows.
    it.call = w.call('flap', it.x, it.y - 20, it, 300)
    return 'operate'
  },
  paint: (it, { d }) => d('#c98446', it.x - 9, it.y - 24, 18, 24),
}
const listening = {
  start: (it) => (it.heard = ''),
  hear(it, w, { name }) {
    it.heard = name
  },
  paint: (it, { d }) => d(it.heard ? cream : '#a5643c', it.x - 7, it.y - 18, 14, 18),
}
const scraps = {
  // Two phrases of its own: steps of the scale by eighths, then the keys under both bars.
  music: { tune: [own({ 0: 0, 4: 2, 8: 4, 12: 2 }, 50, 47), changed(phrases[0], { 4: null })] },
  map: `
########################################
########################################
####................................####
##....................................##
##....................................##
........................................
........................................
.........................@@@@...........
....p......a.......b...@@@@@@@@.........
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
########################################
########################################
`,
  things: {
    p: { kind: post, w: 8, h: 40 },
    a: { kind: flapping, w: 18, h: 24 },
    b: { kind: listening, w: 14, h: 18 },
  },
}
// ---- below
const below = {
  materials: { 4: layered(earth({ deep: '#17142b' }), { seam: '#241f40', bed: '#1c1833' }) },
  map: `
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&.....l........&&&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
`,
  things: { l: lamp() },
}
// ----

/** Every recipe by its name: a room of twenty rows, those that are missing filled up with rock above. */
const plans = {
  'A room one can read': { map: readable },
  'A workroom': workroom,
  'A window': window,
  'A cellar': cellar,
  'A gallery': { map: gallery },
  'An engine': engines,
  'A den': den,
  'Floors that sound': floors,
  'Three jars': jars,
  'A knock behind the wall': knocking,
  'A dyed wall': dyed,
  'The band comes back': band,
  'Cloth before her': drying,
  Scraps: scraps,
  'Things in the rock': below,
}
const across = 5
const [x0, y0] = [16000, 6404]
/** Where the room of a recipe lies in the world. `floor` is the height of the first of its last three rows. */
export const places = Object.fromEntries(
  Object.keys(plans).map((name, n) => {
    const left = x0 + (n % across) * 640
    const top = y0 + Math.floor(n / across) * 320
    return [name, { name, left, top, right: left + 640, bottom: top + 320, floor: top + 17 * 16 }]
  }),
)
const filled = (map) => {
  const rows = map.trim().split('\n')
  return [...Array(20 - rows.length).fill('#'.repeat(40)), ...rows].join('\n')
}
const rooms = Object.entries(plans).map(([name, { map, ...more }], n) => ({
  at: [n % across, Math.floor(n / across)],
  name,
  map: filled(map),
  ...more,
}))

export default far.withBackdrop(
  {
    id: 'guide-look-and-sound',
    at: [x0, y0],
    look: { ...look, life },
    rooms,
    // The hands of the waterworks, the small sounds of a machine hall, and floors that sound like these.
    sound: { like: 'waterworks', air: 'works', steps: { 1: 'dirt', 2: 'stone', 4: 'mud', 6: 'metal' } },
    ...pageOf(places['A dyed wall']),
  },
  country({ window: places['A window'], gallery: places['A gallery'] }),
)
