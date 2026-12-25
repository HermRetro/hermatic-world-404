import { mood, since, pleases } from './being.js'
import { animal } from './manners.js'
import { pose, quarter } from './art.js'
import { cling, creep } from '../../steer.js'

const out = [
  '........KKKKKK................',
  '......KKYYGGGGKK..............',
  '.....KYGGGoooooGK.......KK..KK',
  '....KYGooKKKKoooGK......KCKKCK',
  '....KGoKKYGGGKKooK......KKg.Kg',
  '...KGooKYGooooKooRK......Kg.Kg',
  '...KGoKGooKKKoKooRK......KgKgK',
  '...KooKGoKGoKoKoRRK....KKKgggK',
  '...KooKooKKooKooRRKKKKKgssggK.',
  '...KRooKooooKKoRRLKgssssggggK.',
  '....KRooKKKKooRRLKKgssggggKKK.',
  '..KKKLRRooooRRRLLKgggggggVK...',
  'KKgssKLLRRRRLLLKKggggggVVK....',
  'KgggggKKKKKKKKKggggggVVVK.....',
  '.KKVVVVVVVVVVVVVVVVVVVKK......',
  '...KKKKKKKKKKKKKKKKKKK........',
]
const tucked = [
  '........KKKKKK................',
  '......KKYYGGGGKK..............',
  '.....KYGGGoooooGK.............',
  '....KYGooKKKKoooGK............',
  '....KGoKKYGGGKKooK............',
  '...KGooKYGooooKooRK...........',
  '...KGoKGooKKKoKooRK...........',
  '...KooKGoKGoKoKoRRK...........',
  '...KooKooKKooKooRRK...........',
  '...KRooKooooKKoRRLK...........',
  '....KRooKKKKooRRLK............',
  '....KLRRooooRRRLLKKKK.........',
  '...KKKLLRRRRLLLKggKKCK........',
  '...KggKKKKKKKKKggggKKK........',
  '...KKVVVVVVVVVVVVVKK..........',
  '.....KKKKKKKKKKKKK............',
]
const mirror = (rows) => rows.map((row) => [...row].reverse().join(''))
const drawn = new Map()
function turned(rows, dir, quarters) {
  const key = (rows === out ? 0 : 8) + (dir > 0 ? 0 : 4) + quarters
  if (!drawn.has(key)) drawn.set(key, pose(quarter(dir > 0 ? rows : mirror(rows), quarters)))
  return drawn.get(key)
}
/**
 * The snail alone, for one that goes a way of its own: its middle, which way it creeps, and how many quarters
 * it is turned.
 */
export const drawSnail = (b, x, y, { dir = 1, quarters = 0, shy = false }) =>
  turned(shy ? tucked : out, dir, quarters)(b, x, y + (quarters % 2 ? 15 : 8), 1)

// Middle of the shell, seen from the middle of the drawing.
const shell = { u: 4, v: 1 }

const kind = animal('snail', {
  holds: () => true,
  layer: 2,
  start(it, w) {
    it.held = false
    it.dir = it.way ?? 1
    it.y = it.homeY
    it.lost = !cling(w, it)
    place(it)
    mood(it, 'creep')
  },
  box: (it) => ({
    left: Math.round(it.x) - 9,
    right: Math.round(it.x) + 9,
    top: Math.round(it.y) - it.h,
    bottom: Math.round(it.y),
    ledge: true,
  }),
  hear(it, w, { name }) {
    if (pleases(it, name)) it.merry = it.clock + 6
  },
  step(it, w, dt) {
    if (it.lost) return
    const h = w.hero
    // Feet on its roof: it pulls in its head, thinks about it and goes on.
    const ridden = h.ground === it
    if (ridden && !it.ridden) mood(it, 'tuck')
    it.ridden = ridden
    if (it.fear > 0.6) {
      if (it.mood === 'tuck') it.moodAt = it.clock
      mood(it, 'tuck')
    }
    if (it.mood === 'tuck') {
      if (since(it) > 1.3) mood(it, 'creep')
      return
    }
    const before = [it.px, it.py, it.nx, it.ny, it.sx, it.sy, it.far]
    const { x, y } = it
    creep(w, it, it.speed * (it.merry > it.clock ? 2.6 : 1) * dt)
    place(it)
    const goal = [it.x, it.y]
    it.x = x
    it.y = y
    if (w.glide(it, ...goal)) return
    ;[it.px, it.py, it.nx, it.ny, it.sx, it.sy, it.far] = before
    mood(it, 'tuck')
  },
  paint(it, b, w, t) {
    const quarters = it.lost ? 0 : facing(it)
    const rows = it.mood === 'tuck' ? tucked : out
    const stretch = !w.reduced && it.mood !== 'tuck' && Math.sin(it.clock * 4) > 0 ? 1 : 0
    // Turned about the shell, so it stays under her feet at every corner.
    const u = shell.u * it.dir + stretch * it.dir
    const v = shell.v
    const [x, y] = [
      [u, -v],
      [-v, -u],
      [-u, v],
      [v, u],
    ][quarters]
    const tall = quarters % 2 ? 30 : 16
    turned(rows, it.dir, quarters)(b, it.x + x, it.y - it.h / 2 + y + tall / 2, 1, it.dye)
  },
})

function facing(it) {
  if (Math.abs(it.sy) >= Math.abs(it.sx)) return it.sy < 0 ? 0 : 2
  return it.sx < 0 ? 1 : 3
}

// The shell sits seven pixels off whatever it creeps along.
function place(it) {
  const long = Math.hypot(it.sx, it.sy) || 1
  it.x = it.px + 0.5 + (it.sx / long) * 7.5
  it.y = it.py + 0.5 + (it.sy / long) * 7.5 + it.h / 2
}

/**
 * A large snail that creeps along the floor, up the wall, over the roof and round again, at `speed` pixels
 * a second. Its shell carries her on every side: a slow, safe lift. `way` is 1 or -1, `hang: true` starts it
 * on a roof. It stops for a moment when stepped on or startled, and hurries to a tune.
 */
export const snail = (options = {}) => ({ kind, w: 18, h: 14, speed: 15, shy: 0, ...options })
