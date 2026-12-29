import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { done } from '../../kit/parts/finds/done.js'
import { notches, tones } from '../look/stones.js'
import { strike } from './stone.js'

// The ear of the heart. Four stones sing to it along the trestle, and it opens when all four voices reach it
// together. It asks which stone a ring came from, for the first and the last have the same voice. Only what a
// hand has struck counts: no bell and no tune.
const R = Math.round
const names = ['voice-1', 'voice-2', 'voice-3', 'voice-4']
const voices = ['low', 'middle', 'high', 'low']
// Seconds before and after the first voice in which the others have to arrive. A near miss gives more.
const [first, more, most] = [0.35, 0.1, 0.7]
// The facets lie one above the other over the ear; so long each stays lit.
const [left, top, apart] = [103, 33, 28]
const shines = 1.3
// All four are there: a held breath, then light in every crack, then the skin falls and it is a room.
const [breath, parting] = [0.9, 2.1]
// How the stones work together, in seconds after the farthest. Once a while they do it by themselves.
const rhythm = [0, 0.7, 1.1]
const rest = 120

const facetY = (it, n) => it.land.top + top * size + n * apart

const kind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.heard = [-99, -99, -99, -99]
    it.window = first
    it.tried = -99
    it.sungAt = null
    it.opened = w.meets(it)
    it.next = w.time + 20
    it.due = []
    it.land.state.parting = false
    it.stones = null
  },
  hear(it, w, call) {
    if (it.opened || it.sungAt !== null) return
    // The old tune has the rhythm of the work: the stones remember it, each in its turn, without a sound.
    if (call.name === 'tune:amethyst')
      it.due = [...rhythm, 1.8].map((after, n) => ({ at: w.time + after, n, hushed: true }))
    const n = names.indexOf(call.by?.name)
    if (n < 0 || !names.includes(call.through[0]?.name)) return
    it.heard[n] = w.time
    w.noise('glass-note', it.x, it.y, { note: [0, 2, 4, 1][n] })
    // Whoever stands and waits far down the trestle is shown where it went.
    const h = w.hero
    if (Math.abs(h.vx) < 40 && it.x - h.x > 230 && it.x - h.x < 520) w.glance(it.x - 120, h.y - 40, 1.2)
    judge(it, w)
  },
  step(it, w) {
    for (const one of it.due) if (!one.over && w.time >= one.at) play(it, w, one)
    it.due = it.due.filter((one) => !one.over)
    if (it.sungAt !== null) return part(it, w)
    it.opened = w.meets(it)
    if (!it.opened || w.time < it.next || !near(it, w)) return
    // It has sung once, and the mountain has not forgotten: far to near, every two minutes.
    it.next = w.time + rest
    it.due = rhythm.map((after, n) => ({ at: w.time + after, n }))
  },
  paint(it, b, w) {
    const x = it.land.left + left * size
    const all = it.sungAt !== null || it.opened
    for (const [n, voice] of voices.entries()) {
      const past = w.time - it.heard[n]
      const share = all ? 1 : Math.ceil(4 * Math.max(0, 1 - past / shines)) / 4
      const y = facetY(it, n)
      const { glow, lit } = tones[voice]
      // Four scratches on the lip of the same hollow. Notes that arrive
      // together line up. Late ones trail to the right until she retries.
      const lead = it.heard[0]
      if (!all && past < 7 && w.time - lead < 7 && Math.abs(it.heard[n] - lead) < 3.8) {
        const late = it.heard[n] - lead
        const shift = R(Math.max(-8, Math.min(8, late*8)))
        b.d('#100f24', x - 4, y+20, 23, 4)
        b.d('#827098', x + 7, y+19, 1, 6)
        b.d(Math.abs(late) <= it.window ? lit[4] : '#ed955e', x+6+shift, y+20, 3, 3)
      }
      if (!share) continue
      // It fills from its lower edge, and as it goes out it sinks again.
      const high = R(18 * share)
      b.d(lit[1], x + 1, y + 19 - high, 12, high)
      b.d(lit[2], x + 1, y + 19 - high, 4, high)
      b.d(lit[4], x + 1, y + 19 - high, 12, 1)
      for (let k = 0; k < notches[voice]; k++) b.d(ink, x + 4 + k * 3, y + 14, 1, 4)
      emit(b.ctx, x + 7, y + 10, 34, glow, 0.9 * share)
    }
    if (it.opened) return
    const last = Math.max(...it.heard)
    const ring = w.time - last
    // The hollow draws the sound in: one bright rim that runs to its middle.
    if (ring < 0.4) {
      const deep = R(20 * (1 - ring / 0.4))
      b.d('#d9b8f2', it.x - 8, it.y - 24 - deep, 2, 5)
      b.d('#d9b8f2', it.x - 8, it.y - 24 + deep, 2, 5)
      emit(b.ctx, it.x, it.y - 24, 40, 0xd9b8f2, 0.7 * (1 - ring / 0.4))
    }
    if (all) {
      const grows = Math.min(1, Math.max(0, w.time - it.sungAt - breath) / (parting - breath))
      emit(b.ctx, it.x + 30, it.y - 30, 60 + 130 * grows, 0xe8a2c8, 0.5 + 0.9 * grows)
    }
  },
}

const near = (it, w) => Math.abs(w.hero.x - it.x) < 1100 && Math.abs(w.hero.y - it.y) < 700
const stoneOf = (it, n) => {
  it.stones ??= names.map((name) => it.land.things.find((one) => one.name === name))
  return it.stones[n]
}

function play(it, w, one) {
  one.over = true
  const stone = stoneOf(it, one.n)
  if (!one.hushed) return void strike(stone, w)
  // Only light, which rises from the foot of the stone to its tip.
  const colors = tones[stone.voice].lit.slice(2)
  const { x, y } = stone
  w.puff({ x, y: y - 6, wide: stone.w / 2, vy: -90, count: 14, life: 0.7, size: 2, glow: true, colors })
}

// How many came with the first voice. With three of them it knows what she is after, and is more patient.
function judge(it, w) {
  const [lead] = it.heard
  const with_ = it.heard.filter((at) => Math.abs(at - lead) <= it.window).length
  if (with_ === 4) {
    it.sungAt = w.time
    it.land.state.parting = true
    w.noise('great-bell', it.x, it.y, { note: 0 })
    return
  }
  if (with_ === 3 && w.time - it.tried > 1.5 && w.time - lead < 1.5) {
    it.tried = w.time
    it.window = Math.min(most, it.window + more)
  }
}

function part(it, w) {
  const past = w.time - it.sungAt
  if (past > breath && !it.shaken) {
    it.shaken = true
    w.noise('rumble', it.x, it.y)
    if (!w.reduced) w.shake = 0.5
  }
  if (past < parting) return
  it.sungAt = null
  it.shaken = false
  it.opened = true
  it.next = w.time + rest
  done(w, it, { y: it.y - 30 })
  // The whole mountain sings: a chord from the heart, and every stone it reaches answers in its own voice.
  w.call('bell', it.x + 40, it.y - 40, it, 900, { sound: 'great-bell', note: 0 })
  const colors = ['#2a1f48', '#41306e', '#694aa0', '#d9b8f2']
  for (let n = 0; n < 3; n++)
    w.puff({
      x: it.x + 20 + n * 34,
      y: it.y - 40,
      wide: 22,
      tall: 40,
      count: 16,
      spread: 50,
      gravity: 380,
      size: 4,
      life: 1.1,
      colors,
    })
}

/** Sits in the hollow of the heart. Sets `heart`, for good. */
export const ear = (options) => ({
  kind,
  w: 32,
  h: 48,
  free: true,
  when: 'heart',
  sets: 'heart',
  ...options,
})
