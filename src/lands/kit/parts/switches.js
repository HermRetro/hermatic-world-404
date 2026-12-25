import { ink, peach, cream } from '../../../brush.js'
import { size } from '../tiles.js'
import { shiftY } from '../body.js'
import { still } from '../paint/decor.js'
import {
  looks,
  sheet,
  shelf,
  bar,
  rope,
  pilot,
  casing,
  span,
  roofOver,
  reveal,
  spring,
  toward,
} from './machinery.js'

const R = Math.round
const mint = '#86ffdc'

// ---- Pictures ----------------------------------------------------------------

// Eleven pixels square: '#' in the main tone, '+' in a darker one.
const drawings = {
  sun: '.....#.....|.#...#...#.|..#.....#..|....###....|...#####...|##.#####.##|...#####+..|....##+....|..#.....#..|.#...#...#.|.....#.....',
  moon: '....###....|..###......|.###.......|.##........|###........|###........|###+.......|.##+......#|.###++..+#.|..##+++##..|....###....',
  star: '.....#.....|.....#.....|....###....|....###....|###########|.#########.|..#######..|...#####+..|..###+###..|..##...##+.|.#.......#.',
  drop: '.....#.....|.....#.....|....###....|....###....|...#####...|..######+..|..#####++..|.#.####+++.|.#..###+++.|..#####++..|....###....',
  flame:
    '.....#.....|.....##....|....###....|..#.####...|..#######..|.########..|.###+####+.|.##+++###+.|.##+..+##+.|..##..+#+..|...##.#+...',
  leaf: '........###|.....#####.|...######+.|..######+#.|.#####+###.|.####+###+.|.###+####..|.##+###++..|.#+####....|.+.........|#..........',
  fish: '...........|...........|....####...|#..######..|##########.|#######.###|+########+.|+..#####+..|....++++...|...........|...........',
  bird: '...........|......###..|.....#.###+|.....#####.|#...#####..|##.######..|.########..|..#####++..|....+++....|.....#.....|....##.....',
  key: '...####....|..##..##...|..#....#...|..##..##...|...####....|.....#.....|.....#.....|.....###...|.....#.....|.....####..|.....+.....',
  bell: '.....#.....|....###....|...#####...|..######+..|..######+..|..######+..|..######+..|.########+.|###########|...........|.....#.....',
  eye: '...........|...#####...|..#.....#..|.#..###..#.|#..##.##..#|#..#...#..#|#..##.##..#|.#..###..#.|..#.....#..|...#####...|...........',
  hill: '...........|...........|....#......|...###.....|...####....|..######.#.|..#######+#|.#####+###+|.####+#####|####+++####|###########',
  house:
    '.....#.....|....###.##.|...#####+#.|..#######+.|.#########.|###########|..#######+.|..##..##.+.|..##..####.|..##..####.|..##..####.',
  tree: '....###....|..######...|.########..|.######+##.|.####++###.|..##+###+..|...+###+...|.....#.....|.....#.....|....###....|...#####...',
  snail:
    '...........|...####....|..#....#...|.#..##..#..|.#.#..#.#.#|.#.#.##.#.#|.#..#..#.##|..#....#.##|#..####.##.|.#########.|...........',
  square:
    '...........|...........|..######+..|..#....#+..|..#....#+..|..#....#+..|..#....#+..|..#######..|...++++....|...........|...........',
}

/** The names of everything `picture` can draw. */
export const pictures = Object.keys(drawings)

/** Draws one of the small pictures the dials show, its middle at x, y. For clues on walls and papers. */
export function picture(b, name, x, y, tone = peach, shade = '#bf7161') {
  const [left, top] = [R(x) - 5, R(y) - 5]
  for (const [j, row] of drawings[name].split('|').entries())
    for (let i = 0; i < 11; i++) {
      if (row[i] === '.') continue
      let end = i
      while (row[end + 1] === row[i]) end++
      b.d(row[i] === '#' ? tone : shade, left + i, top + j, end - i + 1, 1)
      i = end
    }
}

// ---- Levers --------------------------------------------------------------------

const leverFoot = shelf((style) =>
  still(30, 14, (b) => {
    const c = looks[style]
    b.d(ink, 1, 9, 28, 5)
    b.d(c.dark, 2, 10, 26, 4)
    b.d(c.mid, 2, 10, 22, 2)
    b.d(c.rim, 2, 10, 24, 1)
    b.d(ink, 5, 1, 20, 10)
    b.d(c.base, 6, 2, 18, 8)
    b.d(c.mid, 6, 2, 15, 5)
    b.d(c.light, 6, 3, 2, 6)
    b.d(c.rim, 6, 2, 17, 1)
    b.d(ink, 10, 3, 10, 3)
    b.d(c.dark, 11, 4, 8, 1)
    for (const u of [4, 24]) b.d(c.light, u, 11, 2, 1)
  }),
)

const leverKind = {
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.lean = it.on ? 1 : -1
    it.leanV = 0
  },
  prompt: (it) => (it.keep && it.on ? null : 'Pull'),
  use(it, w) {
    w.set(it.land, it.sets, !it.on, it.keep)
    w.call('creak', it.x, it.y - 10, it, 120)
    return 'operate'
  },
  step(it, w, dt) {
    // It follows its signal, so two levers for one thing always agree.
    const on = !!w.on(it.land, it.sets)
    if (on !== it.on) {
      it.on = on
      w.noise('lever', it.x, it.y - 12)
      w.puff({ x: it.x, y: it.y - 9, count: 3, spread: 16, colors: ['#ffcc87'], life: 0.3 })
    }
    spring(it, 'lean', on ? 1 : -1, dt, 210, 13)
  },
  paint(it, b) {
    const { x, y, style } = it
    const a = Math.max(-1.25, Math.min(1.25, it.lean)) * 0.72
    const [u, v] = [x + 19 * Math.sin(a), y - 9 - 19 * Math.cos(a)]
    bar(b, ink, x - 2, y - 9, u - 2, v, 5)
    bar(b, '#656985', x - 1, y - 9, u - 1, v, 3)
    bar(b, '#efc49a', x - 1, y - 9, u - 1, v)
    b.disk(ink, u, v - 2, 5)
    b.disk('#a45658', u, v - 2, 4)
    b.disk('#ff8a66', u - 1, v - 3, 2)
    b.d(cream, u - 2, v - 5, 2, 1)
    leverFoot(style)(b.ctx, x, y)
    pilot(b, x, y - 1, it.on)
  },
}

/**
 * A lever. E throws it to the other side and turns its signal on or off. Two
 * levers with the same signal move together.
 *
 * - `sets` the signal
 * - `keep` once thrown it stays, and is remembered for good
 * - `style` 'wood', 'iron', 'stone', 'brass'; its foot
 *
 * @param {any} options
 */
export function lever({ sets, keep = false, style = 'iron', ...more }) {
  return { kind: leverKind, sets, keep, style, w: 18, h: 30, ...more }
}

// ---- Plates ----------------------------------------------------------------------

const plateKind = {
  layer: -1,
  start(it, w) {
    it.on = it.keep && !!w.on(it.land, it.sets)
    it.down = it.on ? 1 : 0
    it.load = 0
  },
  box: (it) => ({ left: it.x - it.w / 2, top: it.y, right: it.x + it.w / 2, bottom: it.y + 4 }),
  step(it, w, dt) {
    it.load = w.load(it)
    const on = it.load >= it.weight || (it.keep && it.on)
    if (on !== it.on) {
      it.on = on
      w.set(it.land, it.sets, on, it.keep)
      w.call(on ? 'thud' : 'creak', it.x, it.y, it, 110)
      if (on) w.puff({ x: it.x, y: it.y, wide: it.w / 2, count: 6, vy: -12, life: 0.4 })
    }
    // Too light a load only makes it dip.
    const goal = on ? 1 : Math.min(0.6, (it.load / it.weight) * 0.6)
    it.down = toward(it.down, goal, dt * (goal > it.down ? 9 : 5))
  },
  paint(it, b) {
    const { x, y, w, weight, style } = it
    const c = looks[style]
    const left = x - w / 2
    const top = y - 5 + R(it.down * 4)
    b.d(ink, left - 4, y - 2, w + 8, 5)
    b.d(looks.iron.base, left - 3, y - 1, w + 6, 2)
    b.d(looks.iron.light, left - 3, y - 1, w + 6, 1)
    b.d(ink, left, top - 1, w, y - top + 1)
    b.d(it.on ? '#3d9c8d' : c.mid, left + 1, top, w - 2, y - top - 1)
    b.d(it.on ? mint : c.rim, left + 1, top, w - 2, 1)
    // As many studs on its edge as it takes to press it.
    for (let n = 0; n < weight; n++) {
      const u = R(x + (n - (weight - 1) / 2) * 8)
      b.d(ink, u - 2, top + 1, 4, 3)
      b.d(n < it.load ? mint : c.light, u - 1, top + 1, 2, 2)
    }
    if (weight > 1) gauge(it, b, left - 10, y)
  },
}

// A small post beside it lights one bead for everything that already lies there.
function gauge({ weight, load, on }, b, x, y) {
  const tall = 11 + weight * 8
  b.d(ink, x - 4, y - 3, 9, 4)
  b.d('#656985', x - 3, y - 2, 7, 1)
  b.d(ink, x - 3, y - tall, 7, tall - 2)
  b.d('#454a68', x - 2, y - tall + 1, 5, tall - 4)
  b.d('#928a9c', x - 2, y - tall + 1, 1, tall - 5)
  b.d(peach, x - 2, y - tall + 1, 4, 1)
  for (let n = 0; n < weight; n++) {
    const v = y - 11 - n * 8
    const lit = on || n < load
    b.d(ink, x - 2, v - 1, 5, 6)
    b.d(lit ? '#3d9c8d' : '#2c2f4c', x - 1, v, 4, 4)
    b.d(lit ? mint : '#555073', x - 1, v, 3, 2)
    if (lit) b.d('#eafff6', x - 1, v, 1, 1)
  }
}

/**
 * A plate in the floor that keeps its signal on while enough rests on it. She weighs
 * 1 and whatever she carries weighs its own; a stone is 2. The studs on its edge and
 * the beads on the post beside it show how much it takes.
 *
 * - `sets` the signal
 * - `weight` how much it takes
 * - `keep` stays down for good
 * - `wide` squares; set it on level, built ground
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function plate({ sets, weight = 1, keep = false, wide = 2, style = 'brass', ...more }) {
  return {
    kind: plateKind,
    sets,
    weight,
    keep,
    style,
    h: 6,
    ...more,
    ...span(wide, more),
    w: wide * size - 4,
  }
}

// ---- Buttons ----------------------------------------------------------------------

const clockFace = shelf((style) =>
  sheet(29, 45, (b) => {
    const c = looks[style]
    b.d(ink, 5, 26, 19, 19)
    b.d(c.base, 6, 27, 17, 17)
    b.d(c.mid, 6, 27, 14, 9)
    b.d(c.light, 6, 28, 2, 14)
    b.d(c.dark, 6, 41, 17, 3)
    b.d(ink, 3, 42, 23, 3)
    b.d(c.light, 4, 43, 20, 1)
    b.disk(ink, 14, 14, 14)
    b.disk(c.base, 14, 14, 13)
    b.disk(c.light, 13, 13, 12)
    b.disk(c.rim, 14, 13, 11)
    b.disk(ink, 14, 14, 11)
    b.disk('#1a2140', 14, 14, 10)
  }),
)

const buttonKind = {
  always: true,
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.left = it.on ? it.seconds : 0
    it.pressed = it.on ? 1 : 0
  },
  prompt: (it) => (it.on && it.keep ? null : 'Push'),
  use(it, w) {
    it.on = true
    it.left = it.seconds
    it.pressed = 1.6
    w.set(it.land, it.sets, true, it.keep)
    w.call('knock', it.x, it.y - 12, it, 90)
    return 'operate'
  },
  step(it, w, dt) {
    it.pressed = toward(it.pressed, it.on ? 1 : 0, dt * 7)
    if (!it.on || it.keep) return
    if (!w.on(it.land, it.sets)) {
      // Somebody else has put it out.
      it.on = false
      it.left = 0
      return
    }
    const before = it.left
    it.left -= dt
    // It hurries towards the end.
    const beat = it.left < it.seconds * 0.3 ? 0.25 : 0.5
    if (Math.ceil(before / beat) !== Math.ceil(it.left / beat))
      w.noise('tick', it.x, it.y - 30, { last: beat < 0.5 })
    if (it.left > 0) return
    it.on = false
    w.set(it.land, it.sets, false)
    w.noise('spring', it.x, it.y - 12)
  },
  paint(it, b) {
    const { x, y, style } = it
    clockFace(style)(b.ctx, x - 14, y - 45)
    const part = it.keep ? (it.on ? 1 : 0) : Math.max(0, it.left / it.seconds)
    const [cx, cy] = [x, y - 31]
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      const lit = n / 12 < part
      const [u, v] = [cx + 8 * Math.sin(a), cy - 8 * Math.cos(a)]
      b.d(lit ? mint : '#555073', u - 1, v - 1, lit ? 3 : 2, lit ? 3 : 2)
    }
    const a = part * 2 * Math.PI
    bar(b, cream, cx, cy, cx + 6 * Math.sin(a), cy - 6 * Math.cos(a))
    b.d('#ff8a66', cx - 1, cy - 1, 3, 3)
    // The knob goes in under her hand and creeps out again.
    const deep = R(3 * Math.min(1.3, it.pressed))
    b.d(ink, x - 6, y - 15, 13, 11)
    b.d('#6e3345', x - 5, y - 14, 11, 9)
    b.d(it.on ? '#a45658' : '#c75b55', x - 5, y - 14 + deep, 11, 8 - deep)
    b.d(it.on ? '#c75b55' : '#ff8a66', x - 4, y - 14 + deep, 9, 3)
    b.d(peach, x - 4, y - 14 + deep, 7, 1)
    if (it.on) pilot(b, x + 11, y - 12, true)
  },
}

/**
 * A push button that keeps its signal on for some seconds. Its clock empties and
 * ticks faster towards the end; pushing again fills it up.
 *
 * - `sets` the signal
 * - `seconds` how long
 * - `keep` stays in for good instead
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function button({ sets, seconds = 6, keep = false, style = 'brass', ...more }) {
  return { kind: buttonKind, sets, seconds, keep, style, w: 22, h: 45, ...more }
}

// ---- Cords ------------------------------------------------------------------------

function pull(it, w) {
  const on = !w.on(it.land, it.sets)
  w.set(it.land, it.sets, on, it.keep)
  it.left = on ? it.seconds : 0
  it.stretchV = 150
  w.call('bell', it.x, it.y, it, 200)
}

const cordKind = {
  layer: 1,
  reach: 16,
  start(it, w) {
    it.x = it.homeX
    it.roof = roofOver(w, it.homeX, it.homeY + 4) ?? it.homeY
    it.rest = it.homeY + it.long * size
    it.y = it.rest
    it.stretch = it.stretchV = it.left = it.sway = 0
  },
  prompt: (it, w) => (it.keep && w.on(it.land, it.sets) ? null : 'Pull'),
  use(it, w) {
    pull(it, w)
    return 'operate'
  },
  touch(it, w, h) {
    if (h.ground || h.hold || h.swimming || h.grip > 0 || w.carried || h.vy < -260) return
    if (!cordKind.prompt(it, w)) return
    pull(it, w)
    w.event ??= 'operate'
    let spent = 0
    h.vx = h.vy = 0
    h.x = it.x
    // Her weight draws it down and it lets her go again.
    h.hold = {
      kind: 'cord',
      stance: 'hang',
      step(her, input, dt) {
        spent += dt
        it.stretch = Math.min(14, it.stretch + 50 * dt)
        it.stretchV = 0
        const support = shiftY(w, her, it.y + 33 - her.y)
        if (spent < 0.5 && !support && !input.drop && !(input.jump && spent > 0.1)) return
        her.hold = null
        her.ground = support
        her.grip = 0.6
        her.vy = input.jump ? -300 : 0
      },
    }
  },
  step(it, w, dt) {
    const h = w.hero
    if (h.hold?.kind !== 'cord') spring(it, 'stretch', 0, dt, 180, 9)
    // Brushing past sets it swinging.
    if (Math.abs(h.x - it.x) < 12 && h.y > it.y - 10 && h.y - 40 < it.y) it.swayV = h.vx * 0.12
    spring(it, 'sway', 0, dt, 16, 1.4)
    it.y = it.rest + it.stretch
    if (it.left > 0 && !it.keep && (it.left -= dt) <= 0) {
      w.set(it.land, it.sets, false)
      w.noise('spring', it.x, it.y)
    }
  },
  paint(it, b, w) {
    const { x, roof, y } = it
    const on = !!w.on(it.land, it.sets)
    const aside = w.reduced ? 0 : it.sway
    const c = looks[it.style]
    b.d(ink, x - 7, roof - 3, 15, 8)
    b.d(c.base, x - 6, roof - 2, 13, 6)
    b.d(c.light, x - 6, roof - 2, 11, 1)
    const parts = 6
    for (let n = 0; n < parts; n++) {
      const [a, z] = [n / parts, (n + 1) / parts]
      const from = roof + 4 + (y - roof - 14) * a
      const to = roof + 4 + (y - roof - 14) * z
      rope(b, R(x + aside * a * a), from, to, 7)
    }
    const u = R(x + aside)
    // A turned handle with a tassel, lit while its signal is on.
    b.d(ink, u - 4, y - 11, 9, 8)
    b.d(c.base, u - 3, y - 10, 7, 6)
    b.d(on ? mint : c.light, u - 3, y - 10, 5, 3)
    b.d(on ? '#eafff6' : c.rim, u - 3, y - 10, 5, 1)
    b.d(ink, u - 3, y - 4, 7, 5)
    for (const k of [-2, 0, 2]) b.d(k ? '#d48a59' : peach, u + k, y - 3, 1, 3)
  },
}

/**
 * A cord with a handle hanging from the roof. She pulls it with E or by jumping at
 * it; every pull turns its signal over. Its letter is the square under the roof.
 *
 * - `sets` the signal
 * - `long` squares from the roof to its end
 * - `seconds` turns itself off again after that long
 * - `keep` one pull is enough for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function cord({ sets, long = 2, seconds = 0, keep = false, style = 'wood', ...more }) {
  const kind = { ...cordKind, sign: { x: 0, y: 4 } }
  return { kind, sets, long, seconds, keep, style, w: 12, h: 12, hang: true, ...more }
}

// ---- Valves -----------------------------------------------------------------------

const handwheel = shelf((style) => {
  const c = looks[style]
  return Array.from({ length: 8 }, (_, pose) =>
    sheet(31, 31, (b) => {
      b.disk(ink, 15, 15, 14)
      b.disk(c.base, 15, 15, 13)
      b.disk(c.light, 14, 14, 12)
      b.disk(c.rim, 15, 14, 12)
      b.disk(c.mid, 15, 15, 12)
      b.disk(ink, 15, 15, 10)
      b.disk('#1a2140', 15, 15, 9)
      for (let n = 0; n < 4; n++) {
        const a = (pose * Math.PI) / 16 + (n * Math.PI) / 2
        const [u, v] = [Math.cos(a), Math.sin(a)]
        bar(b, ink, 14, 14, 14 + 11 * u, 14 + 11 * v, 4)
        bar(b, c.light, 14, 14, 14 + 11 * u, 14 + 11 * v, 2)
        b.disk(ink, 15 + 13 * u, 15 + 13 * v, 2)
        b.d(c.rim, 14 + 13 * u, 14 + 13 * v, 2, 2)
      }
      b.disk(ink, 15, 15, 4)
      b.disk(c.mid, 15, 15, 3)
      b.d(c.rim, 13, 13, 3, 2)
    }),
  )
})

function crank(it, w, h, input, dt) {
  const side = Number(!!input.right) - Number(!!input.left)
  const way = side || (input.holdUse ? it.way : 0)
  it.idle = way ? 0 : it.idle + dt
  if (!w.footing(h) || input.jump || input.drop || it.idle > 0.25) {
    h.hold = null
    return
  }
  h.dir = it.x < h.x ? -1 : 1
  if (!way) return
  const before = it.turn
  // It is stiff at first and then runs.
  it.pace = Math.min(1, it.pace + dt * 2.5)
  it.turn = Math.max(0, Math.min(1, it.turn + (way * it.pace * dt) / (it.turns * 0.85)))
  const notch = it.turns * 8
  if (Math.floor(before * notch) !== Math.floor(it.turn * notch)) w.noise('ratchet', it.x, it.y - 20)
  const on = it.turn === 1
  if (on !== it.on && (on || it.turn < 0.98)) {
    it.on = on
    w.set(it.land, it.sets, on, it.keep)
    if (on) w.call('clank', it.x, it.y - 20, it, 160)
  }
  h.hold.turn = it.turn * it.turns
  if (it.turn === before || (on && it.keep)) h.hold = null
}

const valveKind = {
  start(it, w) {
    it.on = !!w.on(it.land, it.sets)
    it.turn = it.on ? 1 : 0
    it.idle = it.pace = 0
  },
  prompt: (it) => (it.on && it.keep ? null : 'Turn'),
  use(it, w, h) {
    it.way = it.on ? -1 : 1
    it.idle = it.pace = 0
    h.vx = 0
    h.hold = {
      kind: 'valve',
      stance: 'crank',
      turn: it.turn * it.turns,
      step: (her, input, dt) => crank(it, w, her, input, dt),
    }
    return 'operate'
  },
  paint(it, b) {
    const { x, y, style } = it
    const c = looks[style]
    b.d(ink, x - 5, y - 22, 11, 22)
    b.d(c.base, x - 4, y - 22, 9, 21)
    b.d(c.mid, x - 4, y - 22, 5, 21)
    b.d(c.light, x - 3, y - 22, 1, 21)
    for (const v of [4, 14]) {
      b.d(ink, x - 8, y - v - 1, 17, 5)
      b.d(c.mid, x - 7, y - v, 15, 3)
      b.d(c.rim, x - 7, y - v, 13, 1)
    }
    // Beads around it fill up as it opens.
    const beads = 9
    for (let n = 0; n < beads; n++) {
      const a = -2.2 + (n * 4.4) / (beads - 1)
      const lit = it.turn * beads > n + (it.turn < 1 ? 0.5 : 0)
      const [u, v] = [x + 19 * Math.sin(a), y - 28 - 19 * Math.cos(a)]
      b.d(ink, u - 2, v - 2, 5, 5)
      b.d(lit ? mint : '#555073', u - 1, v - 1, 3, 3)
      if (lit) b.d('#eafff6', u - 1, v - 1)
    }
    const pose = ((R(it.turn * it.turns * 32) % 8) + 8) % 8
    handwheel(style)[pose](b.ctx, x - 15, y - 43)
    if (it.on) pilot(b, x, y - 7, true)
  },
}

/**
 * A wheel she turns by holding E, or with left and right. Its signal comes on once
 * it is fully open and goes off when she turns it back.
 *
 * - `sets` the signal
 * - `turns` about this many seconds of turning
 * - `keep` stays open for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function valve({ sets, turns = 2, keep = false, style = 'brass', ...more }) {
  return { kind: valveKind, sets, turns, keep, style, w: 26, h: 44, ...more }
}

// ---- Dials -------------------------------------------------------------------------

const dialFrame = shelf((style) =>
  sheet(33, 46, (b) => {
    const c = looks[style]
    b.d(ink, 11, 30, 11, 16)
    b.d(c.base, 12, 30, 9, 15)
    b.d(c.light, 12, 30, 2, 15)
    b.d(ink, 6, 42, 21, 4)
    b.d(c.mid, 7, 43, 19, 2)
    b.d(c.rim, 7, 43, 16, 1)
    casing(b, 0, 1, 33, 31, style)
    b.d(ink, 6, 6, 21, 21)
    b.ctx.clearRect(8, 8, 17, 17)
    b.d(c.light, 7, 26, 19, 1)
    for (const v of [12, 16, 20]) b.d(ink, 1, v, 3, 1)
  }),
)
const drum = shelf((...faces) =>
  sheet(17, 17 * (faces.length + 1), (b) => {
    for (const [n, name] of [...faces, faces[0]].entries()) {
      b.d('#ffcc87', 0, n * 17, 17, 17)
      b.d('#e7a56f', 0, n * 17 + 13, 17, 4)
      b.d('#fff3bb', 0, n * 17 + 2, 17, 6)
      b.d('#a45658', 0, n * 17, 17, 1)
      picture(b, name, 8, n * 17 + 8, '#3a2236', '#9f514b')
    }
  }),
)

const dialKind = {
  start(it, w) {
    const { faces, right } = it
    if (it.keep && w.on(it.land, it.sets)) it.face = faces.indexOf(right)
    else it.face = Math.max(0, faces.indexOf((it.dial && w.on(it.land, it.dial)) || it.first))
    it.at = it.face
    announce(it, w)
  },
  prompt: (it, w) => (it.keep && it.sets && w.on(it.land, it.sets) ? null : 'Turn'),
  use(it, w) {
    it.face = (it.face + 1) % it.faces.length
    if (it.at > it.face) it.at -= it.faces.length
    announce(it, w)
    w.noise('ratchet', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    const before = it.at
    it.at = toward(it.at, it.face, dt * 5.5)
    if (before !== it.face && it.at === it.face) w.noise('clank', it.x, it.y - 30)
  },
  paint(it, b, w) {
    const { x, y, faces } = it
    const n = faces.length
    const from = R((((it.at % n) + n) % n) * 17)
    drum(...faces)(b.ctx, x - 8, y - 38 - from, from, from + 17)
    b.d('#452b3e', x - 8, y - 38, 17, 1)
    b.d('#9b4c40', x - 8, y - 22, 17, 1)
    dialFrame(it.style)(b.ctx, x - 16, y - 46)
    const handle = R(Math.sin(it.at * Math.PI * 2) * 3)
    b.d(ink, x + 16, y - 33 + handle, 6, 5)
    b.d('#ff8a66', x + 17, y - 32 + handle, 4, 3)
    b.d(peach, x + 17, y - 32 + handle, 3, 1)
    if (it.sets && w.on(it.land, it.sets)) pilot(b, x, y - 8, true)
  },
}

function announce(it, w) {
  const { land, faces, face, right } = it
  if (it.dial) w.set(land, it.dial, faces[face])
  if (it.sets) w.set(land, it.sets, faces[face] === right, it.keep)
}

/**
 * A drum with pictures behind a window; every E turns it to the next one. `pictures`
 * lists what it can show, and `picture()` paints the same drawings as clues elsewhere.
 *
 * - `name` a signal that carries the picture it shows now
 * - `faces` their names
 * - `right` the picture that turns `sets` on
 * - `sets` the signal; put several dials together with `all`
 * - `first` what it shows at the beginning
 * - `keep` locks once it is right
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function dial({
  name,
  faces = ['sun', 'moon', 'leaf', 'fish', 'key', 'bird'],
  right,
  sets,
  first,
  keep = false,
  style = 'brass',
  ...more
}) {
  const start = first ?? faces.find((face) => face !== right)
  return {
    kind: dialKind,
    dial: name,
    faces,
    right,
    sets,
    first: start,
    keep,
    style,
    w: 32,
    h: 46,
    ...more,
  }
}

// ---- Logic -------------------------------------------------------------------------

const orderKind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.done = !!w.on(it.land, it.sets)
    it.count = it.done ? it.of.length : 0
    it.last = it.of.map((name) => !!w.on(it.land, name))
    it.sorry = 0
  },
  step(it, w, dt) {
    it.sorry = Math.max(0, it.sorry - dt)
    if (it.done) return
    for (const [n, name] of it.of.entries()) {
      const on = !!w.on(it.land, name)
      const rose = on && !it.last[n]
      it.last[n] = on
      if (!rose || it.of.indexOf(name) !== n) continue
      if (name === it.of[it.count]) {
        it.count++
        w.noise('right', it.x, it.y, { step: it.count })
      } else {
        // Everything falls back, the switches too, and the wrong one may be the first.
        it.count = name === it.of[0] ? 1 : 0
        it.sorry = 0.5
        w.noise('wrong', it.x, it.y)
        for (const [i, other] of it.of.entries()) {
          if (other === name) continue
          w.set(it.land, other, false)
          it.last[i] = false
        }
        if (!it.count) w.set(it.land, name, false)
        if (!it.count) it.last[n] = false
      }
    }
    if (it.count < it.of.length) return
    it.done = true
    w.set(it.land, it.sets, true, it.keep)
    w.call('bell', it.x, it.y, it, 260)
    reveal(w, it)
  },
  paint(it, b, w) {
    const { x, y, of, style } = it
    const wide = of.length * 9 + 5
    const shake = it.sorry > 0 && !w.reduced ? R(2 * Math.sin(it.sorry * 40)) : 0
    const left = R(x - wide / 2) + shake
    casing(b, left, y - 14, wide, 14, style)
    for (let n = 0; n < of.length; n++) {
      const lit = n < it.count
      const u = left + 4 + n * 9
      b.d(ink, u - 1, y - 11, 8, 8)
      b.d(lit ? '#3d9c8d' : it.sorry > 0 ? '#a45658' : '#2c2f4c', u, y - 10, 6, 6)
      b.d(lit ? mint : it.sorry > 0 ? '#ff8a66' : '#555073', u, y - 10, 4, 3)
      if (lit) b.d('#eafff6', u + 1, y - 9, 1, 1)
    }
  },
}

/**
 * Listens for signals coming on in the right order and then turns its own on. A row
 * of lamps on the wall shows how far she is; a wrong one puts them out and throws the
 * switches back.
 *
 * - `sets` the signal
 * - `of` the signals in their order; a name may come only once
 * - `keep` solved for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function order({ sets, of, keep = true, style = 'iron', ...more }) {
  return { kind: orderKind, sets, of, keep, style, w: of.length * 9 + 5, h: 14, free: true, ...more }
}

const allKind = {
  always: true,
  start(it) {
    it.on = undefined
  },
  step(it, w) {
    const on = w.meets(it)
    if (on === it.on) return
    it.on = on
    if (on || !it.keep) w.set(it.land, it.sets, on, it.keep)
  },
}

/**
 * Turns a signal on while others hold: `all({ sets: 'gate', when: ['a', '!b'] })`.
 * Nothing of it can be seen. `when` may also be a function of `(w, it)`.
 *
 * @param {{ sets: string, when: any, keep?: boolean }} options with `keep` once is enough for good
 */
export function all({ sets, when, keep = false, ...more }) {
  return { kind: allKind, sets, when, keep, free: true, ...more }
}

// ---- Wires ---------------------------------------------------------------------------

const wireLooks = {
  cable(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      const [w, h] = [Math.abs(x1 - x0), Math.abs(y1 - y0)]
      const [x, y] = [Math.min(x0, x1), Math.min(y0, y1)]
      b.d(ink, x - 1, y - 1, w + 4, h + 4)
      b.d('#454a68', x, y, w + 2, h + 2)
      b.d('#77708c', x, y, w + 1, h ? h + 1 : 1)
      // Clips hold it to the wall.
      const long = Math.max(w, h)
      for (let n = 14; n < long; n += 34) {
        const [u, v] = w ? [x + n, y - 2] : [x - 2, y + n]
        b.d(ink, u - 1, v - 1, w ? 6 : 8, w ? 8 : 6)
        b.d('#656985', u, v, w ? 4 : 6, w ? 6 : 4)
        b.d('#efc49a', u, v, w ? 4 : 6, 1)
      }
    }
  },
  pipe(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      const [w, h] = [Math.abs(x1 - x0), Math.abs(y1 - y0)]
      const [x, y] = [Math.min(x0, x1) - 3, Math.min(y0, y1) - 3]
      b.d(ink, x - 1, y - 1, w + 10, h + 10)
      b.d('#713a43', x, y, w + 8, h + 8)
      b.d('#c87250', x, y, w ? w + 8 : 5, w ? 5 : h + 8)
      b.d('#ffc383', x + 1, y + 1, w ? w + 6 : 1, w ? 1 : h + 6)
      const long = Math.max(w, h)
      for (let n = 20; n < long - 8; n += 48) {
        const [u, v] = w ? [x + n, y - 2] : [x - 2, y + n]
        b.d(ink, u - 1, v - 1, w ? 8 : 14, w ? 14 : 8)
        b.d('#b06053', u, v, w ? 6 : 12, w ? 12 : 6)
        b.d('#ffc383', u, v, w ? 6 : 12, 1)
      }
    }
    for (const [x, y] of joints(cut)) {
      b.d(ink, x - 6, y - 6, 14, 14)
      b.d('#9b4c40', x - 5, y - 5, 12, 12)
      b.d('#c87250', x - 5, y - 5, 9, 8)
      b.d('#ffc383', x - 5, y - 5, 10, 1)
    }
  },
  rope(b, cut) {
    for (const [x0, y0, x1, y1] of cut) {
      if (x0 === x1) rope(b, x0 + 1, Math.min(y0, y1), Math.max(y0, y1) + 2)
      else {
        const [from, to] = [Math.min(x0, x1), Math.max(x0, x1)]
        b.d('#452b3e', from, y0, to - from + 2, 3)
        b.d('#d48a59', from, y0 + 1, to - from + 2, 1)
        for (let u = from + 9; u < to; u += 23) b.d(peach, u, y0, 1, 3)
      }
    }
    for (const [x, y] of joints(cut)) {
      b.disk(ink, x + 1, y + 1, 6)
      b.disk('#6d3945', x + 1, y + 1, 5)
      b.disk('#c57351', x, y, 3)
      b.d(peach, x, y - 3, 3, 1)
      b.d(ink, x, y, 3, 3)
    }
  },
}
const joints = (cut) => cut.slice(1).map(([x, y]) => [x, y])

const wireKind = {
  layer: -4,
  start(it, w) {
    it.filled = w.meets(it) ? it.length : 0
    it.on = w.meets(it)
  },
  step(it, w, dt) {
    const on = w.meets(it)
    if (on !== it.on) {
      it.on = on
      w.noise(on ? 'spark' : 'fade', it.x, it.y - it.h / 2)
    }
    // The signal runs along it, and drains away the same way.
    it.filled = toward(it.filled, on ? it.length : 0, 620 * dt)
  },
  paint(it, b) {
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    it.draw(b.ctx, left, top)
    let from = 0
    for (const [x0, y0, x1, y1] of it.cut) {
      const long = Math.abs(x1 - x0) + Math.abs(y1 - y0)
      const part = Math.min(1, (it.filled - from) / long)
      from += long
      if (part <= 0) break
      const [x, y] = [
        left + Math.min(x0, x0 + (x1 - x0) * part),
        top + Math.min(y0, y0 + (y1 - y0) * part),
      ]
      const [w, h] = [Math.abs(x1 - x0) * part, Math.abs(y1 - y0) * part]
      if (it.style === 'pipe') {
        // Slots along the pipe show what runs through it.
        for (let n = 6; n < Math.max(w, h) - 4; n += 16) {
          b.d(ink, w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, w ? 8 : 4, w ? 4 : 8)
          b.d(mint, w ? x + n : x, w ? y : y + n, w ? 6 : 2, w ? 2 : 6)
        }
      } else if (it.style === 'rope') {
        for (let n = 4; n < Math.max(w, h); n += 23) {
          b.d(ink, w ? x + n - 2 : x - 2, w ? y - 2 : y + n - 2, 7, 7)
          b.d('#ff8a66', w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, 5, 5)
          b.d(peach, w ? x + n - 1 : x - 1, w ? y - 1 : y + n - 1, 4, 1)
        }
      } else {
        b.d('#3d9c8d', x, y, w + 2, h + 2)
        b.d(mint, x, y, w + 2, h ? h + 2 : 1)
      }
    }
    if (it.filled > 0 && it.filled < it.length) spot(it, b, left, top)
  },
}

// The head of the signal, brighter than what follows.
function spot(it, b, left, top) {
  let rest = it.filled
  for (const [x0, y0, x1, y1] of it.cut) {
    const long = Math.abs(x1 - x0) + Math.abs(y1 - y0)
    if (rest > long) {
      rest -= long
      continue
    }
    const u = left + x0 + ((x1 - x0) * rest) / long
    const v = top + y0 + ((y1 - y0) * rest) / long
    b.d(mint, u - 2, v - 2, 6, 6)
    b.d('#eafff6', u - 1, v - 1, 4, 4)
    return
  }
}

/**
 * Shows where a signal goes: a cable, pipe or rope along the back wall, from its
 * letter over the points of `path`, that fills with light while the signal is on.
 *
 * - `path` squares counted from the letter, right and down, with
 *   only level and upright stretches between them: `[[5, 0], [5, -3]]`
 * - `when` the signals it waits for
 * - `style` 'cable', 'pipe', 'rope'
 *
 * @param {any} options
 */
export function wire({ path, when, style = 'cable', ...more }) {
  const pad = 8
  const points = [[0, 0], ...path]
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)]
  const w = (Math.max(...xs) - x0) * size + 2 * pad
  const h = (Math.max(...ys) - y0) * size + 2 * pad
  const at = points.map(([x, y]) => [pad + (x - x0) * size - 1, pad + (y - y0) * size - 1])
  const cut = at.slice(1).map(([x, y], n) => [...at[n], x, y])
  const length = cut.reduce((sum, [a, b, c, d]) => sum + Math.abs(c - a) + Math.abs(d - b), 0)
  return {
    kind: wireKind,
    when,
    style,
    cut,
    length,
    free: true,
    draw: sheet(w, h, (b) => wireLooks[style](b, cut)),
    ...more,
    w,
    h,
    dx: (more.dx ?? 0) + x0 * size + w / 2 - pad,
    dy: (more.dy ?? 0) - size / 2 + y0 * size + h - pad,
  }
}
