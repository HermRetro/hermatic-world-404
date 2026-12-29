import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { fromHand } from './aim.js'

const red = '#ff6d63'
const ice = '#a7f6ff'

// A thread tied to a wooden spindle, with one copper bead for weight.
function thread(b, x, y, end, phase, still) {
  const t = still ? 1 : Math.min(1, phase * 5, (1 - phase) * 2.2)
  const slack = still ? 0 : 10 * Math.sin(t * Math.PI)
  const length = Math.max(1, Math.ceil(Math.hypot(end.x - x, end.y - y)))
  let u = x
  let v = y
  for (let j = 0; j <= t * length; j++) {
    const a = j / length
    u = x + (end.x - x) * a
    v = y + (end.y - y) * a + slack * Math.sin(a * Math.PI)
    b.d(ink, u, v - 1, 1, 3)
    b.d(j % 7 ? red : peach, u, v)
  }
  b.disk(ink, u, v, 4)
  b.disk(peach, u, v, 3)
  b.d(red, u - 2, v, 5, 2)
  b.d(cream, u - 1, v - 2, 2)
}

export function cast(b, w, end) {
  const h = w.hero
  const { x, y } = fromHand(h)
  const phase = (w.time - end.at) / (end.until - end.at)
  if (end.tool === 'bobbin') thread(b, x, y, end, phase, w.reduced)
  if (end.tool === 'flag') {
    b.d(peach, x + h.dir * 9, y - 19, 1, 22)
    for (let i = 0; i < 14; i++) {
      const v = y - 19 + (w.reduced ? 0 : 1.5 * Math.sin(phase * 6 - i * 0.4))
      b.d(i < 7 ? ink : cream, x + (10 + i) * h.dir, v, 1, 9)
      b.d(i < 7 ? cream : ink, x + (10 + i) * h.dir, v + 4, 1, i === 3 || i === 10 ? 3 : 1)
    }
  }
  if (!end.hit && end.tool !== 'bobbin') return
  const gap = w.reduced ? 7 : 5 + 5 * phase
  for (const a of [-1, 1]) {
    for (const c of [-1, 1]) {
      const u = end.x + a * gap
      const v = end.y + c * gap
      b.d(ink, u - 2, v - 2, 5, 5)
      b.d(end.hit ? cream : red, u - 1, v - 1, 3, 3)
    }
  }
}

export function focus(b, light) {
  const { x, y, radius } = light
  emit(b.ctx, x, y, radius, ice, 0.95)
  b.disk('#5079be', x, y, 5)
  b.disk(ice, x, y, 3)
  b.d(cream, x - 1, y - 6, 2, 13)
  b.d(cream, x - 6, y - 1, 13, 2)
}

export function clock(b, spring, now) {
  const { x, y, until } = spring
  for (let n = 0; n < 6; n++) {
    const a = n * Math.PI / 3
    const u = x + 9 * Math.sin(a)
    const v = y - 8 - 9 * Math.cos(a)
    b.d(ink, u - 1, v - 1, 4, 4)
    b.d(n < (until - now) * 2 ? peach : '#605679', u, v, 2, 2)
  }
  b.d(ink, x - 2, y - 8, 5, 10)
  b.d(peach, x - 1, y - 8, 3, 8)
  for (const side of [-1, 1]) {
    b.disk(cream, x + side * 3, y - 8, 3)
    b.disk(ink, x + side * 3, y - 8, 1)
  }
}

export function breeze(b, w, wind) {
  for (let i = 0; i < 6; i++) {
    const u = w.reduced ? (i + 1) * 16 : ((i * 19 + w.time * 120) % 104)
    const x = wind.x + wind.dir * u
    const y = wind.y + ((i * 17) % 37) - 18
    b.line(ice, x, y, x + wind.dir * 11, y)
    b.line(ice, x + wind.dir * 8, y - 3, x + wind.dir * 11, y)
  }
}

// The carried note sits in her belt. One, two or three teeth, for the
// three heights of the voice. The stem goes dull from the bottom up.
export function tine(b, w, {note, sound, until}) {
  const h = w.hero
  const hand = fromHand(h)
  const x = Math.round(hand.x) - h.dir * 7
  const y = Math.round(hand.y) + 3
  const many = 1 + Math.floor(note / 2)
  const left = Math.ceil((until - w.time) / 3)
  b.d(ink, x - many, y - 5, 2 * many + 1, 6)
  for (let n=0;n<many;n++) b.d(sound.color, x-many+1+n*2, y-4, 1, 4)
  b.d(ink, x-1, y, 3, 6)
  b.d(cream, x, y, 1, left)
}
