import { ink, peach, cream } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { squirrel } from '../../kit/parts/creatures/squirrel.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/parts/finds/rings.js'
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
  layer: 6,
  reach: 13,
  sign: { x: 0, y: -44 },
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
  // The bark is before her: whoever goes in at the mouth of the tunnel goes in behind it.
  near(it, b, w) {
    const { d } = b
    // A number that was given back right stays in the bark.
    for (let n = 0; n < numbers.length; n++) {
      const right = it.open || n < it.n
      for (let k = 0; k < numbers[n]; k++) {
        d('#2b1c33', -1122 + k * 5, 124 + n * 6, 3, 4)
        d(right ? peach : '#98544e', -1121 + k * 5, 125 + n * 6, 2, 2)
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
// One stands there whenever she comes by. Whoever has given the marsh its seedbed back finds two.
const seed = (id, x, when) =>
  load({ name: 'seed', id, x, y: at(x), w: 12, h: 13, weight: 0.5, paint: cone, when })

export const knocks = [
  { kind: knocker, id: 'knocks', sets: 'cones', x: -1064, y: at(-1064), w: 18, h: 40 },
  squirrel({ id: 'cone-squirrel', x: -1040, y: at(-1040), range: 34, when: 'cones' }),
  seed('cone', -1052, 'cones'),
  seed('cone-2', -1034, ['cones', 'home:marsh-4']),
]
