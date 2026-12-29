import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { hand } from './hand.js'
import { halo } from './light.js'

const { sin, PI, round, max, min, hypot } = Math

// The outline and the paper share vertices. At the instant the pencil
// lifts, even the tips of the moving parts still meet their construction
// lines. All coordinates are on the sheet, independent of the traveller.
function crane(beat) {
  const tip = [7 + 9 * beat, -57 + (beat > 0 ? 68 : 9) * beat]
  return [
    [
      [-55, -19],
      [-40, -30],
      [-34, -30],
      [-19, -12],
      tip,
      [11, -18],
      [43, -30],
      [6, -1],
      [-17, -3],
      [-37, -25],
      [-55, -19],
    ],
    [[-19, -12], [6, -1], [11, -18], [-17, -3], tip],
  ]
}

function ship(billow) {
  return [
    [
      [-41, -12],
      [-26, 1],
      [25, 1],
      [43, -12],
      [-41, -12],
    ],
    [
      [-34, -17],
      [1, -55],
      [1, -17],
      [-34, -17],
    ],
    [
      [6, -46],
      [20 + 3 * billow, -37],
      [32 + 4 * billow, -17],
      [6, -17],
      [6, -46],
    ],
    [
      [1, -12],
      [1, -58],
      [16, -54],
      [1, -50],
    ],
  ]
}

function fish(sweep) {
  return [
    [
      [-46, -17],
      [-39, -24],
      [-28, -29],
      [-14, -32],
      [4, -30],
      [24, -21],
      [33, -22],
      [49, -35 + 10 * sweep],
      [45, -17 + 12 * sweep],
      [49, -2 + 10 * sweep],
      [32, -14],
      [23, -14],
      [4, -5],
      [-14, -3],
      [-31, -6],
      [-43, -12],
      [-46, -17],
    ],
    [
      [-20, -31],
      [-12, -42],
      [4, -30],
    ],
    [
      [-16, -16],
      [6, -21],
      [0, -13],
      [-16, -16],
    ],
    [
      [-28, -29],
      [-23, -21],
      [-23, -13],
      [-29, -6],
    ],
  ]
}

function fold(b, p, points, color = p.rim) {
  hull(b, color, points)
  b.line(p.light, ...points[0], ...points[1])
}

function flight(b, p, lines, age, beat) {
  const [body, wing] = lines
  fold(b, p, [body[3], [-19, -50 + beat * (beat > 0 ? 49 : 8)], body[5]], '#5076a3')
  hull(b, '#629fc3', body)
  fold(b, p, [body[0], body[1], body[2]], '#ffc783')
  fold(b, p, [body[2], body[3], body[8], body[9]])
  fold(b, p, [body[6], body[7], body[5]])
  fold(b, p, [wing[0], wing[4], wing[3]], '#c3e9ed')
  fold(b, p, [wing[4], wing[2], wing[3]], '#76aed5')
  b.d(p.near, -39, -28, 2, 2)
}

function sail(b, p, lines, age) {
  const [boat, jib, main, flag] = lines
  hull(b, p.near, boat)
  fold(b, p, jib, '#c6e5e6')
  fold(b, p, main, '#6497c9')
  fold(b, p, flag.slice(1), '#f4af65')
  b.line(p.rim, ...flag[0], ...flag[1])
  for (let i = -2; i <= 2; i++) b.d('#ffce87', 8 * i, -7, 3, 2)
  // Broken reflections travel more slowly than the hull.
  for (let i = 0; i < 19; i++) {
    const u = (i * 0.63 + age * 0.55) % 1
    const x = i % 3 ? 26 * sin(17 * i) + 9 * u : 30 + 52 * u
    b.d(i % 4 ? p.rim + 'ac' : '#ffc478', x, 4 + i * 0.85, 2 + 12 * sin(PI * u))
  }
}

function swim(b, p, lines, age, beat) {
  const [body, crest, fin] = lines
  fold(b, p, crest, '#6095c2')
  hull(b, '#4073ad', body)
  fold(b, p, [body[7], body[8], body[9], body[10], body[6]], '#e0a573')
  fold(b, p, [body[0], body[1], body[2], [-22, -17], body[14], body[15]])
  fold(b, p, [body[14], body[13], body[12], body[11], [-16, -10]], '#8fcdda')
  fold(b, p, [fin[0], fin[1], [0, -9 + beat * 5]], '#f1b976')
  b.disk(p.near, -35, -18, 3)
  b.d('#fff2bc', -36, -20, 2, 2)
  for (let i = 0; i < 3; i++) {
    const u = (age * 0.58 + i / 3) % 1
    const x = -46 - 6 * sin(u * PI) + 18 * u * u
    const y = -17 - 46 * u
    b.disk(p.rim, x, y, 1 + 2 * u)
    b.disk(p.sky, x, y, 2 * u)
  }
}

const hold = 0.24
const period = 8.6
const sheets = [
  { shape: crane, paint: flight, speed: 103, rate: 5.4, rise: 23 },
  { shape: ship, paint: sail, speed: 102, rate: 3, rise: 9 },
  { shape: fish, paint: swim, speed: 89, rate: 4.3, rise: 12 },
]

// Measure once so a long stroke takes longer than a short one. A lifted
// move between disconnected strokes has its own arc and leaves no ink.
function measure(sheet) {
  let time = 0
  const strokes = sheet.shape(0).map((path, i) => {
    const start = time + (i ? 0.46 : 0)
    time = start
    const ends = [start]
    for (let j = 1; j < path.length; j++) {
      const [x, y] = path[j - 1]
      time += hypot(path[j][0] - x, path[j][1] - y) / sheet.speed
      ends.push(time)
    }
    return { start, ends }
  })
  return { ...sheet, strokes, duration: time }
}

const plans = sheets.map(measure)

function travel([x, y], [a, h], u, height) {
  const reach = smooth(u)
  const lift = sin(PI * reach)
  return {
    x: x + (a - x) * reach,
    y: y + (h - y) * reach - height * lift,
    pressure: 1 - min(1, 3 * lift),
  }
}

function sketch(b, p, lines, strokes, time) {
  for (const [i, path] of lines.entries()) {
    const { start, ends } = strokes[i]
    if (time < start) {
      const last = strokes[i - 1].ends.at(-1)
      return travel(lines[i - 1].at(-1), path[0], (time - last) / (start - last), 10)
    }
    for (let j = 1; j < path.length; j++) {
      const [x, y] = path[j - 1]
      const [a, h] = path[j]
      const u = min(1, (time - ends[j - 1]) / (ends[j] - ends[j - 1]))
      const f = 0.6 * u + 0.4 * smooth(u)
      const tip = { x: x + (a - x) * f, y: y + (h - y) * f, pressure: 1 }
      b.line(p.rim, x, y, tip.x, tip.y)
      if (time < ends[j]) return tip
    }
  }
}

function release(b, p, plan, age) {
  const unfold = smooth(age / 0.45)
  const drift = max(0, age - hold)
  const beat = smooth(drift / 0.6) * sin(drift * plan.rate)
  const lines = plan.shape(beat)
  const distance = drift * smooth(drift / 1.45)
  const x = -distance * 44
  const y = -plan.rise * distance + beat * (plan.paint === sail ? 2 : 5)
  b.ctx.save()
  b.ctx.translate(round(x), round(y))
  const dim = 1 - smooth((drift - 2.9) / 1.4)
  b.ctx.globalAlpha = dim * unfold
  plan.paint(b, p, lines, drift, beat)
  b.ctx.globalAlpha = dim * (1 - 0.42 * unfold)
  for (const path of lines) {
    for (let j = 1; j < path.length; j++) b.line(p.rim, ...path[j - 1], ...path[j])
  }
  b.ctx.restore()
}

// When a drawing leaves, let the wrist idle clear of it before lowering
// onto the next sheet. A second drawing can begin as the first departs.
export function draftsman(b, p, t) {
  const clock = (t + 2.8) % (plans.length * period)
  const i = Math.floor(clock / period)
  const sheet = plans[i]
  const prev = plans[(i + plans.length - 1) % plans.length]
  const time = clock - i * period
  const lastAge = time + period - prev.duration
  if (lastAge < 4.6) release(b, p, prev, lastAge)
  const lines = sheet.shape(0)
  const age = time - sheet.duration
  let tip
  if (age < 0) tip = sketch(b, p, lines, sheet.strokes, time)
  else {
    release(b, p, sheet, age)
    const next = plans[(i + 1) % plans.length].shape(0)[0][0]
    const end = lines.at(-1).at(-1)
    const lift = smooth(age / 0.84)
    const lower = smooth((period - time) / 1.45)
    const hover = lift * lower
    const reach = smooth(age / (period - sheet.duration))
    tip = {
      x: end[0] + (next[0] - end[0]) * reach + hover * (36 + 4 * sin(2.6 * age)),
      y: end[1] + (next[1] - end[1]) * reach - hover * (22 + 3 * sin(2 * age)),
      pressure: 1 - smooth(hover * 4),
    }
  }
  const { x, y, pressure } = tip
  const tilt = (1 - pressure) * (4.9 + 1.9 * sin((clock * PI * 12) / (period * plans.length)))
  hand(b.ctx, x, y, round(tilt))
  if (pressure > 0) {
    b.ctx.globalAlpha = pressure
    halo(b.ctx, x, y, 16, p.light)
    b.d(p.light, x - 1, y - 1, 3, 3)
    b.ctx.globalAlpha = 1
  }
}
