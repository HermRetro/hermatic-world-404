import { look } from '../../../src/lands/burrows/look.js'
import { ink, rose, peach, cream } from '../../../src/art/brush.js'
import { load } from '../../../src/lands/kit/parts/loads/load.js'
import { upended } from '../../../src/lands/kit/parts/loads/side.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { ball } from '../../../src/lands/kit/parts/loads/ball.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { barrel } from '../../../src/lands/kit/parts/loads/barrel.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { plate } from '../../../src/lands/kit/parts/switches/plate.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { mouse } from '../../../src/lands/kit/parts/creatures/mouse.js'

const size = 16

// Water that hangs between two walls, open above and below.
const pond = (cols, rows) => ({
  w: cols * size,
  h: rows * size,
  free: true,
  dx: size / 2,
  kind: {
    pool: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }),
  },
})

/** A plate in the ceiling. */
export function overhead(options) {
  const { kind, ...spec } = plate(options)
  const face = (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - 4, bottom: it.y })
  const paint = (it, b) => upended({ y: it.y, h: 0 }, b, () => kind.paint(it, b))
  return { ...spec, hang: true, kind: { ...kind, box: face, paint } }
}

/**
 * A bough, held at its left end. `lift` is how far its tip is raised; it goes to `goal` with `speed` px/s.
 */
export const bough = ({ cols = 20, lift = 0, speed = 60, slip = 0, side = 'top', ...more }) => ({
  ...more,
  w: cols * size,
  h: 8,
  free: true,
  dx: (cols * size) / 2,
  kind: {
    always: true,
    layer: 1,
    floorAt: { kind: 'wood', slip, side },
    start(it) {
      it.lift = it.goal = lift
      it.speed = speed
      it.heard = []
    },
    floor(it, x) {
      const u = (x - it.x) / it.w + 0.5
      return u < 0 || u > 1 ? null : it.y - it.lift * u * u
    },
    landed: (it, w, body, v) => it.heard.push([body.name, Math.round(v)]),
    step(it, w, dt) {
      const left = it.goal - it.lift
      it.lift += Math.sign(left) * Math.min(Math.abs(left), it.speed * dt)
    },
    paint(it, b) {
      for (let u = 0; u < it.w; u++) {
        const x = it.x - it.w / 2 + u
        const y = Math.round(it.kind.floor(it, x))
        const thick = 9 - Math.round((5 * u) / it.w)
        b.d(ink, x, y - 1, 1, thick + 2)
        b.d('#6d3945', x, y, 1, thick)
        b.d('#9f514b', x, y, 1, 3)
        b.d(peach, x, y)
      }
    },
  },
})

/** A wall that is there while its signal is on, whatever stands in its place. */
const shutter = (cols, rows, { dx = 0, ...more }) => ({
  ...more,
  w: cols * size,
  h: rows * size,
  free: true,
  dx: dx + (cols % 2 ? 0 : size / 2),
  kind: {
    box: (it, w) =>
      w.meets(it)
        ? { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }
        : null,
    paint(it, b, w) {
      if (!w.meets(it)) return
      b.d(ink, it.x - it.w / 2, it.y - it.h, it.w, it.h)
      b.d('#3a3656', it.x - it.w / 2 + 1, it.y - it.h + 1, it.w - 2, it.h - 2)
      b.d(peach, it.x - it.w / 2 + 1, it.y - it.h + 1, it.w - 2)
    },
  },
})

/** Something that writes down what comes down on it and what knocks at it from below. */
const ear = (more) => ({
  w: 48,
  h: 8,
  free: true,
  ...more,
  kind: {
    start: (it) => (it.heard = []),
    box: (it) => [
      { left: it.x - 24, right: it.x, top: it.y - 8, bottom: it.y },
      { left: it.x, right: it.x + 24, top: it.y - 8, bottom: it.y },
    ],
    landed: (it, w, body, speed) => it.heard.push(['landed', body.name, Math.round(speed)]),
    bumped: (it, w, body, speed) => it.heard.push(['bumped', body.name, Math.round(speed)]),
    paint(it, b) {
      b.d(ink, it.x - 24, it.y - 8, 48, 8)
      b.d(rose, it.x - 23, it.y - 7, 46, 4)
      b.d(peach, it.x - 23, it.y - 7, 46)
    },
  },
})

function paintPot({ d }, w, h) {
  d(ink, 2, 0, w - 4, 3)
  d('#c9744c', 3, 0, w - 6, 2)
  d(ink, 0, 3, w, h - 3)
  d('#2b3f74', 1, 3, w - 2, h - 4)
  d('#3f5f9c', 1, 3, 3, h - 4)
  d(cream, 2, 4, 1, 3)
  d(peach, 3, 3, w - 6)
}
export const pot = (more = {}) =>
  load({ name: 'pot', w: 12, h: 10, weight: 0.3, stacks: 3, paint: paintPot, ...more })

function paintCog({ d, disk }) {
  for (const [x, y] of [
    [7, 0],
    [7, 13],
    [0, 7],
    [13, 7],
    [2, 2],
    [11, 2],
    [2, 11],
    [11, 11],
  ])
    d(ink, x - 1, y - 1, 4, 4)
  disk(ink, 8, 8, 7)
  disk('#9b4c40', 8, 8, 6)
  disk('#c9744c', 7, 7, 4)
  d(peach, 5, 2, 6)
  disk(ink, 8, 8, 2)
}
export const cog = (more = {}) => load({ name: 'cog', w: 16, h: 16, paint: paintCog, ...more })

const at = [48000, 9604]

// Everything about loads: what falls upwards, what lies on a bough, what a wall closes on, what goes on top of
// each other, what rolls with her on it, and glass.
export default {
  id: 'loads',
  at,
  look,
  // The slope of the last room is glass.
  grip: (x, y) => (x > at[0] + 160 * size ? { grip: 0, slide: 250 } : undefined),
  rooms: [
    {
      at: [0, 0],
      name: 'The Skin',
      map: `
========================================
========================================
========================================
=...........=.......P.......=..........=
=...........=...............=..........=
=...........=...............=..........=
=...........=...............=..........=
=...........=...............=..........=
=...........=...............=..........=
=...........=...............=..........=
=...........=......w........=..........=
=...........=...............=..........=
=...........=...............=...........
==========..............................
=.t..l....................m.............
=.......................................
=........u............................c.
========================================
========================================
========================================
      `,
      things: {
        t: stone({ id: 'turned', turned: true, hang: true }),
        l: lantern({ id: 'bat-lantern', turned: true, hang: true }),
        P: overhead({ id: 'plate', sets: 'plate', weight: 2 }),
        w: pond(15, 3),
        u: stone({ id: 'upright' }),
        c: cog({ id: 'wheel' }),
        m: lamp({ look: 'storm', free: true, when: 'plate' }),
      },
    },
    {
      at: [1, 0],
      name: 'Boughs',
      map: `
========================================
========================================
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=b.....................................=
=...................s...................
=.......................................
........................................
........................................
............................e.....d.....
========================================
========================================
========================================
      `,
      things: {
        b: bough({ id: 'bough', slip: 60 }),
        s: [],
        e: ear({ id: 'ear', dy: -48 }),
        d: stone({ id: 'dropped' }),
      },
    },
    {
      at: [2, 0],
      name: 'Closing',
      map: `
========================================
========================================
========================================
====================.......=============
====================.......=============
====================.......=============
====================.......=============
====================.......=============
====================.......=============
====================.......=============
====================.......=============
====================.......=============
=..................=.......=...........=
........................................
........................................
........................................
..l...c.g.............f....r............
========================================
========================================
========================================
      `,
      things: {
        l: lever({ id: 'lever', sets: 'wall' }),
        c: crate({ id: 'crate' }),
        g: shutter(4, 3, { id: 'wall', when: 'wall', dx: -24 }),
        f: crate({ id: 'full' }),
        r: shutter(12, 14, { id: 'flood', when: 'flood', dx: -72 }),
      },
    },
    {
      at: [3, 0],
      name: 'Pots and a Ball',
      map: `
========================================
========================================
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=...................................====
=......................................=
........................................
........................................
........................................
.p..q..r.....n.......s..........o.......
===============================#########
===============================#########
===============================#########
      `,
      things: {
        p: pot({ id: 'one' }),
        q: pot({ id: 'two' }),
        r: pot({ id: 'three' }),
        n: pot({ id: 'pots', n: 3 }),
        s: rest({ id: 'pedestal', style: 'pedestal', takes: 'pot', sets: 'pedestal' }),
        o: ball({ id: 'ball' }),
      },
    },
    {
      at: [4, 0],
      name: 'Glass',
      map: `
========================================
========================================
========================================
=......................................=
=......................................=
=......................................=
=..s.b.m...............................=
========]..............................=
=========].............................=
==========]............................=
===========]...........................=
============]..........................=
=============].........................=
==============]........................=
===============]........................
================].......................
=================]......................
========================================
========================================
========================================
      `,
      things: {
        s: stone({ id: 'glass-stone' }),
        b: barrel({ id: 'glass-barrel' }),
        m: mouse({ id: 'mouse' }),
      },
    },
  ],
}

/** Another land right beside it, with a hook that remembers. */
export const far = {
  id: 'loads-far',
  at: [at[0] + 200 * size, at[1]],
  look,
  rooms: [
    {
      at: [0, 0],
      map: `
========================================
========================================
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=..........h......s....................=
........................................
........................................
........c...............p..............=
========================================
========================================
========================================
      `,
      things: {
        h: rest({ id: 'hook', style: 'hook', takes: 'cog', sets: 'hook', keep: true, back: true }),
        s: rest({ id: 'niche', style: 'niche', takes: 'pot', sets: 'niche', keep: true }),
        c: crate({ id: 'native' }),
        p: plate({ id: 'far-plate', sets: 'far-plate' }),
      },
    },
  ],
}
