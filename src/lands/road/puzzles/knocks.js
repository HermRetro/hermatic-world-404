import { ink, peach, cream } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { squirrel } from '../../kit/parts/creatures/squirrel.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { load } from '../../kit/parts/loads/load.js'
import { prints } from '../texts.js'
import { at, near } from '../secrets/watch.js'

// 2. Somebody knocks on the hollow pine, and waits. Whoever knocks back as often is told the next number, and after
// the third there is an answer from inside. Whoever comes running hears nothing at all.
const R = Math.round
const numbers = [3, 2, 4]
const apart = 0.34
// So long after her last knock it takes that for her answer, and so long it waits for the first.
const judges = 1.1
const waits = 7

const pecks = [
  [
    '....KKKK...',
    '...KrrrrK..',
    '..KrrwwwKK.',
    '..KgwKwKsss',
    '..KwwwwwKK.',
    '.KgKwwwK...',
    'KgwKgwwK...',
    'KgKwKgwK...',
    'KgwKwgK....',
    'KKgKgK.....',
    '.KKKK......',
    '.KK........',
  ],
  [
    '......KKKK.',
    '.....KrrrrK',
    '....KrwwwKK',
    '...KgwKwKss',
    '...KwwwwwK.',
    '.KgKwwwK...',
    'KgwKgwwK...',
    'KgKwKgwK...',
    'KgwKwgK....',
    'KKgKgK.....',
    '.KKKK......',
    '.KK........',
  ],
].map((rows) => pose(rows, { foot: 4 }))

const bird = { x: -1079, y: 104 }

function call(it, phase, w) {
  it.phase = phase
  it.since = w.time
  it.count = 0
}

const knocker = {
  touchedBy: { bobbin:true, key:true },
  layer: 6,
  reach: 7,
  sign: { x: 12, y: -10 },
  hum: (it) => (it.phase === 'calls' ? 'knock' : null),
  start(it, w) {
    Object.assign(it, { n: 0, phase: 'waits', since: w.time, count: 0, last: -9, pecked: -9, shy: 0 })
    it.open = w.kept(it)
  },
  prompt: (it) => (it.open ? null : prints.knock),
  use(it, w) {
    w.noise('knock', it.x, it.y - 22)
    ring(w, it.land, it.x - 7, it.y - 22, { from: 2, to: 13, lasts: 0.45, color: cream })
    it.last = w.time
    if (it.phase === 'hears') it.count++
    return 'operate'
  },
  step(it, w) {
    if (it.open) return
    const h = w.hero
    const about = near(h, it.x, it.y, 150, 70)
    // Somebody runs, and it is round the other side of the trunk.
    if (about && near(h, it.x, it.y, 95, 70) && (Math.abs(h.vx) > 150 || h.vy < -200)) {
      it.shy = w.time + 2.4
      if (it.phase !== 'waits') Object.assign(it, { n: 0 })
      call(it, 'waits', w)
    }
    if (!about || w.time < it.shy) return void call(it, 'waits', w)
    const age = w.time - it.since
    if (it.phase === 'waits') {
      if (age > 0.7) call(it, 'calls', w)
      return
    }
    if (it.phase === 'calls') {
      const due = Math.floor((age - 0.2) / apart)
      if (due >= it.count && it.count < numbers[it.n]) {
        it.count++
        it.pecked = w.time
        w.noise('wood', bird.x, bird.y)
        ring(w, it.land, bird.x + 8, bird.y - 6, { from: 3, to: 20, lasts: 0.55 })
      }
      if (it.count === numbers[it.n] && age > 0.2 + apart * (it.count + 0.6)) call(it, 'hears', w)
      return
    }
    if (!it.count) {
      if (age > waits) call(it, 'calls', w)
      return
    }
    if (w.time - it.last < judges && it.count <= numbers[it.n]) return
    if (it.count !== numbers[it.n]) {
      it.n = 0
      w.noise('rustle', bird.x, bird.y)
      return call(it, 'waits', w)
    }
    if (++it.n < numbers.length) return call(it, 'waits', w)
    it.open = true
    it.opened = w.time
    w.noise('knock-back', it.x - 8, it.y - 12)
    done(w, it, { y: it.y - 20 })
  },
  atop(it, b, w) {
    if (w.time < it.shy) return
    const hits = w.time - it.pecked < 0.12
    pecks[hits ? 1 : 0](b, bird.x + (hits ? 1 : 0), bird.y, -1)
  },
  // The bird sits on a strip of sapwood. The three rows record calls,
  // answers and the turns already finished without covering the entrance.
  paint(it, b, w) {
    const { d } = b
    const x=bird.x
    const y=bird.y
    d(ink,x-2,y,27,26)
    d(ink,x-4,y+3,31,19)
    d('#673944',x-1,y+1,25,24)
    d('#984f47',x,y+1,2,23)
    d('#bf7161',x-2,y+1,25)
    d(peach,x+3,y+1,6)
    for (const [n,notes] of numbers.entries()) {
      const right = it.open || n < it.n
      for (let k = 0; k < notes; k++) {
        const u=x+4+k*5, v=y+4+n*7
        const lit=n===it.n && k<it.count && !it.open
        const hearing=lit && it.phase==='hears'
        d(ink,u-1,v-1,5,6)
        d(right ? peach : hearing ? cream : '#95514e',u,v,3,4)
        if(lit && it.phase==='calls') d(cream,u,v,3,4)
        d(right ? cream : hearing ? peach : '#bd7357',u,v,3)
      }
    }
    if (it.open) door(d, it, w)
  },
}

function door(d, it, w) {
  const x = -1116
  const y = it.y - 2
  d(ink, x - 7, y - 16, 14, 17)
  d('#1b1836', x - 5, y - 15, 10, 15)
  const swings = w.reduced ? 1 : Math.min(1, (w.time - (it.opened ?? -9)) * 2)
  d('#8a5262', x + 6, y - 15, R(1 + 3 * swings), 15)
  d(peach, x + 6, y - 15, 1, 15)
}

// ---- the cone

const cone = (b) => {
  b.d(ink, 2, 0, 8, 13)
  b.d(ink, 1, 3, 10, 8)
  for (let v = 0; v < 11; v++) {
    const wide = v < 2 ? 4 : v < 9 ? 8 : 5
    b.d(v % 3 ? '#98544e' : '#603449', 6 - (wide >> 1), 1 + v, wide)
    if (v % 3 === 1) b.d('#d48a59', 6 - (wide >> 1) + (v % 2), 1 + v, 2)
  }
}
// The tree puts one out after the last answer. The restored knothole brings a second.
const seed = (id, x, only) =>
  load({ name: 'seed', id, x, y: at(x), w: 12, h: 13, reach: 5, weight: 0.5, paint: cone, only })

export const knocks = [
  { kind: knocker, id: 'knocks', sets: 'cones', x: -1060, y: at(-1060), w: 10, h: 40 },
  squirrel({ id: 'cone-squirrel', x: -1084, y: at(-1084), range: 16, only: 'cones' }),
  seed('cone', -1061, 'cones'),
  seed('cone-2', -1038, ['cones', 'home:marsh-4']),
]
