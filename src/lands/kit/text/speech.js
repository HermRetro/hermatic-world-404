import { ink, peach } from '../../../art/brush.js'
import { measure, wrap, write, whole } from './write.js'

// What somebody is saying: a small dark plate near them. The rules only know how
// many letters have arrived; how the plate lies in the picture is decided when
// it is painted.
const quick = 42
// Long speeches come in pieces, so a plate stays small on a phone.
const longest = 92

function pieces(text) {
  const parts = []
  let part = ''
  for (const word of text.split(' ')) {
    const ended = /[.!?…]$/.test(part) && part.length > longest * 0.55
    if (part && (ended || part.length + word.length + 1 > longest)) {
      parts.push(part)
      part = ''
    }
    part += (part ? ' ' : '') + word
  }
  return [...parts, part]
}

function next(w, line) {
  const { text, it } = line.rest.shift()
  line.text = text
  line.it = it
  line.at = w.time
  const spoken = w.reduced ? 0 : line.text.length / quick
  line.until = w.time + spoken + 1.5 + line.text.length * 0.052
  line.whole = w.reduced
  return line
}

/**
 * Begins a line, which `w.say` puts in `w.line`. `text` may be a list: the parts follow each other
 * by themselves, or as fast as she presses E. A part may be `{ text, it }` for somebody else's turn.
 * A `murmur` is not meant for her and is drawn faintly.
 */
export function speak(w, text, it = null, { murmur = false } = {}) {
  const rest = [text].flat().flatMap((part) => {
    const said = typeof part === 'string' ? { text: part, it } : part
    return pieces(said.text).map((piece) => ({ text: piece, it: said.it }))
  })
  return next(w, { murmur, over: false, rest, heard: w.hero && { x: w.hero.x, y: w.hero.y } })
}

// So far a voice carries, in pixels: more than the widest picture shows of either side.
const carries = 700
const away = (h, p) => Math.hypot(p.x - h.x, p.y - h.y) > carries
/** Whether she has left whoever is speaking behind. Somebody who comes along or calls from afar is still heard. */
const leftBehind = ({ hero }, { it, heard }) => !!(it && heard) && away(hero, heard) && away(hero, it)

/** How many letters of a line can be read by now. */
export const arrived = (w, line) =>
  line.whole ? line.text.length : Math.min(line.text.length, Math.floor((w.time - line.at) * quick))

/** She pressed E while somebody was speaking: finish the line, go on, or be done with it. */
export function onward(w) {
  const { line } = w
  if (arrived(w, line) < line.text.length) line.whole = true
  else if (line.rest.length) next(w, line)
  else hush(w)
}

/** Nobody is speaking any more. */
export function hush(w) {
  if (w.line) w.line.over = true
  w.line = null
}

/** She is gone before the end of it. Unless all of it was there to read, it is still to be said. */
export function breakOff(w, line = w.line) {
  if (line) line.cut = line.rest.length > 0 || arrived(w, line) < line.text.length
  hush(w)
}

/** Called once a step: a line that has been read makes room for the next. */
export function listen(w) {
  const { line } = w
  if (!line) return
  if (leftBehind(w, line)) return breakOff(w)
  if (w.time > line.until) {
    if (line.rest.length) next(w, line)
    else return hush(w)
  }
  const letters = arrived(w, line)
  // A small sound every few letters, as high as the voice of whoever speaks.
  const { it } = line
  if (!it || line.murmur || line.whole || letters === line.voiced || letters % 13 !== 1) return
  line.voiced = letters
  // Not everything that says something once keeps the height of its voice there: a bell has the name of its sound.
  w.noise('talk', it.x, it.y - it.h, { note: Number.isFinite(it.voice) ? it.voice : 0 })
}

const night = '#171b3a'
const dusk = '#232849'
const edge = '#6b5170'

/** The dark plate under words. */
export function plate(d, x, y, w, h, murmur = false) {
  d(ink, x + 1, y - 1, w - 2, h + 2)
  d(ink, x - 1, y + 1, w + 2, h - 2)
  d(ink, x, y, w, h)
  d(murmur ? dusk : night, x + 1, y + 1, w - 2, h - 2)
  if (murmur) return
  d(edge, x + 2, y + h - 2, w - 4)
  d(peach, x + 2, y, w - 4)
  d(peach, x + 1, y + 1)
  d(peach, x + w - 2, y + 1)
}

/** Its tail, which leans towards the mouth at `to`, or two dots when it is only a thought. */
export function tail(d, x, y, to, way, murmur = false) {
  if (murmur) {
    for (const [n, size] of [
      [0, 3],
      [1, 2],
    ]) {
      const v = y + way * (3 + n * 4) - 1
      d(ink, x + n - 1, v - 1, size + 2, size + 2)
      d(dusk, x + n, v, size, size)
    }
    return
  }
  const lean = Math.sign(to - x)
  for (let i = 0; i < 6; i++) {
    const wide = 6 - i
    const u = x - (wide >> 1) + Math.round((lean * i) / 2)
    d(ink, u - 1, y + way * i, wide + 2)
    if (i < 5) d(night, u, y + way * i, wide)
  }
}

const meet = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y

/**
 * Where a plate of this size goes, in view coordinates: over whoever speaks, never over her, always
 * inside the picture and off the `buttons` that lie on it. `mouth` and `her` are middles of feet with a height.
 */
export function berth({ W, H }, size, mouth, her, buttons = []) {
  const clear = { x: her.x - 14, y: her.y - her.h - 7, w: 28, h: her.h + 9 }
  const hold = (x, y) => ({
    x: Math.round(Math.max(4, Math.min(W - 4 - size.w, x))),
    y: Math.round(Math.max(6, Math.min(H - 6 - size.h, y))),
    ...size,
  })
  const middle = mouth.x - size.w / 2
  const above = mouth.y - mouth.h - 9 - size.h
  const aside = her.x < mouth.x ? her.x + 18 : her.x - 18 - size.w
  const tries = [
    hold(middle, above),
    hold(aside, above),
    hold(middle, clear.y - size.h - 3),
    hold(middle, mouth.y + 12),
    hold(aside, mouth.y + 12),
    hold(middle, clear.y + clear.h + 3),
    ...buttons.map((button) => hold(middle, button.y - size.h - 5)),
    hold(middle, 6),
  ]
  const free = tries.filter((spot) => !meet(spot, clear))
  return free.find((spot) => !buttons.some((button) => meet(spot, button))) ?? free[0] ?? tries[0]
}

const width = (W) => Math.min(178, W - 30)

/** Paints what is being said. `ctx` lies still over the picture; `view` says where the picture is. */
export function sayings(b, w, view, t) {
  const { line, hero } = w
  if (!line || w.paper) return
  const { ox, oy, W } = view
  const { it, murmur } = line
  const { d } = b
  const lines = wrap(line.text, width(W))
  const more = !murmur && line.rest.length > 0
  const size = {
    w: Math.max(18, ...lines.map((one) => measure(one)), more ? measure(lines.at(-1)) + 9 : 0) + 14,
    h: lines.length * 11 + 9,
  }
  const her = { x: hero.x - ox, y: hero.y - oy, h: hero.low ? 24 : 40 }
  const mouth = it
    ? { x: it.x - ox, y: it.y - oy, h: it.tall ?? it.h }
    : { x: W / 2, y: 40 + size.h, h: 0 }
  const spot = berth(view, size, mouth, her, view.buttons?.())
  if (it) {
    const below = spot.y > mouth.y - mouth.h
    const x = Math.max(spot.x + 8, Math.min(spot.x + size.w - 9, mouth.x))
    plate(d, spot.x, spot.y, size.w, size.h, murmur)
    tail(d, x, below ? spot.y : spot.y + size.h - 1, mouth.x, below ? -1 : 1, murmur)
  } else plate(d, spot.x, spot.y, size.w, size.h, murmur)
  write(b, line.text, spot.x + 7, spot.y + 6, {
    width: width(W),
    color: murmur ? '#a9a3c4' : '#fff3d6',
    shown: arrived(w, line),
  })
  // More to come: a small arrow that nods.
  if (!more || arrived(w, line) < line.text.length) return
  const nod = w.reduced ? 0 : Math.round(Math.sin(t * 5) * 0.8)
  for (let i = 0; i < 3; i++)
    d(peach, spot.x + size.w - 10 + i, spot.y + size.h - 6 + i + nod, 5 - 2 * i)
}

/** The words of a line without their breaks, for the page. */
export const heard = (line) => whole([line, ...line.rest].map((part) => part.text).join(' '))
