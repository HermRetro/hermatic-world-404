import { mood, since, beat } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, redraw, wing } from './art.js'
import { fly, stand, face } from '../../steer.js'
import { loose, grab, drop } from './mouths.js'
import { hand } from '../loads/load.js'

const colors = { n: '#383b66', N: '#262a4c', T: '#3f8a93', M: '#83d6cc' }
const perch = [
  '...............KKKK...',
  '..............KnnnnK..',
  '..............KnwKnNKK',
  '.............KnnKKNKsK',
  '............KTnnNNNKK.',
  '..........KKTnnNNNK...',
  '........KKMTnwwwNNK...',
  '......KKMTTnwwwwwNK...',
  '....KKTTttNnwwwwwK....',
  '..KKMTttNNNNnwwwwK....',
  'KKTTTtNKKNNNNwwwK.....',
  'KTttKKK..KKNNNKK......',
  '.KKK.......KgKgK......',
  '...........KgKgg......',
]
const bow = [
  '......................',
  'KK....................',
  'KTKK..................',
  'KTTMKKK...............',
  '.KKTTTTKKKKKK.........',
  '...KKtTTnnnnnKK.......',
  '.....KKNnwwwnnnKKK....',
  '......KNNwwwwnnnnnK...',
  '......KNNNwwwwnnwKnKK.',
  '.......KNNNwwwNnKKNKsK',
  '........KKNNNwNNNNNKK.',
  '..........KKKgKKKKK...',
  '...........KgKgK......',
  '...........KgKgg......',
]
const glide = [
  '................KKKK..',
  'KKK............KnnnnK.',
  'KTTKKKKKKKKKKKKnnwKnKK',
  'KMTTTTTTnnnnnnnnnKKNsK',
  '.KKKttttNNNwwwwwNNNKK.',
  '....KKKKKNNNwwwwNKK...',
  '.........KKKKKKKK.....',
]
const poses = [perch, redraw(perch, 2, '..............KnnnnNKK'), bow].map((rows) =>
  pose(rows, { foot: 13, colors }),
)
const flying = pose(glide, { foot: 11, colors })

const kind = animal('magpie', {
  layer: 3,
  start(it) {
    it.tilt = 0
    mood(it, 'perch')
  },
  hear(it, w, { x }) {
    if (it.mood === 'perch') face(it, x)
  },
  seat: (it, load) => [
    Math.round(it.x) + it.dir * 11,
    Math.round(it.y) - (it.under ? 9 : 3) + Math.min(9, load.h),
  ],
  hum: () => 'magpie',
  step(it, w, dt) {
    const { find } = it
    if (it.mood === 'perch') {
      stand(w, it, dt)
      if (beat(it, w)) watch(it, w)
    } else if (it.mood === 'eye') {
      face(it, find.x)
      if (!wants(it, w, find)) mood(it, 'perch')
      else if (since(it) > 1.1) {
        w.noise('magpie', it.x, it.y)
        mood(it, 'swoop')
      }
    } else if (it.mood === 'swoop') {
      if (!wants(it, w, find)) mood(it, 'home')
      else if (
        soar(it, w, find.x, find.y - find.h / 2, 190, dt) ||
        Math.hypot(find.x - it.x, find.y - it.y) < 12
      )
        snatch(it, w, find)
    } else if (it.mood === 'home') {
      if (soar(it, w, ...place(it), 150, dt)) {
        if (it.has) w.noise('magpie', it.x, it.y)
        mood(it, 'perch')
      }
    } else if (it.mood === 'return') {
      if (w.quiet < 0.5) mood(it, 'home')
      else if (soar(it, w, it.goalX, it.goalY, 90, dt)) {
        it.gift = drop(w, it, it.dir * 8)
        mood(it, 'home')
      }
    }
  },
  paint(it, b, w, t) {
    if (it.under && it.mood !== 'swoop') {
      const proud = it.has && !w.reduced && Math.sin(t * 6) > 0.6
      const draw = poses[it.mood === 'eye' || proud ? 2 : blinks(it, t, 2.6) ? 1 : 0]
      return draw(b, it.x, it.y, it.dir, it.dye)
    }
    const lift = w.reduced ? 5 : 11 * Math.sin(it.clock * 15)
    const tones = ['#83d6cc', '#383b66', '#fff5d9']
    wing(sided(b, it.x + it.dir * 4, it.y, -it.dir), 0, -5, 13, 6, lift * 0.7, [
      '#3f8a93',
      '#262a4c',
      '#c5b6b1',
    ])
    flying(b, it.x, it.y, it.dir, it.dye)
    wing(sided(b, it.x + it.dir * 2, it.y, -it.dir), 0, -5, 15, 7, lift, tones)
  },
})

const place = (it) => [it.homeX + (it.nest?.[0] ?? 0), it.homeY + (it.nest?.[1] ?? 0)]

function soar(it, w, x, y, speed, dt) {
  it.under = null
  face(it, x)
  return fly(w, it, x, y, speed, dt)
}

const bright = new Set(['lantern', 'jar'])
const shines = (other) => other.shiny ?? bright.has(other.what)
const wants = (it, w, other) =>
  other && shines(other) && other !== it.gift && (other === w.carried || loose(w, other))

function watch(it, w) {
  if (it.gap < 260) face(it, w.hero.x)
  if (
    it.gift &&
    it.gift !== w.carried &&
    Math.hypot(it.gift.x - it.x, it.gift.y - it.y) > 40 &&
    since(it) > 6
  )
    it.gift = null
  let find = wants(it, w, w.carried) && it.gap < it.keen ? w.carried : null
  for (const other of w.awake) {
    if (find) break
    if (wants(it, w, other) && Math.hypot(other.x - it.x, other.y - it.y) < it.keen) find = other
  }
  if (find && since(it) > 0.8) {
    it.find = find
    return mood(it, 'eye')
  }
  // Nobody admires it: it brings the thing over to be looked at.
  if (it.has && w.quiet === 1 && it.gap < it.keen && since(it) > 3) {
    it.goalX = w.hero.x + (it.x < w.hero.x ? -26 : 26)
    it.goalY = w.hero.y
    mood(it, 'return')
  }
}

// It never has two things. What it lets go for the new one lies where that was.
function snatch(it, w, find) {
  const { x, y } = find
  const old = drop(w, it)
  if (old) hand(w, old, x, y)
  it.gift = old
  grab(w, it, find)
  w.noise('wings', x, y)
  mood(it, 'home')
}

/**
 * A magpie. It eyes anything that shines within `keen` pixels, even on her head, and carries it off to
 * its nest at `nest: [dx, dy]`. Lanterns and jars shine; give any other load `shiny: true`, or false. It has
 * one treasure at a time, so a second one makes it let go of the first right there: trade with it. Sit still
 * near it and it brings its treasure over to be admired.
 */
export const magpie = (options = {}) => ({ kind, w: 12, h: 12, keen: 190, weight: 0.3, ...options })
