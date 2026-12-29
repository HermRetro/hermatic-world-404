import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { bagOf } from '../../kit/parts/folk/bag.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { toward } from '../../kit/numbers.js'
import { still } from '../../kit/paint/decor.js'
import { brass, dim, ink, iron, wood } from '../furniture/piece.js'
import { front } from './envelopes.js'
import { holes, picture } from './world16.js'

const R = Math.round
const S = Math.sin
/** So long a letter wanders through the wall before the kettle spits it out, and so long it flies. */
const [wanders, flies] = [2, 0.6]

/** Where everybody lives. */
export const homes = {
  toma: 'waterworks',
  fen: 'burrows',
  una: 'mines',
  mott: 'clockwork',
  ren: 'waterworks',
  hob: 'canopy',
  osa: 'marsh',
  ada: 'harbour',
  bram: 'harbour',
  ash: 'canopy',
  ori: 'edge',
  calwyn: 'sleeper',
  luz: 'thumbnail',
  sol: 'deadair',
  arrow: 'overflow',
  nell: 'road',
}

const sent = (w, who) => w.found.has('letter:' + who) || w.found.has('sent:' + who)
export const hide = (it, links) => {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
}

/** A letter as large as her hand; `turn` 0 to 3 while it tumbles, `back` once it came back. */
function letter({ d }, x, y, who, { turn = 0, back = false } = {}) {
  const [w, h] = turn % 2 ? [8, 11] : [11, 8]
  ;[x, y] = [R(x) - (w >> 1), R(y) - (h >> 1)]
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d('#fff3bb', x, y, w, h)
  d('#c5b6b1', x, y + h - 1, w)
  const seed = [...who].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  d(['#d9655a', '#4a9392', '#efa855', '#a285be'][seed % 4], x + w - 4, y + 1, 3, 3)
  if (turn % 2) return
  d('#8f7f8c', x + 1, y + 3, 5)
  d('#8f7f8c', x + 1, y + 5, 7)
  if (back) b2(d, x, y)
}
function b2(d, x, y) {
  for (let n = 0; n < 7; n++) d('#a45658', x + 1 + n, y + 6 - (n >> 1), 1, 2)
}

// ---- The table, and what she has in her hand

const table = still(44, 40, ({ d }) => {
  d(ink, 1, 13, 42, 6)
  d(wood[2], 2, 14, 40, 4)
  d(wood[4], 2, 14, 40)
  for (const [x, h] of [
    [5, 21],
    [34, 18],
  ]) {
    // prettier-ignore
    d(ink, x - 1, 18, 7, h)
    d(wood[1], x, 18, 5, h)
    d(wood[2], x, 18, 2, h)
  }
  // One leg is short, and something folded lies under it.
  d(ink, 31, 36, 12, 4)
  d('#f0e2cf', 32, 37, 10, 2)
  // Stamps, a pad and a ball of string.
  d(ink, 7, 6, 7, 8)
  d(wood[3], 8, 7, 5, 3)
  d(iron[3], 8, 11, 5, 3)
  d(ink, 16, 10, 11, 4)
  d('#a45658', 17, 11, 9, 2)
})

const desk = {
  layer: 0,
  reach: 6,
  start(it) {
    it.held = null
    it.first = 0
    it.wide = true
    it.wrong = 0
    it.flown = 0
    hide(it, { back: null, misses: {}, pim: null, aim: null })
  },
  list(it, w) {
    return bagOf(w).filter((who) => who !== 'pim' && it.back?.who !== who)
  },
  prompt(it, w) {
    const { length } = desk.list(it, w)
    return !length ? null : it.held && (it.wide || length === 1) ? 'Read' : 'Take'
  },
  use(it, w) {
    const list = desk.list(it, w)
    // The one she holds first shows its front again; only then she leafs on to the next.
    if (it.held && !it.wide && list.length > 1) it.first = (list.indexOf(it.held) + 1) % list.length
    else if (it.held) it.first = list.indexOf(it.held)
    it.held = list[it.first % list.length]
    it.wide = false
    const { addresses, returned } = it.words
    w.read({
      look: 'postcard',
      leaves: [
        {
          title: it.misses[it.held] ? returned : undefined,
          text: addresses[it.held],
          ...front(it.held, homes[it.held], w.on(it.land,'lesson')),
        },
      ],
    })
    return 'read'
  },
  step(it, w, dt) {
    if (!it.pim) it.pim = it.land.things.find((one) => one.id === it.clerk || one.name === it.clerk)
    const h = w.hero
    if (Math.abs(h.x - it.x) > 40 || Math.abs(h.y - it.y) > 30) it.wide = true
    // Nothing leaves the house unsorted.
    const out = Math.abs(h.x - it.x - 48) > 260 || h.y > it.y + 40 || h.y < it.y - 210
    if (it.held && (out || !desk.list(it, w).includes(it.held))) it.held = null
    if (it.back) wander(it, w, dt)
    it.aim = it.held ? w.target(h)?.it : null
  },
  paint(it, b, w) {
    table(b.ctx, it.x-6, it.y)
    // As many as there are, on a pile.
    const list = desk.list(it, w).filter((who) => who !== it.held)
    for (const [n, who] of list.entries()) letter(b, it.x + 5 + (n % 2), it.y - 29 - n * 3, who, { back: !!it.misses[who] }) // prettier-ignore
  },
  near(it, b, w) {
    const h = w.hero
    if (it.held && !w.carried && !h.hold)
      letter(b, h.x + (h.face < 0 ? -11 : 11), h.y - 14, it.held, { back: !!it.misses[it.held] })
    const { back } = it
    if (!back || back.t < wanders) return
    const u = Math.min(1, (back.t - wanders) / flies)
    const [x, y] = [back.kettle.x - 8, back.kettle.y - 34]
    const [X, Y] = [it.x + 5, it.y - 32]
    letter(b, x + (X - x) * u, y + (Y - y) * u - 46 * S(u * Math.PI), back.who, { turn: w.reduced ? 0 : Math.floor(u * 9) % 4, back: true }) // prettier-ignore
  },
}

// One hears it go through the wall, and the dust shows where it is.
function wander(it, w, dt) {
  const { back } = it
  const before = back.t
  back.t += dt
  const knock = Math.floor(back.t / 0.28)
  if (back.t < wanders && knock !== Math.floor(before / 0.28)) {
    const u = back.t / wanders
    const x = back.x + (back.kettle.x - back.x) * u
    const y = back.y + (back.kettle.y - 24 - back.y) * u + 10 * S(knock * 2.4)
    w.noise('hollow', x, y, { pitch: 0.8 + (knock % 3) * 0.12 })
    w.puff({ x, y, count: 4, spread: 12, life: 0.4, colors: ['#8f7f8c', '#c5a597'] })
  }
  if (before < wanders && back.t >= wanders) {
    w.noise('kettle', back.kettle.x, back.kettle.y - 24)
    back.kettle.pops = 1
  }
  if (back.t < wanders + flies) return
  w.noise('paper', it.x, it.y - 20)
  it.misses[back.who] = (it.misses[back.who] ?? 0) + 1
  it.wrong++
  const { wrong, wrongAgain } = it.words.pim
  w.say(it.wrong % 2 ? wrong : wrongAgain, it.pim)
  it.back = null
}

export const mailTable = (options) => ({ kind: desk, w: 26, h: 32, free: true, ...options })

// ---- The case

const planks = (b, x, y) => picture(b, 'nailed', x, y, true)

/** Which kind of thing a hole is, for whoever looks for one. */
export const hole = {
  layer: -2,
  reach: 8,
  start(it, w) {
    it.glow = 0
    it.lit = Object.entries(homes).some(([who, land]) => land === it.of && sent(w, who))
  },
  prompt: (it) => (it.desk?.held ? 'Post' : null),
  // The one she stands before, and of two one above the other the one at her feet.
  first: (it, w) => 14 - 0.4 * (Math.abs(w.hero.x - it.x) + Math.abs(w.hero.y - it.y)),
  use(it, w) {
    const { desk: post } = it
    const who = post.held
    post.held = null
    if (homes[who] !== it.of) {
      w.noise('thud', it.x, it.y - 12)
      hide(post, { back: { who, t: 0, x: it.x, y: it.y - 12, kettle: it.kettle } })
      return 'operate'
    }
    it.lit = true
    it.glow = 1
    w.found.add('letter:' + who)
    w.noise('stamp', it.x, it.y - 12)
    ring(w, it.land, it.x, it.y - 12)
    w.event ??= 'found'
    const { pim } = post
    const words = post.words.pim
    const { sorted } = words
    if (pim) pim.nod = 1
    const left = desk.list(post, w).length
    if (!left) done(w, it.lamp)
    w.say(post.flown ? (left ? sorted[(post.flown - 1) % sorted.length] : words.waiting) : words.right, pim) // prettier-ignore
    post.flown++
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.desk) {
      const named = (name) => it.land.things.find((one) => one.name === name)
      hide(it, { desk: named(it.at), kettle: named('kettle'), lamp: named(it.at + '-lamp') })
    }
    it.glow = toward(it.glow, 0, dt * 0.8)
    // Light falls in from wherever she has been.
    it.been = it.of === 'road' || it.of === 'undercroft' || w.visits(it.of) > 0
  },
  paint(it, b, w) {
    const { d, ctx } = b
    const [x, y] = [R(it.x) - 14, R(it.y) - 24]
    const bright = it.lit || it.glow
    if (it.been || bright) {
      ctx.save()
      ctx.globalAlpha = 0.18 + (bright ? 0.2 : 0) + it.glow * 0.4
      d('#ffcc87', x + 6, y + 1, 22, 23)
      ctx.restore()
      emit(ctx, x + 18, y + 12, 24, gold, (bright ? 0.7 : 0.35) + it.glow)
    }
    if (it.of === 'nailed') return planks(b, x + 9, y + 4)
    // The one her letter would go into.
    if (it.desk?.aim === it) {
      for (const v of [0, 22]) d('#ffcc87', x + 5, y + v + 1, 24)
      for (const u of [5, 28]) d('#ffcc87', x + u, y + 1, 1, 23)
    }
    picture(b, it.of, x + 9, y + 4, true)
    if (!it.lit) return
    // The corner of a letter sticks out for good.
    d(ink, x + 7, y + 18, 10, 6)
    d('#fff3bb', x + 7, y + 19, 9, 5)
    d('#d9655a', x + 13, y + 20, 2, 2)
  },
}

/** The holes of the case: `col`, `row` of the upper left one, `put` sets a thing on a square. */
export const pigeonholes = (put, col, row, at) =>
  holes.flatMap((line, r) =>
    line.map(
      (of, c) =>
      put(col + 2 * c, row + 2 * r + 1, { kind: of === 'nailed' ? { ...hole, prompt: undefined, use: undefined } : hole, of, at, w: 28, h: 24, dx: 8, free: true, era: 'now' }), // prettier-ignore
    ),
  )

// How it hung before the house fell: six across and four high, the west on the left, the sky above.
const upright = {
  layer: -3,
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
    d(ink, x, y, it.w, it.h)
    d(wood[2], x + 2, y + 2, it.w - 4, it.h - 2)
    d(wood[4], x + 2, y + 2, it.w - 4)
    for (const [i, line] of holes.entries())
      for (const [j, of] of [...line].reverse().entries()) {
        const [u, v] = [x + 5 + i * 28, y + 5 + j * 29]
        d(ink, u, v, 26, 26)
        d(dim[1], u + 1, v + 1, 24, 24)
        d(dim[0], u + 1, v + 1, 24, 4)
        // Nothing was nailed up then.
        if (of !== 'nailed') picture(b, of, u + 5, v + 6, false)
        else for (const n of [0, 1, 2]) d(['#f0e2cf', '#c5b6b1', '#fff3bb'][n], u + 5 + n, v + 21 - 4 * n, 14, 3) // prettier-ignore
        d(brass[3], u + 9, v + 26, 8, 2)
      }
  },
}
export const uprightCase = (options) => ({ kind: upright, w: 6 * 28 + 8, h: 4 * 29 + 6, free: true, era: 'then', ...options }) // prettier-ignore

/** A small lamp over the case, which burns as soon as the first bag is sorted. */
const caseLamp = {
  layer: -1,
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const on = w.kept(it)
    d(ink, x - 9, y - 9, 18, 4)
    d(brass[2], x - 8, y - 8, 16, 2)
    d(ink, x - 7, y - 5, 14, 4)
    d(on ? '#ffe29c' : iron[2], x - 6, y - 5, 12, 3)
    if (on) emit(b.ctx, x, y + 6, 90, gold, 1.1)
  },
}
export const sortedLamp = (options) => ({ kind: caseLamp, w: 18, h: 10, free: true, ...options })
