import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'
import { clipped } from '../../kit/parts/pieces/frame.js'
import { still } from '../../kit/paint/decor.js'

// A bar in a track beside a window, and what the window shows. Whatever weighs something on the bar pushes it
// down, always to the end of a notch, and the picture goes the other way and twice as far.
const ink = '#0e1530'
const R = Math.round
const notch = 2 * size
// Pixels a second: under a weight, and on its way back up.
const down = 48
const up = 80
const ratio = 2
// So long she has to be gone before it runs back to the top, and so long a stray load may hold up the hill.
const alone = 8
const patient = 1.2

const cap = still(48, 96, (b, w, h) => {
  b.d(ink, 1, 0, w - 2, h)
  b.d(ink, 0, 2, w, h - 4)
  b.d('#605878', 1, 2, w - 2, h - 4)
  b.d('#7d7497', 2, 1, w - 5, h - 4)
  b.d('#a9a2c0', 2, 1, w - 4, 4)
  b.d('#fff3d6', 2, 1, w - 4, 2)
  b.d('#c9c8dc', 2, 3, 2, h - 8)
  b.d('#4a4264', w - 4, 5, 2, h - 9)
  b.d('#3a3656', 3, h - 4, w - 6, 2)
  // Where so many hands have held it.
  for (const v of [38, 46, 54]) {
    b.d(ink, 11, v, 26, 4)
    b.d('#4a4264', 12, v + 1, 24, 2)
    b.d('#c9c8dc', 12, v + 3, 24, 1)
  }
  for (const [u, v, n] of [
    [8, 20, 9],
    [31, 70, 7],
    [15, 78, 12],
  ])
    b.d('#8f86a8', u, v, n, 1)
})

/** Whether she is in the window, on the bar or somewhere between them. */
function about(it, h) {
  const [left, top, , bottom] = it.frame
  return h.x > left - 4 && h.x < it.x + it.w && h.y > top && h.y < bottom + 40
}

const places = (it, s) => [
  [it, it.homeX, it.homeY + s],
  [it.hill, it.hill.x0, it.hill.y0 - ratio * s],
]

// The hill met something that lies in it. What is alive is waited for; a thing that was left goes home.
function freed(it, w, dt) {
  const { it: which, by } = w.stuck ?? {}
  it.held = which === it.hill && by?.what !== undefined && by !== w.carried ? it.held + dt : 0
  if (it.held < patient) return
  it.held = 0
  w.puff({ x: by.x, y: by.y - 6, count: 8, spread: 40, colors: ['#e6f5cd', '#a9a2c0'] })
  w.begin(by)
}

function run(it, w, dt) {
  const goal = it.rising ? 0 : it.weighed && !it.land.kept.pinned ? it.track : Math.ceil(it.s / notch - 1e-6) * notch
  if (it.sinking && !it.rising && goal === it.s) it.sinking = false
  if (goal === it.s || !(it.rising || it.sinking || it.weighed)) return (it.pace = 0)
  const step = (it.rising ? up : down) * dt
  const s = goal > it.s ? Math.min(goal, it.s + step) : Math.max(goal, it.s - step)
  if (!w.glide(places(it, s))) return jam(it, w, dt)
  if (!it.pace) w.noise('loosen', it.x, it.y - 40)
  it.pace = s > it.s ? 1 : -1
  it.jammed = it.held = 0
  if (Math.floor(it.s / notch) !== Math.floor(s / notch)) w.noise('ratchet', it.x, it.y - 40)
  it.s = s
  w.hold('sand', { id: it.id, pitch: it.rising ? 3 : 1, gain: 0.8, x: it.x, y: it.y - 48 })
  if (s !== goal || (!it.rising && s !== it.track)) return
  if (it.rising || s === it.track) w.call('thud', it.x, it.y - 48, it, 160)
  it.rising = false
}

function jam(it, w, dt) {
  const end = w.stuck?.it === it && w.stuck.by !== w.hero
  if (!it.jammed) {
    // Lying on something in its track is an end like any other. Waiting for somebody is not.
    w.call('thud', it.x, it.y - (it.rising ? 96 : 0), it, end ? 200 : 120)
    if (end && !w.reduced)
      w.puff({
        x: it.x,
        y: it.y,
        wide: 22,
        count: 10,
        spread: 36,
        vy: -14,
        colors: ['#c9a08a', '#ffcc87'],
      })
  }
  const before = it.jammed
  it.jammed += dt
  if (!end && before < 0.35 && it.jammed >= 0.35) w.call('knock', it.x, it.y - 48, it, 160)
  it.pace = 0
  if (end) it.s = R(it.s)
  if (end && !it.weighed) it.sinking = false
  freed(it, w, dt)
}

// A little brass dog rides the top of the bar. Catch it with thread
// and it drops into the next notch, even with a weight still aboard.
function catchBar(it, w) {
  const { kept } = it.land
  kept.pinned = !kept.pinned
  w.call(kept.pinned ? 'clack' : 'snap', it.x - 18, it.y - it.h, it, 160)
  w.save()
  return 'operate'
}

const bar = {
  touchedBy: { bobbin: catchBar },
  toolPoint: (it, w) => ({ x: w.hero.ground === it ? w.hero.x : it.x - 18, y: it.y - it.h + 7 }),
  acceptsTool: (it) => !it.rising && (it.land.kept.pinned || it.weighed || it.sinking),
  always: true,
  layer: -1,
  start(it, w) {
    it.hill = it.land.things.find((one) => one.name === it.moves)
    it.frame = it.hill.frame
    it.s = Math.max(0, Math.min(it.track, (it.land.kept.thumb ?? 0) * size))
    it.rising = it.weighed = false
    // Saved on its way it stands between two squares, and goes on to the end of its notch.
    it.sinking = it.s % size !== 0
    it.away = it.pace = it.jammed = it.held = 0
    it.ruffled = 0
    it.asked = -9
    w.place(places(it, it.s))
  },
  box(it) {
    const bottom = R(it.y)
    return { left: it.x - it.w / 2, right: it.x + it.w / 2, top: bottom - it.h, bottom }
  },
  step(it, w, dt) {
    it.weighed = w.load(it) >= 1
    if (it.weighed) it.sinking = true
    const h = w.hero
    it.away = about(it, h) || it.spares?.(h) ? 0 : it.away + dt
    if (it.away > alone && it.s > 0 && !it.weighed) it.rising = true
    if (it.rising) it.land.kept.pinned = false
    run(it, w, dt)
    // Straw in the track. It makes a little hop over it.
    const over = it.y > it.nest && it.y - it.h < it.nest && it.pace
    if (over && !it.ruffled)
      w.puff({ x: it.x, y: it.nest, wide: 20, count: 5, spread: 24, colors: ['#c9a08a'] })
    it.ruffled = over ? 1 : 0
    const at = Math.round((it.s / size) * 100) / 100
    // Also on its way: she may be saved standing where the hill has just been.
    it.land.kept.thumb = at
  },
  light: (it) => ({ x: it.x, y: it.y - it.h, radius: 60 }),
  paint(it, b, w) {
    const { x } = it
    const hop = w.reduced || !it.ruffled ? 0 : R(Math.sin(it.s * 0.8))
    cap(b.ctx, x + hop, it.y)
    const y = R(it.y) - it.h + 7
    const bolt = x - 18 - (it.land.kept.pinned ? 6 : 0)
    b.d(ink, x - 22, y - 1, 40, 3)
    b.d('#b5857f', x - 22, y, 39, 1)
    b.disk(ink, bolt, y, 5)
    b.disk(it.land.kept.pinned ? '#ff8a66' : '#ffcc87', bolt, y, 4)
    b.disk(ink, bolt, y, 2)
    b.d('#fff3d6', bolt - 2, y - 3, 3, 1)
    emit(b.ctx, x, it.y - it.h, 58, '#c9c8dc', it.pace ? 0.7 : 0.4)
  },
}

// A bird once built on a peg at the right side of the track. The bar brushes past what sticks out.
function nest(b, x, y) {
  b.line(ink, x, y + 13, x - 16, y + 4, 4)
  b.line('#8a5c5f', x, y + 13, x - 16, y + 4, 2)
  b.d(ink, x - 19, y + 1, 19, 5)
  b.d('#8a5c5f', x - 18, y + 2, 18, 3)
  b.d('#b48f86', x - 18, y + 2, 18, 1)
  b.disk('#e4f0f5', x - 11, y - 8, 3)
  b.disk('#c4d3e4', x - 5, y - 7, 3)
  // A bowl of straw, wider at its rim.
  for (let n = 0; n < 8; n++) b.d(ink, x - 20 + (n >> 1), y - 7 + n, 20 - (n >> 1), 2)
  for (let n = 0; n < 8; n++)
    for (let u = n >> 1; u < 17; u += 4)
      b.d(['#9f7f6d', '#c9a08a', '#7a5a4c'][(u + n * 2) % 3], x - 18 + u, y - 6 + n, 3, 1)
  for (const [u, v] of [
    [-27, -3],
    [-25, 6],
    [-23, -9],
  ])
    b.line('#c9a08a', x - 14, y - 2, x + u, y + v, 1)
}

// The track it runs in, worn bright on both sides, with straw where a bird once had a nest.
const track = {
  layer: -5,
  start(it) {
    it.bar = it.land.things.find((one) => one.name === it.of)
  },
  paint(it, b, w) {
    const { x, h: long } = it
    const top = it.y - long
    const { nest: straw } = it.bar
    b.d(ink, x - 24, top, 48, long)
    b.d('#1a1c38', x - 22, top, 44, long)
    b.d('#242644', x - 4, top, 8, long)
    b.d('#605878', x - 24, top, 1, long)
    b.d('#605878', x + 23, top, 1, long)
    for (let v = top + 16; v < top + long; v += notch) {
      b.d('#3a3656', x - 21, v, 7, 1)
      b.d('#3a3656', x + 14, v, 7, 1)
    }
    // The little gable lines up with the pin when the kitchen is level.
    const sill = top + 10 * size + 7
    const copper = Math.abs(it.bar.s - 10 * size) < 1 ? '#fff3bb' : '#b5857f'
    b.d(ink, x - 23, sill - 5, 13, 11)
    b.d(copper, x - 21, sill - 3, 9, 7)
    b.d(ink, x - 18, sill, 3, 4)
    for (let i=0; i<6; i++) b.d(copper, x - 22 + i, sill - 4 - i, 11 - i*2, 1)
    b.d(copper, x - 24, sill, 4, 1)
    // The bar is at the top already: a light runs up to it.
    const u = (w.time - it.bar.asked) / 0.9
    if (u >= 0 && u < 1)
      for (let v = top + long - notch; v > top; v -= notch) {
        const far = Math.abs((top + long - v) / long - u)
        if (!w.reduced && far > 0.12) continue
        for (let n = 0; n < 6; n++) b.d('#fff3bb', x - 1 - n, v + n, 2 * n + 2, 2)
      }
    nest(b, x + 22, straw)
  },
}
/** The track of the bar `of`, `tall` squares high. */
export const groove = ({ of, tall, ...more }) => ({
  kind: track,
  of,
  w: 3 * size,
  h: tall * size,
  free: true,
  ...more,
})

/**
 * The bar. Its square is the middle one under its lowest edge when it is at the top. `moves` is the `id` of a
 * piece with a `window`, `track` how many squares it can go, `nest` the row of the straw in its track and
 * `spares(h)` says where else she may be without it running back.
 * @param {{ id: string, moves: string, track: number, nest: number, spares?: (h: any) => boolean }} options
 */
export const thumb = ({ track, nest, ...more }) => ({
  kind: { ...bar, start: (it, w) => ((it.nest = it.homeY + nest * size), bar.start(it, w)) },
  w: 3 * size,
  h: 6 * size,
  free: true,
  track: track * size,
  ...more,
})

const post = still(20, 34, (b, w, h) => {
  b.d(ink, 6, 16, 8, h - 16)
  b.d('#7d7497', 7, 16, 6, h - 16)
  b.d('#c9c8dc', 7, 16, 2, h - 16)
  b.d(ink, 3, h - 4, 14, 4)
  b.d('#605878', 4, h - 3, 12, 2)
  b.d(ink, 1, 0, 18, 18)
  b.d(ink, 0, 1, 20, 16)
  b.d('#605878', 1, 1, 18, 16)
  b.d('#a9a2c0', 2, 1, 16, 1)
  b.d('#3a3656', 3, 3, 14, 12)
})

const arrow = {
  touchedBy: { key: true, bobbin: true },
  layer: -1,
  reach: 16,
  start(it) {
    it.bar = it.land.things.find((one) => one.name === it.of)
    it.press = 0
  },
  prompt: () => 'Press',
  use(it, w) {
    it.press = 1
    if (it.bar.s <= 0) {
      w.call('knock', it.x, it.y - 24, it, 100)
      it.bar.asked = w.time
    } else it.bar.rising = true
    return 'operate'
  },
  step(it, w, dt) {
    it.press = Math.max(0, it.press - dt * 4)
  },
  paint(it, b, w) {
    post(b.ctx, it.x, it.y)
    const { bar } = it
    const waits = bar.rising && bar.jammed > 0 && !w.reduced && bar.jammed % 1 > 0.5
    const tone = bar.rising && !waits ? '#fff3bb' : waits ? '#605878' : '#c9c8dc'
    const y = R(it.y) - 28 + (it.press > 0 ? 1 : 0)
    for (let n = 0; n < 5; n++) b.d(tone, R(it.x) - 1 - n, y + n, 2 * n + 2, 1)
    b.d(tone, R(it.x) - 2, y + 5, 4, 4)
    if (bar.rising) emit(b.ctx, it.x, it.y - 24, 34, '#fff3bb', 0.6)
  },
}

/** An arrow that sends the bar called `of` back to the top. */
export const upward = ({ of, ...more }) => ({ kind: arrow, of, w: 20, h: 34, ...more })

const pane = {
  always: true,
  layer: -7,
  start(it) {
    it.hill = it.land.things.find((one) => one.name === it.of)
  },
  paint(it, b, w, t) {
    const { hill } = it
    const [left, top, right, bottom] = hill.frame
    const gone = R((hill.y0 - hill.y) / 2)
    clipped(b, hill.frame, () => {
      it.view(b.ctx, (left + right) / 2, top + it.tall - gone)
      it.lives?.(b, left, top - gone, w, w.reduced ? 0 : t)
    })
    // A thin dark edge, as round a print.
    for (const [x, y, wide, high] of [
      [left, top, right - left, 3],
      [left, bottom - 3, right - left, 3],
      [left, top, 3, bottom - top],
      [right - 3, top, 3, bottom - top],
    ])
      b.d(ink, x, y, wide, high)
  },
}

/** What is behind the hill `of` in its window: `art(b, w, h)`, `tall` pixels high, half as fast as the hill. */
export const outlook = ({ of, wide, tall, art, ...more }) => ({
  kind: pane,
  of,
  w: wide,
  h: 33 * size,
  tall,
  view: still(wide, tall, art),
  free: true,
  ...more,
})
