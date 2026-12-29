import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { brass, iron, wood } from '../../kit/parts/rides/art.js'
import { notches, tones } from '../look/stones.js'

// The ledger beside the door: strips of wax that a needle writes on. It begins when the door hears a bell, and
// each stone that answers the bell leaves a dent, as far along as it was late. Under a pin the dent is right.
// So the place where the bell was set down is what is written here.
const R = Math.round
// Pixels of wax for a second, seconds it writes, and how far beside its pin a dent may be.
const [pace, lasts, near] = [40, 3.6, 0.2]
const long = pace * lasts
const deep = 24
// How high each pin stands in the wax: the bell on the ground, and the voices as high as they sound.
const heights = { bell: 0, low: 5, middle: 10, high: 16 }

const board = still(long + 24, deep + 10, (b, w, h) => {
  const { d } = b
  d(ink, 0, 0, w, h)
  d(wood.dark, 1, 1, w - 2, h - 2)
  d(wood.light, 1, 1, w - 2, 1)
  d(wood.deep, 1, h - 3, w - 2, 2)
  d(ink, 10, 4, long + 4, deep + 2)
  // Wax, a little darker where it has been smoothed over most often.
  d('#8a7a86', 11, 5, long + 2, deep)
  for (let y = 0; y < deep; y += 2)
    for (let x = 0; x < long + 2; x += 4)
      if (b.rnd() < 0.3) d(b.rnd() < 0.5 ? '#94848f' : '#7c6d7b', 11 + x, 5 + y, 4, 1)
  d('#b5a3ab', 11, 5, long + 2, 1)
  d('#5e5063', 11, 4 + deep, long + 2, 1)
  for (const x of [4, w - 7]) {
    d(ink, x, h / 2 - 2, 4, 4)
    d(brass.light, x + 1, h / 2 - 1, 2, 2)
  }
})

const kind = {
  layer: -3,
  start(it) {
    it.began = null
    it.dents = []
    it.last = []
    it.bell = null
  },
  /** What the ear at the door has heard. */
  told(it, w, call) {
    if (w.kept(it)) return
    if (call.by?.what === 'hand-bell') {
      if (it.began !== null) return
      it.began = w.time
      it.bell = call.by
      it.last = it.dents
      it.dents = []
      return
    }
    // Only what this bell has woken, and of each voice the first.
    if (it.began === null || call.from !== it.bell || !(call.voice in heights)) return
    if (it.dents.some((one) => one.voice === call.voice)) return
    const at = w.time - it.began
    const fits = Math.abs((it.pins[call.voice] ?? -9) - at) < near
    it.dents.push({ voice: call.voice, at, fits })
    w.noise(fits ? 'ratchet' : 'tick', it.x, it.y, { note: fits ? 3 : 0 })
  },
  step(it, w) {
    if (it.began === null || w.time - it.began < lasts) return
    it.began = null
    // A voice that has no pin must not be heard at all.
    const wanted = Object.keys(it.pins)
    if (it.dents.length === wanted.length && it.dents.every((one) => one.fits)) done(w, it)
  },
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: 50 }),
  paint(it, b, w) {
    board(b.ctx, it.x, it.y)
    const x = R(it.x - long / 2)
    const foot = it.y - 7
    const home = w.kept(it)
    const now = it.began === null ? null : w.time - it.began
    // Warm wax keeps the last impression. Wiping it for another
    // attempt exposes the faint old cuts beneath the moving needle.
    if (!home) for (const {at,voice} of it.last) {
      b.d('#655364',x+R(at*pace),foot-heights[voice]-2,1,5)
    }
    if (it.shown || home || it.land.kept.sawWatch)
      for (const [voice, at] of [['bell', 0], ...Object.entries(it.pins)]) pin(voice, at)
    else {
      // Three pins that nobody has set wait in the corner.
      for (let n = 0; n < 3; n++) needle(b, x + 4 + n * 5, foot - 2, brass.dark)
    }
    if (it.dents.length || now !== null) dent(b, x, foot, null, true)
    for (const { voice, at, fits } of it.dents) dent(b, x + R(at * pace), foot, voice, fits || home)
    if (now !== null) {
      const u = x + R(Math.min(lasts, now) * pace)
      b.d(ink, u - 1, it.y - deep - 14, 3, deep + 8)
      b.d(iron.light, u, it.y - deep - 13, 1, deep + 6)
      b.d(ink, u - 4, it.y - deep - 17, 9, 5)
      b.d(brass.face, u - 3, it.y - deep - 16, 7, 3)
      b.d(brass.light, u - 3, it.y - deep - 16, 7, 1)
    }
    emit(b.ctx, it.x, it.y - 16, 70, 0xffcc87, home ? 0.55 : 0.3)

    function pin(voice, at) {
      const u = x + R(at * pace)
      const hit =
        home || voice === 'bell'
          ? !!it.dents.length || home
          : it.dents.some((one) => one.voice === voice && one.fits)
      const y = foot - heights[voice] - (hit ? 0 : 2)
      needle(b, u, y, hit ? brass.light : brass.face)
      // The bell on the first, the notches of the stones on the others.
      if (voice === 'bell') {
        b.d(ink, u - 1, y - 11, 5, 5)
        b.d(brass.light, u, y - 10, 3, 3)
        b.d(brass.light, u - 1, y - 7, 5, 1)
      } else for (let k = 0; k < notches[voice]; k++) b.d(ink, u + 4 + 2 * k, y - 5, 1, 4)
      if (hit) emit(b.ctx, u, y - 3, 16, 0xffcc87, 0.8)
    }
  },
}

function needle(b, x, y, tone) {
  b.d(ink, x - 1, y - 6, 3, 7)
  b.d(tone, x, y - 5, 1, 5)
  b.d(ink, x - 2, y - 7, 5, 3)
  b.d(tone, x - 1, y - 6, 3, 1)
}

// A dent goes through the whole strip, so that one sees how far beside the pin it is.
function dent(b, x, foot, voice, fits) {
  b.d('#4a3d52', x - 1, foot - 17, 2, 19)
  b.d('#b5a3ab', x + 1, foot - 17, 1, 19)
  if (voice) b.d(tones[voice][fits ? 'lit' : 'dull'][2], x - 2, foot, 5, 3)
}

/**
 * A strip and what is asked of it. `pins` says after how many seconds each voice has to come; a voice that is
 * not named has to be silent. `shown`: the pins are in the wax. Without that nobody has set them yet.
 * @param {{ pins: Record<string, number>, sets: string, shown?: boolean, [more: string]: any }} options
 */
export const strip = (options) => ({ kind, w: long + 24, h: deep + 10, free: true, ...options })

// The ear of the door: a shell of brass on a pipe that runs into the wall. What reaches it is written.
const shell = still(20, 26, ({ d, disk }) => {
  d(ink, 8, 12, 5, 14)
  d(brass.dark, 9, 12, 3, 13)
  disk(ink, 10, 9, 9, 9)
  disk(brass.dark, 10, 9, 8, 8)
  disk(brass.face, 9, 8, 7, 6)
  disk(brass.light, 8, 7, 5, 4)
  disk(ink, 10, 9, 4, 4)
  disk('#372946', 10, 9, 3, 3)
})
const listens = {
  layer: -3,
  start: (it) => (it.at = -9),
  hear(it, w, call) {
    if (call.by?.what !== 'hand-bell' && !call.voice) return
    it.at = w.time
    it.rows ??= it.land.things.filter((one) => one.pins)
    for (const row of it.rows) kind.told(row, w, call)
  },
  paint(it, b, w) {
    shell(b.ctx, it.x, it.y - 20)
    const past = w.time - it.at
    if (past < 0.3) b.disk('#fff3bb', it.x, it.y - 37, past < 0.15 ? 3 : 2)
  },
}
/** Hears for all strips of its land, where it is and not where they are. */
export const doorEar = (options) => ({ kind: listens, w: 16, h: 64, free: true, ...options })
