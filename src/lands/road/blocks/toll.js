import { ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { write } from '../../kit/text/write.js'
import { pose as drawing } from '../../kit/parts/creatures/art.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { block, blockOf, gap, ground, isShut, open } from './block.js'
import { places } from './places.js'

// The toll gate. It believes whatever the sign beside it says, and somebody has left that turned to CLOSED.
const { left, right } = places.toll
const R = Math.round
const middle = (left + right) / 2
const tall = 112
const top = ground(middle) - tall
const board = right + 12
export const booth = 2454
const base = ground(booth + 9) + 3
/** The front of the counter, where a drawer is. */
export const counter = { x: booth, y: base - 8 }
const thinks = 1.35
const lasts = 2.5
const bars = [0, 1, 2, 3, 4].map((n) => left + 6 + n * 5)

// ---- the gate

function pillar({ d }, x, foot, wide) {
  d(ink, x - 1, top + 10, wide + 2, foot - top - 8)
  for (let v = top + 10, n = 0; v < foot; v += 9, n++) {
    const h = Math.min(8, foot - v)
    const cut = n % 2 ? 4 : 7
    d(plum, x, v, wide, h)
    d(violet, x, v, cut - 1, h)
    d('#6d6789', x, v, cut - 1)
    d('#6d6789', x + cut, v, wide - cut)
    d(ink, x + cut - 1, v, 1, h)
    if (speck(x, v) > 0.6) d(ink, x + cut + 1, v + 3, 2)
  }
  // The evening lies along its western edge.
  d(rose, x, top + 10, 1, foot - top - 10)
  d(ink, x - 3, foot - 5, wide + 6, 8)
  d(violet, x - 2, foot - 4, wide + 4, 6)
  d(peach, x - 2, foot - 4, wide + 2)
}

function lintel({ d }) {
  d(ink, left - 9, top - 2, right - left + 18, 16)
  d(plum, left - 8, top - 1, right - left + 16, 14)
  for (let x = left - 8, n = 0; x < right + 8; x += 10, n++) {
    d(n % 2 ? violet : '#494466', x, top - 1, 9, 14)
    d('#8a7f9e', x, top - 1, 9)
  }
  // A small roof over it, for it stands out here in all weathers.
  for (let j = 0; j < 9; j++) {
    const half = 27 - 2 * j
    d(ink, middle - half - 1, top - 3 - j, 2 * half + 2)
    if (j) d(j % 3 ? '#6d3746' : '#925563', middle - half, top - 3 - j, 2 * half)
  }
  d(peach, middle - 26, top - 4, 34)
  d(ink, middle - 2, top - 18, 4, 7)
  d(peach, middle - 1, top - 17, 2, 5)
}

const frame = still(90, 190, (b) => {
  b.ctx.translate(45 - middle, 190 - (ground(left) + 24))
  pillar(b, left - 7, ground(left - 2) + 2, 11)
  pillar(b, right - 4, ground(right + 2) + 2, 11)
  lintel(b)
})

// Every bar ends one square above its own piece of the slope.
function grid({ d }, up) {
  const from = top + 13
  for (const x of bars) {
    const foot = ground(x + 1) - gap - up
    if (foot - from < 4) {
      d(ink, x - 1, from, 4, 5)
      d('#8a86a6', x, from, 2, 4)
      continue
    }
    d(ink, x - 1, from, 4, foot - from - 3)
    d('#625f80', x, from, 2, foot - from - 3)
    d('#a9a4c0', x, from, 1, foot - from - 3)
    d(ink, x - 1, foot - 3, 4, 2)
    d('#a9a4c0', x, foot - 3, 2, 2)
    d(ink, x, foot - 1, 2, 1)
  }
  for (let v = 20; v < 104; v += 21) {
    const y = top + v - up
    if (y < from || y > ground(right) - gap - up - 8) continue
    d(ink, left + 4, y - 1, 26, 5)
    d('#494466', left + 5, y, 24, 3)
    d('#8a86a6', left + 5, y, 24)
    for (const x of bars) d(ink, x, y + 1, 2, 1)
  }
}

// Two round windows with a lamp behind each. They look at whatever matters: the sign, or whoever is there.
function eyes(it, b, w, t) {
  const h = w.hero
  const close = Math.abs(h.x - middle) < 90 && (w.reduced ? false : t % 6 < 2.2)
  const reading = it.since !== null && it.since < thinks
  let [u, v] = close ? [Math.sign(h.x - middle) * 2, 2] : [2, 1]
  if (reading) [u, v] = [w.reduced ? 2 : R(-1 + ((it.since * 3.2) % 1) * 4), it.since > 0.6 ? 2 : 1]
  const lid = it.since !== null && it.since >= thinks && it.since < thinks + 0.25 ? 5 : 0
  const wide = it.since !== null && it.since >= thinks + 0.25 ? 1 : 0
  const blink = !w.reduced && t % 4.7 < 0.12
  for (const x of [middle - 11, middle + 10]) {
    const y = top + 6
    b.disk(ink, x, y, 6)
    b.disk('#925563', x, y, 5)
    b.disk(blink || lid ? '#6d3746' : '#ffcc87', x, y, 4)
    if (blink || lid) b.d(ink, x - 4, y + 1, 9, 1)
    else {
      b.d(cream, x - 2, y - 3, 3, 1)
      b.d(ink, x + u - 1, y + v - 2, 3 - wide, 3)
    }
    emit(b.ctx, x, y, 26, '#ffb45e', 0.6)
  }
}

// ---- the booth and who sleeps in it

const colors = { F: '#559575', f: '#95c572', D: '#2f5f63', e: '#f7df99', c: '#33607a', C: '#5c9bb0' }
const toad = [
  '.....KKKKKKK........',
  '....KCCccccccK......',
  '....KCcccYYcccK.....',
  '....KYYYYYYYYYKKK...',
  '...KKKKKKKKKKKKKKK..',
  '..KffKfffffKffffffK.',
  '.KffFKKKKKKKFFffffK.',
  '.KfFFFFFFFFFFFKKKKK.',
  'KfFYFFFFFFKKKKeeeeeK',
  'KFFFFFYFFFeeeeeeeeeK',
  'KFFFFFFFFeeeeeeeeeK.',
]
const peeks = toad.map((row, y) =>
  y === 5 ? '..KffKKKKKKKffffffK.' : y === 6 ? '.KffFKwwKKwKFFffffK.' : row,
)
const [asleep, awake] = [toad, peeks].map((rows) => drawing(rows, { foot: 10, colors }))

const cabin = still(70, 100, (b) => {
  const { d } = b
  b.ctx.translate(35 - booth, 100 - (base + 20))
  // It stands level on a hill, so it needs something under it.
  for (let x = booth - 17; x < booth + 17; x++) {
    const foot = ground(x) + 2
    if (foot <= base) continue
    const joint = (x + 40) % 9 === 0
    d(joint ? ink : plum, x, base, 1, foot - base)
    if (!joint) d(violet, x, base, 1, 2)
    if (!joint && foot - base > 9) d(ink, x, base + 8)
  }
  d(ink, booth - 18, base - 1, 1, ground(booth - 18) - base + 3)
  // Boards, a window with a counter, and an awning.
  d(ink, booth - 16, base - 44, 33, 45)
  for (let x = booth - 15, n = 0; x < booth + 16; x += 5, n++) {
    d(['#6d3746', '#7a4350', '#623244'][n % 3], x, base - 43, 4, 43)
    d(rose, x, base - 43, 1, 43)
    if (n % 2) d(ink, x + 2, base - 8 - n)
  }
  d(ink, booth - 12, base - 33, 25, 20)
  d('#1b2146', booth - 11, base - 32, 23, 18)
  d('#2b2a4d', booth - 11, base - 32, 23, 3)
  d(ink, booth - 17, base - 15, 35, 6)
  d('#ac6550', booth - 16, base - 14, 33, 4)
  d(peach, booth - 16, base - 14, 33)
  for (let j = 0; j < 9; j++)
    for (let n = 0; n < 6; n++) {
      const x = booth - 17 - R(j / 3) + n * 6
      d(n % 2 ? '#a45658' : '#e6c9a4', x, base - 44 + j, 6 + (n === 5 ? R(j / 1.5) : 0), 1)
      if (j === 8) d(ink, x + 1, base - 35, 4, 1)
    }
  d(ink, booth - 18, base - 46, 36, 2)
  d(peach, booth - 17, base - 45, 34)
  // What it costs.
  d(ink, booth - 22, base - 62, 45, 17)
  d('#ac6550', booth - 21, base - 61, 43, 15)
  d(peach, booth - 21, base - 61, 43)
  d('#6d3746', booth - 21, base - 47, 43)
  const [first, ...rest] = signs.toll.split(' ')
  write(b, first, booth, base - 58, { font: 'small', align: 'center', color: ink })
  write(b, rest.join(' '), booth, base - 52, { font: 'small', align: 'center', color: ink })
})

/** Once his piece of lawn is back he sits out there in the evening, with his cap on. */
const out = (w) => w.found.has('home:overflow-6') && (w.hour() >= 17.75 || w.hour() < 5)
export function toadAt(b, x, y, w, t) {
  asleep(b, x, y - (!w.reduced && t % 3 < 1.4 ? 1 : 0))
}

function keeper(it, b, w, t) {
  if (out(w)) return
  const h = w.hero
  const woken = it.since > thinks + 0.3 && it.since < Infinity
  const x = booth
  const y = base - 14 - (!w.reduced && t % 3 < 1.4 ? 1 : 0)
  ;(woken ? awake : asleep)(b, x, y)
  // He salutes whoever passes, without waking.
  if (it.since === Infinity && Math.abs(h.x - booth) < 46) {
    b.d(ink, x + 5, y - 10, 4, 7)
    b.d('#95c572', x + 6, y - 9, 2, 6)
    b.d('#f7df99', x + 5, y - 10, 3, 2)
  } else if (!woken) {
    const u = w.reduced ? 0.5 : (t * 0.36) % 1
    const r = u > 0.94 ? 0 : 1 + R(u * 3)
    if (r) b.disk('#a5d8d8', x + 12, y - 6 - r, r)
    if (r > 1) b.disk('#30546a', x + 12, y - 6 - r, r - 1)
  }
}

// ---- together

export const toll = block({
  id: 'toll',
  tall,
  lasts,
  start(it) {
    // Once it is open she may shut it again, for the fun of it: how far it has come down.
    it.lowered = 0
    it.shuts = false
  },
  after: (it, shut) => (it.shuts ? shut : null),
  opens(it, w) {
    const at = it.since
    if (at < thinks) return
    if (w.ticks % 10 === 0) w.noise('ratchet', middle, top)
    if (at + 1 / 120 >= lasts) w.call('clank', middle, top, it, 160)
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.since === null && w.ticks % 500 === 0) w.noise('snore', booth, base, { soft: true })
    if (it.since !== Infinity) return
    const says = w.lands.get('road').state.toll === 'closed'
    if (says && !it.shuts && h.x > right + 48 && !it.sorry) {
      it.shuts = true
      w.noise('chain', middle, top)
    }
    // Whoever only touches it is let through. It never was a very good gate.
    if (it.shuts && Math.abs(h.x - middle) < 27) {
      it.shuts = false
      it.sorry = true
      w.noise('chain', middle, top)
    }
    if (!says) it.sorry = false
    const before = it.lowered
    it.lowered = Math.max(0, Math.min(1, it.lowered + (it.shuts ? dt / 0.35 : -dt / 0.7)))
    if (it.lowered === 1 && before < 1) w.call('thud', middle, ground(middle), it, 160)
  },
  paint(it, b, w, t, u) {
    frame(b.ctx, middle, ground(left) + 24)
    const rises = Math.max(0, (u * lasts - thinks) / (lasts - thinks))
    grid(b, R(tall * (it.since === Infinity ? 1 - it.lowered : rises)))
    // The lintel hides what has gone up.
    eyes(it, b, w, t)
    cabin(b.ctx, booth, base + 20)
    keeper(it, b, w, t)
  },
})

// The sign on its own post, just out of reach through the bars.
const turning = 0.36
export const tollSign = {
  id: 'toll-sign',
  x: board,
  y: ground(board),
  w: 22,
  h: 40,
  kind: {
    reach: 14,
    layer: 0,
    // Above the board, for that has something to say.
    sign: { x: 0, y: -20 },
    start(it, w) {
      it.open = w.found.has('road/toll')
      it.turned = turning
      it.land.state.toll = it.open ? 'open' : 'closed'
    },
    step(it, w, dt) {
      it.turned = Math.min(turning, it.turned + dt)
    },
    // Not while the gate is still thinking about it.
    touchedBy:{bobbin:true,key:true},
    prompt: (it, w) => ([null, Infinity].includes(blockOf(w, 'toll').since) ? prompts.turn : null),
    use(it, w) {
      it.open = !it.open
      it.turned = 0
      it.land.state.toll = it.open ? 'open' : 'closed'
      w.noise('creak', it.x, it.y - 30)
      if (it.open && isShut(w, 'toll')) open(w, 'toll')
      return 'operate'
    },
    atop(it, b, w) {
      const { d } = b
      const x = it.x
      const y = it.y - 42
      d(ink, x - 2, y - 7, 5, 51)
      d('#694459', x - 1, y - 6, 3, 49)
      d(rose, x - 1, y - 6, 1, 49)
      d(ink, x - 14, y - 9, 29, 4)
      d('#ac6550', x - 13, y - 8, 27, 2)
      d(peach, x - 13, y - 8, 27)
      // It turns about its own middle, so for a moment there is only its edge.
      const part = it.turned / turning
      const wide = w.reduced ? 1 : Math.abs(Math.cos(part * Math.PI))
      const half = Math.max(1, R(13 * wide))
      const says = part > 0.5 || w.reduced ? it.open : !it.open
      for (const u of [-10, 10]) d('#8a86a6', x + R(u * wide), y - 5, 1, 4)
      d(ink, x - half - 1, y - 2, 2 * half + 3, 13)
      d(says ? '#4a9392' : '#a45658', x - half, y - 1, 2 * half + 1, 11)
      d(says ? '#99e3ca' : '#e98a70', x - half, y - 1, 2 * half + 1)
      if (half > 11)
        write(b, says ? signs.tollBack : signs.tollFront, x + 1, y + 2, {
          font: 'small',
          align: 'center',
          color: cream,
        })
    },
  },
}
