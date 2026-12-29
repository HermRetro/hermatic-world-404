import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { ink, wood } from '../furniture/piece.js'

const R = Math.round
const S = Math.sin
const metal = ['#33233a', '#573a44', '#7b5044', '#a87250', '#e8b980']
const [wide, high] = [72, 60]
const middle = 29

// Half its height along its length, from the crown to the lip.
const shape = (u) => (u < 12 ? 7 + 12 * S((u / 12) * 1.5) : 19 + 2 * (u / 54) + 6 * (u / 54) ** 9)

const lying = still(wide, high, (b) => {
  const { d, line } = b
  // The beam it hung from broke with it, and two wedges keep it from rolling.
  line(ink, 7, 8, 13, 58, 9)
  line(wood[1], 7, 9, 13, 58, 7)
  line(wood[2], 5, 9, 11, 58, 2)
  d(ink, 5, 24, 14, 11)
  d('#5d5680', 6, 25, 12, 9)
  d('#857a9f', 6, 25, 12, 1)
  for (let u = 0; u < 54; u++) {
    const half = R(shape(u))
    const x = 14 + u
    d(ink, x, middle - half - 1, 1, 2 * half + 3)
    for (let v = -half; v <= half; v++) {
      const k = v / half
      const band = u === 11 || u === 13 || u === 44 || u === 47
      const tone = k < -0.86 ? 4 : k < -0.45 ? 3 : k < 0.2 ? 2 : k < 0.75 ? 1 : 0
      const green = speck(u >> 1, (v + 40) >> 1, 5) > 0.93 && k > -0.5
      d(green ? '#5f7478' : metal[Math.max(0, tone - (band ? 1 : 0))], x, middle + v)
    }
  }
  // Its mouth, and the tongue that lies on the lip.
  for (let v = -27; v <= 27; v++) {
    const out = R(7 * Math.sqrt(1 - (v / 27.5) ** 2))
    d(ink, 67 - out, middle + v, 2 * out - 2)
    d(metal[v < -8 ? 4 : v < 12 ? 3 : 2], 67 - out, middle + v, 2)
    d(metal[1], 64 + out - 3, middle + v)
  }
  line('#6f6680', 60, middle + 4, 66, middle + 19, 2)
  b.disk(ink, 67, middle + 20, 5)
  b.disk('#857a9f', 67, middle + 20, 4)
  b.disk('#cfc5d2', 66, middle + 19, 1)
  for (const u of [26, 52])
    for (let i = 0; i < 9; i++) {
      d(ink, u - i - 1, 50 + i, 2 * i + 3)
      d(i ? wood[1] : wood[3], u - i, 50 + i, 2 * i + 1)
    }
})

/** The same bell in its belfry, when it still had a rope. */
export const hanging = still(48, 44, (b) => {
  const { d } = b
  d(ink, 0, 0, 48, 7)
  d(wood[2], 1, 1, 46, 5)
  d(ink, 18, 6, 12, 5)
  for (let v = 0; v < 30; v++) {
    const half = R(shape(v * 1.8) * 0.68)
    d(ink, 24 - half - 1, 9 + v, 2 * half + 2)
    d(metal[2], 24 - half, 9 + v, 2 * half)
    d(metal[4], 24 - half, 9 + v, 3)
    d(metal[1], 24 + half - 5, 9 + v, 5)
  }
  d(ink, 7, 39, 34, 1)
  b.disk(ink, 24, 40, 3)
})

const rings = 160
const loud = 2700

const kind = {
  layer: -1,
  reach: 4,
  // A near miss leaves the bronze singing for a second. A fork can
  // sustain that vibration until the street hears it. Bare knuckles cannot.
  acceptsTool:(it,w)=>it.force===0.4 && w.time-it.shook<1.6,
  touchedBy:{fork(it,w){ ringOut(it,w);return 'operate' }},
  start(it) {
    it.rang = it.shook = -9
    it.force = 0
  },
  prompt: () => 'Knock',
  // Her knuckles are too small for it, but it does say something.
  use(it, w) {
    tremble(it, w, 0.15)
    w.call('knock', it.x + 6, it.y - 30, it, 140, { sound: 'hollow' })
    return 'operate'
  },
  step(it, w) {
    if (w.time - it.shook < 0.6) return
    const lip = it.x + it.w / 2
    for (const one of w.awake) {
      if (one.weight === undefined || one === w.carried || !(one.vx < -20)) continue
      const inside = one.x - one.w / 2 < lip - 4 && one.x > it.x - 6
      if (inside && one.y > it.y - 58 && one.y - one.h < it.y - 2) struck(it, w, one)
    }
  },
  paint(it, b, w) {
    const age = w.time - it.shook
    const far = w.reduced || age > 2.4 ? 0 : R(it.force * 3 * S(age * 17) * (1 - age / 2.4))
    lying(b.ctx, it.x + far, it.y + 1)
    if(it.force===0.4 && age<1.6) for(const u of [13,22]) {
      const x=it.x+u+far
      b.d('#f0e2cf',x,it.y-40,2,16)
      b.d('#ffcc87',x-1,it.y-37,1,10)
    }
  },
}

function tremble(it, w, force) {
  it.shook = w.time
  it.force = force
}

function struck(it, w, one) {
  const speed = Math.hypot(one.vx, one.vy)
  const [x, y] = [it.x + 26, it.y - 30]
  one.vx *= -0.25
  if (speed < rings || one.weight < 1) {
    // Nearly: it hums, and that is not enough to be heard upstairs.
    tremble(it, w, 0.4)
    w.call('clank', x, y, it, 200)
    return
  }
  ringOut(it,w)
}

function ringOut(it,w){
  const [x,y]=[it.x+26,it.y-30]
  tremble(it, w, 1)
  it.rang = w.time
  w.shake = Math.max(w.shake, 0.25)
  w.call('bell', x, y, it, loud, { sound: 'great-bell' })
  w.puff({ x: it.x, y: it.y - 54, wide: 26, count: 22, vy: 14, spread: 20, gravity: 60, life: 1.4, colors: ['#857a9f', '#a9a0bd', '#cfc5d2'] }) // prettier-ignore
}

/** The bell of the tower on its side, its mouth to the right: a load that is thrown into it rings it. */
export const greatBell = (options) => ({ kind, w: 64, h: 58, ...options })
