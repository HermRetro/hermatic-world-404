import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import * as art from '../rides/art.js'
import { brass, iron, wood } from '../rides/art.js'
import { track } from '../rides/path.js'
import { carKind, leanOf } from './car.js'
import { showRow } from './choose.js'
import { cloud, wisps } from './cloud.js'
import { prompts } from '../../../words.js'

const R = Math.round
// How much of its line belongs to a stop: so far away it is out of sight.
const reach = 760
// The rails lie so far below the floor of the platform.
const deep = 9
const [wide, tall] = [108, 58]

// The windows from the left, `[from, width]`. She sits behind the one in the middle.
const panes = [
  [8, 13],
  [24, 13],
  [41, 26],
  [71, 13],
  [87, 13],
]
const [sill, head] = [36, 15]

const inside = art.sprite(wide, tall, (b) => {
  b.d('#5c344a', 4, 9, 100, 38)
  b.d('#7c4a50', 4, 9, 100, 13)
  for (let u = 6; u < 102; u += 8) b.d('#533951', u, 22, 1, 24)
  // Seats with high backs, and nets for luggage over them.
  for (const u of [10, 76]) {
    b.d(ink, u, 24, 22, 23)
    b.d('#478d91', u + 1, 25, 20, 21)
    b.d('#94ffe7', u + 1, 25, 20, 1)
  }
  b.d(ink, 38, 27, 32, 20)
  b.d('#478d91', 39, 28, 30, 18)
  b.d('#94ffe7', 39, 28, 30, 1)
  for (const u of [12, 80]) {
    b.d(peach, u, 17, 16, 1)
    b.d(wood.light, u + 3, 13, 9, 4)
    b.d(peach, u + 3, 13, 9, 1)
  }
  b.d(ink, 53, 8, 2, 4)
  b.d(peach, 50, 11, 8, 3)
  b.d(cream, 52, 12, 4, 2)
})

const outside = art.sprite(wide, tall, (b) => {
  const open = (u) => panes.some(([from, w]) => u >= from && u < from + w)
  // The wall, left out where the windows are.
  for (let u = 1; u < wide - 1; u++) {
    const edge = u < 3 || u > wide - 4
    const tone = edge ? '#6d3945' : u % 26 === 0 ? '#8a4350' : red
    if (open(u)) {
      b.d(tone, u, 8, 1, head - 8)
      b.d(tone, u, sill, 1, 11)
    } else b.d(tone, u, 8, 1, 39)
  }
  for (const u of [0, wide - 1]) b.d(ink, u, 8, 1, 40)
  for (const [u, w] of panes) {
    b.d(ink, u - 1, head - 1, w + 2, 1)
    b.d(ink, u - 1, sill, w + 2, 1)
    b.d(ink, u - 1, head - 1, 1, sill - head + 2)
    b.d(ink, u + w, head - 1, 1, sill - head + 2)
    b.d(peach, u - 1, sill + 1, w + 2, 1)
    b.d(cream, u, head, 1, 3)
  }
  // A cream band, and a line of brass under it.
  b.d(cream, 2, 41, wide - 4, 2)
  b.d(brass.dark, 2, 44, wide - 4, 1)
  b.d(ink, 1, 47, wide - 2, 3)
  b.d('#6d3945', 2, 47, wide - 4, 1)
  // The roof with its rim of light, and a small raised part with panes of its own.
  b.d(ink, 1, 3, wide - 2, 6)
  b.d(plum, 2, 4, wide - 4, 4)
  b.d(violet, 4, 4, wide - 8, 1)
  b.d(ink, 24, 0, 60, 4)
  b.d(peach, 26, 1, 56, 1)
  for (let u = 30; u < 80; u += 9) b.d('#ffb45e', u, 2, 6, 1)
  b.d(peach, 2, 3, 22, 1)
  b.d(peach, 84, 3, 22, 1)
  // Lamps at both ends.
  for (const u of [0, wide - 4]) {
    b.d(ink, u, 37, 4, 7)
    b.d('#ffb45e', u + 1, 38, 2, 5)
  }
})

/** Whatever lies along the rails: two rows of small lights, thick near the coach and thin far from it. */
function starRails(b, car, w) {
  const { line, s, way } = car
  const ahead = car.trip || car.mode !== 'waits' ? 430 : 150
  for (let i = Math.floor((s - ahead) / 6); i * 6 < s + ahead; i++) {
    const at = i * 6
    if (at < 0 || at > line.length) continue
    const far = (at - s) * way
    // It lights up before the coach comes and goes out behind it.
    const near = far > 0 ? 1 - far / ahead : 1 + far / (ahead * 0.5)
    if (speck(i, 3, 91) > near * 1.5) continue
    const { x, y, tx, ty } = line.at(at)
    // Under its wheels, whichever way the line was drawn.
    const below = tx < 0 ? -1 : 1
    const [dx, dy] = [-ty * below, tx * below]
    const [u, v] = [R(x + dx * deep), R(y + dy * deep)]
    const tone = near > 0.66 ? cream : near > 0.33 ? peach : violet
    b.d(tone, u, v, 3, 1)
    b.d(near > 0.5 ? rose : plum, R(x + dx * (deep + 4)), R(y + dy * (deep + 4)), 3, 1)
    if (i % 7) continue
    b.d(tone, u + 1, v - 2, 1, 5)
    b.d(tone, u - 1, v, 5, 1)
    if (near > 0.8 && !w.reduced) emit(b.ctx, u, v, 16, undefined, 0.35)
  }
}

// It leans with its rails, and stands level at a platform.
const slopeOf = (car) => leanOf(car) * Math.min(1, car.s / 160, (car.line.length - car.s) / 160)

// A signal stands on the rails ahead as long as the country behind it is not there yet.
function halted(b, car) {
  const ahead = car.face * 92
  const at = car.line.at(car.s + 92)
  const [x, y] = [R(car.x + ahead), R(at.y + deep)]
  b.d(ink, x - 6, y - 3, 13, 5)
  b.d(iron.face, x - 5, y - 2, 11, 2)
  signalArm(b, x, y - 2, -car.face, 0)
}

/** A signal: `up` from 0 to 1 is how far its arm is raised. It points to `side`. */
export function signalArm(b, x, y, side, up) {
  b.d(ink, x - 2, y - 72, 5, 72)
  b.d(iron.face, x - 1, y - 71, 3, 71)
  b.d(iron.light, x - 1, y - 71, 1, 71)
  b.disk(ink, x, y - 74, 3)
  b.disk(brass.face, x, y - 74, 2)
  for (let v = y - 12; v > y - 60; v -= 8) b.d(iron.dark, x - 1, v, 3, 1)
  const turn = up * 0.9
  for (let i = 0; i < 26; i++) {
    const u = x + side * R(3 + i * Math.cos(turn))
    const v = R(y - 64 - i * Math.sin(turn))
    b.d(ink, u, v - 4, 1, 9)
    b.d(i > 17 && i < 21 ? cream : red, u, v - 3, 1, 7)
    b.d(i > 17 && i < 21 ? cream : rose, u, v - 3, 1, 1)
  }
  // Its lamp has two panes, one over the other: the upper one burns when it is up.
  b.d(ink, x - 4, y - 54, 9, 15)
  b.d(up > 0.5 ? '#1c2040' : '#e0564f', x - 2, y - 45, 5, 4)
  b.d(up > 0.5 ? '#94ffe7' : '#1c2040', x - 2, y - 52, 5, 4)
  emit(b.ctx, x, y - (up > 0.5 ? 50 : 43), 26, undefined, 0.5)
}

/** The leg that begins at a stop, as points from its seat outwards. */
function outward(place, w) {
  const legs = w.travel.legs.filter((leg) => leg.net === 'coach')
  const leg = legs.find((one) => one.from === place.stop || one.to === place.stop)
  const seat = { x: R(place.x), y: R(place.y) }
  if (!leg) return [seat, { x: seat.x - reach, y: seat.y }]
  const away = leg.from === place.stop
  const next = w.travel.stops.find((one) => one.net === 'coach' && one.id === (away ? leg.to : leg.from))
  const points = (away ? leg.points : leg.points.toReversed()).map(([x, y]) => ({ x, y, bend: 120 }))
  return [seat, ...points, { x: next.x, y: next.y }]
}

export const coach = carKind({
  net: 'coach',
  word: prompts.getIn,
  w: wide,
  h: 54,
  stance: 'sit',
  seat: { y: 5 },
  fast: 480,
  push: 210,
  pace: 200,
  fade: { from: 300, to: 620 },
  least: 2.5,
  nowhere: -1,
  row: 56,
  legs: true,
  stays: true,
  calls: 'bell',
  run: 'rails',
  stride: 96,
  // Only as much of its line as can be seen from the platform.
  way(place, w) {
    const line = track(outward(place, w))
    const points = []
    for (let s = 0; s < Math.min(reach, line.length); s += 40) points.push(line.at(s))
    return points.map(({ x, y }) => ({ x, y }))
  },
  beside: () => [0, 34, -34],
  heading: () => -1,
  light: (car) => ({ x: car.x, y: car.y - 24, radius: 96 }),
  paint(car, b, w) {
    const [x, y] = [R(car.x), R(car.y)]
    cloud(b, car.veil, w.reduced ? 0 : car.roll, w.hour())
    if (car.veil < 1) starRails(b, car, w)
    if (car.trip?.waits) halted(b, car)
    const slope = slopeOf(car)
    // Each of the two bogies stands on the piece of rail under it.
    for (const s of [-32, 32]) {
      const v = y + R(s * slope)
      b.d(ink, x + s - 15, v, 31, 6)
      b.d(iron.face, x + s - 14, v + 1, 29, 3)
      for (const u of [-9, 9])
        art.wheel(b, x + s + u, v + R(u * slope) + deep - 5, 5, car.travel / 5, iron, 4)
    }
    inside(b.ctx, x, y + 6, { slope })
    emit(b.ctx, x, y - 34, 92, undefined, 0.7)
    if (car.trip?.phase !== 'go') outside(b.ctx, x, y + 6, { slope })
  },
  near(car, b, w) {
    if (!car.trip) return
    const [x, y] = [R(car.x), R(car.y)]
    // She sits behind the glass, so the wall is before her only while she is in there.
    if (car.trip.phase === 'go') outside(b.ctx, x, y + 6, { slope: slopeOf(car) })
    wisps(b, x, y, car.veil, w.reduced ? 0 : car.roll, w.hour())
    if (car.trip.stage === 'choose') showRow(b, car.trip.row, w, x, y - coach.art.row)
  },
})
