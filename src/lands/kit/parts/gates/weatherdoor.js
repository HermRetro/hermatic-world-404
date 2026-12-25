import { ink, peach } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { pattern } from '../folk/figure.js'
import { known, weatherIn } from '../finds/weathers.js'
import { dust, looks, sheet, spring } from '../movers/machinery.js'

const R = Math.round

const half = 20
const c = looks.stone
// So long the weather has to hold before the door believes it.
const sure = 1
const from = 72

// A head in profile, hair and beard of cloud, one eye shut and the cheek full of air. Its lips are at the
// right edge, where the two leaves meet.
const head = pattern(
  0,
  11,
  [
    '..KKKK...KKK........',
    '.KllllK.KlllKK......',
    'KllllmlKlllmllK.....',
    'KlllmmllllmmllmK....',
    'KmlmmmmlmmmmmmmK....',
    'KKmmmKKKmmKKKKKK....',
    '.KKKKlllKKllllK.....',
    '..KllllllllllllK....',
    '..KlllllllllllllK...',
    '..KlllKKKKlllllmK...',
    '..KllllllllllllmK...',
    '..KllKllllKllllmK...',
    '..KlllKKKKlllllmKK..',
    '..KllllllllllllllmK.',
    '..KlllllllllllllllmK',
    '..KllhhhhlllllllmmK.',
    '..KlhhhhhhllllmKKK..',
    '..KhhhhhhhhlllK.....',
    '..KhhhhhhhhlllmKKK..',
    '..KhhhhhhhhllllllmK.',
    '..KlhhhhhhllllmmmKKK',
    '..KlhhhhhhlllllllmK.',
    '..KmlhhhhllllmmKKK..',
    '..KmmllllllllmK.....',
    '...KmmllllllmK......',
    'KKKKKmmmmmmmKK......',
    'KlllKKKmmmKKllK.....',
    'KllllmlKKKlllmlK....',
    'KmllmmmllllmmmmK....',
    '.KmmmKKmmmmKKKK.....',
    '..KKK..KKKK.........',
  ],
  { K: ink, m: '#6a6787', l: '#8f8ba4', h: '#c5b6b1' },
)
const cheek = sheet(half, 56, (b) => {
  const { d } = b
  d(ink, 0, 0, half, 56)
  d(c.base, 0, 1, half - 1, 54)
  d(c.mid, 0, 1, half - 1)
  d(c.mid, 2, 5, half - 5)
  d(c.mid, 2, 48, half - 5)
  d(c.dark, 2, 49, half - 5)
  d(c.dark, 0, 53, half - 1, 2)
  head(b)
})

// The same heads, flat, for a door that lies in a floor.
const lid = sheet(half, 10, (b) => {
  const { d } = b
  d(ink, 0, 0, half, 10)
  d(c.base, 0, 1, half - 1, 8)
  d(c.light, 0, 1, half - 1)
  d(c.mid, 0, 2, half - 1, 3)
  d(ink, 5, 4, 5, 1)
  d(c.light, 10, 5, 6, 3)
  d(ink, half - 4, 5, 3, 2)
  d(peach, 11, 5, 2)
})

const kind = {
  mark: (it) => (it.open ? null : 'left'),
  start(it, w) {
    it.open = false
    it.held = it.apart = it.apartV = 0
    // Whoever begins behind it finds it open, whatever the weather does.
    if (w.hero && leaving(it, w)) open(it, w, false)
  },
  box(it) {
    if (it.open) return null
    const top = it.y - it.h
    return { left: it.x - half, top, right: it.x + half, bottom: it.lies ? top + 10 : it.y }
  },
  step(it, w, dt) {
    const blows = w.weather() === it.sky
    it.held = blows ? it.held + dt : 0
    const wanted = it.held >= sure || (it.also && w.meets(it, it.also)) || leaving(it, w)
    if (wanted && !it.open) open(it, w)
    else if (!wanted && it.open && !blows && empty(it, w)) shut(it, w)
    spring(it, 'apart', it.open ? 1 : 0, dt, 40, 13)
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const top = R(it.y - it.h)
    const u = Math.max(0, Math.min(1, w.reduced ? Number(it.open) : it.apart))
    const gone = R(u * (half - 4))
    if (it.lies) return lying(it, b, x, top, gone, t, w)
    b.d('#0c1129', x - half, top + 8, 2 * half, 56)
    const crack = Math.max(1, gone)
    weatherIn(b, it.sky, x - crack, top + 8, 2 * crack, 56, w.reduced ? 0 : t)
    if (u > 0.5) b.d('#0c112988', x - crack, top + 8, 2 * crack, 56)
    cheek(b.ctx, x - half - gone, top + 8, 0, 56, gone, half)
    mirrored(b, x, () => cheek(b.ctx, -half - gone, top + 8, 0, 56, gone, half))
    frame(b, x, top)
  },
  // The thread of its weather that comes through where the lips meet.
  over(it, b, w, t) {
    if (it.open) return
    const y = R(it.y - it.h) + (it.lies ? -7 : 38)
    const now = w.reduced ? 0.6 : t
    for (let i = 0; i < 5; i++) {
      const age = (now * 0.45 + i / 5) % 1
      const side = it.outer
      const [u, v] = it.lies ? [3 * Math.sin(i * 2.1 + age * 4), -age * 14] : [side * age * 22, 0]
      const wide = age < 0.7 ? 3 : 2
      weatherIn(b, it.sky, R(it.x + u) - 1, R(y + v + 2 * Math.sin(age * 6 + i)), wide, wide, now + i)
    }
  },
}

function open(it, w, loud = true) {
  it.open = true
  if (!loud) return void (it.apart = 1)
  w.call('stone', it.x, it.y - it.h / 2, it, 200)
  dust(w, it.x, it.lies ? it.y - it.h : it.y, 10, 6)
  if (it.sets) w.set(it.land, it.sets, true, true)
}
function shut(it, w) {
  it.open = false
  w.call('stone', it.x, it.y - it.h / 2, it, 200)
}

/** Nobody is locked in: from the inner side it opens for whoever comes near. */
function leaving(it, w) {
  const { hero: h } = w
  if (it.lies) return h.y - 34 > it.y - it.h && h.y < it.y + 90 && Math.abs(h.x - it.x) < 40
  const away = (h.x - it.x) * -it.outer
  return away > -half && away < from && h.y > it.y - it.h && h.y < it.y + 20
}

const overlaps = (it, left, top, right, bottom) =>
  left < it.x + half + 2 && right > it.x - half - 2 && top < it.y && bottom > it.y - it.h
function empty(it, w) {
  const { hero: h } = w
  if (overlaps(it, h.x - 8, h.y - 34, h.x + 8, h.y)) return false
  return !w.boxes.some((o) => o.thing !== it && overlaps(it, o.left, o.top, o.right, o.bottom))
}

function mirrored(b, x, paint) {
  b.ctx.save()
  b.ctx.translate(x, 0)
  b.ctx.scale(-1, 1)
  paint()
  b.ctx.restore()
}

function frame({ d }, x, top) {
  for (const side of [-1, 1]) {
    const left = side < 0 ? x - 24 : x + half
    d(ink, left - (side < 0 ? 1 : 0), top + 6, 5, 58)
    d(c.mid, left, top + 6, 4, 58)
    d(c.light, left, top + 6, 1, 58)
    d(ink, left, top + 24, 4)
    d(ink, left, top + 44, 4)
  }
  d(ink, x - 27, top - 1, 54, 10)
  d(c.mid, x - 26, top, 52, 8)
  d(c.light, x - 26, top, 52, 2)
  d(peach, x - 26, top, 52)
  for (const u of [-13, 0, 13]) d(ink, x + u, top + 2, 1, 6)
}

function lying(it, b, x, top, gone, t, w) {
  if (it.open) b.d('#0c1129', x - half, top, 2 * half, 10)
  weatherIn(b, it.sky, x - Math.max(1, gone), top + 1, 2 * Math.max(1, gone), 8, w.reduced ? 0 : t)
  lid(b.ctx, x - half - gone, top, 0, 10, gone, half)
  mirrored(b, x, () => lid(b.ctx, -half - gone, top, 0, 10, gone, half))
  for (const side of [-1, 1]) {
    b.d(ink, x + side * 22 - 3, top - 1, 6, 12)
    b.d(c.mid, x + side * 22 - 2, top, 4, 10)
    b.d(peach, x + side * 22 - 2, top, 4)
  }
}

/**
 * A stone door with two carved heads that blow at each other. A thread of its weather comes through the
 * crack, and it opens once that weather has held for a second. From the inner side it opens for anybody.
 *
 *   r: weatherDoor({ sky: 'rain', inside: 'right' })
 *
 * - `sky` rain, snow, wind, fog, storm or stars, as `w.weather()` says it
 * - `inside` 'left' or 'right': where the still room is
 * - `lies` it lies in a floor instead, three squares wide, its letter the middle one; inside is below
 * - `sets` a signal of the land, kept for good once it has opened. The weather itself is given by the
 *   `skySquare` behind it
 * - `also` a second signal that opens it
 *
 * @param {{ sky: string, inside?: 'left' | 'right', lies?: boolean, sets?: string, also?: any, [more: string]: any }} options
 */
export function weatherDoor({ sky, inside = 'right', lies = false, sets, also, ...own }) {
  known(sky, 'A door')
  if (sets?.startsWith('sky:'))
    throw Error('A door does not give ' + sets + ': lay a skySquare({ sky }) behind it')
  const h = lies ? size : 4 * size
  return {
    kind,
    w: 48,
    h,
    free: lies,
    ...own,
    sky,
    lies,
    sets,
    also,
    outer: inside === 'right' ? -1 : 1,
  }
}
