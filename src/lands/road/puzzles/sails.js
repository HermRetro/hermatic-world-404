import { emit } from '../../../lighting/lights.js'
import { hub, turned } from '../../../trails/scenery/lake-life.js'
import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { note } from '../../kit/parts/notes/note.js'
import { still } from '../../kit/paint/decor.js'
import { homeOf } from '../homes/landmark.js'
import { papers, prints } from '../texts.js'
import { at, eased, near, sits } from '../secrets/watch.js'

// 4. With its shaft whole again the mill pulls, and its sails pull whoever takes hold of one. Let go while it points
// west and a little up, and she lands where a flour bag lands every few minutes: on the shoulder of the rocks, beside
// a lever that nobody can have reached for years. It parts the waterfall like hair, and behind it is a dry room.
const R = Math.round
const TAU = Math.PI * 2
const long = 73
const arms = 36
const foot = at(hub.x)
/** Where she may let go, in degrees past straight down. */
const [west, over, home] = [92, 134, 250]
export const shoulder = { left: 1675, right: 1708, top: 155 }
export const leanto = { left: 1946, right: 2050, top: 118, slope: 0.2 }

const mended = (w) => w.on(null, 'road/' + homeOf('thumbnail'))
const tipAt = (a) => ({ x: hub.x + long * Math.cos(a), y: hub.y + long * Math.sin(a) })
const past = (a) => ((((a - Math.PI / 2) % TAU) + TAU + 0.6) % TAU) - 0.6

/** Which of the four sails hangs low enough to be taken hold of, or -1. */
function lowest(w) {
  const angle = turned(w)
  for (let n = 0; n < 4; n++) if (Math.abs(past(angle + (n * TAU) / 4)) < 0.4) return n
  return -1
}

function fly(w, h, to, high) {
  const from = { x: h.x, y: h.y }
  let u = 0
  const time = 0.75
  h.dir = Math.sign(to.x - from.x)
  w.noise('whoosh', h.x, h.y - 20)
  h.hold = {
    kind: 'flight',
    stance: 'fall',
    step(her, input, dt) {
      u = Math.min(1, u + dt / time)
      her.x = from.x + (to.x - from.x) * u
      her.y = from.y + (to.y - from.y) * u - high * 4 * u * (1 - u)
      her.lastFloor = her.y
      if (u < 1) return
      Object.assign(her, { hold: null, x: to.x, y: to.y, vx: 0, vy: 0 })
      w.noise('land', to.x, to.y)
      w.puff({ x: to.x, y: to.y, count: 8, wide: 8, vy: -20, colors: [cream, '#d9c3b0'] })
    },
  }
}

function drop(w, h, vx) {
  Object.assign(h, { hold: null, vx, vy: 0, lastFloor: h.y })
  w.noise('cloak', h.x, h.y)
}

const sail = {
  reach: 5,
  sign: { x: 0, y: -46 },
  start: (it) => Object.assign(it, { arm: 0, bag: null, next: 20 }),
  prompt: (it, w) => (lowest(w) >= 0 && !w.carried ? prints.holdOn : null),
  use(it, w, h) {
    it.arm = lowest(w)
    if (it.arm < 0) return
    const held = w.time
    let angle = turned(w)
    Object.assign(h, { ground: null, low: false, vx: 0, vy: 0 })
    w.noise('rope', h.x, h.y - 30)
    h.hold = {
      kind: 'sail',
      stance: 'hang',
      angle,
      prompt: () => null,
      step(her, input, dt) {
        const pulls = mended(w)
        angle += pulls ? dt * 0.42 : -past(angle + (it.arm * TAU) / 4) * dt * 2
        her.hold.angle = angle
        const a = angle + (it.arm * TAU) / 4
        const tip = tipAt(a)
        her.x = tip.x
        her.y = Math.min(tip.y + arms, at(tip.x))
        her.lastFloor = her.y
        const degrees = (past(a) * 360) / TAU
        // There is nothing in it yet that could lift anybody.
        if (!pulls && w.time - held > 0.7) {
          w.noise('creak', hub.x, hub.y)
          return drop(w, her, 0)
        }
        const lets = w.time - held > 0.2 && (input.jump || input.drop || input.use)
        if (degrees > home) return fly(w, her, { x: 1986, y: roof(1986) }, 12)
        if (!lets) return
        if (degrees < west) return drop(w, her, -60)
        if (degrees < over) fly(w, her, { x: 1692, y: shoulder.top }, 34)
        else fly(w, her, { x: 1986, y: roof(1986) }, 40)
      },
    }
    return 'operate'
  },
  step(it, w) {
    // The hatch lets a bag go now and then, and one sail in four does the rest.
    if (!mended(w) || !near(w.hero, hub.x, foot, 330, 200)) return
    if (it.bag === null && w.time > it.next) {
      it.bag = w.time
      w.noise('whoosh', hub.x - 60, hub.y, { soft: true })
    }
    if (it.bag === null || w.time - it.bag < 1.1) return
    it.bag = null
    it.next = w.time + 95
    w.noise('thud', 1692, shoulder.top, { soft: true })
    w.puff({
      x: 1692,
      y: shoulder.top - 3,
      count: 14,
      wide: 10,
      vy: -24,
      spread: 30,
      colors: [cream, '#d9c3b0'],
    })
  },
  near(it, b, w) {
    if (it.bag === null) return
    const u = Math.min(1, (w.time - it.bag) / 1.1)
    const x = R(hub.x - 69 + (1692 - hub.x + 69) * u)
    const y = R(hub.y - 12 + (shoulder.top - hub.y + 12) * u - 44 * 4 * u * (1 - u))
    b.disk(ink, x, y - 6, 7)
    b.disk('#d9c3b0', x, y - 6, 6)
    b.disk(cream, x - 1, y - 8, 4)
    b.d(ink, x - 2, y - 15, 5, 3)
  },
}
const roof = (x) => R(leanto.top + (x - leanto.left) * leanto.slope)

/** Two places above the road that hold her: the rock, and the roof beside the mill. */
const ledges = {
  box: () => [
    {
      left: shoulder.left,
      right: shoulder.right,
      top: shoulder.top,
      bottom: shoulder.top + 4,
      ledge: true,
    },
    ...Array.from({ length: 13 }, (_, n) => {
      const left = leanto.left + n * 8
      return { left, right: left + 8, top: roof(left), bottom: roof(left) + 4, ledge: true }
    }),
  ],
}

// ---- the lever, and what is behind the falls

const lever = {
  touchedBy:{
    bobbin(it,w){return mended(w) && !w.kept(it) ? lever.use(it,w) : 'locked'},
    key(it,w){return mended(w) && !w.kept(it) ? lever.use(it,w) : 'locked'},
  },
  reach: 12,
  layer: 1,
  sign: { x: 0, y: -30 },
  prompt: (it, w) => (w.kept(it) ? null : prints.pull),
  use(it, w) {
    w.noise('lever', it.x, it.y - 8)
    w.noise('drip', dry.x, 170)
    done(w, it)
    return 'operate'
  },
  atop(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const way = w.kept(it) ? -1 : 1
    b.d(ink, x - 7, y - 5, 14, 6)
    b.d(violet, x - 6, y - 4, 12, 4)
    b.line(ink, x - 1, y - 6, x + way * 7 - 1, y - 18, 4)
    b.line(rose, x, y - 6, x + way * 7, y - 18, 2)
    b.disk(ink, x + way * 8, y - 20, 4)
    b.disk(peach, x + way * 8, y - 20, 3)
  },
}

const dry = { x: 1595, y: at(1595) }
const [wide, tall] = [44, 62]
const room = still(wide, tall, (b) => {
  const { d } = b
  for (let v = 0; v < tall; v++) {
    const half = v < 14 ? R(8 + 14 * Math.sqrt(1 - ((14 - v) / 14) ** 2)) : 22
    d('#1b1836', 22 - half, v, 2 * half)
    if (half > 3) d(v % 9 === 0 ? '#2b2747' : '#25213f', 22 - half + 3, v, 2 * half - 6)
  }
  d('#3a3656', 3, 56, 38, 6)
  d(plum, 3, 56, 38, 1)
  // A chair that somebody has carried in here, and a lamp on a nail.
  d(ink, 7, 30, 4, 27)
  d(rose, 8, 31, 2, 25)
  d(ink, 7, 43, 17, 5)
  d(rose, 8, 44, 15, 2)
  d(ink, 20, 47, 3, 10)
  d('#8a5262', 21, 47, 1, 9)
  d(ink, 30, 17, 8, 10)
  d('#ed965b', 31, 18, 6, 8)
  d(peach, 32, 20, 4, 5)
  d(violet, 33, 13, 2, 4)
})
const news = note({ id: 'road/tomorrow', leaves: papers.newspaper, look: 'notice' })
const dryroom = {
  layer: 1,
  start(it, w) {
    it.open = w.found.has('road/sails') ? 1 : 0
    it.reads = false
  },
  step(it, w, dt) {
    const h = w.hero
    it.open = eased(it.open, w.found.has('road/sails'), dt, 1.6)
    if (it.open < 1 || !near(h, it.x, it.y, 18, 12)) return void (it.reads = false)
    done(w, it, { y: it.y - 26 })
    // On the chair lies the newspaper, and whoever sits down there has it in her hands.
    if (!sits(h)) return void (it.reads = false)
    if (it.reads) return
    it.reads = true
    w.read(news.paper)
  },
  light: (it) => (it.open === 1 ? { x: it.x + 13, y: it.y - 40, radius: 60 } : null),
  atop(it, b, w, t) {
    if (!it.open) return
    const { ctx, d } = b
    const [x, y] = [R(it.x), R(it.y) - 2]
    const half = R((w.reduced ? Math.ceil(it.open * 2) / 2 : it.open) * (wide / 2))
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - half, y - tall, 2 * half, tall)
    ctx.clip()
    room(ctx, x, y)
    // The newspaper, still wet.
    d('#c5b6b1', x - 13, y - 21, 13, 2)
    d(cream, x - 13, y - 22, 11, 1)
    ctx.restore()
    if (it.open === 1) emit(ctx, x + 12, y - 40, 56, undefined, 0.9)
    // What fell there hangs down on both sides now, combed.
    for (const side of [-1, 1])
      for (let n = 0; n < 5; n++) {
        const u = x + side * (half + n * 2)
        const tones = ['#c4fff3', '#5fb7c6', '#409aaf', '#8de8e4', '#2d6f8a']
        const from = y - tall - 4 + n
        d(tones[n], side > 0 ? u : u - 2, from, 2, tall + 4 - n)
        const drop = w.reduced ? 20 : (t * 50 + n * 17) % (tall - 4)
        d('#ffffff', side > 0 ? u : u - 2, from + R(drop), 1, 4)
      }
    for (let u = -half; u <= half; u++) {
      const v = y - tall - R(9 * Math.sqrt(Math.max(0, 1 - (u / (half + 1)) ** 2)))
      d('#8de8e4', x + u, v, 1, 2)
      d('#409aaf', x + u, v + 2, 1, y - tall - v)
    }
  },
}

export const sails = [
  { kind: ledges, id: 'mill-ledges', x: 1860, y: 218, w: 400, h: 100 },
  // The first pull rings the bell at the mill. After that the cord
  // remains on the left and the traveller can grab a passing sail here.
  { kind: sail, id: 'sail-hold', only: (w) => !!(w.game?.bells & 1), x: hub.x, y: foot, w: 20, h: 60 },
  { kind: lever, id: 'sails', x: 1684, y: shoulder.top, w: 14, h: 22, free: true },
  { kind: dryroom, id: 'dryroom', x: dry.x, y: dry.y, w: wide, h: tall },
]
