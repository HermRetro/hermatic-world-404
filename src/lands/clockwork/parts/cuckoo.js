import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'
import { numeral, roman } from '../look/numerals.js'

// What belongs to the round room that goes by the clock: a plate over each of its ways with the hours at which that
// way is open, the bird on its hub, and somebody from the bath.
const R = Math.round
const ink = '#17101c'
const [dark, face, light, rim] = ['#5c344a', '#85494a', '#d98a52', '#ffe3a0']
const cell = [22, 15]

const plate = {
  layer: -1,
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: 60 }),
  paint(it, b, w) {
    const wide = it.w
    const [x, y] = [R(it.x - wide / 2), R(it.y - it.h)]
    for (const u of it.chains ? [8, wide - 10] : [])
      for (let v = -it.chains; v < 0; v += 4) {
        b.d(ink, x + u - 1, y + v, 4, 4)
        b.d(light, x + u, y + v, 2, 3)
      }
    b.d(ink, x - 1, y - 1, wide + 2, it.h + 2)
    b.d(face, x, y, wide, it.h)
    b.d(rim, x, y, wide, 1)
    b.d(dark, x, y + it.h - 2, wide, 2)
    b.d(ink, x + 2, y + 2, wide - 4, it.h - 4)
    for (const u of [1, wide - 2]) for (const v of [1, it.h - 2]) b.d(rim, x + u, y + v, 1, 1)
    const hour = w.sky.clock()
    const now = roman(hour)
    const next = roman(Math.floor(hour)+1)
    it.lines.forEach((line, r) =>
      line.forEach((word, n) => {
        const [u, v] = [x + 2 + R((n + 0.5) * cell[0]), y + 4 + r * cell[1]]
        const on = word === now
        // The hour that is now has a frame of its own, for whoever does not see the light.
        if (on) {
          b.d(light, u - 10, v - 2, 20, 12)
          b.d('#2a1720', u - 9, v - 1, 18, 10)
        }
        numeral(b.d, word, u, v, on ? '#fff3bb' : '#8a5a45', 7)
        // A short underline creeps along under the next arrival. The
        // current hour is framed, so either remains readable at a glance.
        if (word===next) {
          const ready = it.land.state.rehearsal > w.time
          if (ready) b.d(ink, u-10,v-2,20,12)
          if (ready) numeral(b.d,word,u,v,rim,7)
          b.d(ready?'#fff3bb':rim,u-8,v+8,ready?16:1+Math.floor((hour%1)*16),1)
        }
        if (on) emit(b.ctx, u, v + 3, 34, 0xffc27a, 1)
      }),
    )
  },
}
/** `text` as in `signs`: one line of numerals under the other. `chains` is how far up it hangs from. */
export const hourPlate = ({ text, ...more }) => {
  const lines = text.split('\n').map((line) => line.split(/ +/))
  const wide = Math.max(...lines.map((line) => line.length)) * cell[0] + 4
  return { kind: plate, w: wide, h: lines.length * cell[1] + 4, free: true, lines, ...more }
}

// The bird: half as tall as she, of wood, and it has seen everything go round.
const body = still(34, 34, ({ d, disk }) => {
  disk(ink, 16, 22, 11, 12)
  disk('#a8624a', 16, 22, 10, 11)
  disk('#d98a52', 14, 24, 7, 8)
  for (const v of [21, 25, 29])
    for (const u of [9, 13, 17]) d('#ffcc87', u + (v === 25 ? 2 : 0), v, 2, 1)
  // Its tail hangs down behind.
  d(ink, 24, 24, 8, 5)
  d('#7c443f', 24, 25, 7, 3)
})
const wing = still(14, 16, ({ d }) => {
  for (let v = 0; v < 13; v++) {
    const wide = Math.max(3, 11 - Math.abs(v - 4))
    d(ink, 12 - wide - 1, v + 1, wide + 2, 2)
  }
  for (let v = 0; v < 12; v++) {
    const wide = Math.max(2, 10 - Math.abs(v - 4))
    d(v % 4 === 3 ? '#2f6d63' : '#4fa088', 12 - wide, v + 1, wide, 1)
  }
})

// A knock on the wooden bird makes it rehearse the next hour.
// The matching exits light up, even on the other side of the floor.
export function rehearse(it,w) {
  if (it.out) return 'locked'
  const next = Math.floor(w.sky.clock())+1
  it.land.state.rehearsal=w.time+3.2
  it.out=3.2
  it.said=0
  it.silent=next%12===4
  w.noise('flap',it.x,it.y-20)
  return 'operate'
}

const bird = {
  touchedBy: { bobbin: rehearse, fork: rehearse },
  acceptsTool: it=>!it.out,
  layer: -1,
  start(it, w) {
    it.out = 0
    it.said = null
    it.hour = Math.floor(w.sky.clock())
  },
  step(it, w, dt) {
    const hour = Math.floor(w.sky.clock())
    if (hour !== it.hour) {
      it.land.state.rehearsal = 0
      it.hour = hour
      it.out = 3.2
      it.silent = hour % 12 === 4
      it.said = 0
      w.noise('flap', it.x, it.y - 20)
    }
    if (!it.out) return
    it.out = Math.max(0, it.out - dt)
    // Twice, as it was taught; and at four there is nothing.
    const call = it.out > 2.4 ? 0 : it.out > 1.2 ? 1 : 2
    if (call === it.said) return
    it.said = call
    if (!it.silent) w.call('cuckoo', it.x, it.y - 26, it, 220)
    else if (call === 1) w.puff({ x: it.x + 12, y: it.y - 24, vy: 8, count: 3, colors: ['#8a84a6'] })
  },
  paint(it, b, w, t) {
    const [x, y0] = [R(it.x), R(it.y)]
    const out = it.out > 0
    const beat = w.reduced ? 0 : 1
    const up = out ? 5 + beat * R(Math.abs(Math.sin(it.out * 2.6)) * 3) : 0
    const y = y0 - up
    if (it.land.state.rehearsal > w.time) {
      b.d(ink,x-15,y-57,31,15)
      b.d(rim,x-14,y-56,29,13)
      b.d(dark,x-13,y-55,27,11)
      numeral(b.d,roman(Math.floor(w.sky.clock())+1),x,y-53,'#fff3bb',7)
    }
    // On a pair of iron legs that come out of the hub.
    for (const u of [-3, 2]) {
      b.d(ink, x + u - 1, y - 3, 3, up + 6)
      b.d(light, x + u, y - 3, 1, up + 6)
    }
    body(b.ctx, x, y)
    const open = out && it.said > 0 && it.out % 1.2 > 0.5
    wing(b.ctx, x + 6, y - (out ? 6 + beat * R(Math.sin(it.out * 13) * 2) : 2))
    // Its head follows whoever is there.
    const side = Math.abs(w.hero.x - it.x) < 6 ? 0 : w.hero.x > it.x ? 1 : -1
    const [u, v] = [x + side * 3 - 1, y - 25 + (w.hero.y > it.y + 40 && !out ? 2 : 0)]
    b.disk(ink, u, v, 8, 7)
    b.disk('#a8624a', u, v, 7, 6)
    b.disk('#d98a52', u - 1, v - 2, 4, 3)
    b.d('#9f514b', u - 1, v - 11, 3, 4)
    b.d('#9f514b', u - 4, v - 9, 3, 2)
    const face = side || 1
    b.d('#fff3bb', u + face * 3 - 2, v - 3, 5, 5)
    b.d(ink, u + face * 4 - 1, v - 2 + (t % 5 < 0.12 && !w.reduced ? 1 : 0), 2, 3)
    b.d(ink, u + face * 7 - 1, v - 1, 3, 4)
    for (const w0 of [0, 1]) {
      const long = face * 7
      const from = face > 0 ? u + 7 : u + long - 1 - 5
      const v0 = v + (w0 ? 2 + (open ? 3 : 0) : 0)
      b.d(ink, from, v0 - 1, 7, 4)
      b.d(w0 ? '#d98a52' : '#ffcc87', from, v0, 6, 2)
    }
  },
}
export const cuckooBird = (options) => ({ kind: bird, w: 30, h: 34, free: true, ...options })

// It lives in the bath, and falls out of it every hour. It says so.
export const duck = (options) => ({
  ...load({
    name: 'duck',
    w: 13,
    h: 12,
    weight: 0.2,
    floats: true,
    paint({ d, disk }) {
      disk(ink, 6, 8, 7, 5)
      disk('#ffcc87', 6, 8, 6, 4)
      d('#d98a52', 2, 10, 9, 2)
      disk(ink, 9, 4, 4, 4)
      disk('#ffcc87', 9, 4, 3, 3)
      d('#fff3bb', 8, 2, 2, 1)
      d(ink, 10, 3, 1, 2)
      d('#cf5b46', 12, 4, 3, 2)
      d('#d98a52', 3, 7, 4, 2)
    },
    step(it, w) {
      // Whoever swam away is back in the bath by the hour, if nobody looks.
      const away = Math.hypot(it.x - it.homeX, it.y - it.homeY) > 220
      if (w.sky.struck === null || !away || w.carried === it) return
      const seen = (x, y) => Math.abs(w.hero.x - x) < 360 && Math.abs(w.hero.y - y) < 220
      if (!seen(it.x, it.y) && !seen(it.homeX, it.homeY)) w.begin(it)
    },
    onLand(it, w, speed) {
      if (speed > 50) w.call('duck', it.x, it.y - 6, it, 200, { sound: 'duck' })
    },
  }),
  ...options,
})
