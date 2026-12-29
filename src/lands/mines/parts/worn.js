import { emit } from '../../../lighting/lights.js'
import { act } from '../../kit/stance.js'
import { face } from '../look/face.js'
import { linger } from './linger.js'
import { isBell, isFoot } from './voices.js'

// The two faces in the rock. What a face hears it says again, as many seconds later as there are grooves in
// its lower lip, and as far as the largest stone carries. Meanwhile a drop runs along the lip, from groove to
// groove, one a second.
const [range, most, speaks] = [480, 3, 0.7]
// It only listens to its own hall, and not to feet.
const storey = 12 * 16
const R = Math.round

const kind = {
  layer: -6,
  reach: 4,
  start(it) {
    it.waits = []
    it.spoke = it.heard = -99
  },
  prompt: (it,w) => Math.abs(w.hero.x - it.x) <= 29 ? 'Shout' : null,
  // Whatever stands before it comes first.
  first: () => -20,
  use(it, w, h) {
    act(h, 'tilt')
    w.call('shout', h.x, h.y - 28, h, 256, { sound: 'voice', pitch: 1.4 })
    linger(w)
    return 'operate'
  },
  hear(it, w, call) {
    if (isFoot(call) || Math.abs(call.y - it.y) > storey || it.waits.length >= most) return
    if (!call.voice && !isBell(call) && call.name !== 'shout' && call.name !== 'knock') return
    it.heard = w.time
    it.waits.push({ call, at: w.time + it.grooves })
  },
  step(it, w) {
    while (it.waits[0] && w.time >= it.waits[0].at) say(it, w, it.waits.shift().call)
  },
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: it.h * 0.7 }),
  paint(it, b, w) {
    // Its lower half moves by one pixel, about as often as somebody asleep breathes, and opens when it speaks.
    const breath = w.reduced ? 0 : R(0.5 + 0.5 * Math.sin(w.time * 0.9))
    const speaking = w.time - it.spoke < speaks
    const down = speaking ? R(it.h * 0.045) : breath
    const lip = R(it.h * it.parting)
    const { ctx } = b
    const part = (from, to, by) => {
      ctx.save()
      ctx.beginPath()
      ctx.rect(it.x - it.w, it.y - it.h + from, 2 * it.w, to - from)
      ctx.clip()
      it.face(ctx, it.x, it.y + by)
      ctx.restore()
    }
    part(0, lip, 0)
    if (speaking) b.d('#05070f', it.x - R(it.w * 0.3), it.y - it.h + lip, R(it.w * 0.6), down)
    part(lip, it.h + 2, down)
    if (it.waits.length) drop(it, b, w, it.y - it.h + lip + down)
    emit(ctx, it.x - it.w * 0.2, it.y - it.h * 0.62, it.h * 0.85, 0x8d86c8, speaking ? 0.95 : 0.5)
  },
}

/** Says something at once. `call` is what it repeats: its name is `echo`, voice and note stay. */
export function say(it, w, call) {
  const { voice, note, sound, pitch, name } = call
  it.spoke = w.time
  // A bell stays a bell, or the stones would not know it.
  w.call(name === 'bell' ? 'bell' : 'echo', it.x, it.y - it.h * 0.25, it, range, {
    voice,
    note,
    pitch,
    sound: sound ?? name,
    after: call,
  })
  w.puff({
    x: it.x,
    y: it.y - it.h * 0.2,
    vy: -8,
    spread: 26,
    wide: it.w / 4,
    count: 6,
    colors: ['#8d86a8'],
  })
}

// The drop on the lip: the grooves behind it are wet, those before it are not.
function drop(it, b, w, y) {
  const { grooves } = it
  const past = grooves - (it.waits[0].at - w.time)
  const gone = Math.floor(past)
  const wide = it.w * it.comb
  // A different colour and number of cuts for each queued echo. The two
  // grooves give a very literal two-second head start across the room.
  for (const [i, one] of it.waits.entries()) {
    if (!one.call.voice) continue
    const {voice} = one.call
    const cuts = {low:1, middle:2, high:3}[voice]
    const hue = {low:'#d9b8f2', middle:'#7fdbe6', high:'#f3bcd6'}[voice]
    for (let k=0; k<cuts; k++)
      b.d(hue, it.x - 12 + i*10 + k*2, y-3, 1, 3)
  }
  const placeOf = (n) => R(it.x - wide / 2 + (wide * n) / (grooves - 1)) + 1
  for (let n = 0; n <= Math.min(gone, grooves - 1); n++) b.d('#7fdbe6', placeOf(n) - 1, y + 2, 2, 3)
  // It gathers for most of the second and then falls.
  const u = past - gone
  const x = placeOf(Math.min(gone, grooves - 1))
  const fall = u < 0.6 ? 0 : (u - 0.6) ** 2 * 6
  const size = u < 0.6 ? 1 + R(2 * (u / 0.6)) : 3
  const v = w.reduced ? y + 4 : R(y + 4 + fall * (it.y - y - 6))
  b.d('#4fb8c9', x - 1, v, size, size + 1)
  b.d('#d8fbff', x - 1, v, 1, 1)
}

/** The Old Mouth. It has far too many grooves in its lip. */
export const old = (options) => ({
  kind,
  face: face(104, 82, 13),
  grooves: 13,
  parting: 0.79,
  comb: 0.5,
  w: 104,
  h: 82,
  ...options,
})
/** The one that says everything twice, two seconds later. */
export const second = (options) => ({
  kind,
  face: face(108, 142, 2),
  grooves: 2,
  parting: 0.79,
  comb: 0.2,
  w: 108,
  h: 142,
  ...options,
})
