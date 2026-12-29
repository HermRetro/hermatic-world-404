import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { ink, violet, rose, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { blockOf, ground, open } from './block.js'
import { bench } from './ice.js'
import { places } from './places.js'

// The sledge above the icefall. It hangs on a rope over a wheel, with a stone at the other end that is heavier
// than the sledge alone. Whoever pulls the chock lets it go; what weighs nothing only knocks.
const R = Math.round
const { right } = places.ice
const rests = 8330
const strikes = right + 25
const mast = 8363
const crown = ground(mast) - 105
const slope = (x) => ground(x + 20) - ground(x - 20)
const post = (x) => ground(x) - 23 + R((slope(x) * 26) / 40)
const length = (x) => Math.hypot(x + 25 - (mast - 7), post(x) - crown)
const rope = length(rests) + 74
const [grey, pale, dark] = ['#8d89ab', '#cbc6de', '#5b5678']

// ---- drawings

const body = still(64, 34, ({ d }) => {
  // Two runners of stone, bent up in front, and a slab on them.
  for (const v of [0, 1]) {
    const tone = [ink, grey][v]
    d(tone, 7 + v, 27 + v, 52 - 2 * v, 5 - 2 * v)
    for (let i = 0; i < 9; i++) d(tone, 3 + (i >> 1) + v, 27 - 9 + i + v, 6 - 2 * v, 4)
  }
  d(pale, 9, 28, 48)
  for (const x of [16, 30, 45]) {
    d(ink, x - 1, 22, 7, 6)
    d(dark, x, 23, 5, 5)
  }
  d(ink, 7, 16, 52, 8)
  d(grey, 8, 17, 50, 6)
  d(pale, 8, 17, 50)
  d(peach, 8, 17, 21)
  d(dark, 8, 22, 50)
  for (const x of [19, 33, 41]) d(dark, x, 18, 1, 4)
  // A rail at its back, for the rope.
  d(ink, 55, 7, 5, 12)
  d('#694459', 56, 8, 3, 10)
  d(rose, 56, 8, 1, 10)
})

const sack = ({ d }, w, h) => {
  for (let j = 0; j < h; j++) {
    const u = (j - h * 0.62) / (h * 0.62)
    const half = Math.max(2, R((w / 2) * Math.sqrt(Math.max(0.1, 1 - u * u * 0.8))))
    d(ink, w / 2 - half, j, 2 * half)
    if (j && j < h - 1) {
      d('#a88f7f', w / 2 - half + 1, j, 2 * half - 2)
      d('#d9bf9e', w / 2 - half + 1, j, half)
      d('#786377', w / 2 + half - 3, j, 2)
    }
  }
  // Tied up at the top, and patched.
  d(ink, w / 2 - 3, -2, 7, 5)
  d('#d9bf9e', w / 2 - 2, -1, 2, 2)
  d('#a88f7f', w / 2 + 1, -1, 2, 2)
  d('#c8434f', w / 2 - 2, 2, 5)
  d('#786377', 5, h - 6, 4, 3)
  d(cream, 5, h - 6)
}
const sacks = still(22, 20, (b) => {
  b.ctx.translate(2, 4)
  sack(b, 18, 15)
})
export const sandbag = (more) => load({ name: 'sandbag', w: 18, h: 15, weight: 2, paint: sack, ...more })

const gallows = still(44, 120, ({ d, disk }) => {
  const x = 22
  d(ink, x - 3, 12, 7, 108)
  d('#694459', x - 2, 13, 5, 106)
  d(rose, x - 2, 13, 1, 106)
  for (let v = 24; v < 116; v += 19) d('#492d42', x - 1, v, 3)
  d(ink, x - 9, 111, 19, 9)
  d(violet, x - 8, 112, 17, 7)
  d(peach, x - 8, 112, 17)
  disk(ink, x, 12, 8)
  disk('#925563', x, 12, 7)
  disk(ink, x, 12, 3)
  disk(peach, x, 12, 1)
})

// ---- how it runs

const pull = 1.5
// Empty and with one sack: down, a knock, and back up on the rope.
const down = 0.75
const back = 1.7
/** Where it is so long after the chock came out, and with what on it. */
function placeOf(it, w) {
  if (blockOf(w, 'ice').since === Infinity) return bench
  if (it.run === null) return rests
  const at = it.run
  if (at < down || it.sacks > 1) {
    const far = rests - (rests - strikes) * (at / down) ** 2
    // Two sacks do not stop for ice.
    return at < down
      ? far
      : Math.max(
          bench,
          strikes - (strikes - bench) * (1 - (1 - Math.min(1, (at - down) / 1.05)) ** pull),
        )
  }
  if (it.halted) return rests
  const u = Math.min(1, (at - down) / back)
  const knock = u < 0.1 ? Math.sin((u / 0.1) * Math.PI) * 3 : 0
  return strikes + knock + (rests - strikes) * u * u * (3 - 2 * u)
}

const kind = {
  reach: 14,
  layer: 1,
  sign: { x: 0, y: -14 },
  start(it, w) {
    it.run = null
    it.sacks = w.found.has('road/ice') ? 2 : 0
    it.x = w.found.has('road/ice') ? bench : rests
    it.y = ground(it.x)
  },
  step(it, w, dt) {
    const wall = blockOf(w, 'ice')
    if (it.run === null) return
    const before = it.run
    it.run += dt
    if (before < down && it.run < down && w.ticks % 12 === 0)
      w.noise('slide', it.x, it.y, { soft: true })
    if (before < down && it.run >= down) strike(it, w, wall)
    const x = placeOf(it, w)
    if (x > it.x && w.ticks % 14 === 0) w.noise('ratchet', mast, crown, { soft: true })
    it.x = x
    it.y = ground(x)
    if (it.run > down + back) {
      it.run = null
      it.x = placeOf(it, w)
      it.y = ground(it.x)
      w.noise('clack', it.x, it.y)
    }
  },
  touchedBy:{bobbin:true,key:true},
  prompt: (it, w) => (it.run === null && blockOf(w, 'ice').since === null ? prompts.pull : null),
  wants: (it, w, one) =>
    it.run === null && it.sacks < 2 && one.what === 'sandbag' && blockOf(w, 'ice').since === null
      ? prompts.place
      : null,
  use(it, w, h, tool) {
    const { carried } = w
    if (!tool && carried) {
      w.remove(carried)
      w.hero.carry = false
      it.sacks++
      w.noise('muffled', it.x, it.y - 20)
      return 'drop'
    }
    it.run = 0
    w.noise('clack', it.x, it.y)
    return 'operate'
  },
  atop(it, b, w) {
    const { d, line, ctx } = b
    const x = R(it.x)
    const y = R(it.y)
    const freed = blockOf(w, 'ice').since !== null
    gallows(ctx, mast, ground(mast) + 3)
    // The rope over the wheel, and the stone that keeps it up here.
    // Measure from the top of the sloping runner to the rim. Only the rope
    // paid out on that side of the wheel lifts the stone on the other side.
    const stone = freed ? ground(mast + 15) - 13 : crown + R(rope - length(x))
    if (!freed) {
      line('#7a4350', x + 26, post(x), mast - 6, crown)
      line('#d48a59', x + 25, post(x), mast - 7, crown)
      d('#d48a59', mast + 8, crown, 1, stone - crown - 3)
    } else line('#7a4350', mast - 7, crown, mast - 9, crown + 30)
    d(ink, mast + 1, stone - 4, 15, 17)
    d(grey, mast + 2, stone - 2, 13, 14)
    d(pale, mast + 2, stone - 2, 13)
    d(dark, mast + 12, stone - 1, 3, 13)
    d(ink, mast + 6, stone - 6, 5, 4)
    // It lies as the road does.
    tilted(b, x, y, slope(x), it.sacks)
    if (freed || it.run !== null) return
    // The chock before its runner, with a loop to pull it by.
    const cx = x - 27
    const cy = ground(cx)
    for (let i = 0; i < 8; i++) d(ink, cx - i, cy - 9 + i, i + 3, 1)
    for (let i = 1; i < 7; i++) d('#d48a59', cx - i + 1, cy - 9 + i + 1, i + 1, 1)
    d('#c8434f', cx - 1, cy - 14, 4, 1)
    d('#c8434f', cx - 2, cy - 13, 1, 4)
    d('#c8434f', cx + 3, cy - 13, 1, 4)
  },
}

// Drawn once for everything that can lie on it, and then in upright pieces that follow the slope.
const [long, stands] = [64, 52]
const loaded = []
function tilted({ ctx }, x, y, lean, many) {
  if (!loaded[many]) {
    const image = (loaded[many] = canvas(long, stands))
    const inner = image.getContext('2d')
    body(inner, long / 2, stands)
    for (let n = 0; n < many; n++) sacks(inner, 23 + n * 18, stands - 17)
  }
  for (let u = 0; u < long; u += 2) {
    const drop = R((lean * (u - 30)) / 40)
    ctx.drawImage(loaded[many], u, 0, 2, stands, x - long / 2 + u, y - stands + 2 + drop, 2, stands)
  }
}

function strike(it, w, wall) {
  const x = right
  const y = ground(right) - 14
  wall.hit = w.time
  if (it.sacks > 1) {
    open(w, 'ice')
    w.call('crack', x, y, it, 260)
    w.noise('freeze', x, y - 20)
    w.shake = 0.3
    return
  }
  // "Tonk", and with one sack on it a little more than that.
  w.call(it.sacks ? 'thud' : 'hollow', x, y, it, 160)
  if (it.sacks) w.noise('ice', x, y)
  wall.cracked = Math.max(wall.cracked, it.sacks ? 1 : 0.35)
  w.puff({ x, y, count: 4 + 5 * it.sacks, vy: -30, spread: 26, colors: ['#f4fdff', '#bfe6f6'] })
}

const waiting = (w) => !w.found.has('road/ice')

export const sledge = [
  { kind, id: 'ice-sledge', x: rests, y: ground(rests), w: 44, h: 24 },
  sign({ id: 'ice-sign', text: signs.sledge, x: 8290, y: ground(8290), font: 'small', width: 40 }),
  sandbag({ id: 'ice-sack-1', x: 8392, y: ground(8392), reach: 6, only: waiting }),
  sandbag({ id: 'ice-sack-2', x: 8416, y: ground(8416), reach: 3, only: waiting }),
]
