import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { thermal } from '../../kit/parts/currents/winds.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { grass, lamp, snail, wood } from '../look/colours.js'
import { fresh, swung, touchable } from './touchable.js'

// The nest in the dead tree. Whoever built it takes in lost things: socks, a spoon, a door bell without a door,
// and a telescope that is set on the one place from which one can be seen up here.
const ink = '#0e1226'
const R = Math.round
const S = Math.sin

const socksArt = still(44, 30, ({ d }) => {
  d(ink, 1, 4, 42, 1)
  d('#d8c3b4', 1, 3, 42, 1)
  for (const [n, [tone, band]] of [
    ['#694459', '#ed965b'],
    ['#62769a', '#bccbd6'],
    ['#8a5f68', '#fff3bb'],
  ].entries()) {
    const x = 5 + n * 13
    d(ink, x + 1, 4, 7, 12)
    d(ink, x - 1, 13, 9, 7)
    d(tone, x + 2, 5, 5, 11)
    d(tone, x, 14, 7, 5)
    d(band, x + 2, 6, 5, 2)
    d(band, x, 16, 2, 3)
  }
  for (const x of [0, 42]) d(ink, x, 2, 2, 28)
  for (const x of [0, 42]) d(wood[4], x, 3, 1, 27)
})
const socks = {
  id: 'nest-socks',
  w: 40,
  h: 28,
  kind: touchable({
    word: 'tug',
    layer: -1,
    reach: 3,
    answer: (it, w) => void w.call('flap', it.x, it.y - 18, it, 120),
    paint: (it, b, w, t) =>
      socksArt(b.ctx, R(it.x + swung(it, w, { wide: 4 }) + (w.reduced ? 0 : S(t * 1.1) * 0.7)), R(it.y)),
  }),
}

const bellArt = still(20, 34, ({ d, disk }) => {
  d(ink, 9, 8, 4, 26)
  d(wood[3], 10, 9, 2, 25)
  d(ink, 2, 4, 14, 12)
  d(wood[2], 3, 5, 12, 10)
  d(wood[4], 3, 5, 12, 1)
  disk(ink, 9, 10, 4)
  disk(lamp[2], 9, 10, 3)
  disk(lamp[4], 8, 9, 1)
})
/** Somebody is at the door, in a manner of speaking, and lives under it: behind the wall where no door is. */
const cave = { col: 13, row: 32 }
const doorBell = {
  id: 'door-bell',
  w: 14,
  h: 30,
  kind: touchable({
    word: 'ring',
    rest: 3.2,
    layer: -1,
    reach: 3,
    start: (it) => (it.owed = null),
    answer(it, w) {
      w.call('phone', it.x, it.y - 22, it, 200)
      it.owed = w.time + 1.6
    },
    step(it, w) {
      if (it.owed === null || w.time < it.owed) return
      it.owed = null
      const [x, y] = [it.land.left + cave.col * 16 + 8, it.land.top + cave.row * 16]
      // It is a long way down, so it comes back as three small rings and a knock from under the lookout.
      w.noise('behind:knock', x, y)
      ring(w, it.land, x, y, { from: 6, to: 40, lasts: 1.4 })
      w.glance(x, y, 1.5)
      w.puff({
        x: x + 14,
        y,
        vx: 16,
        vy: -8,
        wide: 3,
        count: 7,
        life: 1.2,
        colors: [grass[4], grass[3]],
      })
    },
    paint: (it, b, w) => bellArt(b.ctx, R(it.x), R(it.y) + (fresh(it, w, 0.2) ? 1 : 0)),
  }),
}

const spoonArt = still(14, 20, ({ d, disk }) => {
  disk(ink, 6, 5, 4)
  disk('#bccbd6', 6, 5, 3)
  d('#eef3f2', 5, 3, 1, 3)
  d(ink, 5, 8, 4, 12)
  d('#8ea3bd', 6, 9, 2, 11)
})
const spoon = {
  id: 'nest-spoon',
  w: 10,
  h: 18,
  kind: touchable({
    word: 'tap',
    layer: 0,
    reach: 3,
    answer: (it, w) => void w.call('spoon', it.x, it.y - 12, it, 160),
    paint: (it, b, w) => spoonArt(b.ctx, R(it.x + swung(it, w, { wide: 1.4, long: 1 })), R(it.y) + 2),
  }),
}

// ---- the telescope

const tube = still(48, 34, ({ d, line }, w, h) => {
  for (const u of [-9, 0, 9]) line(ink, 24, h - 20, 24 + u, h, 3)
  for (const u of [-9, 0, 9]) line(wood[3], 24, h - 20, 24 + u, h, 1)
  for (let n = 0; n < 30; n++) {
    const [x, y] = [8 + n, h - 17 - (n >> 1)]
    const half = n > 24 ? 5 : n > 12 ? 4 : 3
    d(ink, x, y - half, 1, 2 * half + 1)
    d(n === 12 || n > 24 ? lamp[2] : lamp[0], x, y - half + 1, 1, 2 * half - 1)
    d(n === 12 || n > 24 ? lamp[4] : lamp[1], x, y - half + 1, 1, 1)
  }
})
/** So long each picture stands: the crown, the crow, and for one breath what looks back. */
const [crownFor, crowFor, postFor] = [3.2, 5.8, 8.4]
const over = 9.6
const looks = (it, w) => w.time - it.since < over && w.hero.ride?.on === it

const telescope = {
  id: 'telescope',
  w: 22,
  h: 28,
  sets: 'nest',
  kind: touchable({
    word: 'look',
    layer: 0,
    reach: 6,
    answer(it, w, h) {
      w.noise('slide', it.x, it.y - 20)
      let pressed = true
      h.vx = 0
      h.dir = 1
      h.ride = {
        land: it.land.id,
        stance: 'stand',
        on: it,
        safe: true,
        step(_, input, dt) {
          h.vx = h.vy = 0
          h.lastFloor = h.y
          const age = w.time - it.since
          if (age > postFor) done(w, it)
          const any = input.left || input.right || input.jump || input.down || input.use
          if (!any) pressed = false
          if ((any && !pressed) || age > over) h.ride = null
        },
      }
    },
    paint: (it, b) => tube(b.ctx, R(it.x), R(it.y) + 1),
    near(it, b, w, t) {
      if (looks(it, w)) view(b, R(it.x), R(it.y) - 86, w.time - it.since, w.reduced ? 0 : t, w)
    },
  }),
}

const far = ['#1c2440', '#27315a', '#3a4470', '#566088', '#7d7a9c', '#a98a94', '#cf9f8a']
const radius = 46
/** What it shows, in a round picture over her head. It is cut out by rows, so its edge is one of pixels. */
function view(b, x, y, age, t, w) {
  const { ctx } = b
  const shut = Math.min(1, age * 4, (over - age) * 4)
  const r = R(radius * Math.max(0, shut))
  if (r < 3) return
  b.disk(ink, x, y, r + 3)
  b.disk(lamp[1], x, y, r + 1)
  b.disk(ink, x, y, r)
  const slip = w.reduced ? 0 : R(1.4 * S(t * 0.7))
  ctx.save()
  ctx.beginPath()
  for (let v = -r + 1; v < r; v++) {
    const half = R(Math.sqrt(r * r - v * v)) - 1
    if (half > 0) ctx.rect(x - half, y + v, 2 * half, 1)
  }
  ctx.clip()
  for (const [n, tone] of far.entries()) b.d(tone, x - 50, y - 48 + n * 9, 100, 10)
  // The top of the fog, and over it what grows out of it.
  for (let u = -50; u < 50; u++) b.d('#8ea3bd', x + u, y + 15 + R(2 * S(u * 0.12 + t * 0.4)), 1, 40)
  if (age < crownFor) crown(b, x + slip, y)
  else if (age < crowFor) crowUpClose(b, x + slip, y, age - crownFor)
  else somebody(b, x + slip, y, age - crowFor)
  ctx.restore()
}

function crown(b, x, y) {
  b.d(ink, x - 3, y - 6, 6, 40)
  b.d(wood[2], x - 2, y - 6, 3, 40)
  for (const [u, v, r] of [
    [-15, -8, 13],
    [14, -10, 14],
    [0, -20, 15],
    [-24, 4, 8],
    [24, 3, 9],
  ]) {
    b.disk(ink, x + u, y + v, r + 1, r * 0.7 + 1)
    b.disk(grass[1], x + u, y + v, r, r * 0.7)
    b.disk(grass[2], x + u - 2, y + v - 3, r * 0.7, r * 0.4)
    b.disk(grass[3], x + u - 4, y + v - 5, r * 0.4, r * 0.2)
  }
  b.d(ink, x - 30, y + 9, 60, 3)
  b.d(wood[4], x - 30, y + 9, 60, 1)
  b.d('#1b2140', x + 12, y + 3, 4, 6)
}

function crowUpClose(b, x, y, age) {
  // It fills the glass, and it has been looking this way for some time.
  b.disk('#1b2140', x - 6, y + 34, 38, 30)
  b.disk('#1b2140', x - 2, y - 2, 21)
  b.disk('#34405f', x - 9, y - 9, 10, 6)
  for (let u = 0; u < 24; u++) {
    const half = R((24 - u) * 0.36)
    b.d(ink, x + 15 + u, y + 1 - half, 1, 2 * half + 2)
    b.d(u < 3 ? '#8ea3bd' : '#62769a', x + 15 + u, y + 1 - half + 1, 1, 2 * half)
  }
  b.d(ink, x + 16, y + 2, 20, 1)
  const blinks = age > 1.5 && age < 1.72
  b.disk(ink, x + 5, y - 6, 6)
  if (blinks) return b.d('#62769a', x, y - 6, 11, 1)
  b.disk(lamp[4], x + 5, y - 6, 5)
  b.disk(ink, x + 6, y - 5, 3)
  b.d('#ffffff', x + 7, y - 7, 1, 1)
}

/** One of the two posts in the fog, and it has an eyelid. */
function somebody(b, x, y, age) {
  const [shell, dark, pale] = [snail[2], snail[1], snail[3]]
  b.d(ink, x - 9, y, 18, 60)
  b.d(shell, x - 8, y, 16, 60)
  b.d(pale, x - 8, y, 3, 60)
  b.d(dark, x + 5, y, 3, 60)
  b.disk(ink, x, y - 8, 23)
  b.disk(shell, x, y - 8, 22)
  b.disk(pale, x - 6, y - 15, 12, 8)
  // Open, shut, open: one breath.
  const lid = Math.max(0, 1 - Math.abs(age - 1.3) / 0.45)
  const tall = R(13 * (1 - lid))
  b.disk(ink, x + 2, y - 8, 15, Math.max(1, tall + 1))
  if (tall < 2) return
  b.disk(lamp[4], x + 2, y - 8, 14, tall)
  b.disk(ink, x + 1, y - 7, 6, Math.min(8, tall))
  b.d('#ffffff', x + 3, y - 11, 2, 2)
}

/** The air over the fire in the hollow, which is warm for a long way up as soon as that burns. */
const warmAir = thermal({
  w: 56,
  h: 356,
  rise: 96,
  source: 'none',
  when: (w) => w.found.has('fire:samehill-2'),
})

export const nest = [
  at(29, 35, { ...warmAir, id: 'warm-air' }),
  at(25, 16, socks),
  at(20, 16, doorBell),
  at(24, 16, { ...spoon, dx: -9 }),
  at(22, 16, telescope),
]
