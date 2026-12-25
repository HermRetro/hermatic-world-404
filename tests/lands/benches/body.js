import { look } from '../../../src/lands/burrows/look.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'

const R = Math.round
const S = Math.sin
const ink = '#11172f'
const tones = ['#ffcc87', '#c57351', '#6d3945']

// Paints a floor column by column: an outline, a lit edge, and wood or flesh below it.
function strip(it, b, w, thick, [light, body, dark] = tones) {
  const from = R(it.x - it.w / 2)
  const under = it.kind.floorAt?.side === 'under' || it.under
  for (let x = from; x <= it.x + it.w / 2; x++) {
    const top = it.kind.floor(it, x, w)
    if (top === null) continue
    const deep = R(thick(x))
    const y = under ? R(top) - deep : R(top)
    b.d(ink, x, y - 1, 1, deep + 2)
    b.d(body, x, y, 1, deep)
    b.d(under ? dark : light, x, y)
    if (deep > 3) b.d(under ? light : dark, x, y + deep - 1)
  }
}

// Grown into the wall at its left end. It bends under what weighs on it, and springs back when that is gone.
const bough = {
  start: (it) => Object.assign(it, { sunk: 0, was: 0, springs: false, extra: 0, bumps: [] }),
  floor: (it, x) => {
    const u = (x - it.x + it.w / 2) / it.w
    return u < 0 || u > 1 ? null : it.y + it.sunk * u * u
  },
  floorAt: { kind: 'wood' },
  landed: (it, w, body, speed) => it.bumps.push(R(speed)),
  step(it, w, dt) {
    const u = (w.hero.x - it.x + it.w / 2) / it.w
    const load = w.load(it) * Math.min(1, u * 1.5) + it.extra
    if (it.was - load >= 1) it.springs = true
    it.was = load
    const goal = it.springs ? 0 : Math.min(96, 32 * load)
    const pace = it.springs ? 540 : 192
    it.sunk += Math.max(-pace * dt, Math.min(pace * dt, goal - it.sunk))
    if (it.sunk === 0) it.springs = false
  },
  paint: (it, b, w) => strip(it, b, w, (x) => 9 - (7 * (x - it.x + it.w / 2)) / it.w),
}
const branch = (more) => ({ kind: bough, w: 320, h: 120, free: true, ...more })

// One line of ink from corner to corner.
const stroke = {
  floor(it, x) {
    const u = (x - it.x) * Math.sign(it.rise || 1)
    return it.y - it.h / 2 - (u * Math.abs(it.rise)) / it.w
  },
  floorAt: { kind: 'paper', slip: 260, firm: true },
  paint: (it, b, w) => strip(it, b, w, () => 2, ['#c3bfd6', '#c3bfd6', '#8d88a8']),
}
const line = (id, rise, w = 96) => ({
  kind: stroke,
  id,
  rise,
  w,
  h: Math.abs(rise),
  free: true,
  dy: -48 + Math.abs(rise) / 2,
})

// Somebody asleep: it rises and sinks by three squares, sixteen pixels a second.
const belly = {
  start: (it) => (it.full = 0),
  floor(it, x) {
    const u = (x - it.x) / (it.w / 2)
    return Math.abs(u) > 1 ? null : it.y - (14 + it.full) * Math.sqrt(1 - u * u)
  },
  floorAt: { kind: 'cloth' },
  step: (it, w) => (it.full = 24 - 24 * Math.cos(w.time * 0.7)),
  paint: (it, b, w) =>
    strip(it, b, w, (x) => it.y - it.kind.floor(it, x) + 1, ['#d8a08a', '#8d5a63', '#5a3a50']),
}

// A page of stone that turns over with whoever hangs on its underside, or stands on it.
const leaf = {
  start: (it) => Object.assign(it, { turns: 0, under: true }),
  floor: (it, x) => it.y + 3 * S((x - it.x) * 0.06) - 20 * S(Math.min(1, it.turns) * Math.PI),
  floorAt: (it) => ({ side: it.under ? 'under' : 'top', kind: 'stone' }),
  step(it, w, dt) {
    if (!it.going) return
    const before = it.turns
    it.turns += dt * 1.2
    if (before < 0.5 && it.turns >= 0.5) {
      it.under = !it.under
      if (w.hero.ground === it) w.hero.turned = it.under
    }
    if (it.turns >= 1) it.turns = it.going = 0
  },
  paint: (it, b, w) => strip(it, b, w, () => 5, ['#c3bfd6', '#625f80', '#34314f']),
}

// Grows out of the ground while she stands there, and hangs from something that may walk away.
const vine = {
  start: (it) => Object.assign(it, { long: 0, grows: false, shift: 0 }),
  step(it, w, dt) {
    if (it.grows) it.long = Math.min(it.h, it.long + 90 * dt)
    if (it.walks) it.shift += 30 * dt
  },
  rope: (it) => (it.long > 0 ? [it.x + it.shift, it.y - it.long, it.y] : null),
  paint(it, b) {
    const x = R(it.x + it.shift)
    b.d(ink, x - 2, it.y - it.long, 5, it.long)
    for (let v = 0; v < it.long; v += 6) {
      b.d('#4e8a5a', x - 1, it.y - v - 6, 3, 6)
      b.d('#9ccf7a', x - 1, it.y - v - 6, 1, 4)
      b.d('#4e8a5a', v % 12 ? x + 2 : x - 4, it.y - v - 4, 3, 2)
    }
  },
}

// Steep in the middle and gentle at both ends.
const chute = {
  floor(it, x) {
    const u = Math.max(0, Math.min(1, (x - it.x + it.w / 2 - 32) / (it.w - 64)))
    return it.y - it.h + it.h * u
  },
  floorAt: { kind: 'stone' },
  paint: (it, b, w) =>
    strip(it, b, w, (x) => Math.max(2, it.y - it.kind.floor(it, x)), ['#a5f3ee', '#5fb7c6', '#34314f']),
}

// Two blocks side by side that count how often something came down on them or knocked from below.
const block = {
  start: (it) => Object.assign(it, { landings: [], knocks: [] }),
  box: (it) => [
    { left: it.x - 32, right: it.x, top: it.y - 12, bottom: it.y },
    { left: it.x, right: it.x + 32, top: it.y - 12, bottom: it.y },
  ],
  landed: (it, w, body, speed) => it.landings.push(speed),
  bumped: (it, w, body, speed) => it.knocks.push(speed),
  paint(it, b) {
    b.d(ink, it.x - 33, it.y - 13, 66, 14)
    b.d('#9f514b', it.x - 32, it.y - 12, 64, 12)
    b.d('#ffcc87', it.x - 32, it.y - 12, 64)
    b.d(ink, it.x, it.y - 12, 1, 12)
    for (const u of [-28, 27]) b.d(ink, it.x + u, it.y - 172, 2, 160)
  },
}

// Something to put on, and to hang up again.
const peg = {
  prompt: (it, w) => (w.hero.wears === it.wears ? 'Hang up' : 'Put on'),
  use(it, w, h) {
    h.wears = h.wears === it.wears ? null : it.wears
    return 'operate'
  },
  paint(it, b, w) {
    b.d(ink, it.x - 1, it.y - 34, 3, 34)
    b.d('#9f514b', it.x, it.y - 33, 1, 33)
    b.d('#ffcc87', it.x - 4, it.y - 33, 9, 2)
    if (w.hero?.wears === it.wears) return
    b.d(ink, it.x - 5, it.y - 30, 11, 22)
    b.d(it.tone, it.x - 4, it.y - 29, 9, 20)
  },
}

const glass = [160, 175]

// Every way she can stand on something that is not a square: a bough, crossing strokes, a belly, a page that
// turns over, a chute, a vine that grows, boards, glass, and what her hands do meanwhile.
export default {
  id: 'body',
  at: [40000, 6404],
  steps: true,
  look,
  grip(x, y, w, land) {
    const col = (x - land.left) / 16
    return col >= glass[0] && col < glass[1] ? { grip: 0, slide: 250 } : 1
  },
  rooms: [
    {
      at: [0, 0],
      map: `
################################################################################
################################################################################
##..............................................................................
##..............................................................................
##..............................................................................
##..............................................................................
##..............................................................................
##..............................................................................
##b.............................................................................
##....................--------$.................................................
##............................|.................................................
##............................|.................................................
##............................|...................o.............................
##............................|.................................................
##............................|.................................................
##...................p..q..r..|........................................h........
################################################################################
################################################################################
################################################################################
################################################################################
      `,
      things: {
        b: branch({ id: 'bough', dx: 152 }),
        o: [line('level', 0), line('up', 96), line('down', -96), line('half', 48), line('fall', -48)],
        p: { kind: peg, wears: 'cloak', tone: '#2b2a4d', w: 10, h: 34 },
        q: { kind: peg, wears: 'coat', tone: '#f4ead8', w: 10, h: 34 },
        r: { kind: peg, wears: 'boots', tone: '#8d88a8', w: 10, h: 34 },
        h: { kind: belly, id: 'belly', w: 176, h: 70 },
      },
    },
    {
      at: [2, 0],
      map: `
################################################################################
################################################################################
................................................................................
................................................................................
................................................................................
........................................................................|.......
........................................................................|=======
........................................................................|=======
..........l.............................................................|=======
........................................................................|=======
........................................................................|=======
................................----------....k.........................|=======
........................................................................|=======
........................................................................|=======
.................................-------................................|=======
...................c..............................v.....m.t.r.a.s..d....|=======
################################################################################
################################################################################
################################################################################
################################################################################
      `,
      things: {
        l: { kind: leaf, id: 'leaf', w: 160, h: 24, free: true, dy: -8 },
        c: { kind: chute, id: 'chute', w: 128, h: 112, free: true, dx: 32 },
        k: { kind: block, id: 'block', w: 64, h: 12, free: true },
        v: { kind: vine, id: 'vine', w: 16, h: 150 },
        m: lever({ id: 'lever', sets: 'pulled' }),
        t: stone({ id: 'stone' }),
        r: rest({ id: 'niche', style: 'niche', takes: 'crate', sets: 'given' }),
        a: crate({ id: 'crate' }),
        s: crate({ id: 'other' }),
        d: door({ id: 'door', when: 'pulled' }),
      },
    },
    {
      at: [4, 0],
      map: `
########################################
########################################
.......................................#
.......................................#
..-----------------------------------$.#
.....................................|.#
##...................................|.#
####.................................|.#
######...............................|.#
########.............................|.#
##########...........................|.#
############.........................|.#
##############.......................|.#
################.....................|.#
##################...................|.#
####################.................|.#
########################################
########################################
########################################
########################################
      `,
    },
  ],
}
