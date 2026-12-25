import { drawHourglass, tall, wide } from '../look/hourglass.js'
import { drawPointer } from '../look/pointer.js'

// How the Arrow falls asleep. The mouse has a tune of its own; whoever plays it near either of them makes both
// drowsy. The Arrow goes on to the next place where it can hang, sags, and is an hourglass one can stand on.
const lullaby = 'tune:lullaby'
const rests = [62, 96, 131].map((col) => -2640 + col * 16 + 8)
const low = 80
const sinking = 60
const rising = 130
// So long it sleeps halfway, a mouse in its corner, and so long it stays drowsy with no place to hang.
const night = 120
const nap = 15
const drowsy = 30
const swaying = 2.6
const turning = 0.5

const large = (it) => !!it.held?.rests
const over = (it) => ({
  left: Math.round(it.x) - wide / 2,
  right: Math.round(it.x) + wide / 2,
  top: Math.round(it.y + it.sag),
  bottom: Math.round(it.y + it.sag) + tall,
})
const meets = (box, one, half, high) =>
  one.x + half > box.left && one.x - half < box.right && one.y > box.top + 1 && one.y - high < box.bottom

/** Something was played near one of the two. */
export function listens(it, w, name) {
  if (!name.startsWith('tune:')) return
  if (name !== lullaby) {
    if (it.doze === 'hangs' || it.doze === 'naps') wake(it, w)
    else if (it.doze === 'nods') it.doze = null
    it.sways = w.time
  } else if (!it.doze && it.held !== w.hero) {
    it.doze = 'nods'
    it.dozed = w.time
  }
}

function wake(it, w) {
  it.solid = false
  it.doze = it.sag ? 'wakes' : null
  it.dozed = w.time
  w.noise('hull', it.x, it.y, { note: 5, volume: 0.4 })
}

/** Where on its way from `x` to `to` it stays hanging, or null. */
export const halt = (it, w, x, to) =>
  it.doze === 'nods' && it.held !== w.hero
    ? (rests.find((one) => one !== x && (one - x) * (one - to) <= 0) ?? null)
    : null

export function hang(it, w) {
  it.doze = 'hangs'
  it.dozed = w.time
  w.noise('hull', it.x, it.y, { note: -7, volume: 0.4 })
}

// A large thing it holds goes down and up with it, and whoever stands there too.
function sink(it, w, to, dt) {
  const { held, grip } = it
  const far = (to > it.sag ? sinking : rising) * dt
  const sag = to > it.sag ? Math.min(to, it.sag + far) : Math.max(to, it.sag - far)
  if (large(it) && !w.glide(held, it.x + grip.x, it.y + sag + grip.y)) return false
  it.sag = sag
  return sag === to
}

/** One step of it. True as long as the mouse sleeps and nothing goes on. `still` is a mouse that only waits. */
export function dozes(it, w, dt, still) {
  if (!it.doze) return false
  const long = w.time - it.dozed
  if (it.doze === 'nods') {
    if (still) {
      it.doze = 'naps'
      it.dozed = w.time
    } else if (long > drowsy) it.doze = null
    return false
  }
  if (it.doze === 'naps') {
    if (long > nap) it.doze = null
    return true
  }
  if (it.doze === 'wakes') {
    if (sink(it, w, 0, dt)) it.doze = null
    return true
  }
  const down = sink(it, w, low, dt)
  // It gets hard only once nobody is inside it.
  if (!it.solid && down && !large(it) && !meets(over(it), w.hero, 9, 36)) {
    it.solid = true
    w.call('thud', it.x, it.y + it.sag, it, 260)
    w.puff({
      x: it.x - wide / 2,
      y: it.y + it.sag,
      wide,
      count: 9,
      spread: 12,
      vy: -9,
      colors: ['#a9a2c0', '#f7f7ea'],
    })
  }
  // It does not go away from under her feet by itself.
  const { ground } = w.hero
  if (long > night && ground !== it && !(ground && ground === it.held)) wake(it, w)
  return true
}

export const firm = (it) => (it.solid ? over(it) : null)

/** How far it swings to a tune that is not its own. */
export const sway = (it, w) => {
  const u = (w.time - it.sways) / swaying
  return u < 1 && !w.reduced ? Math.sin(u * Math.PI * 4) * (1 - u) * 6 : 0
}

/** Draws it as long as it is anything but an arrow. */
export function asleep(it, b, w, t) {
  if (it.doze !== 'hangs' && it.doze !== 'wakes') return false
  const since = w.time - it.dozed
  const hangs = it.doze === 'hangs'
  const y = it.y + it.sag
  // It turns once and is the other thing.
  const u = w.reduced ? 1 : Math.min(1, since / turning)
  if (hangs ? u < 0.5 : u > 0.5) drawPointer(b, it.x, y, { turn: hangs ? u / 2 : (1 - u) / 2 })
  else
    drawHourglass(b, it.x, y, {
      run: hangs ? Math.min(1, since / night) : 1,
      falls: hangs && since < night && !w.reduced,
      narrow: Math.max(0.1, Math.abs(2 * u - 1)),
      t,
    })
  return true
}
