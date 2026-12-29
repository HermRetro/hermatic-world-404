import { ink, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { yOf, xOf } from '../squares.js'
import { lies } from './greatbird.js'

// What the Hill sits on: one blue egg, as large as a cottage, with somebody inside who knocks back and always once
// more. It has one crack more after every night she spends at a fire, once the Hill has been out.
const R = Math.round
const [half, tall] = [41, 74]

/** Half its width at a height over the ground, blunt below. */
const widthAt = (v) => {
  const u = v / tall
  return u < 0 || u > 1 ? 0 : half * Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * (1.08 - 0.22 * u)
}
// Where the lid comes off in the end.
const rim = 50

const shell = still(96, tall + 4, (b, w, h) => {
  const { d, rnd } = b
  const tones = ['#2f6f8a', '#4a9bb0', '#7cc3c9', '#b5e3dc']
  for (let v = 0; v < tall; v++) {
    const r = widthAt(v)
    d(ink, w / 2 - r - 2, h - v - 2, r * 2 + 4, 2)
  }
  for (let v = 1; v < tall - 1; v++) {
    const r = widthAt(v)
    for (let u = -R(r); u < r; u++) {
      const lit = 1.5 - 1.7 * (u / half) + 1.9 * (v / tall - 0.45) + ((u + v) % 2 ? 0.16 : -0.16)
      d(tones[Math.max(0, Math.min(3, R(lit)))], w / 2 + u, h - v - 2)
    }
  }
  // Freckles, thicker towards the blunt end.
  for (let n = 0; n < 60; n++) {
    const v = 4 + rnd() ** 1.6 * (tall - 12)
    const u = (rnd() * 2 - 1) * (widthAt(v) - 5)
    const r = 1 + rnd() * 2.6
    d('#85494c', w / 2 + u, h - v, r * 1.4, r)
    if (r > 2.4) d('#603449', w / 2 + u + 1, h - v + 1, r)
  }
  d(cream, w / 2 - 20, h - 58, 6, 3)
  d(cream, w / 2 - 24, h - 53, 3, 5)
})

// One crack after each night, every one from where the last came to an end.
const cracks = [
  [[-26, 52], [-17, 47], [-12, 51], [-3, 45]],
  [[-3, 45], [4, 51], [11, 46], [17, 52], [27, 49]],
  [[-12, 51], [-9, 59], [-14, 65]],
  [[11, 46], [9, 36], [15, 30], [12, 22]],
] // prettier-ignore

// Twigs as long as she, moss and a few of the blue rags everybody here ties to things.
const twigs = still(196, 40, (b, w, h) => {
  const { line, rnd } = b
  for (let n = 0; n < 74; n++) {
    const u = rnd() * 2 - 1
    const y = h - 4 - rnd() * 7 - 24 * Math.abs(u) ** 2.2
    const x = w / 2 + u * 84
    const long = 12 + rnd() * 16
    const lean = (rnd() - 0.5) * 13
    line(ink, x - long, y - lean + 1, x + long, y + lean + 1, 3)
    line(['#4c2843', '#6d3945', '#85494c', '#a4574d'][n % 4], x - long, y - lean, x + long, y + lean, 2)
    if (n % 5 === 0) line('#d48a59', x - long, y - lean, x, y)
  }
  for (let n = 0; n < 26; n++) {
    const u = rnd() * 2 - 1
    const y = h - 6 - 22 * Math.abs(u) ** 2.2
    b.d(n % 3 ? '#4d7a56' : '#8fae62', w / 2 + u * 80, y, 4 + rnd() * 6, 2)
  }
})
const down = still(150, 12, ({ d, rnd }, w, h) => {
  for (let n = 0; n < 60; n++)
    d(n % 3 ? '#e6d3bd' : cream, 14 + rnd() * (w - 28), h - 2 - rnd() * 8, 5 + rnd() * 5, 2)
})

/** Somebody large, just hatched as far as the eyes. */
function chick({ d, disk }, x, y, open) {
  disk(ink, x, y, 27, 23)
  disk('#d8a583', x, y, 25, 21)
  disk('#f3cf9c', x - 4, y - 3, 19, 15)
  for (let n = 0; n < 9; n++) {
    const u = -20 + n * 5
    d(ink, x + u - 1, y - 21 + (u * u) / 45 - (n % 3) * 3, 4, 7)
    d(n % 2 ? '#d8a583' : cream, x + u, y - 20 + (u * u) / 45 - (n % 3) * 3, 2, 8)
  }
  for (const u of [-13, 7]) {
    disk(ink, x + u, y - 2, 5)
    if (open) d(cream, x + u, y - 5, 2, 3)
    else d('#d8a583', x + u - 5, y - 6, 11, 5)
  }
  d(ink, x - 8, y + 2, 11, 7)
  d('#ffcc87', x - 7, y + 3, 9, 2)
  d('#e17c50', x - 7, y + 6, 9, 2)
}

const free = (it) => !lies(it.land)
/** Whether anything of it can be seen: the wing has come down, or nobody sits on it. */
const shows = (it, w) => free(it) || w.on(it.land, 'wing')
// So long after her last knock it answers, and so long lies between two of its own.
const pause = 1
const spell = 0.34

const kind = {
  layer: -1,
  reach: 26,
  touchedBy:{ bobbin:true, key:true },
  always: true,
  start(it) {
    it.clock = 0
    it.knocks = it.owes = 0
    it.last = it.hit = -9
    it.out = 0
    it.seenAt = -99
    it.slept = -99
    it.rest = null
  },
  floorAt: { kind: 'stone' },
  floor(it, x, w) {
    if (!free(it)) return null
    const u = Math.abs(x - it.x)
    if (u < half * 0.72) return it.y - (tall / 2) * (1 + Math.sqrt(1 - (u / (half * 0.98)) ** 2))
    // The twigs at both sides are a step on the way out.
    return u > 62 && u < 92 ? it.y - 20 : null
  },
  prompt: (it, w) => (shows(it, w) && !it.out ? 'Knock' : null),
  use(it, w) {
    if (w.time - it.last > pause) it.knocks = 0
    it.knocks++
    it.owes = 0
    it.last = w.time
    w.call('knock', it.x, it.y - 30, it, 160)
    return 'knock'
  },
  step(it, w, dt) {
    it.clock += dt
    grows(it, w)
    if (!shows(it, w)) return
    // It answers as soon as she has stopped, with one more.
    if (it.knocks && w.time - it.last > pause) {
      it.owes = it.knocks + 1
      it.knocks = 0
      it.next = w.time
    }
    if (it.owes && w.time >= it.next) {
      it.owes--
      it.next = w.time + spell
      it.hit = w.time
      w.call('knock', it.x + 8, it.y - 40, it, 160, { size: 0.8 })
    }
    // Now and then it asks by itself.
    if (!it.owes && !it.knocks && w.time - Math.max(it.last, it.hit) > 7) it.owes = 1
    peeps(it, w, dt)
  },
  paint(it, b, w) {
    if (!shows(it, w)) return
    const { ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    ctx.save()
    if (!free(it)) {
      // Under her there is a low room, and only the lower half of the egg is in it.
      ctx.beginPath()
      ctx.rect(xOf(81), yOf(13), 7 * 16, 60)
      ctx.clip()
    }
    twigs(ctx, x, y + 6)
    const age = w.time - it.hit
    const rock = age < 0.24 && !w.reduced ? (age < 0.12 ? 1 : -1) : 0
    const many = it.land.kept.egg
    const lift = R(it.out * 20)
    if (it.out > 0) {
      chick(b, x + 2, y - rim - 8 + R(16 * (1 - it.out)), it.out > 0.8)
      cut(ctx, x + rock, y, 0, rim)
      cut(ctx, x + rock, y - lift, rim, tall + 4)
    } else shell(ctx, x + rock, y)
    if (!it.out)
      for (const line of cracks.slice(0, many))
        for (let n = 1; n < line.length; n++) {
          const [[u, v], [p, q]] = [line[n - 1], line[n]]
          b.line(ink, x + rock + u, y - v, x + rock + p, y - q, 2)
          b.line('#b5e3dc', x + rock + u, y - v + 2, x + rock + p, y - q + 2)
        }
    down(ctx, x, y + 3)
    // Where the knock came from.
    if (age < 0.3)
      for (const [u, v] of [[-7, -5], [0, -8], [7, -5]]) b.line(cream, x + 10 + u, y - 34 + v, x + 10 + u * 1.7, y - 34 + v * 1.7) // prettier-ignore
    ctx.restore()
  },
}

/** Part of the shell, between two heights over the ground. */
function cut(ctx, x, y, low, high) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 50, y - high, 100, high - low)
  // The edge is not cut with a knife.
  ctx.clip()
  shell(ctx, x, y)
  ctx.restore()
}

/** One crack more after every rest at a fire, once the Hill has flown. */
function grows(it, w) {
  const { kept } = it.land
  const rest = w.rest ?? null
  it.rest ??= { was: rest }
  if (rest === it.rest.was) return
  // As long as she stays at a fire she rests there again and again, and it is one night. At another it is the next.
  const other = rest?.x !== it.rest.was?.x || rest?.y !== it.rest.was?.y
  const night = other || w.time - it.slept > 40
  it.rest.was = rest
  it.slept = w.time
  if (!night || !w.on(it.land, 'flown') || kept.egg >= 4) return
  kept.egg++
  w.save()
}

// After the fourth somebody looks out, sees her, and thinks better of it.
function peeps(it, w, dt) {
  const h = w.hero
  const close = Math.abs(h.x - it.x) < 110 && Math.abs(h.y - it.y) < 100 && h.ground !== it
  if (it.land.kept.egg >= 4 && free(it) && close && w.time - it.seenAt > 14) {
    it.seenAt = w.time
    w.noise('crack', it.x, it.y - rim)
  }
  const age = w.time - it.seenAt
  const goal = age > 0.3 && age < 3 ? 1 : 0
  if (goal && it.out === 0) w.noise('bird', it.x, it.y - 50, { size: 1.6 })
  it.out = Math.max(0, Math.min(1, it.out + (goal ? dt * 1.6 : -dt * 5)))
}

/** The egg in its nest, under the Hill. */
export const egg = (more = {}) => ({ kind, free: true, era: 'now', w: 200, h: tall, ...more })
