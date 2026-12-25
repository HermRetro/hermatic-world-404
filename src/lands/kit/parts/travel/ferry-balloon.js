import { ink, plum, red, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import * as art from '../rides/art.js'
import { brass, iron, wood } from '../rides/art.js'
import { footAt } from '../rides/path.js'
import { size } from '../../tiles.js'
import { carKind } from './car.js'
import { showRow } from './choose.js'
import { cloud, wisps } from './cloud.js'
import { prompts } from '../../../words.js'

const R = Math.round

const skin = art.sprite(
  72,
  82,
  art.inked((b) => {
    const tones = ['#c9653f', '#ed965b', '#ffb45e', '#ed965b', '#ffb45e', '#ed965b', '#c9653f']
    for (let v = 2; v < 74; v++) {
      const k = v < 34 ? Math.sqrt(1 - ((34 - v) / 32) ** 2) : 1 - ((v - 34) / 40) ** 2 * 0.76
      const half = Math.max(3, 33 * k)
      for (let u = -R(half); u < R(half); u++) {
        const lane = Math.asin(Math.max(-1, Math.min(1, u / half))) / Math.PI + 0.5
        const deep = u / 33 + (v - 24) / 74
        let tone = tones[Math.min(6, Math.floor(lane * 7))]
        if (deep > 0.55) tone = tone === '#ffb45e' ? '#c9653f' : red
        if (deep > 0.98) tone = '#6d3945'
        b.d(tone, 36 + u, v)
      }
    }
    // Cal's own belt round it: a cream band with buttons, let out by one.
    for (let u = -32; u <= 32; u++) {
      const sag = R(4 * (1 - (u / 33) ** 2))
      b.d(u > 16 ? '#c9b490' : cream, 36 + u, 36 + sag, 1, 5)
      if ((u + 32) % 13 === 6) b.d(brass.dark, 36 + u, 38 + sag, 2, 2)
    }
    for (let u = -14; u < 2; u++) b.d(peach, 36 + u, 4 + R(((u + 6) / 6) ** 2), 1, 1)
    b.d(iron.dark, 28, 74, 16, 4)
    b.d(brass.face, 28, 74, 16, 1)
  }),
)

const wicker = art.sprite(30, 18, (b) => {
  b.d(ink, 1, 1, 28, 17)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      const odd = (i + j) % 2
      b.d(odd ? wood.light : wood.face, 2 + i * 4 + (i > 2 ? 2 : 0), 4 + j * 3, 4, 3)
      b.d(odd ? peach : wood.dark, 2 + i * 4 + (i > 2 ? 2 : 0), (odd ? 4 : 6) + j * 3, odd ? 2 : 4, 1)
    }
  b.d(wood.dark, 14, 4, 2, 13)
  b.d(ink, 0, 0, 30, 4)
  b.d(wood.light, 1, 1, 28, 2)
  b.d(peach, 1, 1, 28, 1)
})

/** Where the basket stands: beside the pole, on whatever ground there is. */
function landing(place, w) {
  const [dx, dy] = place.set
  const x = R(place.x + dx * size)
  const y = R(place.y + dy * size)
  return { x, y: footAt(w, x, y, 24) ?? y }
}

const burns = (car) => car.fire > 0.05

function ropes(b, x, y, top, half) {
  for (const s of [-1, 1]) {
    b.line('#452b3e', x + s * 13 + 1, y - 15, x + s * half + 1, top)
    b.line('#d48a59', x + s * 13, y - 15, x + s * half, top)
  }
}

export const ferryBalloon = carKind({
  net: 'balloon',
  word: prompts.climbIn,
  w: 30,
  h: 52,
  stance: 'stand',
  upright: true,
  seat: { y: 3 },
  fast: 210,
  push: 130,
  pace: 46,
  fade: { from: 170, to: 330 },
  least: 2.5,
  nowhere: -1,
  row: 56,
  run: 'flare',
  stride: 130,
  way(place, w) {
    const { x, y } = landing(place, w)
    return [
      { x, y },
      { x, y: y - (place.up ?? 400) },
    ]
  },
  beside: (place) => {
    const side = Math.sign(-place.set[0]) || 1
    return [side * 26, -side * 26, 0]
  },
  heading: () => -1,
  stir(car, w, dt) {
    const rises = car.heading > 0 && car.v > 4
    car.fire = Math.max(0, Math.min(1, (car.fire ?? 0) + (rises ? 4 : -2) * dt))
    car.dx = w.reduced ? 0 : 3 * Math.sin(w.time * 0.9) * Math.min(1, car.v / 80)
  },
  depart: (car, w) => w.noise('flare', car.x, car.y - 50),
  light: (car) => ({ x: car.x, y: car.y - 48, radius: 56 + 40 * (car.fire ?? 0), hot: burns(car) }),
  paint(car, b, w, t) {
    const x = R(car.x)
    const y = R(car.y)
    cloud(b, car.veil, w.reduced ? 0 : car.roll, w.hour())
    b.d(ink, x - 14, y - 16, 29, 15)
    b.d(wood.deep, x - 13, y - 15, 27, 13)
    // Down a shaft only the basket fits. The balloon stays up in the light, at the other end of its ropes.
    const long = car.at.rope && car.veil < 1
    if (long) {
      const top = Math.min(y - 60, car.line.ys.at(-1) - 60)
      ropes(b, x, y, y - 52, 3)
      b.d('#452b3e', x + 1, top, 1, y - 52 - top)
      b.d('#d48a59', x, top, 1, y - 52 - top)
      b.d(ink, x - 3, y - 54, 7, 4)
      b.d(brass.face, x - 2, y - 53, 5, 2)
      return emit(b.ctx, x, y - 48, 50, undefined, 0.5)
    }
    const sway = w.reduced ? 0 : 0.035 * Math.sin(w.time * 0.9)
    skin(b.ctx, x, y - 52, { sway })
    ropes(b, x, y, y - 54, 8)
    b.d(ink, x - 5, y - 52, 11, 5)
    b.d(iron.face, x - 4, y - 51, 9, 3)
    b.d(iron.light, x - 4, y - 51, 9, 1)
    const fire = car.fire ?? 0
    const tall = 2 + R(9 * fire) + (burns(car) && !w.reduced ? R(1.5 * Math.sin(t * 11)) : 0)
    for (let i = 0; i < tall; i++) {
      const half = R((1 - i / tall) * (1 + 2 * fire))
      b.d(i < tall * 0.5 ? cream : peach, x - half, y - 53 - i, 2 * half + 1)
    }
    emit(b.ctx, x, y - 54, 50 + 40 * fire, undefined, 0.6 + 0.4 * fire)
  },
  near(car, b, w) {
    const x = R(car.x)
    const y = R(car.y)
    wicker(b.ctx, x, y)
    // A bag of sand and a tin mug on a hook.
    b.d(ink, x - 19, y - 14, 6, 9)
    b.d('#a9835f', x - 18, y - 13, 4, 7)
    b.d(peach, x - 18, y - 13, 1, 7)
    b.d(plum, x + 15, y - 14, 4, 5)
    b.d('#a9a2c0', x + 15, y - 14, 3, 4)
    b.d(rose, x - 12, y - 1, 25, 1)
    wisps(b, x, y, car.veil, w.reduced ? 0 : car.roll, w.hour())
    if (car.trip?.stage === 'choose') showRow(b, car.trip.row, w, x, y - ferryBalloon.art.row)
  },
})
