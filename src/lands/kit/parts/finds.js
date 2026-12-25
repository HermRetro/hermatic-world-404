import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../paint/raster.js'
import { boxFits } from '../body.js'
import { measure, write } from '../text/write.js'
import { pose } from './creatures/art.js'

// What can be found and kept. Every find is a drawing a thumb wide with a glint,
// comes to her in its own way, and shows itself over her head for a moment.
const R = Math.round
const S = Math.sin
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))

const metal = { colors: { M: '#ffcf6d', D: '#a8554c', H: '#fff3bb' } }
const grey = { colors: { M: '#a9a2c0', D: '#605878', H: '#e8e4f4' } }
const sea = { colors: { M: '#5fb7c6', D: '#2f7f97', H: '#d8f4ff' } }

// How each one looks, how it is taken (`way`) and what it sounds like.
const treasures = {
  key: [
    metal,
    'pull',
    'chain',
    '.KKKKK...',
    'KMMHMMK..',
    'KMK.KMKKKKKK',
    'KMK.KDMMMMMK',
    'KMMMDDKMKMKK',
    '.KKKKKKKKKK.',
  ],
  button: [
    { colors: { M: '#c4545c', D: '#7c2f45', H: '#ffb0a0' } },
    'roll',
    'tick',
    '..KKKKK..',
    '.KHHMMMK.',
    'KHMMMMMDK',
    'KMMKMKMDK',
    'KMMMMMMDK',
    'KMMKMKMDK',
    'KMMMMMDDK',
    '.KMDDDDK.',
    '..KKKKK..',
  ],
  marble: [
    { colors: { M: '#4a9392', D: '#1f4a6a', H: '#d8ffe0', S: '#ffb45c' } },
    'roll',
    'glass',
    '..KKKK..',
    '.KMHHMK.',
    'KMHMSSMK',
    'KMMSSMDK',
    'KMSSMMDK',
    'KMSMMDDK',
    '.KMDDDK.',
    '..KKKK..',
  ],
  coin: [
    metal,
    'roll',
    'coin',
    '..KKKK..',
    '.KHHMMK.',
    'KHMMMMDK',
    'KHMDDMDK',
    'KHMDDMDK',
    'KHMDDMDK',
    'KMMMMMDK',
    '.KMDDDK.',
    '..KKKK..',
  ],
  acorn: [
    { colors: { M: '#c37746', D: '#7a4338', H: '#ffcc87', S: '#6d5a48' } },
    'roll',
    'wood',
    '....K...',
    '..KKKK..',
    '.KSSSSK.',
    'KSSKSKSK',
    'KKKKKKKK',
    'KHMMMDDK',
    '.KMMMDK.',
    '..KMDK..',
    '...KK...',
  ],
  spoon: [
    grey,
    'pull',
    'iron',
    '.KKK.',
    'KHMDK',
    'KHMDK',
    'KMMDK',
    '.KMK.',
    '.KMK.',
    '.KMK.',
    '.KMK.',
    '.KMK.',
    'KMMDK',
    'KKKKK',
  ],
  shell: [
    { colors: { M: '#f0b8a0', D: '#b8697a', H: '#fff5e4' } },
    'listen',
    'water',
    '....KKK....',
    '..KKHMHKK..',
    '.KHMHMHMDK.',
    'KHMMHMHMMDK',
    'KMHMHMHMDMK',
    'KMHMMHMMDMK',
    '.KMHMHMDMK.',
    '..KKMHMKK..',
    '...KDDDK...',
    '....KKK....',
  ],
  feather: [
    { colors: { M: '#6aa7d8', D: '#30546a', H: '#d8f4ff' } },
    'drift',
    'flap',
    '........KKK',
    '......KKHMK',
    '....KKHMHDK',
    '...KHMHMDK.',
    '..KHMHMDDK.',
    '.KHMHMDKK..',
    '.KMHMDK....',
    'KHDDKK.....',
    'KHKK.......',
    'KK.........',
  ],
  egg: [
    { colors: { M: '#bfe3d0', D: '#7aa89c', H: '#f4fff0', S: '#8a6b58' } },
    'take',
    'pop',
    '...KKK...',
    '..KHHMK..',
    '.KHHMMMK.',
    '.KHMSMMK.',
    'KHMMMMSDK',
    'KHSMMMMDK',
    'KMMMMSDDK',
    'KMMSMMDDK',
    '.KMMDDDK.',
    '..KKKKK..',
  ],
  bell: [
    metal,
    'take',
    'bell',
    '....K....',
    '...KHK...',
    '..KHMMK..',
    '.KHMMMDK.',
    '.KHMMMDK.',
    '.KHMMMDK.',
    'KHMMMMDDK',
    'KKKKKKKKK',
    '...KDK...',
    '....K....',
  ],
  bottle: [
    sea,
    'pull',
    'glass',
    '...KKK...',
    '...KoK...',
    '...KMK...',
    '..KHMDK..',
    '.KHMMMDK.',
    '.KHwwwDK.',
    '.KHwLwDK.',
    '.KHwwwDK.',
    '.KHwLwDK.',
    '.KMDDDDK.',
    '..KKKKK..',
  ],
  tooth: [
    { colors: { M: '#f3e6bf', D: '#c5a68a', H: '#fffdf2' } },
    'pull',
    'stone',
    '.KKK.KKK.',
    'KHHMKMMDK',
    'KHMMMMMDK',
    'KHMMMMMDK',
    'KHMMMMMDK',
    '.KMMMMDK.',
    '.KMDKMDK.',
    '.KMK.KDK.',
    '..K...K..',
  ],
  stamp: [
    { colors: { M: '#fff3d6', D: '#c39c79', S: '#8a4a5e', H: '#ffcc87', B: '#3a3656' } },
    'drift',
    'paper',
    'M.M.M.M.M',
    'MMMMMMMMM',
    'MSSSSSSSM',
    'MSSHHHSSM',
    'MSSHHHSoM',
    'MSooHoooM',
    'MBBBBBBBM',
    'MBBoBoBBM',
    'MMMMMMMMM',
    'D.D.D.D.D',
  ],
  bolt: [
    grey,
    'pull',
    'iron',
    'KKKKKKK',
    'KHHMMDK',
    'KHMMMDK',
    'KKKKKKK',
    '..KMDK.',
    '..KKKK.',
    '..KMDK.',
    '..KKKK.',
    '..KMDK.',
    '...KK..',
  ],
  thimble: [
    grey,
    'take',
    'brass',
    '..KKKK..',
    '.KHMMDK.',
    '.KHDMDK.',
    '.KMMDDK.',
    'KHDMDMDK',
    'KHMMMMDK',
    'KKKKKKKK',
    'KHMMMDDK',
    'KKKKKKKK',
  ],
  star: [
    { colors: { M: '#ffe08a', D: '#d9a24e', H: '#fffdf2' } },
    'listen',
    'chime',
    '.....K.....',
    '....KHK....',
    '....KHK....',
    '.KKKHMMKKK.',
    'KHHHMMMMMDK',
    '.KKMMMMDKK.',
    '..KMMMMDK..',
    '..KMDKMDK..',
    '.KMDK.KDDK.',
    '.KKK...KKK.',
  ],
}
/** Every small treasure there is a drawing of. */
export const treasured = Object.keys(treasures)

const drawn = new Map()
function drawingOf(look) {
  if (drawn.has(look)) return drawn.get(look)
  if (!treasures[look]) throw Error('Nobody has drawn a ' + look + '. There is ' + treasured.join(', '))
  const [colors, way, sound, ...lines] = treasures[look]
  const wide = Math.max(...lines.map((row) => row.length))
  const rows = lines.map((row) => row.padEnd(wide, '.'))
  const one = { draw: pose(rows, colors), way, sound, w: wide, h: rows.length }
  drawn.set(look, one)
  return one
}

// `spoon-2` and `mines/spoon` are spoons, and `mines/lost-thing:spoon` is one too.
const lookOf = (id) => id.split(':')[1] ?? id.split('/').at(-1).replace(/-\d+$/, '')

// ---- the moment something is hers ----

const shown = 1.7

function keep(it, w, sound) {
  it.taken = w.time
  w.keep(it)
  if (sound) w.noise(sound, it.x, it.y - 6)
  w.event = 'found'
  if (it.sets) w.set(it.land, it.sets, true, true)
  w.puff({ x: it.x, y: it.y - 6, count: 9, vy: -34, gravity: 36, colors: [peach, cream] })
}

// Over her head, with what it is called written above it.
function aloft(it, b, w, draw, tall) {
  const age = w.time - it.taken
  if (age > shown) return
  const { hero } = w
  const x = R(hero.x)
  const rise = w.reduced ? 1 : Math.min(1, age * 5)
  const y = R(hero.y) - (hero.low ? 24 : 38) - R(8 * rise * (2 - rise))
  draw(b, x, y, 1)
  if (!w.reduced && age < 0.9)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * Math.PI + 0.5
      const far = 9 + age * 16
      b.d(i % 2 ? peach : cream, x + R(far * Math.cos(a)), y - tall / 2 + R(far * S(a)), 1, 1)
    }
  if (!it.called) return
  const wide = measure(it.called, 'small') + 6
  const top = y - tall - 13
  b.d(ink, x - (wide >> 1) - 1, top, wide + 2, 10)
  b.d('#2b2a4d', x - (wide >> 1), top + 1, wide, 8)
  write(b, it.called, x, top + 3, { font: 'small', align: 'center', color: cream })
}

// Every three seconds or so a light runs over it.
function glint(b, w, x, y, wide, tall) {
  const age = w.reduced ? 0.12 : (w.time + 3 * speck(x, y)) % 3
  if (age > 0.4) return
  const u = x + R(wide * 0.2)
  const v = y - tall + 2
  const arm = age < 0.1 || age > 0.3 ? 1 : 2
  b.d(cream, u - arm, v, 2 * arm + 1, 1)
  b.d(cream, u, v - arm, 1, 2 * arm + 1)
}

// ---- small treasures ----

const tufts = [
  [-6, 4],
  [-3, 3],
  [4, 5],
  [7, 3],
]
const ways = {
  // Hers as soon as she touches it.
  take: { touch: (it, w) => keep(it, w, it.sound) },

  // Deep in the ground: three tugs, and it comes out with a jump.
  pull: {
    prompt: () => 'Pull',
    use(it, w) {
      it.out++
      it.tug = w.time
      if (it.out < 3) {
        w.noise('dig', it.x, it.y)
        w.puff({ x: it.x, y: it.y - 1, count: 4, vy: -26, colors: ['#555073', rose] })
        return 'operate'
      }
      keep(it, w, 'pop')
      return 'found'
    },
  },

  // Round. It rolls away from quick feet, never farther than its few squares.
  roll: {
    step(it, w, dt) {
      const { hero: h } = w
      const gap = it.x - h.x
      const hasty = Math.abs(h.vx) > 90 && Math.abs(h.y - it.y) < 26
      if (hasty && Math.abs(gap) < 30 && h.vx * gap > 0) it.v = Math.sign(gap) * 235
      it.v -= clamp(it.v, -230 * dt, 230 * dt)
      const x = clamp(it.x + it.v * dt, it.homeX - it.range, it.homeX + it.range)
      const y = restAt(it, w, x)
      if (y === null || x === it.x) return void (it.v = 0)
      it.rolled += Math.abs(x - it.x)
      it.x = x
      it.y = y
    },
    touch(it, w) {
      if (Math.abs(it.v) < 60) keep(it, w, it.sound)
    },
  },

  // So light that running past lifts it. It comes down again, into her hand if she waits.
  drift: {
    step(it, w, dt) {
      const { hero: h } = w
      if (Math.hypot(h.vx, h.vy) > 90 && Math.hypot(h.x - it.x, h.y - it.y) < 34) it.v = -92
      it.v += (22 - it.v) * Math.min(1, dt * 1.6)
      it.y = Math.min(it.homeY, Math.max(it.homeY - 58, it.y + it.v * dt))
      const high = it.homeY - it.y
      it.x = it.homeX + (high > 0.5 ? 9 * S(high * 0.13) : 0)
    },
    touch(it, w) {
      const { hero: h } = w
      if (Math.hypot(h.vx, h.vy) < 100 && it.v > -10) keep(it, w, it.sound)
    },
  },

  // She holds it to her ear first.
  listen: {
    prompt: (it) => (it.out ? 'Take' : 'Listen'),
    use(it, w) {
      if (it.out) {
        keep(it, w, null)
        return 'found'
      }
      it.out = 1
      it.tug = w.time
      w.noise(it.sound, it.x, it.y - 8)
      return 'operate'
    },
  },
}
function restAt(it, w, x) {
  if (it.floor && !w.plane.landAt(x, it.y - 8)) return R(it.floor(x))
  const free = (y) => boxFits(w, it, R(x) - 4, y - 8, R(x) + 4, y)
  for (let y = R(it.y) - 3; y <= it.y + 8; y++) if (free(y) && !free(y + 1)) return y
  return null
}

function start(it, w) {
  it.taken = w.kept(it) ? -9 : null
  it.out = it.v = it.rolled = 0
  it.tug = -9
}
// The key stands above her head, not before her face.
const overHer = { y: -22 }
const kinds = Object.fromEntries(
  Object.entries(ways).map(([way, { prompt, use, step, touch }]) => [
    way,
    {
      layer: 1,
      reach: 10,
      sign: overHer,
      start,
      ...(step && { step: (it, w, dt) => it.taken === null && step(it, w, dt) }),
      ...(touch && { touch: (it, w) => it.taken === null && touch(it, w) }),
      ...(use && { use, prompt: (it) => (it.taken === null ? prompt(it) : null) }),
      paint: (it, b, w) => it.taken === null && lying(it, b, w, way),
      near: (it, b, w) => it.taken !== null && aloft(it, b, w, drawingOf(it.look).draw, it.tall),
    },
  ]),
)

function lying(it, b, w, way) {
  const x = R(it.x)
  const y = R(it.y)
  const { draw } = drawingOf(it.look)
  const age = w.time - it.tug
  if (way === 'pull') {
    const out = R(it.tall * (0.55 + it.out * 0.17)) + (age < 0.15 ? 1 : 0)
    draw(b, x + (age < 0.3 && !w.reduced ? R(S(age * 40)) : 0), y + 1, 1, undefined, out)
    b.d(plum, x - 6, y, 13, 1)
    b.d(violet, x - 4, y - 1, 3, 1)
    b.d(violet, x + 3, y - 1, 2, 1)
  } else draw(b, x, y, Math.floor(it.rolled / 9) % 2 ? -1 : 1)
  if (way !== 'roll' && way !== 'drift')
    for (const [u, n] of tufts) {
      b.d(red, x + u, y - n, 1, n)
      b.d(peach, x + u, y - n, 1, 1)
    }
  // What she hears in it, for the eye.
  if (way === 'listen' && age < 1.6)
    for (let i = 0; i < 3; i++) {
      const far = 9 + 5 * i
      if (age < i * 0.25) continue
      for (const side of [-1, 1]) b.d(cream, x + side * far, y - it.tall / 2 - 2 + i, 1, 5 - i)
    }
  glint(b, w, x, y, it.w, it.tall)
  emit(b.ctx, x, y - it.tall / 2, 18, gold, 0.4)
}

/**
 * A small treasure. It is kept for good, shows itself over her head, and a `shelf` can hold it.
 *
 *   s: find({ id: 'spoon', name: 'a soup spoon' })
 *
 * - `id` is needed. Without `look` it also says what it is: `spoon`, `spoon-2`
 * - `look` key, button, marble, coin, acorn, spoon, shell, feather, egg, bell, bottle, tooth, stamp, bolt,
 *   thimble or star
 * - `name` is written over it for a moment
 * - `way` how it is taken, if not in its own way: `take` by touching it, `pull` out of the ground with three
 *   tugs, `roll` away from quick feet, `drift` up when she runs past, `listen` to it first
 * - `sets` a signal kept for good, `range` how far it rolls, `floor` `(x) => y` beside an old trail
 */
export function find({ id, look = lookOf(id), name = '', way, ...own }) {
  const drawing = drawingOf(look)
  return {
    kind: kinds[way ?? drawing.way],
    w: drawing.w,
    h: drawing.h,
    range: 44,
    ...own,
    id,
    look,
    tall: drawing.h,
    sound: drawing.sound,
    called: name,
  }
}

// ---- something to read ----

const sheets = {
  letter: ['#f3e0bb', '#fff6dc', '#cfa982', '#4b3a63'],
  torn: ['#e0bf90', '#f6dfb1', '#ab7c5f', '#573f4c'],
  postcard: ['#ffb45c', '#fff3d6', '#c39c79', '#8a4a5e'],
  map: ['#d9b67c', '#f0d59a', '#8f6049', '#b4493f'],
  tape: ['#efe3d2', '#fff8e8', '#b9a3a0', '#a45658'],
  ledger: ['#c6dce0', '#e6f4f0', '#7f9fb4', '#2c3f68'],
  child: ['#f5ecd6', '#fffbea', '#c9b59b', '#d8602f'],
  slate: ['#39425c', '#6a7893', '#232a44', '#e4edf0'],
  night: ['#343a63', '#6a72a8', '#13162d', '#fff3bb'],
  cookery: ['#f7e6cc', '#fffaea', '#c9a184', '#b5485a'],
  notice: ['#efc668', '#ffe59c', '#a8703f', '#2a2140'],
  blue: ['#28457c', '#5a86b8', '#162a55', '#e8f4ff'],
  old: ['#a3b47c', '#cfd9a0', '#5c7558', '#22352c'],
}

function sheet(b, x, y, look, pinned) {
  const { d } = b
  const [face, lit, shade, words] = sheets[look] ?? sheets.letter
  if (pinned) {
    d(ink, x - 6, y - 16, 13, 17)
    d(face, x - 5, y - 15, 11, 15)
    d(lit, x - 5, y - 15, 11, 1)
    d(shade, x + 3, y - 3, 3, 3)
    d(shade, x - 5, y - 1, 11, 1)
    d(red, x, y - 16, 2, 2)
    d(cream, x, y - 16, 1, 1)
  } else {
    // Leaning in the grass, as if it had been put there.
    d(ink, x - 8, y - 11, 16, 12)
    d(face, x - 7, y - 10, 14, 10)
    d(lit, x - 7, y - 10, 14, 1)
    d(shade, x - 7, y - 1, 14, 1)
  }
  if (look === 'postcard') {
    // A sun going down over somebody's holiday.
    d('#a45658', x - 5, y - 8, 10, 3)
    d(cream, x - 1, y - 8, 3, 3)
    d('#2f7f97', x - 5, y - 5, 10, 3)
    return
  }
  const rows = pinned ? 5 : 3
  for (let j = 0; j < rows; j++)
    d(words, x - 4, y - (pinned ? 12 : 8) + j * 2, 4 + R(4 * speck(j, 1, 4)), 1)
}

const leaflet = {
  layer: 1,
  reach: 12,
  sign: overHer,
  start(it, w) {
    it.taken = w.kept(it) ? -9 : null
  },
  prompt: (it) => (it.taken === null || it.stays ? 'Read' : null),
  use(it, w) {
    w.read(it.paper)
    if (it.taken !== null) return 'read'
    keep(it, w, 'paper')
    return 'found'
  },
  paint(it, b, w) {
    if (it.taken !== null && !it.stays) return
    const x = R(it.x)
    const y = R(it.y)
    sheet(b, x, y, it.paper.look, it.pinned)
    if (!it.pinned)
      for (const [u, n] of tufts) {
        b.d(red, x + u + 1, y - n, 1, n)
        b.d(peach, x + u + 1, y - n, 1, 1)
      }
    if (it.taken !== null) return
    glint(b, w, x + 2, y, 12, 12)
    emit(b.ctx, x, y - 7, 18, gold, 0.35)
  },
}
/**
 * A page, a letter or a postcard: E opens it and keeps it for good.
 *
 *   p: page({ id: 'log-3', paper: { look: 'torn', title: 'The third day', text: '...' } })
 *
 * - `paper` what `w.read` takes; its `look` (letter, torn, postcard, map, ledger, child ...) is also how it lies there
 * - `pinned` it hangs on a wall with a pin instead of lying on the ground
 * - `stays` it is left where it is and can be read again
 * - `sets` a signal kept for good
 */
export const page = ({ pinned = false, stays = false, ...own }) => ({
  kind: leaflet,
  w: pinned ? 12 : 16,
  h: pinned ? 16 : 11,
  free: pinned,
  pinned,
  stays,
  ...own,
})

// ---- the tools ----

const tools = {
  handheld: ({ d }) => {
    d(ink, 5, 2, 14, 21)
    d('#c5b6b1', 6, 3, 12, 19)
    d('#fff5d9', 6, 3, 12, 1)
    d('#fff5d9', 6, 3, 1, 18)
    d(ink, 8, 5, 8, 8)
    d('#7ba56c', 9, 6, 6, 6)
    d('#c9dc9a', 9, 6, 3, 2)
    d('#33604a', 12, 9, 3, 3)
    d(ink, 8, 16, 1, 3)
    d(ink, 7, 17, 3, 1)
    d('#a45658', 14, 16, 2, 2)
    d('#a45658', 12, 18, 2, 2)
    d('#857d96', 8, 20, 4, 1)
  },
  cable: ({ d, disk }) => {
    disk(ink, 12, 13, 10, 9)
    disk('#c4545c', 12, 13, 9, 8)
    disk('#ffb0a0', 11, 11, 7, 5)
    disk('#c4545c', 12, 13, 7, 6)
    disk('#7c2f45', 13, 14, 6, 5)
    disk('#c4545c', 12, 13, 5, 4)
    disk(ink, 12, 13, 4, 3)
    d('#c4545c', 18, 18, 4, 2)
    d(ink, 17, 17, 6, 1)
    d(ink, 19, 1, 4, 9)
    d('#ffcf6d', 20, 2, 2, 5)
    d('#fff3bb', 20, 2, 1, 2)
    d('#c4545c', 20, 7, 2, 5)
  },
  umbrella: ({ d, disk }) => {
    disk(ink, 12, 12, 11, 10)
    disk('#c4545c', 12, 12, 10, 9)
    d('#ffcc87', 9, 3, 6, 9)
    d('#ffcc87', 8, 5, 8, 7)
    d('#7c2f45', 18, 6, 3, 6)
    d('#ffb0a0', 4, 6, 3, 3)
    d(ink, 11, 1, 2, 3)
    // Nothing of the dome lies below its hem.
    for (const [x, n] of [
      [2, 12],
      [8, 13],
      [15, 13],
      [21, 12],
    ])
      d(ink, x, n - 1, 2, 2)
  },
}
// Below the hem there is only the stick.
function finished(name, ctx, b) {
  tools[name](b)
  if (name !== 'umbrella') return
  ctx.clearRect(0, 13, 24, 11)
  b.d(ink, 1, 12, 22, 1)
  b.d(ink, 11, 13, 3, 9)
  b.d('#c57351', 12, 13, 1, 8)
  b.d(ink, 12, 20, 5, 4)
  b.d('#c57351', 13, 21, 3, 2)
}

const painted = new Map()
/** A tool in the colours it had, or as it looks once it is hers: black, white and a white line round it. */
function toolImage(name, hers) {
  const key = name + hers
  if (painted.has(key)) return painted.get(key)
  const image = canvas(26, 26)
  const ctx = image.getContext('2d')
  ctx.translate(1, 1)
  finished(name, ctx, brush(ctx, 71))
  if (hers) drain(ctx)
  painted.set(key, image)
  return image
}
function drain(ctx) {
  const was = ctx.getImageData(0, 0, 26, 26)
  const solid = (x, y) => x >= 0 && y >= 0 && x < 26 && y < 26 && was.data[(y * 26 + x) * 4 + 3] > 0
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, 26, 26)
  for (let y = 0; y < 26; y++)
    for (let x = 0; x < 26; x++) {
      const i = (y * 26 + x) * 4
      const [r, g, b] = was.data.slice(i, i + 3)
      const rim = solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)
      if (!solid(x, y) && !rim) continue
      ctx.fillStyle = !solid(x, y) || r * 0.3 + g * 0.59 + b * 0.11 > 150 ? '#ffffff' : '#000000'
      ctx.fillRect(x, y, 1, 1)
    }
}
function drawTool(ctx, name, x, y, hers = 0) {
  const image = toolImage(name, false)
  if (hers < 1) ctx.drawImage(image, x - 13, y - 25)
  const rows = R(26 * hers)
  if (rows) ctx.drawImage(toolImage(name, true), 0, 0, 26, rows, x - 13, y - 25, 26, rows)
}

const keepers = {
  // Under glass, on a stand with a brass plate. The glass swings up and stays up.
  case: {
    h: 50,
    up: 25,
    paint(b, x, y, open) {
      const { d } = b
      d(ink, x - 20, y - 24, 40, 5)
      d('#c57351', x - 19, y - 23, 38, 3)
      d(peach, x - 19, y - 23, 38, 1)
      d(ink, x - 15, y - 19, 30, 20)
      d('#6d3945', x - 14, y - 19, 28, 18)
      d('#8a4a4c', x - 14, y - 19, 4, 18)
      d('#4c2c40', x + 9, y - 19, 5, 18)
      d(ink, x - 7, y - 13, 14, 6)
      d('#ffcf6d', x - 6, y - 12, 12, 4)
      d('#a8554c', x - 4, y - 10, 8, 1)
      d(ink, x - 18, y - 3, 36, 5)
      d('#9f514b', x - 17, y - 2, 34, 3)
      const lift = R(20 * open)
      d('#8d5270', x - 12, y - 26, 24, 2)
      return { glass: lift }
    },
    glass(b, x, y, open) {
      const { d } = b
      const low = y - 24 - R(27 * open)
      d('#a59cb4', x - 17, low - 27, 34, 1)
      d('#a59cb4', x - 17, low - 27, 1, 27)
      d('#605878', x + 16, low - 27, 1, 27)
      d('#605878', x - 17, low - 1, 34, 1)
      d('#d8f4ff', x - 14, low - 24, 1, 14)
      d('#d8f4ff', x - 12, low - 24, 1, 7)
      d('#ffcf6d', x - 2, low - 30, 4, 3)
      if (open > 0.05) {
        // Two rods hold it.
        for (const u of [-17, 16]) d('#a85c50', x + u, low, 1, y - 24 - low)
      }
    },
  },
  // A heap of straw and thread that somebody was very proud of.
  nest: {
    h: 28,
    up: 7,
    paint(b, x, y) {
      const { d, disk } = b
      disk(ink, x, y - 5, 21, 7)
      disk('#7a4338', x, y - 5, 20, 6)
      disk(ink, x, y - 9, 14, 3)
      for (let i = 0; i < 26; i++) {
        const u = R((speck(i, 1, 8) - 0.5) * 36)
        const v = R(speck(i, 2, 8) * 8)
        const color = ['#c37746', '#ffcc87', '#a85c50', '#4a9392'][i % 9 === 4 ? 3 : i % 3]
        if (Math.abs(u) < 11 && v > 5) continue
        d(color, x + u - 3, y - 1 - v, 4 + (i % 4), 1)
      }
    },
  },
  // Two small pink hands hold it up; whoever they belong to is drawn by somebody else.
  hands: {
    h: 40,
    up: 14,
    paint(b, x, y) {
      for (const side of [-1, 1]) {
        const u = x + side * 9 - 2
        b.d(ink, u - 1, y - 17, 6, 6)
        b.d('#e8a59a', u, y - 16, 4, 4)
        b.d('#ffd0bc', u, y - 16, 4, 1)
        for (const n of [0, 2]) b.d(ink, u + n + 1, y - 17, 1, 2)
      }
    },
  },
  // A cardboard box with the lid off.
  box: {
    h: 34,
    up: 12,
    paint(b, x, y) {
      const { d } = b
      d(ink, x - 17, y - 15, 34, 17)
      d('#a8703f', x - 16, y - 14, 32, 15)
      d('#c98d55', x - 16, y - 14, 20, 15)
      d('#efc68a', x - 16, y - 14, 32, 1)
      d('#7a4a35', x - 16, y - 4, 32, 1)
      d(ink, x - 22, y - 16, 8, 3)
      d('#c98d55', x - 21, y - 15, 6, 1)
      d(ink, x + 14, y - 16, 8, 3)
      d('#efc68a', x + 15, y - 15, 6, 1)
    },
  },
}

// She holds it up in both hands, and its colours run out of it.
const pause = 2.3
const present = {
  layer: 0,
  reach: 16,
  start(it, w) {
    it.given = w.gear.has(it.gear) ? -99 : null
  },
  prompt: (it, w) => (it.given === null && w.meets(it) && w.hero.ground ? 'Take' : null),
  use(it, w, h) {
    it.given = w.time
    w.gear.give(it.gear)
    if (it.sets) w.set(it.land, it.sets, true, true)
    Object.assign(h, { vx: 0, vy: 0, low: false, sit: 0, buffer: 0 })
    h.ride = {
      land: it.land.id,
      stance: 'hang',
      step(hero) {
        hero.vx = hero.vy = 0
        if (w.time - it.given > pause) hero.ride = null
      },
    }
    return 'gear'
  },
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    const keeper = keepers[it.from]
    if (it.from === 'hands' && it.given !== null) return
    const open = it.given === null ? 0 : Math.min(1, (w.time - it.given) * 2.4)
    keeper.paint(b, x, y, open)
    if (it.given === null) {
      const hover = keeper.up + (w.reduced ? 0 : R(0.8 + 0.8 * S(w.time * 1.6)))
      drawTool(b.ctx, it.gear, x, y - (it.from === 'hands' ? hover : keeper.up))
      glint(b, w, x + 3, y - keeper.up, 20, 20)
      emit(b.ctx, x, y - keeper.up - 12, 46, gold, 0.8)
    }
    keeper.glass?.(b, x, y, open)
  },
  near(it, b, w) {
    const age = w.time - it.given
    if (it.given === null || age > pause) return
    const { hero: h } = w
    const x = R(h.x)
    const y = R(h.y) - 40
    const u = w.reduced ? 1 : Math.min(1, age * 3)
    // Long rays that stand still, short ones between them.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI
      const from = 19
      const far = from + (i % 2 ? 5 : 11) * u
      const [c, s] = [Math.cos(a), S(a)]
      b.line(i % 2 ? '#ffcf6d' : cream, x + from * c, y - 12 + from * s, x + far * c, y - 12 + far * s)
    }
    drawTool(b.ctx, it.gear, x, y + 1 - R(5 * u), clamp((age - 0.8) / 0.8, 0, 1))
  },
  light: (it) => ({ x: it.x, y: it.y - 24, radius: it.given === null ? 46 : 0.01 }),
}
/**
 * The moment she gets a tool: E takes it out of what holds it, she lifts it over her head, its colours run
 * out of it, and it is hers. Event `gear`.
 *
 *   g: gift({ gear: 'umbrella', from: 'nest' })
 *
 * - `gear` handheld, cable or umbrella
 * - `from` `case` (glass on a stand), `nest`, `box`, or `hands` for somebody who holds it out: put it
 *   before them with `dx` and `dy`
 * - `when` signals it waits for, `sets` a signal kept for good
 */
export const gift = ({ from = 'case', ...own }) => ({
  kind: present,
  w: 32,
  h: keepers[from].h,
  from,
  ...own,
})

// ---- where they end up ----

const cell = 20
const rack = {
  layer: -2,
  start(it, w) {
    // What is hers but was never put up yet waits until she comes by.
    it.up = new Set(it.ids.filter((id) => w.found.has('shelf:' + it.id + '/' + id)))
    it.wait = 0
    it.last = null
  },
  step(it, w, dt) {
    it.wait -= dt
    if (it.wait > 0 || Math.abs(w.hero.x - it.x) > it.w / 2 + 24) return
    if (w.hero.y < it.y - it.h || w.hero.y > it.y + 80) return
    const next = it.ids.find((id) => !it.up.has(id) && w.found.has(id.split(':')[0]))
    if (!next) return
    it.wait = 0.42
    it.up.add(next)
    it.last = { id: next, at: w.time }
    w.found.add('shelf:' + it.id + '/' + next)
    w.noise(drawingOf(lookOf(next)).sound, it.x, it.y - it.h / 2)
    w.event ??= 'found'
    if (it.sets && it.up.size === it.ids.length) w.set(it.land, it.sets, true, true)
  },
  paint(it, b, w) {
    const { d } = b
    const left = R(it.x - it.w / 2)
    const top = R(it.y - it.h)
    const rows = Math.ceil(it.ids.length / it.across)
    d(ink, left - 1, top - 1, it.w + 2, it.h + 2)
    d('#3b2340', left, top, it.w, it.h)
    for (let j = 0; j < rows; j++) {
      const y = top + (j + 1) * cell
      d('#4c2c40', left + 2, y - cell + 3, it.w - 4, cell - 6)
      d(ink, left, y - 1, it.w, 4)
      d('#8a4a4c', left, y - 1, it.w, 2)
      d(rose, left, y - 1, it.w, 1)
    }
    for (const u of [left, left + it.w - 3]) {
      d('#6d3945', u, top, 3, it.h)
      d(rose, u, top, 1, it.h)
    }
    d(peach, left, top - 1, it.w, 1)
    for (const [i, id] of it.ids.entries()) {
      const x = left + 4 + (i % it.across) * cell + cell / 2
      const y = top + (Math.floor(i / it.across) + 1) * cell - 1
      const { draw, w: wide } = drawingOf(lookOf(id))
      if (!it.up.has(id)) {
        // Only the clean spot in the dust where it should stand.
        d('#6d5068', x - (wide >> 1) - 2, y, wide + 4, 1)
        d('#2b1c38', x - (wide >> 1), y, wide, 1)
        continue
      }
      const age = it.last?.id === id && !w.reduced ? w.time - it.last.at : 9
      draw(b, x, y - (age < 0.3 ? R(7 * (1 - age / 0.3)) : 0), 1)
      if (age < 0.6) glint(b, w, x, y, 8, 10)
    }
  },
}
/**
 * A shelf for what has been found. What she brings puts itself up when she comes near, one after the
 * other; where something is still missing there is only a clean spot in the dust.
 *
 *   s: shelf({ id: 'cabin', ids: ['burrows/spoon', 'mines/shell-2', 'edge/old-thing:key'] })
 *
 * - `ids` the finds as `land/id`, with `:look` when the id does not say it
 * - `across` how many stand side by side, `sets` a signal kept once it is full
 * - it hangs at the wall: its letter is the middle of its lower edge
 */
export function shelf({ ids, across = 6, ...own }) {
  const many = Math.min(across, ids.length)
  return {
    kind: rack,
    free: true,
    ids,
    across,
    w: many * cell + 8,
    h: Math.ceil(ids.length / across) * cell + 3,
    ...own,
  }
}
