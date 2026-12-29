import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { decor } from '../../kit/paint/decor.js'
import { xOf, yOf } from '../places.js'

// The black glass is the front of the set, seen from inside. Whoever sits before it for a while sees the room on the
// other side, and whoever sits in that room can be knocked to: three, one, two, as the set in First Snow plays it.
const R = Math.round
export const word = [3, 1, 2]
const [comes, apart, ends] = [4, 0.7, 1.3]
const [wide, tall] = [160, 160]
const dim = ['#0d0d1c', '#15152a', '#232440', '#3a3a5e', '#5d5d86', '#9a94b4']
const warm = ['#3a2432', '#6d3f45', '#c57351', '#ffcc87', '#fff3bb']

/** How long the colour takes to run out over the whole land, and where it begins. */
export const spreads = 7
export const middle = [xOf(80), yOf(62)]

export function seat(options) {
  return {
    kind: {
      reach: 14,
      layer: 1,
      start(it) {
        it.sat = 0
      },
      prompt: (it, w) => (w.hero.ride ? null : 'Sit'),
      use(it, w, h) {
        w.noise('creak', it.x, it.y - 12, { volume: 0.32 })
        it.sat = 0
        const trip = {
          land: it.land.id,
          stance: 'sit',
          step(her, input, dt) {
            it.sat += dt
            Object.assign(her, {
              x: it.x + 2,
              y: it.y - 11,
              vx: 0,
              vy: 0,
              dir: -1,
              sit: it.sat,
              trail: [],
            })
            her.lastFloor = it.y
            const pane = it.land.things.find((one) => one.kind === glassKind)
            if (input.use && it.sat > 0.3) knocks(pane, w)
            const out = input.left || input.right || input.jump || input.up
            if (!out || it.sat < 0.3 || pane.phase === 'turns') return
            her.ride = null
            her.sit = 0
            her.y = it.y
          },
          // Nobody says that one can knock. The button stays without a word.
          prompt: () => null,
        }
        Object.assign(h, { ride: trip, ground: null, low: false, hold: null, vx: 0, vy: 0 })
        return 'operate'
      },
      paint(it, { d }) {
        // A kitchen chair with its back to everything.
        const [x, y] = [R(it.x), R(it.y)]
        for (const u of [-7, 6]) {
          d(ink, x + u - 1, y - 11, 4, 11)
          d('#5a4a63', x + u, y - 10, 2, 10)
        }
        d(ink, x - 9, y - 13, 20, 4)
        d('#7d6a8e', x - 8, y - 12, 18, 2)
        d(ink, x + 6, y - 31, 5, 20)
        d('#5a4a63', x + 7, y - 30, 3, 18)
        d('#a9a2c0', x + 7, y - 30, 1, 18)
      },
    },
    w: 18,
    h: 30,
    ...options,
  }
}

function knocks(it, w) {
  if (it.phase === 'turns' || it.answers.length) return
  it.knocks.push(w.time)
  it.jolt = 0.12
  w.call('knock', it.x + 30, it.y - 40, it, 180)
}

// Knocks that follow each other quickly belong together.
export function groups(times) {
  const list = []
  for (const [n, at] of times.entries())
    if (n && at - times[n - 1] <= apart) list[list.length - 1]++
    else list.push(1)
  return list
}

// Whoever is over there knocks back, slowly, and what was knocked stays on the glass for a while.
export const beats = word.flatMap((many, group) => {
  const before = word.slice(0, group).reduce((sum, n) => sum + n, 0)
  return Array.from({ length: many }, (_, i) => ({
    group,
    i,
    when: (before + i) * 0.42 + group * 0.75,
  }))
})

function answers(it, w) {
  it.answers = beats.map(({ when }) => ({ at: w.time + 0.9 + when, heard: false }))
  it.knocks = []
}

const glassKind = {
  layer: -4,
  always: true,
  start(it) {
    Object.assign(it, { shows: 0, knocks: [], answers: [], marks: -99, phase: null, since: 0, jolt: 0 })
  },
  step(it, w, dt) {
    const chair = it.land.things.find((one) => one.name === 'glass-chair')
    const sits = w.hero.ride?.stance === 'sit' && Math.abs(w.hero.x - chair.x) < 6 ? chair.sat : 0
    const goal = sits > comes || it.phase === 'turns' ? 1 : 0
    it.shows += Math.max(-dt, Math.min(dt * 0.6, goal - it.shows))
    it.jolt = Math.max(0, it.jolt - dt)
    if (it.phase === 'turns') return turns(it, w, dt)
    for (const one of it.answers)
      if (!one.heard && w.time >= one.at) {
        one.heard = true
        it.marks = w.time
        w.call('knock-back', it.x - 20, it.y - 60, it, 220)
      }
    if (it.answers.length && it.answers.every((one) => one.heard) && w.time - it.marks > 0.5)
      it.answers = []
    const last = it.knocks.at(-1)
    if (last === undefined || w.time - last < ends) return
    const said = groups(it.knocks)
    // Before anybody looks through it nobody is there who could answer.
    if (it.shows < 0.6) return void (it.knocks = [])
    if (said.join() === word.join()) {
      it.knocks = []
      if (w.on(it.land, 'knock')) return answers(it, w)
      Object.assign(it, { phase: 'turns', since: 0 })
      return
    }
    answers(it, w)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x) - wide / 2, R(it.y) - tall]
    frame(b.ctx, it.x, it.y)
    if (it.shows <= 0.02) return
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    // It lights up from the middle like an old tube.
    const open = w.reduced ? 1 : Math.min(1, it.shows * 1.6)
    ctx.rect(x + 4, y + R(76 * (1 - open)) + 4, wide - 8, Math.max(2, R(152 * open)))
    ctx.clip()
    if (w.reduced) ctx.globalAlpha = it.shows
    room(it, b, w, t, x, y)
    ctx.restore()
    rings(it, b, w, x, y)
  },
}

const frame = (() => {
  const { paint } = decor({
    w: wide + 12,
    h: tall + 6,
    paint({ d }) {
      d('#24223e', 0, 0, wide + 12, tall + 6)
      d('#3a3656', 1, 1, wide + 10, 1)
      d(ink, 4, 4, wide + 4, tall - 2)
      d('#090a16', 6, 6, wide, tall - 6)
      for (let n = 0; n < 5; n++) d('#1a1b32', 18 + n * 5, 34 - n * 5, 18 - n * 2, 2)
    },
  })
  return (ctx, x, y) => paint({ x, y }, { ctx }, null, 0)
})()

// The room over there, by the light of the picture it is looking at.
function room(it, { d, disk, line, ctx }, w, t, x, y) {
  const home = w.on(it.land, 'knock')
  const visit = Math.max(1, w.visits('deadair'))
  // It breathes with what this land shows, slowly.
  const glow = w.reduced ? 0 : Math.floor(t * 0.7) % 2
  d(home ? warm[0] : dim[1], x, y, wide, tall)
  d(home ? warm[1] : dim[2], x, y + 118, wide, 42)
  for (let u = 8; u < wide; u += 22) d(home ? '#472c3a' : dim[0], x + u, y, 1, 118)
  // A window with its curtain, a picture, a shelf.
  d(dim[0], x + 14, y + 22, 34, 44)
  d(dim[3], x + 16, y + 24, 30, 40)
  d(dim[0], x + 30, y + 24, 2, 40)
  d(home ? warm[2] : dim[2], x + 10, y + 18, 9, 54)
  // The lamp.
  line(home ? warm[2] : dim[3], x + 132, y + 128, x + 132, y + 62, 3)
  for (let n = 0; n < 18; n++)
    d(home ? warm[4 - (n >> 3)] : dim[3], x + 124 - (n >> 1), y + 46 + n, 17 + n, 1)
  if (home) emit(ctx, x + 132, y + 62, 90, '#ffcc87', 0.7)
  // An armchair that looks this way.
  const back = home ? '#8d4a4c' : dim[2 + glow]
  disk(dim[0], x + 80, y + 76, 37, 32)
  disk(back, x + 80, y + 76, 35, 30)
  d(dim[0], x + 42, y + 78, 76, 52)
  d(back, x + 44, y + 80, 72, 46)
  d(home ? '#a85c50' : dim[3], x + 54, y + 100, 52, 14)
  for (const u of [40, 104]) {
    d(dim[0], x + u, y + 86, 18, 44)
    d(home ? '#a85c50' : dim[3], x + u + 2, y + 88, 14, 40)
  }
  if (!home && visit >= 4) sitter(it, { d, disk }, x, y, visit, glow, w)
  // A small table, and what stands on it.
  d(dim[0], x + 8, y + 104, 30, 5)
  d(home ? warm[2] : dim[4], x + 9, y + 105, 28, 2)
  for (const u of [12, 32]) d(dim[0], x + u, y + 109, 3, 24)
  const cups = home ? 2 : visit >= 2 ? 1 : 0
  for (let n = 0; n < cups; n++) {
    d(home ? warm[4] : dim[5], x + 13 + n * 12, y + 96, 8, 8)
    d(home ? warm[4] : dim[5], x + 21 + n * 12, y + 98, 2, 4)
    if (!w.reduced)
      for (let k = 0; k < 3; k++) d(dim[4], x + 16 + n * 12 + R(Math.sin(t + k)), y + 91 - k * 5, 1, 3)
  }
  if (visit >= 3 || home) cat({ d, disk }, x + (home ? 80 : 118), y + (home ? 100 : 132), home, t, w)
}

function cat({ d, disk }, x, y, home, t, w) {
  const tone = home ? '#2c1a2e' : dim[0]
  disk(tone, x, y - 7, 12, 7)
  disk(tone, x - 10, y - 13, 6, 5)
  d(tone, x - 15, y - 20, 3, 4)
  d(tone, x - 8, y - 20, 3, 4)
  d(tone, x + 9, y - 4, 10, 3)
  if (w.reduced || t % 5 > 0.2) d(home ? warm[4] : dim[5], x - 13, y - 14, 2, 1)
}

// First a blanket and two feet, and later somebody asleep, with two shells over the ears in which one sees this land.
function sitter(it, { d, disk }, x, y, visit, glow, w) {
  d(dim[4], x + 58, y + 96, 44, 34)
  for (let v = 0; v < 34; v += 6) d(dim[3], x + 58, y + 96 + v, 44, 2)
  for (const u of [64, 86]) d(dim[5], x + u, y + 128, 11, 6)
  if (visit < 5) return
  const wakes = it.answers.length || it.knocks.length ? -5 : 0
  disk(dim[0], x + 80, y + 76 + wakes, 14, 15)
  disk(dim[2], x + 80, y + 77 + wakes, 11, 12)
  d(dim[0], x + 64, y + 62 + wakes, 33, 4)
  for (const u of [65, 95]) {
    disk(dim[0], x + u, y + 76 + wakes, 7, 8)
    disk(glow && !w.reduced ? '#8fb4d0' : '#5a7a98', x + u, y + 76 + wakes, 4, 5)
  }
}

/** Three, one, two as rings on the glass: empty once they were heard, filled by what she knocks herself. */
function rings(it, { disk }, w, x, y) {
  const mine = groups(it.knocks)
  const heard = it.answers.filter((one) => one.heard).length
  const left = 12 - (w.time - it.marks)
  const known = it.land.state.decoded || w.on(it.land, 'knock')
  const shown = it.answers.length ? heard : left > 0 || known ? beats.length : 0
  let n = 0
  for (const [g, many] of word.entries())
    for (let i = 0; i < many; i++, n++) {
      const [u, v] = [x + 34 + g * 40 + (i - (many - 1) / 2) * 11, y + 142]
      const full = (mine[g] ?? 0) > i
      if (n >= shown && !full) continue
      disk(full ? '#fff3bb' : '#8d9cc4', u, v, 5)
      disk(ink, u, v, 3)
      if (full) disk('#fff3bb', u, v, 2)
    }
}

// The hand. She sees the hall from where she sits, and something as large as the hall takes hold of its edge.
function turns(it, w, dt) {
  const before = it.since
  it.since += dt
  const at = (s) => before < s && it.since >= s
  if (at(0.6)) w.glance(...middle, spreads + 3.4)
  if (at(2.4)) {
    w.noise('switch', middle[0] + 200, middle[1])
    w.shake = w.reduced ? 0 : 0.2
    it.land.state.spreads = w.time
  }
  if (at(2.4 + spreads)) {
    w.set(it.land, 'colour', true, true)
    it.land.state.spreads = null
    done(w, it, { sets: 'knock' })
  }
  if (it.since > 3.6 + spreads) it.phase = null
}

/** The black glass, five signs wide and high. Sets `knock` for good, and `colour`, which the knobs can take back. */
export const pane = (options) => ({ kind: glassKind, w: wide, h: tall, ...options })

const skin = ['#5d5d86', '#8d88ac', '#c5b6d0', '#fff8e0']
/** The hand itself, painted where the hall is, before everything. */
export const handOf = (options) => ({
  kind: {
    always: true,
    near(it, b, w) {
      const glass = it.land.things.find((one) => one.kind === glassKind)
      if (glass.phase !== 'turns') return
      const s = glass.since
      const into = Math.min(1, Math.max(0, (s - 0.9) / 1.1))
      const away = Math.min(1, Math.max(0, (s - 4.4) / 1.6))
      const u = w.reduced ? (s > 1 && s < 5 ? 1 : 0) : into * into * (3 - 2 * into) * (1 - away * away)
      if (u <= 0) return
      const turn = w.reduced ? 1 : Math.min(1, Math.max(0, (s - 2.1) / 0.7))
      grip(b, middle[0] + 330 - R(u * 210), middle[1] - 40, turn)
    },
  },
  w: 0,
  h: 0,
  free: true,
  ...options,
})

// Four fingers and a thumb round the knob of the whole world, which one does not see.
function grip({ line, disk, d }, x, y, turn) {
  const a = -0.35 + turn * 0.7
  const bent = (u, v) => [
    R(x + u * Math.cos(a) - v * Math.sin(a)),
    R(y + u * Math.sin(a) + v * Math.cos(a)),
  ]
  const finger = (u, v, U, V, X, Y, thick) => {
    for (const [tone, grow] of [
      [ink, 6],
      [skin[0], 0],
      [skin[1], -8],
    ]) {
      const [p, q, r] = [bent(u, v), bent(U, V), bent(X, Y)]
      line(tone, ...p, ...q, thick + grow)
      line(tone, ...q, ...r, thick + grow)
      disk(tone, ...r, (thick + grow) >> 1)
      disk(tone, ...q, (thick + grow) >> 1)
    }
    const [r] = [bent(X, Y)]
    d(skin[2], r[0] - 8, r[1] - 9, 11, 7)
  }
  finger(190, 70, 70, 96, -14, 60, 40)
  finger(200, -70, 60, -120, -40, -74, 40)
  finger(200, -40, 66, -76, -56, -34, 42)
  finger(200, 0, 76, -26, -50, 8, 40)
  const palm = bent(210, 10)
  disk(ink, ...palm, 112)
  disk(skin[0], ...palm, 109)
  disk(skin[1], palm[0] + 12, palm[1] - 14, 92)
  d(ink, palm[0] + 60, palm[1] - 120, 300, 240)
  d('#41234b', palm[0] + 63, palm[1] - 117, 300, 234)
  d('#694459', palm[0] + 63, palm[1] - 117, 300, 8)
}
