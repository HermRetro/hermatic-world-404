import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { chain, iron } from '../../kit/parts/rides/art.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { stone as drawing, tones } from '../look/stones.js'
import { lay } from './cushion.js'
import { linger } from './linger.js'
import { bounce, hitBy } from './struck.js'
import { isBell, ranges, sing, voices, waveOf } from './voices.js'

// The stones. Struck, or reached by a ring of its own voice, a stone rings from its own place: light runs
// from its foot to its tip in a third of a second and sinks. For four seconds it is spent, and one sees it
// fill up again from the foot.
const [sweep, sinks, filling, rested] = [0.35, 1.3, 1.5, 4]
const leaned = 2.4
const R = Math.round

/** Whether it has filled up again and would ring now. */
export const ready = (it, w) => w.time - it.rang >= rested

// The lit stone up to a height, for the light rises from the foot.
function rising(ctx, image, x, y, w, h, share) {
  const tall = Math.round((h + 4) * share)
  if (tall < 1) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - w, y - tall, 2 * w, tall)
  ctx.clip()
  image(ctx, x, y)
  ctx.restore()
}

function body(it, { ctx }, share, full) {
  const { dull, lit, spent } = drawing(it.voice, it.size)
  if (full < 1) spent(ctx, it.x, it.y)
  if (full === 1) dull(ctx, it.x, it.y)
  else rising(ctx, dull, it.x, it.y, it.w, it.h, full)
  rising(ctx, lit, it.x, it.y, it.w, it.h, share)
}

// How many pixels its tip is out of true, and to which side.
function leanOf(it, w) {
  const u = it.leans ? (w.time - it.leans.from) / leaned : 1
  return u < 1 ? it.leans.way * R(3 * Math.sin(u * Math.PI)) : 0
}

// Its foot stays where it is: the higher a piece of it, the farther it goes along.
function leaning(it, { ctx }, lean, draw) {
  const pieces = Math.abs(lean) + 1
  for (let n = 0; n < pieces; n++) {
    const [low, high] = [n, n + 1].map((k) => R(((it.h + 4) * k) / pieces))
    ctx.save()
    ctx.translate(Math.sign(lean) * n, 0)
    ctx.beginPath()
    ctx.rect(it.x - it.w, it.y - high, 2 * it.w, high - low + (n ? 0 : 4))
    ctx.clip()
    draw()
    ctx.restore()
  }
}

// How far up it shines, 0 to 1, and how far it has filled up again.
function lightOf(it, w) {
  const past = w.time - it.rang
  if (past < sweep) return past / sweep
  return Math.max(0, 1 - (past - sweep) / sinks)
}
const fillOf = (it, w) => Math.max(0, Math.min(1, (w.time - it.rang - filling) / (rested - filling)))

/**
 * Rings a stone. `after` is the call it answers. One that is spent or lies under felt only knocks; false then.
 */
export function strike(it, w, after = null) {
  if (it.has || !ready(it, w)) {
    if (!after) w.noise(it.has ? 'cloth' : 'stone-tap', it.x, it.y - 12)
    return false
  }
  it.rang = w.time
  sing(it, w, { range: ranges[it.size], after })
  return true
}

function chips(it, w) {
  const colors = tones[it.voice].lit.slice(1)
  w.puff({
    x: it.x,
    y: it.y - it.h * 0.7,
    vy: -30,
    spread: 50,
    wide: it.w / 4,
    count: 5,
    gravity: 220,
    colors,
  })
}

/** A load that sings has come to lie against a stone: they knock together, and the stone rings with it. */
export function knock(load, w) {
  for (const it of load.land.things) {
    if (it.kind !== kind || Math.abs(it.x - load.x) > (it.w + load.w) / 2 + 3) continue
    if (load.y > it.y - it.h && load.y < it.y + 20 && strike(it, w)) chips(it, w)
  }
}

function tap(it,w,h,tool) {
  if (!strike(it,w)) return 'locked'
  chips(it,w)
  if (tool === 'fork') {
    const {voice} = it
    const {note, pitch} = voices[voice]
    w.gear.tools.pocket.tune(it.x, it.y - it.h/2, note, {voice, pitch, sound:'crystal',...waveOf({voice, name:'chime'})})
  }
  return 'operate'
}

export const kind = {
  tunes: true,
  touchedBy: {bobbin: tap, key: tap, fork: tap},
  acceptsTool: (it,w) => !it.has && ready(it,w),
  layer: -2,
  reach: 14,
  start(it, w) {
    it.rang = it.tide = -99
    it.has = it.answered = null
    it.roof = it.slung ? (surfaceFrom(w, it.x, it.y - it.h - 8, 400, -1) ?? it.y - it.h - 60) : null
  },
  // Only the nearer edge of the stone offers the cushion. The felt itself
  // can sit higher than she can reach.
  fast: true,
  prompt: (it) => (it.has ? 'Lift' : 'Strike'),
  // With a stone that sings on her head she knocks one against the other. Everything else is thrown at it.
  // Felt is laid on it, and then it is dumb and deaf.
  wants: (it, w, load) => (it.has ? null : load.voice ? 'Strike' : load.soft ? 'Lay' : null),
  seat: (it) => [it.x, it.y - it.h + 3],
  use(it, w) {
    if (w.carried?.soft) return lay(it, w, w.carried)
    if (it.has && !w.carried) return w.gear.tools.carry.lift(it.has)
    if (strike(it, w)) chips(it, w)
    if (w.carried?.voice) w.carried.kind.sound(w.carried, w)
    else linger(w)
    return 'operate'
  },
  hear(it, w, call) {
    // The one tone that is in none of them, see chin.js: for a moment they all lean towards whoever has it.
    if (call.name === 'hum') it.leans = { from: w.time, way: Math.sign(call.x - it.x) }
    if (call.voice !== it.voice && !isBell(call)) return
    // One sound wakes it once, by whatever ways it comes back. Else it is spent when it is wanted.
    const [first] = call.through
    if (first === it.answered && call.by !== first && w.time - it.rang < 9) return
    if (strike(it, w, call)) it.answered = first
  },
  step(it, w) {
    const load = hitBy(it, w)
    if (!load || w.time - (it.hit ?? -9) < 0.5) return
    it.hit = w.time
    if (load.soft) return void (it.has || lay(it, w, load))
    if (strike(it, w)) chips(it, w)
    load.kind.sound?.(load, w)
    bounce(load, it)
  },
  light: (it, w) => ({ x: it.x, y: it.y - it.h / 2, radius: it.radius * (0.7 + 0.3 * lightOf(it, w)) }),
  paint: (it, b, w) => it.wet || kind.show(it, b, w),
  // Under water it is drawn after the water, or one would not find it.
  over: (it, b, w) => it.wet && kind.show(it, b, w),
  show(it, b, w) {
    if (it.slung) sling(it, b)
    const [share, full] = [lightOf(it, w), fillOf(it, w)]
    const lean = leanOf(it, w)
    if (lean) leaning(it, b, lean, () => body(it, b, share, full))
    else body(it, b, share, full)
    if (it.wet && w.time-it.tide < 0.5) {
      b.d('#ffffff',it.x - 6,it.y - it.h + 4,12, 3)
      emit(b.ctx,it.x,it.y - it.h,32,0xd8fbff,0.9)
    }
    const sung = w.on(null, 'mines/heart') ? 0.25 : 0
    const rest = 0.2 + 0.35 * full + sung
    emit(b.ctx, it.x, it.y - it.h / 2, it.radius, tones[it.voice].glow, rest + 0.75 * share)
  },
}

// It hangs in a cradle of iron, on two chains.
export function sling({ x, y, w, h, roof }, b) {
  for (const side of [-1, 1]) {
    chain(b, x + side * (w / 2 + 3), roof - 3, y + 2)
    b.d(ink, x + side * (w / 2 + 3) - 4, roof - 4, 9, 6)
    b.d(iron.dark, x + side * (w / 2 + 3) - 3, roof - 3, 7, 4)
  }
  b.d(ink, x - w / 2 - 6, y - 1, w + 13, 7)
  b.d(iron.dark, x - w / 2 - 5, y, w + 11, 5)
  b.d(iron.face, x - w / 2 - 5, y, w + 11, 3)
  b.d(iron.light, x - w / 2 - 5, y, w + 11, 1)
  b.d(iron.deep, x - w / 2 - 5, y - h * 0.4, w + 11, 2)
}

/**
 * `voice` low, middle or high; `size` 0 great, 1 middle, 2 small. `slung`: it hangs from the roof on chains.
 * `wet`: it stands under water. With a felt cushion on it, `it.has`, it neither hears nor rings.
 * @param {{ voice: string, size?: number, slung?: boolean, wet?: boolean, radius?: number, [more: string]: any }} options
 */
export const stone = ({ voice, size = 0, ...more }) => {
  const { w, h } = drawing(voice, size)
  return { kind, voice, size, w, h, radius: [84, 62, 36][size], ...more }
}
