import { cryptPerch as perch } from '../../../nature/perches.js'
import {gate, sluiceTop, lastSpan} from '../../../trails/court.js'
import { emit } from '../../../lighting/lights.js'
import { ink, plum, violet, peach, cream } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { find } from '../../kit/parts/finds/find.js'
import { still } from '../../kit/paint/decor.js'
import { steps } from '../blocks/rocks.js'
import { goatling } from '../pockets/goats.js'
import { prints } from '../texts.js'
import { at, between, eased, near, night, sits, stands } from './watch.js'
import { crayon, knot, trinket } from './trinket.js'

// What is hidden between the rockfall and the last arch, and on five roofs.
const R = Math.round

// ---- 9, the sixth step is hollow

const step = steps[5]
const sixth = {
  start: (it, w) => Object.assign(it, { times: 0, at: -9, air: false, open: w.kept(it) }),
  step(it, w) {
    const h = w.hero
    if (!w.found.has('road/rocks')) return
    const on = near(h, it.x, it.y, 8, 8)
    if (on && !h.ground && h.vy < -60) it.air = true
    if (!it.air || !h.ground) return
    it.air = false
    if (!on) return
    tap(it,w)
  },
  touchedBy:{bobbin:tap,fork:tap},
  atop(it, b, w) {
    if (!w.found.has('road/rocks')) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d('#7a4a48', x - 4, y + 1, 9, 1)
    if (!w.kept(it)) {
      if(w.time-it.at<5) b.d(peach,x-3,y,6,2)
      return
    }
    b.d(ink, x - 6, y - 1, 12, 5)
    b.d('#1b1836', x - 5, y, 10, 3)
    b.d('#8a5262', x + 6, y - 7, 2, 8)
    b.d(peach, x + 6, y - 7, 2, 1)
  },
}
function tap(it,w) {
    if(!w.found.has('road/rocks') || w.kept(it)) return
    // Wood, and something under it.
    w.noise('hollow', it.x, it.y)
    it.times = w.time - it.at < 5 ? it.times + 1 : 1
    it.at = w.time
    if (it.times === 2) {
      w.noise('creak', it.x, it.y)
      done(w, it, { y: it.y - 6 })
    }
}
// ---- 27, the nest on the last arch

const top = lastSpan.top
const foothold = {
  kind:{box:({x,y})=>({left:x-gate.half,right:x+gate.half,top:y,bottom:y+4,ledge:true})},
  id:'sluice-cap', x:gate.x, y:sluiceTop(at), w:2*gate.half, h:5, free:true
}
const odds = {
  spoon: ({ d }, x, y) => {
    d(ink, x - 1, y - 12, 4, 12)
    d('#a9a2c0', x, y - 7, 2, 7)
    d('#e8e4f4', x - 1, y - 12, 4, 5)
  },
  cup: ({ d }, x, y) => {
    d(ink, x - 5, y - 8, 11, 8)
    d('#5fb7c6', x - 4, y - 7, 7, 6)
    d('#d8f4ff', x - 4, y - 7, 7, 1)
  },
  shoe: ({ d }, x, y) => {
    d(ink, x - 5, y - 6, 12, 6)
    d('#8c3f4c', x - 4, y - 5, 5, 4)
    d('#c8655f', x - 1, y - 3, 7, 2)
  },
}
const straw = still(84, 14, (b) => {
  for (let n = 0; n < 46; n++) {
    const x = 6 + ((n * 37) % 72)
    const y = 5 + ((n * 11) % 8)
    b.line(ink, x - 6, y + 1, x + 7, y - 1 + (n % 3), 2)
    b.line(n % 3 ? '#a8784f' : '#ffcc87', x - 5, y, x + 6, y - 2 + (n % 3), 1)
  }
})
const nest = {
  reach: 34,
  sign: { x: 0, y: -44 },
  box: ({ x }) => ({ left: x - 44, right: x + 46, top, bottom: top + 4, ledge: true }),
  step(it, w) {
    if (w.hero.ground === it) done(w, it, { y: top - 6 })
  },
  // Whatever does not match anything is welcome.
  prompt: (it, w) =>
    w.hero.ground === it && w.carried && !w.carried.kind.square && !it.land.kept.nest
      ? prints.post
      : null,
  first: () => 30,
  use(it, w, h) {
    const load = w.carried
    if (!load) return
    it.land.kept.nest = load.what ?? load.name
    w.carried = null
    h.carry = false
    Object.assign(load, { x: load.homeX, y: load.homeY })
    w.begin(load)
    w.noise('rustle', it.x, top)
    return 'operate'
  },
  atop(it, b) {
    straw(b.ctx, it.x, top + 3)
    odds.spoon(b, it.x - 22, top - 1)
    odds.cup(b, it.x + 4, top - 2)
    odds.shoe(b, it.x + 26, top - 2)
    if (!it.land.kept.nest) return
    b.d(ink, it.x - 15, top - 12, 12, 11)
    b.d('#c08a5a', it.x - 14, top - 11, 10, 9)
    b.d(peach, it.x - 14, top - 11, 10, 1)
  },
}

// ---- 31, who blinks first

const owlOf = (w) =>
  w.game?.world?.animals?.flat().find((one) => one.kind === 'owl' && one.home === perch) ?? null
const stare = {
  start: (it, w) => Object.assign(it, { still: 0, over: w.kept(it) ? 1 : 0 }),
  step(it, w, dt) {
    const h = w.hero
    const far = Math.abs(h.x - it.x)
    const faces = (it.x - h.x) * h.dir > 0
    const holds = night(w) && far > 44 && far < 82 && stands(h) && faces && Math.abs(h.y - at(h.x)) < 6
    it.still = holds ? it.still + dt : 0
    if (it.still > 9 && done(w, it, { y: it.y - 64 })) w.noise('owl', it.x, it.y - 70)
    it.over = eased(it.over, w.kept(it), dt, 1)
    const owl = owlOf(w)
    if (owl && w.kept(it) && owl.mode !== 'scatter') owl.x = perch + 9 * it.over
  },
  // It looks harder the longer it lasts, and at the very end it cannot help it.
  atop(it, b, w) {
    if (!it.still || w.kept(it)) return
    const u = it.still / 9
    emit(b.ctx, it.x, it.y - 68, 12 + 22 * u, peach, 0.3 + 0.5 * u)
  },
}

// ---- 7, a goat that belongs to nobody

const roofs = [
  [-100, 138],
  [2466, 45],
  [2972, -76],
  [6325, 44],
  [9545, -708],
]
const ownless = {
  always: true,
  start(it, w) {
    it.seen = it.land.kept.roofs
    it.on = -1
    it.watched = 0
    it.all = w.kept(it)
  },
  step(it, w, dt) {
    if (!w.found.has('road/brambles')) return
    const h = w.hero
    // It is always on one that she has not looked up to yet, and stays there until she is well away.
    const here = roofs.findIndex(([x, y]) => Math.abs(x - h.x) < 420 && Math.abs(y - h.y) < 260)
    if (here !== it.on) {
      const shows = here >= 0 && (it.all ? here === 4 : !(it.seen & (1 << here)))
      it.on = shows ? here : -1
      it.watched = 0
    }
    if (it.on < 0) return
    ;[it.x, it.y] = roofs[it.on]
    if (w.ticks % 420 === 0) w.noise('triangle', it.x, it.y - 10, { soft: true })
    if (it.seen & (1 << it.on)) return
    it.watched = Math.abs(h.x - it.x) < 130 && stands(h) ? it.watched + dt : 0
    if (it.watched < 1.2) return
    it.seen |= 1 << it.on
    it.land.kept.roofs = it.seen
    w.noise('goat', it.x, it.y - 10)
    if (it.seen !== 31) return
    it.all = true
    done(w, it)
  },
  atop(it, b, w, t) {
    if (it.on < 0) return
    const way = Math.sign(w.hero.x - it.x) || 1
    goatling(b, it.x, it.y, way, 0, t)
    b.d(peach, it.x + way * 4, it.y - 6, 2, 2)
    // By now it has got hold of the cap of a customs officer.
    if (it.seen !== 31) return
    const x = it.x + way * 8
    const top = it.y - 15
    b.d(ink, x - 5, top, 11, 5)
    b.d('#4d6a8a', x - 4, top, 9, 3)
    b.d(peach, x - 1, top, 3, 1)
    b.d(ink, x - 6 + (way > 0 ? 4 : 0), top + 4, 9, 1)
  },
}

// ---- 34, a second sunset

const barn = still(66, 24, (b) => {
  const { d, disk } = b
  d('#f0a878', 0, 0, 66, 24)
  d('#e08a70', 0, 0, 66, 6)
  d('#ffcf85', 0, 12, 66, 5)
  disk('#fff3bb', 44, 14, 5)
  d('#7a5670', 0, 17, 66, 7)
  // A road, a bridge over some water, a fire. Everything as here.
  d('#4a3656', 0, 18, 28, 6)
  d('#4a3656', 45, 18, 21, 6)
  d('#5fb7c6', 28, 21, 17, 3)
  for (let u = 28; u < 45; u++) d(ink, u, 18 + R(Math.sin(((u - 28) / 17) * Math.PI) * 1.5), 1, 1)
  d('#a45658', 8, 12, 9, 6)
  for (let v = 0; v < 4; v++) d('#8c3f4c', 12 - v, 8 + v, 2 + 2 * v)
  d(peach, 11, 14, 2, 2)
  d('#ffb066', 22, 16, 2, 2)
})
const redbarn = {
  layer: -5,
  start: (it) => Object.assign(it, { open: 0, sat: 0 }),
  step(it, w, dt) {
    const sat = between(w, 17.45, 18.55) && sits(w.hero) && near(w.hero, 2300, at(2300), 70, 40)
    it.sat = sat ? it.sat + dt : 0
    it.open = eased(it.open, sat, dt, 3)
    if (it.sat > 8) done(w, it, { y: it.y - 12 })
  },
  paint(it, b, w) {
    if (!it.open) return
    const { ctx, d } = b
    ctx.save()
    ctx.globalAlpha = it.open
    ctx.beginPath()
    for (let v = 0; v < 24; v++) {
      const half = R(32 * Math.sqrt(1 - ((v - 14) / 15) ** 2)) - (v % 3)
      if (half > 0) ctx.rect(R(it.x) - half, R(it.y) - 24 + v, 2 * half, 1)
    }
    ctx.clip()
    barn(ctx, it.x, it.y)
    // Somebody comes over the bridge there, stops, and looks this way.
    const u = w.reduced ? 1 : Math.min(1, it.sat / 7)
    const x = R(it.x) - 33 + 18 + R(20 * u)
    d(ink, x, it.y - 10, 2, 4)
    d(cream, x, it.y - 11, 2, 2)
    ctx.restore()
    emit(ctx, it.x, it.y - 12, 60, '#ffb066', 0.7 * it.open)
  },
}

// ---- the old nest in the brambles

const oldnest = {
  layer: 1,
  atop(it, b, w) {
    if (!w.found.has('road/brambles')) return
    const [x, y] = [R(it.x), R(it.y)]
    // A single stem the goat has left, with the nest in its fork.
    b.line(ink, x, at(x) + 2, x - 3, y + 6, 5)
    b.line('#7a4a48', x + 1, at(x) + 2, x - 2, y + 6, 3)
    b.line(ink, x - 3, y + 8, x - 12, y - 4, 3)
    b.line(ink, x - 3, y + 8, x + 11, y - 5, 3)
    b.line('#7a4a48', x - 3, y + 8, x - 11, y - 3, 1)
    b.line('#7a4a48', x - 3, y + 8, x + 10, y - 4, 1)
    b.disk(ink, x, y + 1, 11, 5)
    b.disk('#8a5a48', x, y + 1, 10, 4)
    for (let n = 0; n < 7; n++) b.d(n % 2 ? '#c08a5a' : plum, x - 9 + n * 3, y - 1 + (n % 3), 4, 1)
    b.d(violet, x - 6, y - 3, 12, 2)
  },
}
export const ruinFinds = [
  { kind: sixth, id: 'knot-step', sets: 'knot-out', x: step.x, y: step.y, w: 16, h: 16 },
  trinket({ id: 'knot', draw: knot, when: 'knot-out', x: step.x + 1, y: step.y - 4 }),
  foothold,
  { kind: nest, id: 'nest', x: 3587, y: top, w: 90, h: 20, free: true },
  { kind: stare, id: 'owl', sets: 'owl-over', x: perch, y: at(perch), w: 20, h: 70 },
  find({
    id: 'spoon',
    name: '',
    look: 'spoon',
    way: 'take',
    when: 'owl-over',
    x: perch - 7,
    y: at(perch) - 59,
    free: true,
  }),
  { kind: ownless, id: 'goat', x: roofs[0][0], y: roofs[0][1], w: 22, h: 18, free: true },
  { kind: redbarn, id: 'redbarn', x: 2268, y: at(2300) - 20, w: 70, h: 26, free: true },
  { kind: oldnest, id: 'old-nest', x: -1210, y: 126, w: 26, h: 12, free: true },
  trinket({
    id: 'crayon',
    draw: crayon,
    when: (w) => w.found.has('road/brambles'),
    x: -1210,
    y: 124,
    free: true,
  }),
]
