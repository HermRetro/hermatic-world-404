import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// The great bell in its loft. It strikes the hours that come by themselves, a stroke a second. It has twelve worn
// marks round its rim, one lights up with every stroke, and a thirteenth that looks as if it had never been used.
// She may ring it too, with her head or by the cord of the clapper. Somebody downstairs counts along.
const R = Math.round
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = [
  '#4a2836', '#85494a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb',
] // prettier-ignore
const tall = 74
const half = 34
/** After the twelfth stroke the hammer takes so long to come to rest, and that long the clock can be helped. */
export const chance = 4
// What was the shop once is there again for one hour.
const evening = 75

const bell = still(2 * half + 12, tall + 2, ({ d }, w, h) => {
  const x = w / 2
  // Half its width by height: a crown, a waist and a wide lip.
  const wide = (v) => {
    const t = v / tall
    if (t < 0.12) return 11 + t * 60
    if (t < 0.7) return 18 + (t - 0.12) * 14
    return 26 + ((t - 0.7) / 0.3) ** 1.7 * 8
  }
  for (let v = 0; v < tall; v++) {
    const a = R(wide(v))
    d(ink, x - a - 1, v, 2 * a + 3)
    d(dark, x - a, v, 2 * a + 1)
    d(face, x - a, v, R(1.55 * a))
    d(light, x - R(a * 0.8), v, R(a * 0.5))
    d(rim, x - R(a * 0.72), v, Math.max(1, R(a * 0.12)))
  }
  for (const v of [13, 16, 52, 61]) {
    const a = R(wide(v))
    d(deep, x - a, v, 2 * a + 1)
    d(rim, x - a, v + 1, R(1.3 * a))
  }
  // Somebody has scratched a small bear into it.
  d(deep, x - 4, 34, 9, 8)
  d(deep, x - 6, 31, 4, 4)
  d(deep, x + 3, 31, 4, 4)
  d(face, x - 2, 36, 1, 2)
  d(face, x + 2, 36, 1, 2)
  d(ink, x - half - 2, h - 5, 2 * half + 5, 5)
  d(light, x - half - 1, h - 5, 2 * half + 3, 3)
  d(cream, x - half - 1, h - 5, R(1.4 * half), 1)
})

const yoke = still(120, 22, ({ d, disk }) => {
  d(ink, 0, 2, 120, 13)
  d('#4e2d3c', 1, 3, 118, 11)
  d('#8a4a43', 1, 3, 118, 5)
  d('#dd9a62', 1, 3, 118, 1)
  for (const x of [8, 108]) {
    d(ink, x - 3, 0, 9, 17)
    d(light, x - 2, 1, 5, 15)
    d(cream, x - 2, 1, 5, 1)
  }
  d(ink, 50, 12, 20, 10)
  d(face, 51, 12, 18, 10)
  d(light, 51, 12, 8, 10)
  disk(ink, 60, 9, 5)
  disk(rim, 60, 9, 4)
  disk(deep, 60, 9, 2)
})

// The mouth of a tube that comes down from the roof at the wall: papers fall out of it.
const mouth = still(22, 26, ({ d }) => {
  d(ink, 3, 0, 16, 18)
  d(dark, 4, 0, 14, 18)
  d(light, 6, 0, 4, 18)
  d(ink, 0, 16, 22, 10)
  d(face, 1, 17, 20, 8)
  d(rim, 1, 17, 20, 1)
  d(ink, 4, 22, 14, 4)
})

function strike(it, w, by = null) {
  it.swing = 1
  it.hit = by ? -1 : 1
  const far = Math.abs(w.hero.x - it.x) + Math.abs(w.hero.y - it.y)
  if (far < 420) w.call('bell', it.x, it.y - 90, it, 260, { sound: 'great-bell', note: by ? 1 : 0 })
  else w.noise('great-bell', it.x, it.y - 90, { range: 1500, volume: 0.8 })
}

/** She rings it. What becomes of that depends on how many strokes there were. */
function rung(it, w) {
  if (it.wait > 0) return
  it.wait = 0.7
  strike(it, w, w.hero)
  if (it.late > 0) return thirteen(it, w)
  // Downstairs somebody has counted along.
  if (!it.answer) it.answer = 3.2
}

function thirteen(it, w) {
  it.late = 0
  it.lit = 13
  it.shown = 12
  // Everything holds its breath for one beat.
  w.stopped = 1
  w.noise('silence', it.x, it.y - 60)
  done(w, it, { y: it.y - 70 })
  it.land.state.evening = w.time + evening
  w.set(it.land, 'evening', true)
}

const kind = {
  always: true,
  layer: -3,
  reach: 10,
  sign: { x: 24, y: 30 },
  touchedBy: {bobbin:true,key:true,fork:true},
  acceptsTool: (it,w,tool)=>tool==='key' || it.wait<=0,
  toolPoint: (it)=>({x:it.x, y:it.y-51}),
  start(it, w) {
    Object.assign(it, {
      count: 0,
      lit: 0,
      next: 0,
      late: 0,
      swing: 0,
      hit: 1,
      wait: 0,
      answer: 0,
      fall: 0,
    })
    it.shown = 0
    // On her first visit after loading, nothing is as it was once.
    w.set(it.land, 'evening', false)
  },
  step(it, w, dt) {
    it.wait = Math.max(0, it.wait - dt)
    it.swing = Math.max(0, it.swing - dt / 2.4)
    if (w.sky.struck !== null) Object.assign(it, { count: w.sky.struck % 12 || 12, lit: 0, next: 0, late: 0 }) // prettier-ignore
    if (it.lit < it.count) {
      it.shown = 6
      if ((it.next -= dt) <= 0) {
        it.next += 1
        it.lit++
        strike(it, w)
        if (it.lit === 12) it.late = chance
      }
    } else if (it.late > 0) it.late -= dt
    else it.count = it.lit = 0
    it.shown = Math.max(0, it.shown - dt)
    if (it.answer > 0 && (it.answer -= dt) <= 0) answered(it, w)
    if (it.fall > 0 && (it.fall -= dt) <= 0) w.set(it.land, 'rung', true)
    const { state } = it.land
    if (state.evening && w.time > state.evening) {
      state.evening = 0
      w.set(it.land, 'evening', false)
    }
  },
  // She hits it with her head.
  touch(it, w, h) {
    const head = h.y - 34
    if (h.vy >= 0 || head > it.y - 62 || Math.abs(h.x - it.x) > half - 2) return
    h.vy = 60
    rung(it, w)
  },
  prompt: () => 'Ring',
  use(it, w) {
    rung(it, w)
    return 'operate'
  },
  light: (it) => (it.late > 0 ? { x: it.x, y: it.y - 64, radius: 70 } : null),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y) - 64]
    const lean = w.reduced ? 0 : R(3 * it.swing * Math.sin(t * 9) * it.hit)
    yoke(b.ctx, x, y - tall + 6)
    // The clapper and its cord.
    const tongue = x - lean * 2
    b.line(ink, x, y - 40, tongue, y + 6, 3)
    b.disk(ink, tongue, y + 4, 6)
    b.disk(face, tongue, y + 4, 5)
    b.disk(rim, tongue - 1, y + 2, 2)
    b.d('#452b3e', tongue - 1, y + 9, 3, 20)
    b.d('#d48a59', tongue, y + 9, 1, 20)
    b.d(ink, tongue - 3, y + 27, 7, 8)
    b.d('#9f514b', tongue - 2, y + 28, 5, 6)
    b.d(rim, tongue - 2, y + 28, 5, 1)
    bell(b.ctx, x + lean, y + 2)
    marks(it, b, x + lean, y, w, t)
    // The hammer on its arm, to the right: it comes back slowly after the last stroke.
    const back = it.hit > 0 ? 1 - it.swing : 1
    const away = 14 * (it.late > 0 ? 0.2 + 0.8 * (1 - it.late / chance) : Math.min(1, back * 3))
    const [u, v] = [x + half + 7 + R(away), y - 9 - R(away * 0.5)]
    b.line(ink, x + half + 12, y - tall + 10, u, v, 4)
    b.line(face, x + half + 12, y - tall + 10, u, v, 2)
    b.d(ink, u - 6, v - 7, 13, 14)
    b.d('#605878', u - 5, v - 6, 11, 12)
    b.d('#a9a2c0', u - 5, v - 6, 11, 3)
    mouth(b.ctx, it.x - 62, it.roof + 26)
    if (it.fall > 0) {
      const part = 1 - it.fall / 1.6
      const [p, q] = [
        it.x - 62 + R(8 * Math.sin(part * 9)),
        it.roof + 26 + R((it.y - it.roof - 30) * part),
      ]
      b.d(ink, p - 7, q - 3, 14, 5)
      b.d(cream, p - 6, q - 2, 12, 3)
    }
  },
}

// Along the lip, from left to right: as many as there were strokes are bright.
function marks(it, b, x, y, w, t) {
  for (let n = 0; n < 12; n++) {
    const u = x - 28 + n * 5
    const on = it.shown > 0 && n < it.lit
    if (on) b.d(rim, u - 1, y - 11, 4, 10)
    b.d(ink, u - 1, y - 9, 4, 6)
    b.d(on ? '#ffffff' : dark, u, y - 8, 2, 4)
    if (on) b.d(cream, u, y - 8, 2, 1)
  }
  if (it.shown > 0 && it.lit)
    emit(b.ctx, x - 28 + Math.min(11, it.lit - 1) * 5, y - 6, 26, 0xffd28a, 0.8)
  // The bright one: it trembles as long as there is time.
  const ready = it.late > 0
  if (ready) for (let n=0;n<Math.ceil(it.late);n++)
    b.d(cream,x+32+2*n,y-1,1,2)
  const u = x + 32 + (ready && !w.reduced ? R(Math.sin(t * 14)) : 0)
  b.d(ink, u - 2, y - 11, 6, 9)
  b.d(ready || it.lit === 13 ? '#ffffff' : rim, u - 1, y - 10, 4, 7)
  if (ready || (it.lit === 13 && it.shown > 0)) emit(b.ctx, u + 1, y - 7, 46, 0xfff3bb, 1)
}

function answered(it, w) {
  it.answer = 0
  const x = it.x - 62
  w.noise('puff', x, it.roof + 20)
  if (!w.found.has(it.land.id + '/' + it.paper) && !w.on(it.land, 'rung')) it.fall = 1.6
  else w.puff({ x, y: it.roof + 28, vy: 30, count: 6, colors: ['#a99a9f', '#d9cfc6'] })
}

/**
 * Its square is the floor under its middle. `roof` is the height in pixels of the world its tube comes from, `paper`
 * the id of the note that falls down as an answer; that waits for the signal `rung`.
 * @param {any} options
 */
export const greatBell = (options) => ({
  kind,
  w: 2 * half,
  h: 64,
  free: true,
  sets: 'thirteen',
  ...options,
})
