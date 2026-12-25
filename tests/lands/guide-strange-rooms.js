import { ink } from '../../src/art/brush.js'
import { alive } from '../../src/lands/kit/screen/alive.js'
import { fogfield, mosaic, snow } from '../../src/lands/kit/screen/effects.js'
import { gate } from '../../src/lands/kit/parts/gates/gate.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { lantern } from '../../src/lands/kit/parts/loads/lantern.js'
import { lamp } from '../../src/lands/kit/parts/lamps/lamp.js'
import { find } from '../../src/lands/kit/parts/finds/find.js'
import { square } from '../../src/lands/kit/parts/squares/square.js'
import { hole } from '../../src/lands/kit/parts/squares/hole.js'
import { big } from '../../src/lands/kit/parts/squares/big.js'
import { keyhole, lensRing, outline, rings } from '../../src/lands/kit/parts/instruments/index.js'
import { bygone } from '../../src/lands/kit/parts/tapes/bygone.js'
import { humming } from '../../src/lands/kit/parts/tapes/humming.js'
import { listener } from '../../src/lands/kit/parts/tapes/listener.js'
import { sings } from '../../src/lands/kit/parts/tapes/sings.js'
import { tape } from '../../src/lands/kit/parts/tapes/tape.js'

// The recipes of docs/parts/strange.md, each a room of forty by twenty with what its land has to do for it.
// benches/guide-strange.js puts them side by side.
export const [left, top] = [72000, 6404]
export const wide = 40

/**
 * A room of forty by twenty from the lines that matter. The last one is row `last`, all below it is rock, and
 * the walls of the first one go on up to the roof.
 */
export function plan(text, last = 16) {
  const lines = text.trim().split('\n')
  const above = lines[0].replace(/[^#]/g, '.')
  const rock = '#'.repeat(lines[0].length)
  return Array.from({ length: 20 }, (_, r) => {
    const n = r - (last + 1 - lines.length)
    return r < 2 || n >= lines.length ? rock : (lines[n] ?? above)
  }).join('\n')
}

// The first square of a recipe's room, counted from the land, and where that room lies.
const col = (n) => wide * n
const roomOf = (n) => ({
  left: left + 640 * n,
  top: top + 320,
  right: left + 640 * n + 640,
  bottom: top + 640,
})

const hidden = {
  map: `
#..............................#########
#..............................?,,,,,###
#..............................?,,,,,###
#..............................?,,,s,###
########################################
`,
  things: { s: find({ id: 'button', look: 'button', way: 'take', name: 'a coat button' }) },
}

const bridge = {
  last: 18,
  map: `
#...n.................................s#
#############..............#############
#############..............#############
#############^^^^^^^^^^^^^^#############
`,
  then: [{ at: [13, 16], map: '--------------' }],
  things: { n: bygone({ walk: 40 }), s: find({ id: 'shell', way: 'take', name: 'a shell' }) },
}

const rising = {
  map: `
#......................................#
#............................###########
#............................###########
#............................###########
#...............m............###########
#............................###########
#....l.............c.........###########
########################################
`,
  pages: { up: [{ at: [12, 14], map: '#################\n#################' }] },
  things: {
    l: lever({ id: 'raise', sets: 'up' }),
    c: crate({ id: 'box' }),
    m: { ...lamp({ look: 'mushroom' }), id: 'glow', page: 'up' },
  },
  land: {
    ground: (land) => (land.state.up = false),
    page: (x, y, w, land) => (land.state.up ? 'up' : 'now'),
    step(land, w) {
      const up = !!w.on(land, 'up')
      if (up !== land.state.up) w.change(land, { up }, { if: 'lift', up: 32 })
    },
  },
}

function crack(land, w) {
  if (!w.on(land, 'cracked') || land.state.cracked) return
  land.state.cracked = w.plane.put(land, { at: [col(3) + 20, 33], map: '....\n....\n....' })
}
const cracked = {
  map: `
#...................####...............#
#...................####...............#
#..................r####..............s#
########################################
`,
  things: {
    r: rings({ id: 'hums', of: 'wall', sets: 'cracked', keep: true, dx: 12 }),
    s: find({ id: 'bolt', way: 'take', name: 'a bolt' }),
  },
  land: { ground: crack, step: crack },
}

const missing = {
  map: `
#.........................##...........#
#........................h##...........#
#.........................##...........#
#......................................#
#......................................#
#.......q..................g..........s#
########################################
`,
  things: {
    q: square({ id: 'brick', from: 'brick', home: 'notch' }),
    h: hole({ id: 'notch', keep: 'mended', dx: 16 }),
    g: gate({ id: 'mended-gate', when: 'mended' }),
    s: find({ id: 'spoon', way: 'take', name: 'a spoon' }),
  },
}

const drawn = {
  map: `
#..............................s.......#
#..........................#############
#..........................#############
#..........................#############
#..........................#############
#........................o.#############
########################################
`,
  things: {
    o: outline({
      id: 'step',
      lines: [[[-24, 0], [-24, -32], [24, -32], [24, 0]]], // prettier-ignore
      ring: [-24, -16],
      solid: [[-24, 24, -32]],
    }),
    s: find({ id: 'stamp', way: 'take', name: 'a stamp' }),
  },
}

const eye = {
  hear(it, w, { name }) {
    if (name === 'beam') w.set(it.land, it.sets, true, true)
  },
  paint(it, b, w) {
    b.d(ink, it.x - 7, it.y - 40, 14, 40)
    b.disk(w.on(it.land, it.sets) ? '#ffcc87' : '#555073', it.x, it.y - 32, 5)
  },
}
const beamed = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#.....l.r..............e....g.........s#
########################################
`,
  things: {
    l: lamp({ look: 'storm' }),
    r: lensRing({ id: 'glass', turns: ['up', 'right'] }),
    e: { kind: eye, id: 'eye', w: 14, h: 40, sets: 'seen' },
    g: gate({ id: 'seen-gate', when: 'seen' }),
    s: find({ id: 'marble', way: 'take', name: 'a marble' }),
  },
}

const wound = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#....k......................g..l.......#
########################################
`,
  things: {
    k: keyhole({ id: 'winder', sets: 'wound', seconds: 5 }),
    g: gate({ id: 'wound-gate', when: (w, it) => w.on(it.land, 'wound') || w.on(it.land, 'stays') }),
    l: lever({ id: 'stay-open', sets: 'stays', keep: true }),
  },
}

const croaked = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#.......f...................d.........s#
########################################
`,
  things: {
    f: humming({ sound: 'croak', form: 'frog', id: 'toad' }),
    d: listener({ id: 'ear', tune: 'croak', form: 'door' }),
    s: find({ id: 'whistle', look: 'bell', way: 'take', name: 'a small bell' }),
  },
}

const bloomed = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#......t.............f......g.........s#
########################################
`,
  things: {
    t: tape({ tune: 'lullaby' }),
    f: listener({ id: 'lily', tune: 'lullaby', sets: 'open' }),
    g: gate({ id: 'open-gate', when: 'open' }),
    s: find({ id: 'feather', way: 'take', name: 'a feather' }),
  },
}

const chord = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#........c..................g.........s#
########################################
`,
  things: {
    c: sings({ id: 'pipes', form: 'pipes', order: [0, 2, 4], songs: { chord: [4, 0, 2] }, keep: true }),
    g: gate({ id: 'chord-gate', when: 'chord' }),
    s: find({ id: 'thimble', way: 'take', name: 'a thimble' }),
  },
}

const blurred = {
  map: `
#...................####...............#
#...................####...............#
#...................####...............#
#......................................#
#......................................#
#.....l...............................s#
########################################
`,
  pages: { coarse: [{ at: [20, 13], map: '####\n####\n####' }] },
  things: { l: lantern({ id: 'light' }), s: find({ id: 'tooth', way: 'take', name: 'a tooth' }) },
  land: {
    ground: (land) => (land.state.sharp = false),
    page: (x, y, w, land) => (land.state.sharp ? 'now' : 'coarse'),
    step(land, w) {
      const sharp = w.lit(land.left + 16 * (col(11) + 20), land.top + 16 * 35) > 0.2
      if (sharp !== land.state.sharp) w.change(land, { sharp })
    },
    screen: () => [mosaic({ coarsest: 16, area: roomOf(11) })],
  },
}

const flown = {
  map: `
#..................................h...#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......b...............................#
########################################
`,
  things: {
    h: hole({ id: 'window', size: 80, dy: 32, when: '!pane-home' }),
    b: big({
      id: 'pane',
      face: (b, w, h) => b.d('#8d5270', 0, 0, w, h),
      gap: [4, 0],
      to: [[left + 16 * (col(12) + 20), top + 16 * 24]],
      home: { x: left + 16 * (col(12) + 35) + 8, y: top + 16 * 26 + 32 },
      sets: 'pane-home',
    }),
  },
}

const fogged = {
  map: `
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#....v......p............p............s#
########################################
`,
  things: {
    v: lever({ id: 'fan', sets: 'fan' }),
    p: lamp({ look: 'storm' }),
    s: find({ id: 'coin', way: 'take', name: 'a coin' }),
  },
  land: {
    ground: (land) => (land.state.sunk = 0),
    step(land, w, dt) {
      const way = w.on(land, 'fan') ? 1 : -1
      land.state.sunk = Math.max(0, Math.min(128, land.state.sunk + way * 40 * dt))
    },
    screen: ({ land }) => [
      fogfield({ sight: 4, full: 9, surface: top + 16 * 28 + land.state.sunk, area: roomOf(13) }),
    ],
  },
}

const beetle = alive(14, 8, ({ d }) => {
  d('#000', 2, 2, 10, 4)
  d('#000', 0, 4, 3, 2)
  for (const x of [3, 6, 9]) d('#000', x, 6, 1, 2)
})
const snowed = {
  map: `
#......................................#
#......................................#
#......................................#
#......................................#
#.................----.................#
#......................................#
#.........k...........................s#
########################################
`,
  things: {
    k: { kind: { paint: (it, { ctx }) => beetle(ctx, it.x, it.y, 1) }, id: 'beetle', w: 14, h: 8 },
    s: find({ id: 'star', way: 'take', name: 'a star' }),
  },
  land: { screen: ({ w }) => [snow({ hush: w.quiet, area: roomOf(14) })] },
}

export const recipes = {
  hidden,
  bridge,
  rising,
  cracked,
  missing,
  drawn,
  beamed,
  wound,
  croaked,
  bloomed,
  chord,
  blurred,
  flown,
  fogged,
  snowed,
}
const names = Object.keys(recipes)
export const rooms = Object.values(recipes).map(({ map, last, land, ...room }, n) => ({
  at: [n, 1],
  map: plan(map, last),
  ...room,
}))
export const own = Object.values(recipes).map((one) => /** @type {any} */ (one).land ?? {})

/** Where a square of a recipe's room lies in the world. */
export const spot = (name, c, r = 15) => ({
  x: left + 640 * names.indexOf(name) + 16 * c + 8,
  y: top + 320 + 16 * (r + 1),
})
