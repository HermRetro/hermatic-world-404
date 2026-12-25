import { still } from '../../kit/paint/decor.js'
import { tones } from '../../kit/paint/oldpage.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { person } from '../../kit/parts/folk/person.js'
import { at } from '../../kit/place.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { oldCarousel, saddleOf } from '../parts/carousel.js'
import { signs, talks } from '../texts.js'

// The one good day of the year, through the handheld. The marsh is a dry meadow and everybody has come. Nothing
// here asks for a step: whoever looks through the handheld has no jump.
const R = Math.round
const S = Math.sin
const [dark, dim, pale, light] = tones
const then = (col, look, more) => at(col, 27, person({ era: 'then', look, ...more }))
const build = (id, col, w, h, paint, live) => {
  const draw = still(w, h, paint)
  const kind = {
    layer: -4,
    paint(it, b, world, t) {
      draw(b.ctx, it.x, it.y)
      live?.(b, R(it.x), R(it.y), world.reduced ? 0 : t)
    },
  }
  return at(col, 27, { id, kind, era: 'then', w, h })
}

// ---- the queue for the Needle, which does not move

const queue = [
  at(173, 27, { ...sign({ id: 'queue-sign', text: signs.needle }), era: 'then' }),
  then(175, 'gentleman', { id: 'queue-1', works: false, face: -1 }),
  then(176, 'widow', { id: 'queue-2', works: false, face: -1, dx: 8 }),
  then(178, 'potted', { id: 'queue-3', works: false, face: -1 }),
  then(179, 'lady', { id: 'queue-4', act: 'point', up: 1, face: -1 }),
  then(180, 'sailor', { id: 'queue-5', act: 'doze', face: -1, dx: 10 }),
]

// ---- the belfry: rung for lost children

const belfry = build('old-belfry', 151, 60, 96, (b, w, h) => {
  const x = w / 2
  for (const side of [-1, 1]) {
    b.line(dark, x + side * 12, h - 84, x + side * 20, h - 1, 7)
    b.line(pale, x + side * 12, h - 84, x + side * 20, h - 1, 4)
  }
  b.d(dark, x - 22, h - 60, 44, 6)
  b.d(dim, x - 21, h - 59, 42, 4)
  for (let v = 0; v < 12; v++) {
    b.d(dark, x - 6 - v * 1.8, h - 95 + v, 12 + v * 3.6, 2)
    b.d(v % 3 ? dim : pale, x - 5 - v * 1.8, h - 95 + v, 10 + v * 3.6, 1)
  }
  // The bell, where it belongs.
  for (let v = 0; v < 20; v++) {
    const half = 6 + R((v / 20) ** 2 * 8)
    b.d(dark, x - half - 1, h - 82 + v, 2 * half + 2, 1)
    b.d(light, x - half, h - 82 + v, half, 1)
    b.d(pale, x, h - 82 + v, half, 1)
  }
  b.d(dark, x - 2, h - 62, 4, 5)
})
const lost = [
  belfry,
  at(147, 27, { ...sign({ id: 'belfry-sign', text: signs.belfry }), era: 'then' }),
  then(150, 'potted', { id: 'collected', act: 'work', job: 'drinks' }),
  then(155, 'station', { id: 'collector', act: 'work', job: 'polishes', face: -1 }),
]

// ---- the hall of mirrors

const hall = build('old-hall', 92, 132, 84, (b, w, h) => {
  b.d(dark, 4, h - 62, w - 8, 62)
  b.d(dim, 5, h - 61, w - 10, 61)
  for (let u = 5; u < w - 6; u += 16) b.d(pale, u, h - 61, 8, 61)
  for (let v = 0; v < 18; v++) {
    b.d(dark, 1 + v * 1.4, h - 63 - v, w - 2 - v * 2.8, 2)
    b.d(v % 6 < 3 ? light : pale, 2 + v * 1.4, h - 63 - v, w - 4 - v * 2.8, 1)
  }
  b.d(dark, w / 2 - 14, h - 42, 28, 42)
  b.d(dim, w / 2 - 12, h - 40, 24, 40)
  // On both sides of the door hangs a glass: a wide one and a narrow one.
  for (const [u, wide, tall] of [
    [22, 26, 24],
    [w - 32, 10, 38],
  ]) {
    b.d(dark, u - 2, h - 14 - tall, wide + 4, tall + 4)
    b.d(light, u, h - 12 - tall, wide, tall)
    b.line(pale, u + 1, h - 14, u + wide - 1, h - 10 - tall, 1)
  }
})
/** Somebody drawn narrower or broader than he went in. */
const bent = (options, wide) => {
  const [one] = options
  const { paint } = one.kind
  const kind = {
    ...one.kind,
    paint(it, b, w, t) {
      const { ctx } = b
      ctx.save()
      ctx.translate(R(it.x), 0)
      ctx.scale(wide, 1)
      ctx.translate(-R(it.x), 0)
      paint(it, b, w, t)
      ctx.restore()
    },
  }
  return [{ ...one, kind }]
}
const laughing = [
  hall,
  then(88, 'lady', { id: 'laughs', act: 'wave', face: 1 }),
  bent(then(90, 'gentleman', { id: 'thin-one', works: false, face: -1, strolls: [-1, 1] }), 0.5),
  then(96, 'sailor', { id: 'laughs-too', act: 'point', up: 0, face: -1 }),
]

// ---- the ghosts, at tea

const table = build('tea-table', 133, 34, 22, (b, w, h) => {
  b.d(dark, 2, h - 17, w - 4, 4)
  b.d(pale, 3, h - 16, w - 6, 2)
  for (const u of [6, w - 9]) b.d(dark, u, h - 13, 3, 13)
  for (const u of [8, 19]) {
    b.d(dark, u, h - 22, 7, 5)
    b.d(light, u + 1, h - 21, 5, 3)
  }
})
const ghost = {
  layer: 1,
  start: (it) => Object.assign(it, { sips: 0 }),
  step(it, w) {
    const { teller } = it
    if (!teller || !w.hero.old || w.line || w.time < (it.next ?? 0)) return
    if (Math.abs(w.hero.x - it.x) > 90) return
    it.next = w.time + 40
    const at = (id) => it.land.things.find((one) => one.name === id)
    w.say(
      talks.tea.map(([who, text]) => ({ text, it: at(who) })),
      it,
      { murmur: true },
    )
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const sees = Math.abs(w.hero.x - it.x) < 110
    const dir = it.face
    // The sheet is pulled up to the forehead. Under it sits somebody with a moustache and a cup.
    b.d(dark, x - 9, y - 14, 18, 14)
    b.d(dim, x - 8, y - 13, 16, 13)
    b.d(dark, x - 7, y - 26, 14, 13)
    b.d(pale, x - 6, y - 25, 12, 11)
    b.d(dark, x + dir * 2 - 1, y - 21, 2, 2)
    b.d(dark, x + dir * 3 - 3, y - 17, 7, 2)
    for (let v = 0; v < 8; v++) {
      const half = 5 + v
      b.d(dark, x - half - 1 - dir * 2, y - 33 + v, 2 * half + 2, 1)
      b.d(light, x - half - dir * 2, y - 33 + v, 2 * half, 1)
    }
    for (let v = 0; v < 18; v++) b.d(v % 5 ? light : pale, x - dir * 13 - 2, y - 25 + v, 6, 1)
    b.d(dark, x - dir * 13 - 2, y - 8, 6, 1)
    // One of them has stopped with his cup halfway.
    const cup = it.teller && sees ? 5 : R(3 + 3 * S(t * 0.8 + it.x))
    b.d(dark, x + dir * 9 - 3, y - 13 - cup, 6, 5)
    b.d(light, x + dir * 9 - 2, y - 12 - cup, 4, 3)
  },
}
const tea = [
  table,
  ...[
    [131, 'firstGhost', 1],
    [134, 'secondGhost', -1],
    [136, 'thirdGhost', -1],
  ].map(([col, id, face], n) =>
    at(col, 27, { id, kind: ghost, era: 'then', w: 20, h: 32, face, teller: n === 0, voice: n * 2 - 2 }),
  ),
]

// ---- the mill, grinding

const wheel = build(
  'old-mill-wheel',
  279,
  76,
  78,
  (b, w, h) => {
    b.d(dark, w / 2 - 34, h - 5, 68, 5)
    b.d(light, w / 2 - 33, h - 4, 66, 2)
    for (const side of [-1, 1]) b.line(dark, w / 2, h - 40, w / 2 + side * 16, h - 3, 5)
    for (const side of [-1, 1]) b.line(dim, w / 2, h - 40, w / 2 + side * 16, h - 3, 3)
  },
  (b, x, y, t) => {
    for (let n = 0; n < 8; n++) {
      const a = t * 0.7 + (n * Math.PI) / 4
      const [u, v] = [Math.cos(a), S(a)]
      b.line(dark, x, y - 40, x + u * 32, y - 40 + v * 32, 4)
      b.line(pale, x, y - 40, x + u * 32, y - 40 + v * 32, 2)
      b.line(
        dark,
        x + u * 32 - v * 7,
        y - 40 + v * 32 + u * 7,
        x + u * 32 + v * 7,
        y - 40 + v * 32 - u * 7,
        5,
      )
      b.line(
        light,
        x + u * 32 - v * 6,
        y - 40 + v * 32 + u * 6,
        x + u * 32 + v * 6,
        y - 40 + v * 32 - u * 6,
        2,
      )
    }
    b.disk(dark, x, y - 40, 5)
    b.disk(light, x, y - 40, 3)
  },
)

// ---- chairs for the evening, row after row

const chairs = (n) => (b, w, h) => {
  for (let i = 0; i < n; i++) {
    const u = 4 + i * 16
    b.line(dark, u, h - 18, u + 9, h - 1, 3)
    b.line(pale, u, h - 18, u + 9, h - 1, 1)
    b.line(dark, u + 9, h - 9, u, h - 1, 3)
    b.d(dark, u, h - 10, 11, 3)
    b.d(light, u + 1, h - 9, 9, 1)
  }
}
const cart = build('chair-cart', 226, 56, 34, (b, w, h) => {
  // Folded, standing on end, and still more than half of them.
  for (let n = 0; n < 9; n++) {
    b.d(dark, 8 + n * 4, h - 31, 4, 20)
    b.d(n % 2 ? pale : light, 9 + n * 4, h - 30, 2, 18)
  }
  b.d(dark, 4, h - 13, 42, 5)
  b.d(dim, 5, h - 12, 40, 3)
  b.line(dark, 45, h - 11, 55, h - 17, 3)
  b.disk(dark, 16, h - 6, 6)
  b.disk(pale, 16, h - 6, 3)
})
const seats = [
  cart,
  build('chairs-1', 234, 100, 20, chairs(6)),
  build('chairs-2', 205, 84, 20, chairs(5)),
  then(209, 'counter', { id: 'puts-chairs', act: 'carry', holds: 'box', strolls: [-4, 3] }),
]

// ---- a tree in leaf where the nest is now, and a kite in it

const tree = build(
  'kite-tree',
  224,
  150,
  190,
  (b, w, h) => {
    const x = w / 2
    for (let v = 0; v < 110; v++) {
      const half = 5 + R((v / 110) ** 4 * 8)
      b.d(dark, x - half - 1, h - 110 + v, 2 * half + 2, 1)
      b.d(dim, x - half, h - 110 + v, 2 * half, 1)
      b.d(pale, x - half, h - 110 + v, 3, 1)
    }
    for (const [u, v, r] of [
      [-38, 96, 26],
      [36, 100, 28],
      [-22, 128, 32],
      [24, 134, 32],
      [0, 156, 30],
      [0, 110, 34],
    ]) {
      b.disk(dark, x + u, h - v, r + 1)
      b.disk(dim, x + u, h - v, r)
      b.disk(pale, x + u - r * 0.25, h - v - r * 0.3, r * 0.55)
    }
    for (let n = 0; n < 60; n++)
      b.d(n % 3 ? pale : light, x + (b.rnd() - 0.5) * 110, h - 80 - b.rnd() * 96, 3, 2)
  },
  (b, x, y, t) => {
    const u = x + 30 + R(2 * S(t * 0.9))
    for (let v = 0; v < 26; v++) {
      const half = v < 9 ? v : R(9 - (v - 9) * 0.53)
      b.d(dark, u - half - 1, y - 178 + v, 2 * half + 2, 1)
      b.d(light, u - half, y - 178 + v, half, 1)
      b.d(pale, u, y - 178 + v, half, 1)
    }
    for (let n = 0; n < 22; n++)
      b.d(n % 5 ? dark : light, u + R(4 * S(n * 0.4 + t)), y - 152 + n * 2, n % 5 ? 1 : 3, 2)
  },
)
const kite = [tree, then(231, 'kite', { id: 'wants-kite', act: 'point', up: 1, face: -1 })]

// ---- the carousel with all seven, and somebody on the seventh

const mounted = girlThen({ id: 'girl:marsh', does: 'look', sits: true, says: undefined })
/** @type {any} */
const { step: seen, paint: drawn } = mounted.kind
const girl = {
  ...mounted,
  kind: {
    ...mounted.kind,
    always: true,
    start(it, w) {
      mounted.kind.start(it, w)
      Object.assign(it, { rounds: 0, was: null })
    },
    step(it, w, dt) {
      it.deck ??= it.land.things.find((one) => one.name === 'old-carousel')
      const saddle = saddleOf(it.deck, 0)
      Object.assign(it, { x: saddle.x, y: saddle.y })
      const { sees } = w.gear.tools.handheld
      const watched = [-56, 0, 56].some((u) => sees(it.deck.x + u, it.deck.y - 40))
      if (!watched) it.rounds = 0
      // Every time she comes by in front. First she looks at her handheld, then up, and only then she waves.
      else if (saddle.z > 0 && it.was <= 0) it.rounds++
      it.was = saddle.z
      if (it.met || it.rounds > 2) return seen(it, w, dt)
      it.since = null
      it.dir = it.rounds === 2 && saddle.z > 0 ? Math.sign(w.hero.x - it.x) || 1 : 1
    },
    // The deck paints her on her horse, or she would sit before all the others.
    paint() {},
    mounted: drawn,
  },
}

export const fairFolk = [
  queue,
  lost,
  laughing,
  tea,
  wheel,
  seats,
  kite,
  oldCarousel({ col: 70, at: 27, rider: 'girl:marsh' }),
  at(70, 24, { ...girl, free: true }),
].flat(4)
