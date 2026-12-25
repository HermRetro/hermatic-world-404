// What one sees through the tears in the black side: the dark behind the paper, and in it more sheets, hung
// up in rows like washing, one rope over the other, each with a small lit ring near its top. Each may be as
// large as this one: they are far away. Nobody says whose they are. Every now and then one of them moves.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { gap, seenThrough } from './torn.js'
import { across, down, fold } from './places.js'

const dark = ['#0a0e28', '#0c1130', '#0f1539', '#121943']
const bands = [14, 30, 45]

// The farther a rope, the smaller what hangs on it, and the less it moves when she walks.
const ropes = [
  {
    depth: 0.6,
    wide: 30,
    tall: 84,
    apart: 47,
    under: 128,
    face: '#161d4a',
    edge: '#1f2858',
    line: '#273166',
  },
  {
    depth: 0.42,
    wide: 58,
    tall: 160,
    apart: 92,
    under: 236,
    face: '#1d2659',
    edge: '#2f3a74',
    line: '#3c4885',
  },
  {
    depth: 0.22,
    wide: 112,
    tall: 300,
    apart: 214,
    under: 430,
    face: '#27316b',
    edge: '#4a568f',
    line: '#5d6aa3',
  },
]
const slice = 10
/** One of them moves for so many seconds, and the next after so many. */
const [swing, pause] = [8, 52]

function sheet({ wide, tall, face, edge, line }, seed) {
  const image = canvas(wide, tall)
  const b = brush(image.getContext('2d'), seed)
  b.d(face, 0, 0, wide, tall)
  b.d(edge, 0, 0, wide, 1)
  b.d(edge, 0, 0, 1, tall)
  b.d(edge, 0, tall - 1, wide, 1)
  b.d('#10163a', wide - 2, 1, 2, tall - 2)
  // Folded once, as this one was.
  b.d(edge, 1, Math.round(tall * 0.6), wide - 3, 1)
  // Lines somebody walked there. They go level, and up, and down, and end.
  for (let n = 0; n < 3; n++) {
    let x = Math.floor(b.rnd() * wide * 0.3) + 4
    let y = Math.floor(tall * (0.4 + 0.18 * n))
    for (let part = 0; part < 4; part++) {
      const way = Math.floor(b.rnd() * 3) - 1
      const long = Math.min(wide - 5 - x, Math.round(wide * (0.1 + b.rnd() * 0.24)))
      for (let u = 0; u < long; u++) b.d(line, x + u, y + Math.round((way * u) / 2), 1, 1)
      if (long > 0) [x, y] = [x + long, y + Math.round((way * long) / 2)]
    }
  }
  ring(b, wide / 2, Math.round(tall * 0.12), Math.max(3, Math.round(wide / 11)))
  return image
}

// The same round sign as at the near end of this one, lit from inside.
function ring(b, x, y, half) {
  const [w, h, thick] = [2 * half, Math.round(half * 2.6), Math.max(1, Math.round(half * 0.55))]
  b.d('#a8554c', x - half - 1, y - 1, w + 2, h + 3)
  b.d(half > 4 ? '#ffcc87' : '#c98a62', x - half, y, w, h)
  b.d('#ffecad', x - half, y, w, 1)
  b.d('#33203a', x - half + thick, y + thick, w - 2 * thick, h - 2 * thick)
}

const sorts = 3
const images = new Map()
const imageOf = (row, n) => {
  const key = ropes.indexOf(row) * sorts + (((n % sorts) + sorts) % sorts)
  if (!images.has(key)) images.set(key, sheet(row, 31 + key))
  return images.get(key)
}

// How far a sheet has swung out: nothing at its top, most at its foot.
function sway(which, n, t) {
  const turn = Math.floor(t / pause)
  const since = t - turn * pause
  if (since > swing || (((n * 5 + which + turn) % 6) + 6) % 6) return 0
  return Math.sin((since / swing) * Math.PI) * Math.sin((since / swing) * Math.PI * 4) * 0.09
}

function hang(ctx, row, which, { ox, oy, W, H, t, w, land }) {
  const { depth, wide, tall, apart, under, edge } = row
  const [shift, sink] = [ox * depth, down(3) + (oy - down(3)) * depth]
  for (let k = Math.floor((oy - sink - tall) / under); k * under + sink < oy + H; k++) {
    const y = Math.round(k * under + sink)
    ctx.fillStyle = edge
    ctx.fillRect(ox, y - 2, W, 1)
    // Not every rope begins at the same place.
    const from = shift + ((((k * 53) % 7) + 7) % 7) * (apart / 7)
    for (let n = Math.floor((ox - from - wide) / apart); n * apart + from < ox + W; n++) {
      const one = n + 5 * k
      // Here and there one has been taken in.
      if ((((one * 11) % 9) + 9) % 9 === 4) continue
      const x = Math.round(n * apart + from)
      const lean = w.reduced ? 0 : sway(which, one, t) * tall
      if (lean) swung(ctx, imageOf(row, one), x, y, row, lean)
      else ctx.drawImage(imageOf(row, one), x, y)
      ctx.fillStyle = '#5a3a52'
      for (const u of [0.15, 0.8])
        ctx.fillRect(x + Math.round(wide * u), y - 3, which + 1, 3 + 2 * which)
      // Where the black paper hides it, it does not shine either.
      const [lx, ly] = [x + wide / 2, y + tall * 0.12 + 8]
      if (which !== 2 || gap(lx, ly) >= 0) continue
      const seat = seated(land, one)
      if (seat) sitter(ctx, Math.round(lx), y + Math.round(tall * 0.12), seat > 9)
      emit(ctx, lx, ly, seat ? 60 : 44, 0xffb066, seat ? 0.7 : 0.45)
    }
    if (which === 1) stroll(ctx, land.state.second, y - 2, { ox, oy, H, w, under })
  }
}

// When she keeps still for long enough, somebody sits in every ring over there as well, one after the other.
function seated({ state }, one) {
  const since = (state.idle ?? 0) - 6 - ((((one * 7) % 5) + 5) % 5)
  return since > 0 ? since : 0
}

function sitter(ctx, x, y, waves) {
  const d = (tone, u, v, a, c) => {
    ctx.fillStyle = tone
    ctx.fillRect(x + u, y + v, a, c)
  }
  d('#ffcc87', -4, 6, 8, 14)
  d('#fff3bb', -4, 6, 8, 2)
  d('#11172f', -2, 10, 5, 4)
  d('#11172f', -3, 11, 1, 2)
  d('#11172f', 3, 11, 1, 2)
  d('#11172f', -1, 14, 3, 6)
  d('#11172f', -2, 18, 5, 2)
  if (waves) d('#11172f', 3, 8, 1, 7)
}

// Somebody tiny with a light, on the rope that hangs a little higher than she stands.
function stroll(ctx, one, y, { ox, oy, H, w, under }) {
  if (one?.px == null) return
  const eye = (w.hero?.y ?? oy + H / 2) - 60
  if (Math.abs(y - eye) > under / 2) return
  const x = Math.round(one.px)
  if (x < ox - 20 || gap(x, y - 6) > 0) return
  const step = one.goes && !w.reduced && Math.floor(one.steps * 6) % 2
  const d = (tone, u, v, a, c) => {
    ctx.fillStyle = tone
    ctx.fillRect(x + u, y + v, a, c)
  }
  d('#05070f', -2, -9, 4, 3)
  d('#05070f', -3, -7, 6, 5)
  d('#05070f', step ? -2 : -1, -2, 1, 2)
  d('#05070f', step ? 1 : 0, -2, 1, 2)
  d('#fff3bb', one.way * 5 - 1, -6, 2, 3)
  emit(ctx, x + one.way * 5, y - 5, 26, 0xffcc87, 0.9)
}

function swung(ctx, image, x, y, { wide, tall }, lean) {
  for (let v = 0; v < tall; v += slice) {
    const high = Math.min(slice, tall - v)
    ctx.drawImage(image, 0, v, wide, high, x + Math.round((lean * v) / tall), y + v, wide, high)
  }
}

/** The dark behind the black side, as far as something of it is in sight. */
export function paintSheets(ctx, view) {
  const { ox, oy, W, H } = view
  const left = Math.max(ox, across(30))
  const right = Math.min(ox + W, fold)
  if (left >= right || !seenThrough(left, oy, right, oy + H)) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, oy, right - left, H)
  ctx.clip()
  let from = oy
  for (let n = 0; n < dark.length; n++) {
    const to = n < bands.length ? Math.min(oy + H, down(bands[n])) : oy + H
    ctx.fillStyle = dark[n]
    if (to > from) ctx.fillRect(left, from, right - left, to - from)
    from = Math.max(from, to)
  }
  ropes.forEach((row, which) => hang(ctx, row, which, view))
  ctx.restore()
}
