import { act } from '../../kit/stance.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { turned } from '../fold.js'
import { touched } from '../puzzles/answer.js'

// A pipe that stands out of the grass, and smoke. Whoever covers it for a while learns what is under the hill:
// the smoke has to go somewhere, and there is only one door.
const ink = '#11172f'
const R = Math.round
const S = Math.sin
const [wide, high] = [12, 14]
const patience = 3
const smoke = ['#bccbd6', '#a9bacc', '#8ea3bd', '#7288a9']

const pipe = still(20, 20, (b) => {
  b.d(ink, 4, 6, 12, 14)
  b.d('#4d6078', 5, 7, 10, 13)
  b.d('#7b91a0', 6, 7, 3, 13)
  b.d('#b3c4c0', 7, 7, 1, 13)
  b.d('#34405f', 12, 7, 3, 13)
  b.d('#22294a', 5, 13, 10, 1)
  // Its rim, black from the inside.
  b.d(ink, 3, 5, 14, 4)
  b.d('#7b91a0', 4, 6, 12, 2)
  b.d('#b3c4c0', 5, 6, 4, 1)
  b.d(ink, 6, 5, 8, 1)
  for (const [x, tall] of [
    [2, 4],
    [4, 2],
    [15, 3],
    [17, 5],
  ])
    b.d('#4d6078', x, 20 - tall, 1, tall)
})

const covers = (it, w) => {
  const h = w.hero
  const seated = h.sit > 0 && Math.abs(h.x - it.x) < 9 && h.y > it.y - high - 2 && h.y < it.y + 2
  return (
    seated ||
    w.gear.tools.pocket.weightOn(it) > 0 ||
    w.awake.some((one) => one.under === it && one !== w.carried)
  )
}

/** Everything that was held back comes out at once. */
function cough(it, w) {
  w.call('pop', it.x, it.y - high, it, 260)
  const h = w.hero
  if (h.ground === it || (h.sit > 0 && Math.abs(h.x - it.x) < 9)) {
    h.vy = -150
    h.flung = true
    h.ground = null
    h.low = false
    act(h, 'startle')
  }
  for (const one of w.awake)
    if (one.under === it) Object.assign(one, { under: null, vy: -160, vx: w.hero.x < one.x ? 40 : -40 })
  w.puff({
    x: it.x,
    y: it.y - high,
    vy: -70,
    spread: 30,
    wide: 5,
    count: 14,
    life: 1.4,
    size: 3,
    colors: smoke,
  })
}

const kind = {
  always: true,
  reach: 8,
  touchedBy: { umbrella: true },
  layer: 0,
  start(it) {
    it.full = it.sent = 0
    it.flow = 1
  },
  // It is somebody's stove: a step, but nothing that stands in the way.
  box: (it) => ({ left: it.x - 6, right: it.x + 6, top: it.y - high, bottom: it.y, ledge: true }),
  prompt: (it) => (it.flow > 0.6 ? 'Look in' : null),
  use(it, w, h) {
    act(h, 'startle')
    w.puff({
      x: it.x,
      y: it.y - high - 2,
      vx: h.dir * -20,
      vy: -30,
      spread: 16,
      count: 6,
      life: 0.9,
      size: 2,
      colors: smoke,
    })
    w.noise('hiss', it.x, it.y - high)
    touched(it.land, w, it)
  },
  step(it, w, dt) {
    const { land } = it
    it.x = it.homeX + (turned(land) ? 6 * 16 : 0)
    const shut = covers(it, w)
    it.flow += Math.max(-dt * 3, Math.min(dt * 1.2, (shut ? 0 : 1) - it.flow))
    const was = it.full
    it.full = Math.max(0, Math.min(patience, was + (shut ? dt : -dt * 2)))
    // One hears it look for another way.
    for (const beat of [1, 1.8, 2.4])
      if (was < beat && it.full >= beat)
        w.call('knock', it.x, it.y + 60, it, 260, { sound: 'clank', shown: true })
    if (shut && w.ticks % 16 === 0)
      w.puff({
        x: it.x + (w.ticks % 32 ? 7 : -7),
        y: it.y - high + 3,
        vx: (w.ticks % 32 ? 1 : -1) * (10 + 16 * it.full),
        vy: -8,
        life: 0.6,
        size: 2,
        count: 2,
        colors: smoke,
      })
    if (it.full < patience) return
    it.full = 0
    cough(it, w)
    // On the hill that stands the wrong way round it leads nowhere.
    if (turned(land) || w.kept(it)) return
    done(w, it)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const shakes = it.full > 0.6 && !w.reduced ? R(S(w.time * 40) * 0.8) : 0
    plume(it, b, x, y - high - 3, t)
    pipe(b.ctx, x + shakes, y + 1)
  },
}

// Nine puffs under way, each a little larger and paler than the one below it, lit from above.
const many = 9
function plume(it, b, x, y, t) {
  for (let n = many - 1; n >= 0; n--) {
    const all = t * 0.2 + n / many
    const u = all % 1
    // What has already left goes on its way when nothing follows.
    if (it.flow < 1 && u < 0.9 - it.flow) continue
    const own = Math.floor(all) * many + n
    const r = 2.4 + 6 * u
    const at = x + R(15 * u * u + S(t * 0.7 + n) * 2 * u + (speck(own, 3, 41) - 0.5) * 6 * u)
    const up = y - R(64 * u)
    const tone = Math.min(2, Math.floor(u * 3.4))
    b.disk(smoke[tone + 1], at, up, R(r), Math.max(1, R(r * 0.72)))
    b.disk(smoke[tone], at - 1, up - 1, R(r * 0.66), Math.max(1, R(r * 0.4)))
  }
}

export const chimney = (options) => ({ kind, w: wide, h: high, ...options })
