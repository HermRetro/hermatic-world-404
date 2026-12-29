import { ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { wings } from '../../kit/parts/creatures/wings.js'

// A lark of tin on the last twig in the east, as tall as she. Wound up it sings the first light of a day. First the
// finches near it answer, then one tree after the other, and at last somebody who has not been asked for long.
const R = Math.round
const S = Math.sin

/** Seconds after the last turn of the key: the others answer, the look goes along the crowns, who is there. */
export const song = { answers: 1.6, looks: 5.2, there: 9.2, ends: 9.6 }

const tin = { deep: '#33405e', mid: '#5d7796', light: '#a5d8d8', rim: cream }
const brass = { deep: '#7d4348', mid: '#c98446', light: peach }

/** Looks to the left, over the land. `foot` is where its feet are. */
function bird({ d, disk, line }, open) {
  const oval = (tone, x, y, w, h) => disk(tone, x, y, w, h)
  // Its tail is one sheet of tin, bent twice.
  for (let v = 0; v < 26; v++) d(ink, 36 + v * 0.5, 34 + v * 0.75, 9)
  for (let v = 0; v < 24; v++) d(v % 8 < 6 ? tin.mid : tin.deep, 37 + v * 0.5, 35 + v * 0.75, 7)
  oval(ink, 28, 33, 16, 15)
  oval(tin.mid, 28, 33, 14.6, 13.6)
  oval(tin.deep, 31, 37, 11, 9)
  oval(tin.mid, 29, 35, 11, 9)
  oval(ink, 21, 15, 11, 10)
  oval(tin.mid, 21, 15, 9.6, 8.6)
  oval(tin.light, 18, 11, 5, 3)
  // A crest, and a beak in two halves.
  for (let n = 0; n < 4; n++) d(ink, 22 + n * 3, 5 - n, 4, 5)
  for (let n = 0; n < 3; n++) d(tin.light, 23 + n * 3, 5 - n, 2, 3)
  line(ink, 11, 14, 3, 13 - open * 4, 3)
  line(brass.light, 11, 14, 4, 14 - open * 4)
  line(ink, 11, 17, 4, 17 + open * 3, 2)
  line(brass.mid, 11, 17, 5, 17 + open * 3)
  disk(ink, 17, 14, 2.4)
  d(cream, 16, 13, 2, 2)
  // Its breast is riveted on, and where the evening falls on it the tin is bright.
  for (let v = 0; v < 18; v++) d(tin.light, 14 + (v - 9) ** 2 * 0.045, 24 + v, 3)
  for (const [x, y] of [[20, 24], [17, 31], [18, 39], [24, 44]]) d(cream, x, y, 1, 1) // prettier-ignore
  for (const x of [23, 31]) {
    d(ink, x - 1, 46, 4, 9)
    d(brass.mid, x, 46, 2, 8)
    d(ink, x - 5, 53, 9, 3)
    d(brass.light, x - 4, 54, 7)
  }
}
const drawn = [0, 1].map((open) => still(66, 56, (b) => bird(b, open)))

/** The wing over the keyhole's plate goes up by itself, a sheet with five notches. */
function sheet({ d }, x, y, up) {
  for (let n = 0; n < 20; n++) {
    const rise = -up * n * 0.9 + (1 - up) * n * 0.35
    const deep = 9 - n * 0.3 - (n % 4 === 3 ? 2 : 0)
    d(ink, x + n, y + rise - 1, 1, deep + 2)
    d(n % 4 ? tin.light : tin.mid, x + n, y + rise, 1, 2)
    d(n % 4 ? tin.mid : tin.deep, x + n, y + rise + 2, 1, deep - 2)
  }
}

// Whoever sits down near it, and when.
const near = [[-62, 0], [-44, 0.7], [-78, 1.2], [44, 1.6], [58, 2.1], [-30, 2.7], [-95, 3.1]] // prettier-ignore
const singing = (it) => it.t >= 0 && it.t < song.ends

function guests(it, b, w) {
  for (const [n, [dx, from]] of near.entries()) {
    const u = (it.t - song.answers - from) / 1.1
    const off = (it.t - song.there - n * 0.07) / 1.4
    if (u < 0 || off > 1) continue
    // On the boards there is room for five, the others sit on the lower ones.
    const seat = [it.x + dx, it.y + (dx < -66 ? 32 : 0)]
    if (off > 0) {
      const y = seat[1] - 130 * off - 8
      it.wings.draw(it, b, w, n, seat[0] - 330 * off * off, y, -1, 'fly')
    } else if (u < 1 && !w.reduced) {
      const left = (1 - u) ** 2
      const side = dx < 0 ? -1 : 1
      const y = seat[1] - 8 - 90 * left + 10 * S(u * 14 + n) * left
      it.wings.draw(it, b, w, n, seat[0] + side * 200 * left, y, -side, 'fly')
    } else {
      const calls = Math.floor(it.t * 2.6 + n * 0.4) % 3 === 0
      it.wings.draw(it, b, w, n, seat[0], seat[1], dx < 0 ? 1 : -1, calls ? 'up' : 'sit')
    }
  }
}

const lark = {
  layer: 2,
  always: true,
  start(it) {
    it.t = -1
    it.glow = it.clock = 0
    it.wings = wings.finch
  },
  sing(it, w) {
    it.t = 0
    it.beat = -1
  },
  step(it, w, dt) {
    it.key ??= it.land.things.find((one) => one.name === 'lark-key')
    it.clock += dt
    it.glow += ((singing(it) ? 1 : 0) - it.glow) * Math.min(1, dt * 1.2)
    if (it.t < 0) return
    it.t += dt
    const beat = Math.floor(it.t / 0.8)
    if (beat !== it.beat && singing(it)) {
      it.beat = beat
      if (it.t < song.looks) w.call('lark', it.x - 24, it.y - 42, it, 700, { volume: 0.9 })
      if (it.t > song.answers) {
        const [dx] = near[beat % near.length]
        w.noise(beat % 2 ? 'bird' : 'lark', it.x + dx, it.y - 10, { volume: 0.6 })
      }
    }
    // There it has got to whoever is asked for by the name `asks`.
    if (it.t - dt < song.there && it.t >= song.there) {
      const great = it.land.things.find((one) => one.name === it.asks)
      great?.kind.asks(great, w)
    }
    if (it.t >= song.ends) it.t = -1
  },
  light: (it) =>
    it.glow > 0.05 ? { x: it.x - 8, y: it.y - 36, radius: 40 + R(it.glow * 6) * 16 } : null,
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.glow > 0.05) {
      emit(b.ctx, x - 10, y - 38, 40 + R(it.glow * 6) * 18, peach, 0.75 * it.glow)
      if (it.t >= 0) guests(it, b, w)
    }
    const calls = singing(it) && !w.reduced && (it.t * 5) % 4 < 2.4
    // While it sings it stands on its toes.
    const tall = calls ? 1 : 0
    drawn[calls || (singing(it) && w.reduced) ? 1 : 0](b.ctx, x + 5, y + 1)
    // Each ratchet click lights a brass feather.
    const wound = Math.floor((it.key?.wound ?? 0) * 3)
    for (let i = 0; i < 3; i++) {
      const u = x + 14 + 4 * i
      const v = y - 17 + 6 * i
      b.d(ink, u - 1, v - 1, 6, 5)
      b.d(i < wound ? brass.light : tin.deep, u, v, 4, 3)
      b.d(i < wound ? cream : tin.mid, u, v, 2, 1)
    }
    if (tall) b.d(tin.light, x - 14, y - 48, 7, 1)
    const up = singing(it) ? (w.reduced ? 0.6 : 0.55 + 0.45 * S(it.t * 16)) : 0
    sheet(b, x + 2, y - 31, up)
  },
}

/** The tin lark. `kind.sing` winds it up; `asks` is the name of whoever is asked at the end. */
export const tinLark = (more = {}) => ({ kind: lark, era: 'now', w: 60, h: 56, ...more })

// Tree after tree, all along the crowns: each has a few finches in it that go up as the song reaches them.
const flights = Array.from({ length: 22 }, (_, n) => ({
  far: (n + 0.5) / 22,
  aside: ((n * 37) % 60) - 30,
  up: 60 + ((n * 53) % 70),
  way: n % 3 ? -1 : 1,
}))

const timeOf = (it) => (it.singer ??= it.land.things.find((one) => one.name === it.on)).t

const chorus = {
  layer: 4,
  always: true,
  start(it) {
    it.clock = 0
    it.said = 0
    it.wings = wings.finch
  },
  step(it, w, dt) {
    it.clock += dt
    const t = timeOf(it)
    const u = (t - song.looks) / (song.there - song.looks)
    if (t < 0 || u < 0) return void (it.said = 0)
    if (u > 1.2) return
    // The look goes along with the answer. With reduced motion it is there at once.
    const smooth = Math.min(1, u) ** 2 * (3 - 2 * Math.min(1, u))
    it.at = it.from + (it.to - it.from) * (w.reduced ? 1 : smooth)
    if (u < 1) w.glance(it.at, it.y, 0.3)
    const n = Math.floor(u * 11)
    if (n > it.said) {
      it.said = n
      w.noise(n % 3 ? 'bird' : 'lark', it.at, it.y, { range: 4000, volume: 0.8, depth: 0.2 })
    }
  },
  paint(it, b, w) {
    const t = timeOf(it)
    if (t < song.looks || w.reduced) return
    for (const [n, one] of flights.entries()) {
      const starts = song.looks + (song.there - song.looks) * (0.12 + 0.76 * one.far)
      const u = (t - starts) / 2.2
      if (u < 0 || u > 1) continue
      const x = it.from + (it.to - it.from) * one.far + one.aside
      for (let m = 0; m < 3; m++) {
        const v = u - m * 0.07
        if (v < 0) continue
        const y = it.y + 70 - (90 + one.up) * v * (2 - v) + 7 * S(v * 20 + m)
        it.wings.draw(it, b, w, n + m, x + one.way * (120 * v + m * 26), y, one.way, 'fly')
      }
    }
  },
}

/** Everybody between the lark `on` and somewhere else, x to x in the world, who answers one after the other. */
export const answers = ({ from, to, ...more }) => ({
  kind: chorus,
  free: true,
  era: 'now',
  from,
  to,
  w: Math.abs(to - from) + 700,
  h: 400,
  ...more,
})
