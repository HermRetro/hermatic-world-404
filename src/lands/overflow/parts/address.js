import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { span } from '../../kit/parts/movers/machinery.js'
import { backbone, paintKey, socket, tooth } from '../look/comb.js'
import { drawLetter, heightOf, highOf, slip, turn, wide, wordOf } from './words.js'

// The lock of the Address: a gap for a row of words, and over it a comb. Each of its teeth hangs down as far
// as the letter below it allows. Tall letters want a short tooth, low ones a long one, a gap the longest, and
// the dot of an i has a hollow one of its own. After every word the comb comes down and feels for it.
const sentence = 'nobody is home'
const slots = sentence.length
const ink = '#0e1530'
const R = Math.round

// So far a tooth reaches below the backbone.
const long = { tall: 16, low: 48, dot: 48, gap: 80 }
export const teeth = [...sentence].map(heightOf)
// So high the comb hangs over the place where it would close, after nought, one and two words that fit.
const rests = [104, 88, 72]
const away = 136
const setting = 0.11
const wiping = 0.05
const feeling = 0.085
const down = 190

/**
 * What the comb finds in a row of words: `fits` is how many teeth from the left agree with it, `stops` how far
 * above its place the comb is held up by a letter that is too tall.
 */
export function feel(text) {
  const heights = [...text].map(heightOf)
  let fits = heights.findIndex((height, n) => height !== teeth[n])
  if (fits < 0) fits = heights.length
  let stops = 0
  for (const [n, height] of heights.entries()) {
    const ball = height === 'dot' && teeth[n] !== 'dot' ? 14 : 0
    stops = Math.max(stops, long[teeth[n]] + ball + highOf(text[n]) - 80)
  }
  return { fits, stops }
}
/** How many of its words the comb has let pass. */
const passed = (text) => {
  const { fits } = feel(text)
  let count = 0
  for (let n = 1; n <= text.length; n++) if ((n === text.length || text[n] === ' ') && n <= fits) count++
  return count
}
/** The row with one more word, or null when there is no room for it. */
export function longer(text, word) {
  const next = text ? text + ' ' + word : word
  return next.length > slots ? null : next
}

const leftOf = (it) => R(it.x) - it.w / 2
const middle = (it, n) => leftOf(it) + wide * (n + 0.5)
const comb = (it) => R(it.y) - 80 - R(it.lift)
const restOf = (it, w) => (w.kept(it) ? away : (rests[passed(it.text)] ?? rests[2]))

function begin(it, phase, wait = 0) {
  it.phase = phase
  it.wait = wait
  it.felt = 0
}

function change(it, w, text) {
  it.text = it.land.kept.address = text
  w.save()
}

/** What the two keys do. Says whether anything has come of it. */
function press(it, w, does) {
  if (w.kept(it) || it.phase !== 'rest') return false
  if (does === 'enter') {
    const text = longer(it.text, wordOf(it.land))
    if (!text) {
      it.full = 0.6
      return false
    }
    change(it, w, text)
    begin(it, 'write')
    // Long enough to see how far it gets.
    w.glance(it.x, R(it.y) - 90, 2.1 + setting * wordOf(it.land).length + feeling * feel(text).fits)
  } else {
    if (!it.text) return false
    change(it, w, it.text.split(' ').slice(0, -1).join(' '))
    begin(it, 'wipe')
    w.glance(it.x, R(it.y) - 90, 0.9)
  }
  return true
}

function spark(it, w, n) {
  const [x, y] = [middle(it, n), comb(it) + long[teeth[n]]]
  w.call('clank', x, y, it, 300)
  w.noise('snap', x, y)
  w.puff({ x, y, spread: 90, count: 14, vy: -30, colors: ['#fff3bb', '#ffcc87', '#f7f7ea'] })
  it.jolt = 0.3
}

const phases = {
  rest() {},
  write(it, w) {
    const letter = it.text[it.shown]
    if (letter !== ' ') w.noise('typewriter', middle(it, it.shown), it.y - wide, { note: it.shown % 5 })
    it.born[it.shown++] = w.time
    it.wait = w.reduced || letter === ' ' ? 0 : setting
    if (it.shown === it.text.length) {
      begin(it, 'down', 0.35)
      w.noise('chain', it.x, comb(it))
    }
  },
  wipe(it, w) {
    if (it.shown > it.text.length) {
      it.shown--
      it.wait = w.reduced ? 0 : wiping
      const x = middle(it, it.shown)
      w.puff({
        x,
        y: it.y - 16,
        wide: 12,
        tall: 12,
        spread: 16,
        count: 4,
        colors: ['#4f7fd0', '#6f86ad'],
      })
      if (it.shown === it.text.length) w.noise('rustle', x, it.y)
      return
    }
    it.lit = Math.min(it.lit, it.text.length)
    begin(it, 'up')
  },
  down(it, w, dt) {
    const { stops } = feel(it.text)
    it.lift = w.reduced ? stops : Math.max(stops, it.lift - down * dt)
    if (it.lift > stops) return
    w.call('thud', it.x, it.y - 80, it, 320)
    it.jolt = 0.12
    begin(it, 'feel', 0.2)
  },
  // Tooth for tooth from the left, up to the first that does not find what it is made for.
  feel(it, w) {
    const { fits } = feel(it.text)
    if (it.felt < fits) {
      it.felt++
      it.lit = Math.max(it.lit, it.felt)
      it.wait = w.reduced ? 0.02 : feeling
      w.noise('glass-note', middle(it, it.felt - 1), comb(it), {
        note: it.felt - 1,
        pitch: 0.125,
        volume: 0.5,
      })
      return
    }
    if (it.felt === slots) {
      w.call('gears', it.x, comb(it), it, 400)
      begin(it, 'open', 0.9)
      return
    }
    if (fits < it.text.length) spark(it, w, fits)
    else w.noise('settle', it.x, comb(it))
    // What has been let pass so far keeps its lamps.
    begin(it, 'up', fits < it.text.length ? 0.5 : 0.25)
  },
  up(it, w, dt) {
    const rest = restOf(it, w)
    if (it.lit > ends(it.text)) it.lit = ends(it.text)
    const step = (it.shown === slots ? 60 : 120) * dt
    it.lift = w.reduced
      ? rest
      : it.lift < rest
        ? Math.min(rest, it.lift + step)
        : Math.max(rest, it.lift - step)
    if (it.lift === rest) begin(it, 'rest')
  },
  open(it, w) {
    done(w, it, { y: it.y - 100 })
    w.noise('heave', it.x, comb(it))
    w.glance(leftOf(it) - 90, it.y - 64, 2.2)
    begin(it, 'up')
  },
}
/** Up to which letter the words that have been let pass reach. */
const ends = (text) => {
  const count = passed(text)
  return count ? text.split(' ').slice(0, count).join(' ').length : 0
}

const lock = {
  always: true,
  layer: -2,
  steps: 'stone',
  start(it, w) {
    it.text = w.kept(it) ? sentence : (it.land.kept.address ?? '')
    it.shown = it.text.length
    it.born = [...it.text].map(() => -9)
    it.lit = w.kept(it) ? slots : ends(it.text)
    it.lift = restOf(it, w)
    it.lamp = -9
    it.jolt = it.full = 0
    begin(it, 'rest')
  },
  box: (it) => {
    const all = []
    for (let n = 0; n < it.shown; n++) {
      // While they go, the letters that are left are still the old ones.
      const high = it.heights?.[n] ?? 0
      if (!high) continue
      const left = leftOf(it) + n * wide
      all.push({ left, right: left + wide, top: R(it.y) - high, bottom: R(it.y) })
    }
    return all
  },
  step(it, w, dt) {
    // A row that grows shorter is still remembered until its last letter has gone.
    if (it.text.length >= it.shown && it.row !== it.text) {
      it.row = it.text
      it.heights = [...it.text].map(highOf)
    }
    it.jolt = Math.max(0, it.jolt - dt)
    it.full = Math.max(0, it.full - dt)
    it.wait -= dt
    if (it.wait <= 0) phases[it.phase](it, w, dt)
  },
  paint(it, b, w) {
    const [left, foot] = [leftOf(it), R(it.y)]
    const jolt = it.jolt > 0 && !w.reduced ? Math.sign(Math.sin(it.jolt * 60)) : 0
    const top = comb(it)
    for (let u = 0; u < it.w; u += 8) {
      b.d('#605878', left + u, foot - 30, 5, 1)
      b.d('#4a4668', left + u, foot - 1, 5, 1)
    }
    backbone(b, left + jolt, top, it.w, R(it.y) - it.h)
    for (const [n, height] of teeth.entries()) {
      const x = left + n * wide + wide / 2 + jolt
      tooth(b, x, top, long[height], height)
      // Raking light casts the negative of the teeth onto the empty track.
      if (w.time - it.lamp < 4 && n >= it.lit && height !== 'gap') {
        const y = foot - 80 + long[height]
        b.d('#7ea6e6', x - wide / 2 + 2, y, wide - 4, 2)
        b.d('#9cc0f2', x - wide / 2 + 2, y, 2, 7)
        b.d('#9cc0f2', x + wide / 2 - 4, y, 2, 7)
        if (height === 'dot') b.disk('#c4d3e4', x, y - 9, 5)
      }
      const on = n < it.lit
      socket(b, x, top - 7, on)
      if (on) emit(b.ctx, x, top - 7, 22, '#fff3bb', 0.35)
    }
    for (let n = 0; n < it.shown; n++) if (it.row?.[n] && it.row[n] !== ' ') letter(it, b, w, n)
    if (it.shown) {
      b.d(ink, left - 6, foot, it.shown * wide + 7, 5)
      b.d('#4f7fd0', left - 6, foot + 1, it.shown * wide + 6, 3)
      b.d('#9cc0f2', left - 6, foot + 1, it.shown * wide + 6, 1)
    }
    if (!w.kept(it)) caret(it, b, w, left + Math.min(slots, it.shown + (it.shown ? 1 : 0)) * wide, foot)
  },
}

function letter(it, b, w, n) {
  const [x, foot] = [leftOf(it) + n * wide, R(it.y)]
  const high = highOf(it.row[n])
  const u = w.reduced ? 1 : (w.time - it.born[n]) / 0.16
  b.ctx.globalAlpha = 0.72
  b.d('#1f2a50', x, foot - high, wide, high)
  b.ctx.globalAlpha = 1
  b.d('#a9bfd6', x, foot - high, wide, 1)
  b.d(u < 1 ? '#ffffff' : '#e4f0f5', x + 1, foot - high, wide - 2, u < 1 ? 2 : 1)
  if (heightOf(it.row[n]) === 'dot') b.disk(ink, x + 16, foot - high - 7, 7, 7)
  if (heightOf(it.row[n]) === 'dot') b.disk('#9cc0f2', x + 16, foot - high - 7, 6, 6)
  drawLetter(b, it.row[n], x + wide / 2, foot, u < 0.6 ? 'fresh' : w.kept(it) ? 'read' : 'blue')
}

// Where the next word would begin. It turns its head when there is no room for one.
function caret(it, b, w, x, foot) {
  const u = w.reduced ? 1 : 0.5 + 0.5 * Math.sin(w.time * 2 * Math.PI)
  const shake = it.full > 0 && !w.reduced ? R(2 * Math.sin(it.full * 40)) : 0
  b.ctx.globalAlpha = it.full > 0 ? 1 : 0.25 + 0.75 * Math.min(1, u * 1.6)
  b.d(ink, x - 2 + shake, foot - 35, 5, 38)
  b.d('#fff3d6', x - 1 + shake, foot - 34, 3, 36)
  b.d('#fff3d6', x - 4 + shake, foot - 34, 9, 2)
  b.d('#fff3d6', x - 4 + shake, foot, 9, 2)
  b.ctx.globalAlpha = 1
}

/** The gap and its comb. Its square is the one left of its middle, in the lowest row of the letters. */
export const address = ({ slot, ...more }) => ({
  kind: lock,
  h: slot * 16,
  free: true,
  ...more,
  ...span(slots * 2, more),
})

const key = {
  acceptsTool: (it, w, tool) =>
    !w.kept(it.lock) && (tool !== 'ink' || it.does === 'enter'),
  touchedBy: {
    bobbin: true,
    key: true,
    ink: turn,
    lens(it, w) {
      it.lock.lamp = w.time
      w.noise('lens-click', it.x, it.y)
      w.glance(it.lock.x, R(it.lock.y) - 90, 3)
      return 'operate'
    },
  },
  layer: -1,
  reach: 1,
  start(it) {
    it.lock = it.land.things.find((one) => one.name === it.of)
    it.down = 0
  },
  prompt: (it,w) => (w.kept(it.lock) ? null : 'Press'),
  use(it, w) {
    it.down = 1
    const came = press(it.lock, w, it.does)
    if (came) w.call('plate', it.x, it.y - 16, it, 180)
    else w.call('knock', it.x, it.y - 16, it, 120)
    return 'operate'
  },
  step(it, w, dt) {
    it.down = Math.max(0, it.down - dt * 5)
  },
  paint(it, b, w) {
    if (it.does === 'enter') slip(it, b, R(it.x), R(it.y) - 85)
    paintKey(b, it, { press: it.down > 0.3 ? 3 : 0, word: it.does === 'enter' ? wordOf(it.land) : '' })
  },
}
/** A key of the lock `of`: `does` 'enter' sets the word she has behind the others, 'back' takes the last away. */
export const keycap = ({ does, ...more }) => ({
  kind: key,
  does,
  w: does === 'enter' ? 40 : 28,
  h: 26,
  ...more,
})
