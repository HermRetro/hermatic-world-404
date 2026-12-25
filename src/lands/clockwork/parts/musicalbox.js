import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { rising } from '../../kit/paint/handset.js'
import { lengthOf } from '../../kit/tunes.js'
import { frame, gentleman, lady, leaves, plinth, stage, tall, wide } from '../look/musicalbox.js'

// The musical box of the shop. It has heard everything forwards, and opens to one tune played from its end. In it two
// dancers stand back to back: one was made to turn right and the other left, and nobody ever wound both.
const R = Math.round
const ink = '#17101c'
const [forward, back] = ['tune:clockwork/tune', 'tune:clockwork/tune-back']

/** The ear of the box, a listener whose horn the box draws itself. */
export const earOf = (made) => ({ ...made, w: 40, kind: { ...made.kind, paint: () => {} } })

// A horn of paper in the lid. It turns to whoever plays something, and shakes when that was wrong.
function horn(b, x, y, ear, w) {
  const shake = ear.no > 0 ? R(Math.sin(ear.no * 22) * 3) : 0
  const way = ear.way < 0 ? -1 : 1
  const side = Math.max(0.3, Math.abs(ear.way))
  b.d(ink, x - 5, y - 5, 11, 6)
  b.d('#d98a52', x - 4, y - 4, 9, 4)
  b.d('#ffcc87', x - 4, y - 4, 9, 1)
  const long = R(30 * side)
  for (let n = 0; n <= long; n++) {
    const part = n / long
    const u = x + way * n * 0.9 + shake * part
    const v = y - 5 - 20 * Math.sin(part * 1.5) - 2 * ear.nod * part
    const half = 2 + (9 + 3 * ear.open) * part ** 1.8
    b.d(ink, u, v - half - 1, 1, 2 * half + 3)
    b.d(R(part * 9) % 3 === 1 ? '#6f86a8' : '#f3e0bb', u, v - half, 1, 2 * half + 1)
    b.d('#fff3bb', u, v - half, 1, half * 0.7)
  }
  const [u, v] = [x + way * long * 0.9 + shake, y - 25 - 2 * ear.nod]
  const mouth = 11 + 3 * ear.open
  b.disk(ink, u, v, 4, mouth + 1)
  b.disk('#fff3bb', u, v, 3, mouth)
  b.disk('#7c4050', u + way, v, 2, mouth - 2)
  if (ear.open > 0.1 && ear.open < 1) emit(b.ctx, u, v, 40, 0xc9a0dc, ear.open)
  return w
}

const kind = {
  layer: -3,
  start(it, w) {
    it.open = w.on(it.land, 'played') || w.kept(it) ? 1 : 0
  },
  step(it, w, dt) {
    const ear = (it.hears ??= it.land.things.find((one) => one.name === it.ear))
    if (it.open === 1 || ear.open < 1) return
    if (!it.open) {
      done(w, it, { y: it.y - 40 })
      w.noise('open', it.x, it.y - 40)
    }
    it.open = Math.min(1, it.open + dt / 1.6)
    if (it.open === 1) w.noise('settle', it.x, it.y - 20)
  },
  light: (it) => (it.open > 0.3 ? { x: it.x, y: it.y - 34, radius: 90 } : null),
  paint(it, b) {
    stage(b.ctx, it.x, it.y)
    if (it.open < 0.2) return
    emit(b.ctx, it.x, it.y - 20, 100 * it.open, 0xffb35c, 0.8 * it.open)
  },
}
/** `ear` names its listener. The doors before it belong to `doors`. */
export const musicalBox = (more) => ({ kind, w: wide, h: tall, free: true, ...more })

const doorKind = {
  layer: 4,
  step: (it) => (it.box ??= it.land.things.find((one) => one.name === it.of)),
  paint(it, b, w) {
    const { box } = it
    if (!box?.hears) return
    const [x, y] = [R(box.x), R(box.y)]
    const whole = wide / 2 - frame
    // They fold to the sides, and what is left of each is its edge.
    const now = Math.max(8, R(whole * (1 - box.open)))
    const [top, h] = [y - tall + 9, tall - 9]
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - whole, top, now, h)
    b.ctx.rect(x + whole - now, top, now, h)
    b.ctx.clip()
    leaves[0](b.ctx, x - whole / 2 - (whole - now), y)
    leaves[1](b.ctx, x + whole / 2 + (whole - now), y)
    b.ctx.restore()
    if (box.open) for (const u of [x - whole + now - 1, x + whole - now]) b.d(ink, u, top, 1, h)
    horn(b, x - 46, y - tall - 6, box.hears, w)
  },
}
/** The two leaves in front of whatever stands on the stage, and the horn over them. */
export const doors = (more) => ({ kind: doorKind, w: wide, h: tall, free: true, ...more })

const lasts = 13
// First each to the tune he was made for, then both at once.
/** @type {[number, string[]][]} */
const plays = [
  [0.4, [forward]],
  [3.7, [back]],
  [7.0, [forward, back]],
  [10.2, [forward, back]],
]

const dancing = {
  layer: 1,
  start(it) {
    it.age = null
    it.sung = []
  },
  step(it, w, dt) {
    const wound = w.on(it.land, it.by)
    if (wound && it.age === null) Object.assign(it, { age: 0, next: 0 })
    if (it.age === null) return
    it.age += dt
    const turn = plays[it.next]
    if (turn && it.age >= turn[0]) {
      it.next++
      it.sung = turn[1].map((name) => ({ name, at: w.time }))
      for (const { name } of it.sung) w.noise(name, it.x, it.y - 30, { range: 520 })
    }
    if (it.age < lasts) return
    it.age = null
    done(w, it, { y: it.y - 34, sets: 'ballroom' })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    plinth(b.ctx, x, y - 8)
    const { age } = it
    const pair = [
      { shows: lady, side: -1 },
      { shows: gentleman, side: 1 },
    ]
    if (age === null) {
      // Before, back to back. Since they have danced, face to face, and she has his hand.
      const met = w.kept(it)
      for (const { shows, side } of pair)
        shows[side < 0 === met ? 1 : 3](b.ctx, x + side * (met ? 11 : 8), y - 17)
      return
    }
    const t = w.reduced ? Math.floor(age) : age
    // Alone each turns on his place; together they go round one another.
    const both = age > plays[2][0]
    const round = both ? (t - plays[2][0]) * 1.5 : 0
    const placed = pair.map(({ shows, side }) => {
      const moves = both || side < 0 === age < plays[1][0]
      const view = moves ? Math.floor((((side * -t * 3) % 4) + 4) % 4) : side < 0 ? 3 : 1
      return { shows, view, u: side * 13 * Math.cos(round), deep: side * Math.sin(round) }
    })
    for (const { shows, view, u, deep } of placed.sort((p, q) => p.deep - q.deep))
      shows[view](b.ctx, x + R(u), y - 17 + R(deep * 2))
  },
  near(it, b, w) {
    for (const [n, { name, at }] of it.sung.entries())
      if (w.time - at < lengthOf(name))
        rising(b, name, it.x + (name === forward ? -34 : 34), it.y - 34 - n * 4, w.time - at, w.reduced)
  },
}
/** `by` is on while they are wound. */
export const dancers = (more) => ({ kind: dancing, w: 60, h: 50, free: true, ...more })
