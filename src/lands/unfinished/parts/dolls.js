import { cream, ink } from '../../../art/brush.js'

// Paper dolls, cut out of one folded sheet and still holding hands. They do what she does, one after the other, so that
// it runs through the row like a wave. Whoever sits down with them for a while is given a place.
const R = Math.round
const apart = 15
const shade = '#a9cdf0'
const tones = ['#c9747a', '#5b92c4', '#ed965b', '#4a9392']

const kind = {
  layer: 1,
  reach: 16,
  start(it, w) {
    it.moods = Array(it.many).fill('stand')
    it.told = []
    it.waved = -99
    it.sat = 0
    it.more = w.kept(it) ? 1 : 0
  },
  prompt: (it, w) => (w.time - it.waved < 2.4 ? null : 'Wave'),
  wants: () => null,
  use(it, w) {
    it.waved = w.time
    tell(it, w, 'wave')
    w.noise('rustle', it.x, it.y)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 90 && Math.abs(h.y - it.y) < 60
    const mood = !near
      ? 'stand'
      : w.time - it.waved < 1.6
        ? 'wave'
        : !h.ground
          ? 'jump'
          : h.sit > 0
            ? 'sit'
            : h.low
              ? 'sit'
              : 'stand'
    if (mood !== it.mood) tell(it, w, mood)
    it.mood = mood
    while (it.told.length && it.told[0].at <= w.time) {
      const { n, mood } = it.told.shift()
      it.moods[n] = mood
    }
    it.sat = near && h.sit > 0 ? it.sat + dt : 0
    if (it.sat < 5 || it.more) return
    // One more, in black and white, at the end of the row.
    it.more = 1
    w.keep(it)
    w.noise('scissors', it.x, it.y)
    w.event ??= 'secret'
  },
  paint(it, b, w, t) {
    const all = it.many + it.more
    const left = R(it.x) - ((all - 1) * apart) / 2
    for (let n = 0; n < all; n++)
      doll(b, left + n * apart, R(it.y), it.moods[n] ?? it.moods[n - 1], n, all, it, w, t)
  },
}

// The nearest to her does it first.
function tell(it, w, mood) {
  const first = w.hero.x < it.x ? 0 : it.many - 1
  for (let n = 0; n < it.many; n++)
    it.told.push({ n, mood, at: w.time + (w.reduced ? 0 : 0.12 * Math.abs(n - first)) })
  it.told.sort((a, b) => a.at - b.at)
}

function doll({ d, line }, x, y, mood, n, all, it, w, t) {
  const up = mood === 'jump' ? 7 : 0
  const low = mood === 'sit' ? 7 : 0
  const v = y - up
  const hers = n >= it.many
  const body = hers ? ink : cream
  // Hands: joined with the next one, or up in the air.
  const wag = mood === 'wave' && !w.reduced && Math.floor(t * 4 + n) % 2 ? 2 : 0
  if (mood === 'wave') {
    line(ink, x - 3, v - 14, x - 7, v - 21 + wag, 2)
    line(ink, x + 3, v - 14, x + 7, v - 23 + wag, 2)
    line(cream, x - 3, v - 14, x - 6, v - 20 + wag)
    line(cream, x + 3, v - 14, x + 6, v - 22 + wag)
  } else if (n < all - 1) {
    d(ink, x + 2, v - 13 + low, apart - 3, 3)
    d(cream, x + 2, v - 12 + low, apart - 3, 1)
  }
  // Legs, or folded under.
  if (low) {
    d(ink, x - 5, v - 4, 12, 4)
    d(cream, x - 4, v - 3, 10, 2)
  } else
    for (const u of [-3, 1]) {
      d(ink, x + u - 1, v - 7, 4, 7)
      d(cream, x + u, v - 7, 2, 6)
    }
  for (let i = 0; i < 9; i++) {
    const half = 2 + (i >> 1)
    d(ink, x - half - 1, v - 16 + i + low, 2 * half + 3, 1)
    d(i === 8 ? shade : hers ? '#3a3656' : tones[n % 4], x - half, v - 16 + i + low, 2 * half + 1, 1)
  }
  d(ink, x - 4, v - 24 + low, 9, 8)
  d(cream, x - 3, v - 23 + low, 7, 6)
  if (hers) {
    d(ink, x - 4, v - 24 + low, 9, 3)
    d(ink, x - 5, v - 22 + low, 2, 4)
    d(ink, x + 4, v - 22 + low, 2, 4)
  }
  d(ink, x - 1, v - 20 + low)
  d(ink, x + 2, v - 20 + low)
  if (body === cream && n % 2) d(shade, x - 3, v - 18 + low, 7, 1)
}

/** `many` how many hold hands. */
export const dolls = ({ many = 4, ...more }) => ({ kind, many, w: many * apart, h: 26, ...more })
