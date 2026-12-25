import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'

// The boiler: a bear of brass, asleep. Its valves are the ears and its round door is the belly, and behind the
// glass of it something as large as she is sleeps as well. A flame wakes that, and then the whole land is warm.
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = ['#4a2836', '#85494a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const R = Math.round
const [w0, h0] = [272, 168]

// How far the body reaches to each side, by squares from the floor: as in the map.
const half = [96, 96, 96, 96, 80, 64, 48]

// What carries her: `[from, to, up]` for the feet and every step.
const steps = [
  [-128, -96, 48],
  [96, 128, 48],
  [-96, 96, 64],
  [-80, 80, 80],
  [-64, 64, 96],
  [-48, 48, 112],
]

const bear = still(w0, h0, ({ d, disk, line }, w, h) => {
  const x = w / 2
  // Feet.
  for (const side of [-1, 1]) {
    const u = side < 0 ? x - 128 : x + 96
    d(ink, u - 1, h - 49, 34, 49)
    d(dark, u, h - 48, 32, 48)
    d(face, u, h - 48, 24, 40)
    d(light, u, h - 48, 32, 3)
    d(cream, u, h - 48, 32, 1)
    for (let n = 0; n < 3; n++) d(ink, u + 6 + n * 9, h - 10, 2, 10)
  }
  for (const [n, wide] of half.entries()) {
    const y = h - 16 * (n + 1)
    d(ink, x - wide - 1, y - 1, 2 * wide + 2, 18)
    // Round, so it is darker to the right.
    d(dark, x - wide, y, 2 * wide, 16)
    d(face, x - wide, y, R(1.62 * wide), 16)
    d(light, x - wide + 6, y, R(0.3 * wide), 16)
    d(rim, x - wide + R(0.16 * wide), y, 3, 16)
  }
  // Every step has an edge with rivets.
  for (const [n, wide] of half.entries()) {
    const y = h - 16 * (n + 1)
    const step = wide - (half[n + 1] ?? 0)
    if (n < 6 && !step) continue
    for (const [u, long] of n === 6 ? [[x - wide, 2 * wide]] : [[x - wide, step], [x + wide - step, step]]) {
      d(ink, u, y + 5, long, 1)
      d(light, u, y, long, 5)
      d(cream, u, y, long, 1)
      for (let k = 4; k < long; k += 8) d(ink, u + k, y + 2, 2, 2)
    }
  } // prettier-ignore
  for (const y of [h - 62, h - 14]) {
    d(ink, x - 96, y, 192, 7)
    d(face, x - 96, y + 1, 192, 5)
    d(light, x - 96, y + 1, 140, 1)
    for (let u = -90; u < 94; u += 12) d(deep, x + u, y + 3, 2, 2)
  }
  // The ears let off steam when there is any.
  for (const side of [-1, 1]) {
    const u = x + side * 38
    d(ink, u - 5, h - 126, 10, 16)
    d(light, u - 4, h - 126, 6, 16)
    disk(ink, u, h - 133, 13)
    disk(face, u, h - 133, 11)
    disk(light, u - 1, h - 135, 8)
    disk(dark, u, h - 132, 5)
  }
  // Closed eyes, and a muzzle with a grille.
  for (const side of [-1, 1]) {
    const u = x + side * 26
    for (let n = -9; n <= 9; n++) d(ink, u + n, h - 88 + R(4 - (n * n) / 20), 1, 3)
  }
  disk(ink, x, h - 76, 17, 11)
  disk(light, x, h - 77, 15, 9)
  disk(rim, x - 2, h - 80, 9, 4)
  disk(ink, x, h - 81, 6, 4)
  d(ink, x - 1, h - 78, 2, 8)
  for (const side of [-1, 1]) line(ink, x, h - 71, x + side * 7, h - 69, 2)
  // The door in the belly.
  disk(ink, x + 8, h - 32, 29)
  disk(rim, x + 8, h - 32, 27)
  disk(face, x + 9, h - 31, 25)
  disk(ink, x + 8, h - 32, 22)
  disk('#3a1f2c', x + 8, h - 32, 20)
  for (let n = 0; n < 10; n++) {
    const a = (n * Math.PI) / 5
    d(ink, x + 7 + 25 * Math.cos(a), h - 33 + 25 * Math.sin(a), 2, 2)
  }
  d(ink, x - 24, h - 36, 8, 9)
  d(light, x - 23, h - 35, 6, 7)
})

// How far she has to be from the door, in pixels, for a flame to be taken.
const door = { x: 8, y: -32, r: 30 }

function asleep(b, u, v, up) {
  b.disk('#c4552f', u, v + 2, 15, 10 + up)
  b.disk('#ed8a42', u - 1, v - up, 13, 8)
  b.disk('#3a1f2c', u + 2, v + 3, 5, 3)
  b.disk('#ffb35c', u - 7, v + 5, 6, 4)
  b.d(ink, u - 10, v + 4, 4, 1)
  b.line('#ed8a42', u + 4, v + 9, u - 12, v + 10, 3)
  for (const k of [-3, 2, 7]) b.d('#fff3bb', u + k, v - 6 - up, 2, 2)
}

// It has turned over: its head lies to the right, its tail beats, and every spot on its back is a small flame.
function awake(b, u, v, up, t, blink) {
  b.disk('#ff8a3c', u, v + 4, 17, 11)
  b.disk('#ed6a32', u - 2, v + 3, 14, 9 + up)
  b.disk('#ffb35c', u - 3, v + 1 - up, 12, 7)
  b.disk('#c4552f', u - 3, v + 6, 6, 3)
  for (const [n, k] of [-11, -6, -1, 4].entries()) {
    const high = 5 + Math.round(2.5 * Math.sin(t * 5 + n * 2))
    b.d('#ff8051', u + k, v - 6 - high, 3, high)
    b.d('#ffe78e', u + k + 1, v - 5 - high + 2, 1, high - 1)
  }
  b.disk('#ffcc87', u + 9, v + 4, 7, 5)
  b.d(ink, u + 8, v + 8, 6, 1)
  if (blink) b.d(ink, u + 8, v + 2, 4, 1)
  else {
    b.d(ink, u + 7, v, 5, 5)
    b.d('#fff3bb', u + 8, v, 3, 4)
    b.d(ink, u + 9, v + 1, 1, 3)
  }
  const beat = Math.round(3 * Math.sin(t * Math.PI))
  b.line('#ed6a32', u - 12, v + 7, u - 17, v - 3 + beat, 3)
  b.d('#ffe78e', u - 18, v - 5 + beat, 3, 3)
}

const kind = {
  layer: -1,
  // The steps of its body carry her, and she can walk past in front of it.
  box: (it) =>
    (it.ledges ??= steps.map(([from, to, up]) => ({
      left: it.x + from,
      right: it.x + to,
      top: it.y - up,
      bottom: it.y - up + 6,
      ledge: true,
    }))),
  start(it, w) {
    it.hot = w.on(it.land, 'heat') ? 1 : 0
    it.woke = it.hot ? -99 : null
    it.ledges = null
  },
  bounds: (it) => ({
    left: it.x + door.x - door.r,
    right: it.x + door.x + door.r,
    top: it.y + door.y - door.r,
    bottom: it.y,
  }),
  cold: (it) => it.woke === null,
  // One flame is what it has been waiting for.
  kindle(it, w) {
    if (it.woke !== null) return false
    w.set(it.land, 'heat', true, true)
    return true
  },
  step(it, w, dt) {
    if (it.woke === null) {
      if (w.ticks % 480 === 0) w.noise('hum', it.x, it.y - 30, { soft: true, volume: 0.35, range: 200 })
      if (!w.on(it.land, 'heat')) return
      it.woke = w.time
      w.gear.tools.stick.douse()
      w.noise('lick', it.x + door.x, it.y + door.y)
    }
    const age = w.time - it.woke
    it.hot = Math.min(1, it.hot + dt / 5)
    if (age > 1 && age - dt <= 1) w.noise('flare', it.x, it.y - 30)
    if (age > 3 && age - dt <= 3) {
      done(w, it, { x: it.x + door.x, y: it.y + door.y })
      w.call('steam', it.x, it.y - 130, it, 260)
    }
    // Its ears let off steam in turn, on the beat: left, right.
    const second = Math.floor(w.time)
    if (age > 3 && second !== it.second) {
      const ear = it.x + (second % 2 ? 38 : -38)
      if (age - dt > 3) w.noise('puff', ear, it.y - 140, { volume: 0.4, range: 300 })
      w.puff({
        x: ear,
        y: it.y - 146,
        vy: -40,
        spread: 12,
        wide: 5,
        count: w.reduced ? 3 : 9,
        gravity: -16,
        life: 1.7,
        colors: ['#e4f1ea', '#c5b6b1', '#a99fae'],
      })
    }
    it.second = second
  },
  light: (it) => ({ x: it.x + 8, y: it.y - 30, radius: 70 + 90 * it.hot, hot: it.hot === 1 }),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    bear(b.ctx, x, y)
    // Curled up behind the glass, and it breathes: once in four seconds.
    const time = w.reduced ? 0 : t
    const up = R(Math.sin((time * Math.PI) / 2) * (it.purrs ? 2 : 1))
    const [u, v] = [x + 8, y - 30]
    const age = it.woke === null ? -1 : w.time - it.woke
    if (age < 2) asleep(b, u, v, up)
    if (age >= 0 && age < 2) {
      // It swallows, and opens one eye.
      const far = Math.max(0, 1 - age * 1.6)
      if (far) b.disk('#ffe78e', u - 9 + 20 * far, v + 5 - 4 * far, 3, 4)
      if (age > 1) {
        b.d(ink, u - 11, v + 1, 5, 4)
        b.d('#fff3bb', u - 10, v + 2, 3, 2)
      }
    }
    if (age >= 2) {
      // For whoever lies on its roof or strokes it, it turns over and shuts its eyes.
      const glad = it.purrs || w.time - (it.stroked ?? -9) < 1.4
      b.ctx.save()
      if (it.purrs) {
        b.ctx.translate(2 * u, 0)
        b.ctx.scale(-1, 1)
      }
      awake(b, u, v, up, time, glad || time % 4.3 < 0.14)
      b.ctx.restore()
    }
    b.d('#d5f2ea', u - 14, v - 11, 7, 2)
    b.d('#d5f2ea', u - 16, v - 8, 3, 2)
    emit(b.ctx, u, v, 64 + 66 * it.hot, 0xff8a3c, 0.55 + 0.1 * up + 0.35 * it.hot)
    it.sinceTap = w.reduced ? 1 : w.time - (it.tapped ?? -9)
    gauge(it, b, x + 116, y - 92, age, time)
  },
}

const face0 = still(40, 40, ({ d, disk }) => {
  disk(ink, 20, 20, 19)
  disk(light, 20, 19, 17)
  disk(dark, 20, 21, 16)
  disk(ink, 20, 20, 14)
  disk('#fff3bb', 20, 20, 13)
  for (let n = 0; n <= 8; n++) {
    const a = Math.PI * (0.8 + (n * 1.4) / 8)
    d(n > 5 ? '#9f514b' : ink, 19.5 + 11 * Math.cos(a), 19.5 + 11 * Math.sin(a), 2, 2)
  }
})

// A fat gauge on a pipe from the bear's shoulder. Somebody has painted a pillow where its needle lies.
function gauge(it, b, x, y, age, t) {
  b.d(ink, x - 42, y + 25, 46, 8)
  b.d(face, x - 42, y + 26, 45, 6)
  b.d(light, x - 42, y + 26, 45, 2)
  b.d(ink, x - 4, y + 14, 8, 18)
  b.d(face, x - 3, y + 14, 6, 17)
  b.d(light, x - 3, y + 14, 2, 17)
  face0(b.ctx, x, y + 20)
  b.d('#8fa6c8', x - 11, y + 5, 9, 5)
  b.d('#d5e4f0', x - 11, y + 5, 9, 2)
  const u = Math.max(0, Math.min(1, (age - 2) / 2.4))
  // Somebody has tapped on the glass, as one does.
  const tapped = Math.min(1, it.sinceTap ?? 1)
  const knock = 0.5 * (1 - tapped) * Math.sin(tapped * 22)
  // Up from its pillow, once too far, and then it stands and trembles.
  const over = u < 1 ? Math.sin(u * Math.PI) * 0.35 : 0.04 * Math.sin(t * 9)
  const a = Math.PI * (0.86 + 0.94 * u * u * (3 - 2 * u)) + (u ? over : 0.03 * Math.sin(t * 1.6)) + knock
  const [c, s] = [Math.cos(a), Math.sin(a)]
  b.line(ink, x, y, x + 11 * c, y + 11 * s, 2)
  b.disk('#9f514b', x, y, 2)
}

export const boiler = (more) => ({ kind, w: w0, h: h0, free: true, ...more })
