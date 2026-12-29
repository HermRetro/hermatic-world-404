import { ink, plum, rose, peach, cream } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { prompts } from '../../words.js'
import { plankAt, planks, sounds } from '../bridge.js'
import { at, between, near } from '../secrets/watch.js'

// 9. For an hour and a half each evening five birds sit on the wires of the Star Rail, always on the same places.
// The wires are the lines of a stave, and every one of them has as many scratches on its insulator as the plank of
// the rope bridge that sounds like it. Whoever jumps their tune there gets an answer out of the west post.
const tune = [3, 5, 6, 5, 3]
const R = Math.round

const bird = pose(
  [
    '...KKKK...',
    '..KVggVK..',
    '..KVgKVKoo',
    '.KVVgVwwK.',
    'KPVVVwwwK.',
    'KPPVVwwK..',
    'KKPPVwK...',
    'K..KKK....',
    '...K.K....',
  ],
  { foot: 5 },
)

// ---- the wires

const [west, east] = [7972, 8210]
const top = -866
const gap = 11
/** How far a wire hangs through there. */
const sag = (x) => 5 * (1 - ((2 * (x - west)) / (east - west) - 1) ** 2)
const lineOf = (plank) => top + (6 - plank) * gap
const onWire = (x, plank) => R(lineOf(plank) + sag(x))
const seats = [8024, 8058, 8092, 8126, 8160]
const evening = (w) => between(w, 18, 19.5)

const wires = {
  layer: -2,
  start: (it, w) => (it.come = evening(w) ? 1 : 0),
  step(it, w, dt) {
    const to = evening(w) ? 1 : 0
    const was = it.come
    it.come += Math.max(-dt / 3, Math.min(dt / 3, to - it.come))
    if (was === 0 && it.come > 0) w.noise('starling', 8092, top)
    if (it.come === 1 && !w.reduced && w.ticks % 300 === 0) {
      const n = (w.ticks / 300) % seats.length
      w.noise('starling', seats[n], onWire(seats[n], tune[n]), { note: tune[n] - 1, soft: true })
    }
  },
  atop(it, b, w, t) {
    const { d } = b
    for (let plank = 3; plank <= 6; plank++) {
      for (let x = west; x < east; x++) {
        d(ink, x, onWire(x, plank) + 1)
        d(x % 6 ? '#8f8aa8' : '#d9d2e6', x, onWire(x, plank))
      }
      for (const x of [west - 1, east - 3]) {
        const y = lineOf(plank)
        d(ink, x - 2, y - 4, 8, 9)
        d('#6f8f9c', x - 1, y - 3, 6, 7)
        d('#b9d3d0', x - 1, y - 3, 6, 1)
        d('#b9d3d0', x - 1, y, 6, 1)
      }
      // As many scratches as the plank has before it, counted from the shore.
      d(ink, west + 6, lineOf(plank) - 5, plank * 3 + 3, 8)
      d('#c5b6b1', west + 7, lineOf(plank) - 4, plank * 3 + 1, 6)
      for (let n = 0; n < plank; n++) d('#603449', west + 9 + n * 3, lineOf(plank) - 3, 1, 4)
    }
    if (!it.come) return
    for (const [n, x] of seats.entries()) {
      const u = Math.max(0, Math.min(1, it.come * 2 - n * 0.2))
      if (!u) continue
      const away = (1 - u) * (1 - u) * 130
      const y = onWire(x, tune[n])
      const nods = !w.reduced && (t + n * 0.7) % 4 < 0.3 ? 1 : 0
      if (u < 1 && w.reduced) continue
      bird(b, x + away, y - away * 0.8 + nods, n % 2 ? -1 : 1)
    }
  },
}

// ---- the bridge

// Carved into a slat on the lamp post, small enough to be overlooked for years.
const slat = { x: 353, y: 233 }
const carved = still(32, 10, (b) => {
  const { d } = b
  d(ink, 0, 0, 32, 10)
  d('#603449', 1, 1, 30, 8)
  d('#8a5262', 1, 1, 30, 7)
  d(rose, 1, 1, 30, 1)
})
const plays = {
  start(it, w) {
    Object.assign(it, { right: 0, air: 0, last: -9 })
    it.open = w.kept(it)
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.open) return
    const above = near(h, 250, at(h.x), 110, 90) && !h.ride
    // Only a jump counts, not whoever walks over it.
    if (above && !h.ground) it.air = h.vy < -60 || it.air ? it.air + dt : 0
    else if (it.air > 0.12 && above && h.ground) {
      it.air = 0
      lands(it, w, plankAt(h.x) + 1)
    } else it.air = 0
  },
  atop(it, b, w) {
    carved(b.ctx, slat.x, slat.y)
    for (const [n, plank] of tune.entries()) {
      const lit = it.open || n < it.right
      const [x, y] = [slat.x - 12 + n * 5, slat.y - 3 - (plank - 3) * 2 + (plank === 6 ? 1 : 0)]
      b.d(lit ? cream : ink, x, y, 3, 1)
      b.d(lit ? cream : ink, x + 2, y - 1)
      if (lit) emit(b.ctx, x, y, 9, peach, 0.6)
    }
  },
}
function lands(it, w, plank) {
  if (plank === tune[it.right]) it.right++
  else if (plank > 0) it.right = plank === tune[0] ? 1 : 0
  if (it.right < tune.length) return
  it.open = true
  w.noise('opened', 162, 214)
  done(w, it, { x: 162, y: 214 })
}

// ---- the horn that was in the post

const horn = {
  touchedBy:{umbrella:true,flag:true},
  sign: { x: 0, y: -34 },
  reach: 11,
  start: (it) => (it.blown = -9),
  prompt: (it, w) => (w.meets(it) ? prompts.blow : null),
  use(it, w, h) {
    it.blown = w.time
    // What she has in her console, or the tune of the birds as whoever built it knew it.
    const tuneNow = w.gear.has('handheld') ? w.gear.tools.handheld.chosen() : null
    const call = tuneNow?.startsWith('tune:') ? tuneNow : 'tune:evergreen'
    w.call(call, it.x, it.y - 24, h, 2600, { shown: true })
    return 'operate'
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    const loud = w.time - it.blown < 2 && !w.reduced && w.ticks % 20 < 10 ? 1 : 0
    d(ink, x - 1, y - 18, 4, 18)
    d('#8a5262', x, y - 18, 2, 18)
    d(ink, x - 6, y - 2, 14, 2)
    for (let n = 0; n < 14; n++) d(ink, x - 8 + n, y - 21 - (n >> 1), 2, 5 + (n >> 1))
    for (let n = 0; n < 14; n++)
      d(n % 5 ? '#d2854d' : '#ffcc87', x - 8 + n, y - 20 - (n >> 1), 2, 3 + (n >> 1))
    disk(ink, x + 8, y - 25, 5 + loud, 8 + loud)
    disk('#efa855', x + 8, y - 25, 4 + loud, 7 + loud)
    disk('#603449', x + 9, y - 25, 2 + loud, 4 + loud)
    d(cream, x + 5, y - 31, 2, 3)
    d(plum, x - 10, y - 20, 3, 3)
  },
}
/** The west post with its little door, from which the horn came. */
const post = {
  atop(it, b, w) {
    const [x, y] = [162, 226]
    b.d(ink, x - 5, y - 16, 9, 15)
    b.d(w.on(it.land, 'birds-horn') ? '#1b1836' : '#8a5262', x - 4, y - 15, 7, 13)
    if (!w.on(it.land, 'birds-horn')) {
      b.d(rose, x - 4, y - 15, 7, 1)
      b.d(peach, x + 1, y - 9)
    } else b.d('#8a5262', x - 8, y - 15, 3, 13)
  },
}

// A blow sounds the same plank as a landing, even before the birds arrive.
function beat(it,w) {
  const whole=it.land.things.find(({kind}) => kind===plays)
  sounds(w,it.x,{by:w.hero})
  if (!whole.open) lands(whole,w,it.n+1)
  it.hit=w.time
}
const nail = {
  touchedBy:{bobbin:beat,fork:beat},
  atop(it,b,w) {
    if (w.time-it.hit < .55) b.d(cream,it.x-7,it.y-3,14,2)
  },
}

export const birds = [
  { kind: wires, id: 'wires', x: 8092, y: at(8092, 'Star Rail'), w: 250, h: 190 },
  ...planks.map((x,n)=>({kind:nail,id:'sounding-'+n,x,y:at(x),w:14,h:8,n})),
  { kind: plays, id: 'birds', sets: 'birds-horn', x: 350, y: at(350), w: 200, h: 60 },
  { kind: post, id: 'birds-post', x: 162, y: at(162), w: 12, h: 24 },
  { kind: horn, id: 'birds-horn', when: 'birds-horn', x: 48, y: at(48), w: 18, h: 32 },
]
