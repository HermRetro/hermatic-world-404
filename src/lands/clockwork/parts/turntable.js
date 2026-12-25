import { emit } from '../../../lighting/lights.js'
import { shiftX } from '../../kit/body.js'
import { still } from '../../kit/paint/decor.js'
import { carryLoad } from '../../kit/parts/movers/machinery.js'
import { toward } from '../../kit/numbers.js'
import { at } from '../../kit/place.js'
import { size } from '../../kit/tiles.js'
import { gear, meshed } from '../look/gear.js'
import { signs } from '../texts.js'

// The floor of the old engine shed. It turns under whoever walks on it, the other way of course, and then goes on
// for a while with whoever stands on it. A row of wheels over it copies every step, and the last of them winds up
// the shutter behind it. That is all it is good for.
const R = Math.round
const C = Math.cos
const S = Math.sin
const ink = '#17101c'
const [dark, face, light, rim] = ['#5c344a', '#8f5a42', '#c57351', '#ffe3a0']
const half = 96
// How much of her own pace the floor takes from her.
const share = 0.55
const run = 196
// So many pixels it has to be walked until the shutter is up.
const enough = 140

const post = still(70, 64, ({ d }) => {
  d(ink, 32, 6, 7, 58)
  d(dark, 33, 7, 5, 57)
  d(light, 33, 7, 1, 57)
  d(ink, 30, 3, 11, 5)
  d(rim, 31, 4, 9, 1)
  d(ink, 24, 58, 23, 6)
  d(face, 25, 59, 21, 4)
  d(rim, 25, 59, 21, 1)
})

const kind = {
  layer: -1,
  start(it, w) {
    it.speed = it.part = it.angle = 0
    it.walked = w.kept(it) ? enough : 0
    it.open = w.kept(it) ? 1 : 0
  },
  box: (it) => ({ left: it.x - half, right: it.x + half, top: it.y - size, bottom: it.y }),
  push(it, w, h, input, dt) {
    if (h.ground !== it) return
    const goal = -(Number(input.right ?? 0) - Number(input.left ?? 0)) * run * share
    it.speed = toward(it.speed, goal, dt * (goal ? 420 : 45))
    if (it.speed) shiftX(w, h, it.speed * dt)
    it.held = true
  },
  step(it, w, dt) {
    if (!it.held) it.speed = toward(it.speed, 0, dt * 70)
    it.held = false
    it.part += it.speed * dt
    it.angle += (it.speed * dt) / half
    if (it.walked < enough) {
      const before = Math.floor(it.walked / 40)
      it.walked += Math.abs(it.speed * dt)
      if (Math.floor(it.walked / 40) > before) w.noise('ratchet', it.x, it.y - 80, { soft: true })
      if (it.walked >= enough) {
        w.keep(it)
        w.noise('motor', it.x, it.y - 80)
      }
    } else it.open = Math.min(1, it.open + dt / 1.6)
    const whole = Math.trunc(it.part)
    if (!whole) return
    it.part -= whole
    carryLoad(w, it, whole)
    if (Math.floor(it.angle * 8) !== Math.floor((it.angle - whole / half) * 8))
      w.noise('wood', it.x, it.y, { soft: true, range: 200 })
  },
  paint(it, b) {
    const { d } = b
    const [x, top] = [R(it.x), R(it.y) - size]
    d(ink, x - half, top, 2 * half, size)
    d(dark, x - half + 1, top + 1, 2 * half - 2, 13)
    // Seen from the side a round floor is a board, but its blocks run faster in the middle than at its ends.
    for (let n = 0; n < 24; n++) {
      const a = it.angle + (n * Math.PI) / 12
      const b0 = a + Math.PI / 12 - 0.03
      if (S(a) < 0 && S(b0) < 0) continue
      const [u, v] = [
        -half * C(Math.max(0, wrapped(a))),
        -half * C(Math.min(Math.PI, wrapped(a) + 0.23)),
      ]
      if (v - u < 1) continue
      d(n % 6 ? face : '#a8624a', x + u, top + 1, v - u, 10)
      d(n % 6 ? light : '#ed965b', x + u, top + 1, v - u, 3)
      if (v - u > 9) d(ink, x + (u + v) / 2, top + 7, 2, 2)
    }
    d(rim, x - half, top, 2 * half, 1)
    d(ink, x - half, top + 12, 2 * half, 1)
    sign(it, b, x, top)
  },
}
const wrapped = (a) => {
  const turn = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  return turn > Math.PI * 1.9 ? turn - 2 * Math.PI : turn
}

// What stands on its arms, three pixels to a letter, and how long each has to be for that.
const words = signs.turntable.map((one) => one.toUpperCase())
const reach = words.map((one) => 4 * one.length + 6)
const glyphs = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  E: ['###', '#..', '##.', '#..', '###'],
  L: ['#..', '#..', '#..', '#..', '###'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
}
/** Written round `x`. Turned away from us the letters stand closer, until they cannot be read any more. */
function write(d, word, x, y, turned) {
  const pitch = 4 * Math.abs(turned)
  if (pitch < 2) return
  for (const [n, one] of [...word].entries())
    for (const [v, row] of (glyphs[one] ?? []).entries())
      for (let u = 0; u < 3; u++)
        if (row[u] === '#') d(ink, x + (n - word.length / 2) * pitch + (u * pitch) / 4, y + v)
}

// A signpost in the middle of it goes round as well. Three of its arms are of one opinion.
function sign(it, b, x, top) {
  post(b.ctx, x, top)
  const arms = [0, 1, 2, 3].map((n) => ({ n, a: -it.angle + (n * Math.PI) / 2 + 0.35 }))
  arms.sort((one, other) => S(one.a) - S(other.a))
  for (const { n, a } of arms) {
    const long = R(reach[n] * C(a))
    const y = top - 54 + n * 9
    const [from, wide] = [Math.min(0, long), Math.abs(long)]
    if (wide < 3) continue
    const near = S(a) > 0
    b.d(ink, x + from - 1, y - 1, wide + 2, 10)
    b.d(near ? face : dark, x + from, y, wide, 8)
    b.d(near ? rim : face, x + from, y, wide, 1)
    const tip = Math.sign(long)
    for (let k = 0; k < 4; k++)
      b.d(
        k === 3 ? ink : near ? face : dark,
        x + long + tip * k - (tip < 0 ? 1 : 0),
        y + k,
        1,
        8 - 2 * k,
      )
    if (near) write(b.d, words[n], x + long / 2, y + 2, C(a))
  }
}

/** The floor itself, twelve squares wide, in a hollow one square deep. */
export const turntable = (more) => ({ kind, w: 2 * half, h: size, free: true, dx: 8, ...more })

// Five wheels, each driving the next, from as large as a table to as large as a cup.
const tones = { body: '#8a4d45', shade: '#5c344a', rim: '#ffcc87' }
const sizes = [32, 24, 16, 12, 8]
/** @type {any[]} */
const row = []
for (const [n, r] of sizes.entries()) {
  const teeth = r / 2
  if (!n) row.push({ x: -50, y: -4, r, teeth, phase: 0, way: 1 })
  else {
    const last = row[n - 1]
    const angle = [0, 0.35, -0.5, 0.4, -0.3][n]
    const far = last.r + r + 4
    row.push({
      x: last.x + far * C(angle),
      y: last.y + far * S(angle),
      r,
      teeth,
      phase: meshed(last, teeth, angle),
      way: -last.way,
    })
  }
}
for (const one of row) one.show = gear({ r: one.r, teeth: one.teeth, tones, arms: one.r > 12 ? 4 : 3 })

const slats = still(112, 64, ({ d }) => {
  d(ink, 0, 0, 112, 64)
  for (let y = 0; y < 64; y += 8) {
    d('#46506e', 0, y, 112, 7)
    d('#7f8db0', 0, y, 112, 2)
    d('#2f3852', 0, y + 5, 112, 2)
  }
  d('#a9a2c0', 48, 56, 16, 4)
})

// The window behind it. What swings there, far away and very small, is as large as a house.
const windowKind = {
  layer: -7,
  start(it, w) {
    it.floor = w.awake.find((one) => one.kind === kind) ?? null
  },
  step(it, w) {
    it.floor ??= w.awake.find((one) => one.kind === kind) ?? null
  },
  paint(it, b, w) {
    const open = it.floor?.open ?? 0
    const [x, y] = [R(it.x) - 56, R(it.y) - 64]
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, 112, 64)
    ctx.clip()
    if (open) {
      const a = w.reduced ? 0.5 : Math.sin((w.time / 4) * 2 * Math.PI)
      const [u, v] = [x + 56 + 40 * a, y + 42 - 5 * a * a]
      b.line(ink, x + 56 + 10 * a, y - 2, u, v - 9, 3)
      b.line('#d07f4f', x + 56 + 10 * a, y - 2, u, v - 9, 1)
      b.disk(ink, u, v, 11)
      b.disk('#b8754a', u, v, 9)
      b.disk('#d98a52', u - 1, v - 2, 6)
      for (const k of [-5, 3]) b.d('#fff3bb', u + k, v - 2, 3, 4)
      emit(ctx, u, v, 34, 0xffb35c, 0.7)
    }
    if (open < 1) slats(ctx, x + 56, y + 64 - R(70 * open))
    ctx.restore()
  },
}
const trainKind = {
  layer: -3,
  start: windowKind.start,
  step: windowKind.step,
  paint(it, b) {
    const turned = R(((it.floor?.angle ?? 0) * half) / 3)
    for (const one of row) {
      b.d(ink, it.x + one.x - 2, it.y + one.y - 2, 4, 4)
      one.show(b.ctx, it.x + one.x, it.y + one.y, one.phase + one.way * turned)
    }
  },
}
const thing = (kind, w, h, more) => ({ kind, w, h, free: true, ...more })
export const shed = [
  at(21, 36, turntable({ id: 'turntable' })),
  at(23, 32, thing(windowKind, 112, 64)),
  at(20, 27, thing(trainKind, 190, 70)),
]
