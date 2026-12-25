import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { hare } from '../../kit/parts/creatures/index.js'
import { prompts } from '../../words.js'
import { foggy } from '../parts/sight.js'

// The hares of the last dry place. Two of them play draughts inside the hill with coins and buttons, and in fog
// three dance round a lid of turf that opens for nobody else.
const R = Math.round
const S = Math.sin
const plain = hare()
const coats = [{}, { h: '#b57a62', H: '#7c4a4c' }, { h: '#d6a072', H: '#a8644f' }]

/** A hare of the kit's where somebody says, doing what they say. */
export function hareAt(b, w, t, { x, y, dir, run = 0, act = 0, dye, hid = 0 }) {
  const like = { ...plain, x, y, dir, dye, homeX: x, hid, away: false, dreams: false, awe: 1, gap: 0 }
  Object.assign(like, {
    pace: run ? 70 : 0,
    gait: run,
    mood: act ? 'act' : 'idle',
    clock: act,
    moodAt: 0,
  })
  plain.kind.paint(like, b, w, t)
}

// ---- in the nook

// A flat stone, the board on it, and what each of them has won so far beside him.
const thinks = 4.6
const men = ['#efa855', '#c5b6b1', '#d9655a', '#ffcc87', '#978677', '#efa855']
const players = {
  layer: 1,
  reach: 12,
  start: (it) => Object.assign(it, { moves: 0, next: 3, lifts: 0, looks: 0 }),
  prompt: (it) => (it.looks > 0 ? null : prompts.poke),
  // A coin of hers would do as well. Both look up, and one of them moves back what he has moved.
  use(it, w) {
    it.looks = 2.2
    it.moves = Math.max(0, it.moves - 1)
    w.noise('coin', it.x, it.y - 8)
    return 'operate'
  },
  step(it, w, dt) {
    it.looks = Math.max(0, it.looks - dt)
    it.lifts = Math.max(0, it.lifts - dt)
    if (it.looks || w.time < it.next) return
    it.next = w.time + thinks + 3 * speck(it.moves, 5, 11)
    it.moves++
    it.lifts = 0.7
    w.noise('coin', it.x, it.y - 8, { volume: 0.6 })
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [n, side] of [-1, 1].entries()) {
      const turn = it.moves % 2 === n
      const looks = it.looks > 0
      const dir = looks ? Math.sign(w.hero.x - it.x) || 1 : -side
      const lean = turn && it.lifts > 0.2 ? -side * 2 : 0
      hareAt(b, w, t, {
        x: x + side * 36 + lean,
        y,
        dir,
        dye: coats[n],
        act: !turn && !looks ? idle(t) : 0,
      })
      // What he has won: little towers of coins.
      for (let i = 0; i < 2 + (((it.moves >> 1) + n) % 3); i++) {
        b.d(ink, x + side * 52 - 3, y - 3 - i * 2, 7, 3)
        b.d(men[i + n], x + side * 52 - 2, y - 2 - i * 2, 5, 1)
      }
      if (turn && it.lifts > 0.15) b.d(men[n], x + side * (24 - 10 * it.lifts), y - 13, 4, 2)
    }
    // The flat stone they play on.
    b.d(ink, x - 17, y - 6, 34, 6)
    b.d('#6d6262', x - 16, y - 5, 32, 4)
    b.d('#978677', x - 16, y - 5, 30, 1)
    for (let u = -14; u < 14; u += 8) b.d('#c9b48c', x + u, y - 5, 4, 1)
    for (const [i, u] of [-11, -4, 5, 11].entries()) {
      const gone = (it.moves * 3 + i * 5) % 7
      if (gone < 2) continue
      b.d(ink, x + u - 2, y - 8, 5, 3)
      b.d(men[(i + 1) % 6], x + u - 1, y - 7, 3, 1)
    }
  },
}
const idle = (t) => (t % 9 < 2.4 ? t % 9 : 0)

export const draughts = { id: 'draughts', kind: players, w: 30, h: 24 }

// ---- round the lid

const round = 5.2
const wide = 58
const quietFor = 9

const dancing = {
  layer: 3,
  start: (it) => Object.assign(it, { there: 0, scared: -99, part: 0 }),
  hear(it, w, { name }) {
    if (/thud|crack|roar|pop|bell/.test(name)) scare(it, w)
  },
  step(it, w, dt) {
    const h = w.hero
    // Whoever walks softly may come as near as she likes, and stand in the middle.
    const near = Math.abs(h.x - it.x) < 150 && Math.abs(h.y - it.y) < 80
    if (near && Math.abs(h.vx) > 112 && h.ground) scare(it, w)
    const goal = foggy(it.land) && w.time - it.scared > quietFor ? 1 : 0
    it.there += Math.max(-dt * 2.6, Math.min(dt * 0.5, goal - it.there))
    it.part += (dt / round) * (it.there > 0.9 ? 1 : 0.2)
    if (it.there < 0.9 || w.reduced) return
    const beat = Math.floor(it.part * 12)
    if (beat !== it.beat) w.noise('hop', it.x, it.y, { volume: 0.35 })
    it.beat = beat
  },
  paint(it, b, w, t) {
    if (it.there <= 0.02) return
    const all = coats.map((dye, n) => {
      const a = 2 * Math.PI * (it.part + n / coats.length)
      return { dye, n, u: S(a), z: Math.cos(a), dir: Math.sign(Math.cos(a)) || 1 }
    })
    all.sort((a, z) => a.z - z.z)
    for (const { dye, n, u, z, dir } of all) {
      const shown = Math.min(1, Math.max(0, it.there * 1.6 - n * 0.2))
      if (shown <= 0) continue
      const x = it.x + u * wide * shown
      const y = it.y + 1 - (z < 0 ? 3 : 0)
      // They come out of the lid and go down into it, ears last.
      if (shown < 1) hareAt(b, w, t, { x, y, dir, dye, hid: 0.05 + (1 - shown) * 0.7 })
      else {
        const hop = w.reduced ? 0 : Math.abs(S(it.part * 6 * Math.PI + n)) * 5
        // Behind it they are a little paler: there is fog between.
        b.ctx.globalAlpha = z < 0 ? 0.75 : 1
        hareAt(b, w, t, { x, y: y - hop, dir, dye, run: 1 + it.part * 480 + n * 40 })
        b.ctx.globalAlpha = 1
      }
    }
  },
}

function scare(it, w) {
  if (w.time - it.scared > 1 && it.there > 0.5) w.noise('scrape', it.x, it.y)
  it.scared = w.time
}

export const dancers = {
  id: 'dancers',
  kind: dancing,
  w: 130,
  h: 26,
}
