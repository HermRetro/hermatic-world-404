import { warm, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, violet, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { drawSquare } from './faces.js'
import { squares } from './list.js'

const R = Math.round
const side = 16

// What is behind the page. `u` and `v` are a pixel's place in a much wider picture.
const behind = {
  dusk(b, x, y, n, shift) {
    const { d, disk } = b
    d('#453b63', x, y, n, n)
    d('#8d5270', x, y + R(n * 0.3), n, n)
    d('#c96f6a', x, y + R(n * 0.52), n, n)
    d('#f39a66', x, y + R(n * 0.7), n, n)
    disk('#ffdc94', x + R(n * 0.55) + shift, y + R(n * 0.62), n * 0.27)
    d('#c96f6a', x + R(n * 0.2) + shift, y + R(n * 0.7), R(n * 0.45), 1)
    d('#2b2a4d', x, y + n - R(n * 0.16), n, n)
    d('#2b2a4d', x + R(n * 0.1) + R(shift * 1.6), y + n - R(n * 0.34), R(n * 0.16), n)
    d(cream, x + R(n * 0.16), y + 2, 1, 1)
  },
  stars(b, x, y, n, shift, t) {
    const { d } = b
    d('#0b1030', x, y, n, n)
    d('#161c48', x, y + (n >> 1), n, n)
    for (let i = 0; i < n * 0.6; i++) {
      const u = x + ((((R(speck(i, 1, 91) * 3 * n) + shift * (1 + (i % 2))) % n) + n) % n)
      const v = y + R(speck(i, 2, 91) * n)
      d(Math.sin(t * 0.8 + i * 2) > -0.4 ? cream : '#5b6cb0', u, v, 1, 1)
      if (i % 7 === 3) d(cream, u - 1, v, 3, 1)
      if (i % 7 === 3) d(cream, u, v - 1, 1, 3)
    }
  },
  sea(b, x, y, n, shift, t) {
    const { d } = b
    d('#8d5270', x, y, n, n)
    d('#f39a66', x, y + R(n * 0.24), n, n)
    d('#2f7f97', x, y + R(n * 0.42), n, n)
    d('#1b3a63', x, y + R(n * 0.66), n, n)
    for (let j = 0; j < n * 0.4; j += 2) {
      const u = R(speck(j, 1, 92) * n + shift + 2 * Math.sin(t * 0.8 + j))
      d(j % 4 ? '#5fb7c6' : '#a5f3ee', x + (((u % n) + n) % n), y + R(n * 0.46) + j, R(n * 0.22), 1)
    }
  },
  snow(b, x, y, n, shift, t) {
    const { d } = b
    d('#3b4c7c', x, y, n, n)
    d('#54699c', x, y + R(n * 0.4), n, n)
    d('#dbe8f6', x, y + R(n * 0.78), n, n)
    d('#1f2a50', x + R(n * 0.2) + shift, y + R(n * 0.4), R(n * 0.12), R(n * 0.42))
    d('#1f2a50', x + R(n * 0.14) + shift, y + R(n * 0.54), R(n * 0.26), R(n * 0.16))
    for (let i = 0; i < n * 0.4; i++) {
      const v = (speck(i, 5, 93) + t * 0.09) % 1
      d('#f5faff', x + R(speck(i, 6, 93) * (n - 1)), y + R(v * n * 0.8), 1, 1)
    }
  },
  // The bare page.
  page(b, x, y, n) {
    const { d } = b
    d('#e9e4d4', x, y, n, n)
    for (let j = 3; j < n - 2; j += 4)
      d('#b9b4b0', x + 2, y + j, R((n - 4) * (0.5 + speck(j, 7) / 2)), 1)
  },
  // A lit room nobody has found the door to.
  room(b, x, y, n, shift) {
    const { d } = b
    d('#5a2f3a', x, y, n, n)
    d('#8a4a45', x, y + 1, n, R(n * 0.66))
    for (let u = 0; u < n + 8; u += 5) d('#7a3f42', x + u + (shift % 5), y + 1, 1, R(n * 0.66))
    d('#3a2338', x, y + R(n * 0.76), n, n)
    d(rose, x, y + R(n * 0.76), n, 1)
    d(ink, x + R(n * 0.5) + shift, y, 1, R(n * 0.28))
    d('#ffcc87', x + R(n * 0.5) + shift - 2, y + R(n * 0.28), 5, 3)
    d(cream, x + R(n * 0.5) + shift - 1, y + R(n * 0.28) + 2, 3, 1)
  },
  // Something on the other side has found the hole too.
  eye(b, x, y, n, shift, t) {
    const { d } = b
    d('#0b1030', x, y, n, n)
    const wide = R(n * 0.36)
    const open = t % 5.3 < 0.22 ? 0 : R(n * 0.22)
    const [mx, my] = [x + (n >> 1), y + (n >> 1)]
    for (let v = -open; v <= open; v++) {
      const u = R(wide * Math.sqrt(1 - (v / (open + 1)) ** 2))
      d('#f3e6bf', mx - u, my + v, 2 * u, 1)
    }
    if (!open) return d('#5b6cb0', mx - wide, my, 2 * wide, 1)
    const look = Math.max(-1, Math.min(1, -shift / 2)) * R(wide * 0.45)
    d('#e9954c', mx + look - R(n * 0.1), my - R(n * 0.16), R(n * 0.2), R(n * 0.34))
    d(ink, mx + look - 1, my - R(n * 0.16), 2, R(n * 0.34))
  },
}
/** What can be seen through a hole. */
export const outlooks = Object.keys(behind)

/**
 * Paints the world behind the page into a window of `w` by `h` pixels: `outlook(b, 'dusk', x, y, 16)`.
 * `shift` moves it sideways as the eye does, `t` lets it live.
 */
export function outlook(b, view, x, y, w, h = w, shift = 0, t = 0) {
  const { ctx } = b
  const n = Math.max(w, h)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  behind[view](b, x - ((n - w) >> 1), y - ((n - h) >> 1), n, shift, t)
  ctx.restore()
}
/** How far the picture behind a hole at `x` has moved, seen from where she stands. */
export const parallax = (w, x, n = side) => Math.max(-n / 3, Math.min(n / 3, R((x - w.hero.x) / 24)))

/** Closes a hole with what has just leapt into it. `face` is its picture. */
export function fill(it, w, face) {
  it.filled = face
  it.at = w.time
  // The sixty-four are known by name, see list.js. Of any other the picture has to be remembered.
  if (!it.art) w.found.add('fits:' + it.id + ':' + face)
  if (it.keep) w.set(it.land, it.keep, true, true)
  w.call('square', it.x, it.y - it.size / 2, it, 200)
  if (w.reduced) return
  w.puff({
    x: it.x,
    y: it.y - it.size / 2,
    wide: it.size / 2,
    tall: it.size / 2,
    vy: -8,
    spread: 26,
    gravity: 20,
    count: 6 + it.size / 4,
    life: 0.9,
    colors: [peach, cream, '#ffd36e'],
  })
}

const cut = {
  hole: true,
  layer: -4,
  mark: (it, w) => (it.filled || !w.meets(it) ? null : 'left'),
  start(it, w) {
    it.at = -99
    if (it.art) {
      it.filled = w.found.has('home:' + it.art) ? it.art : null
      return
    }
    const prefix = 'fits:' + it.id + ':'
    const own = [...w.found].find((one) => one.startsWith(prefix))
    it.filled = own ? own.slice(prefix.length) : null
  },
  step(it, w) {
    if (it.place) [it.x, it.y] = it.place(w, it)
  },
  box(it) {
    if (!it.solid || !it.filled) return null
    const [left, bottom] = [R(it.x) - it.size / 2, R(it.y)]
    return { left, right: left + it.size, top: bottom - it.size, bottom }
  },
  paint(it, b, w, t) {
    if (!it.filled && !w.meets(it)) return
    const { ctx } = b
    const n = it.size
    const x = R(it.x) - n / 2
    const y = R(it.y) - n
    if (it.filled && n === side) {
      drawSquare(ctx, it.filled, x, y)
      return seam(it, b, w, x, y, n)
    }
    if (it.filled) return seam(it, b, w, x, y, n)
    outlook(b, it.view, x, y, n, n, parallax(w, it.x, n), t)
    // The page is a pixel or two thick: dark above and to the left, lit below.
    b.d(ink, x, y, n, 2)
    b.d(ink, x, y, 2, n)
    b.d('#3a3656', x + 1, y + 1, n - 1, 1)
    b.d(rose, x + 1, y + n - 1, n - 1, 1)
    b.d(violet, x + n - 1, y + 2, 1, n - 3)
    if (it.view === 'dusk' || it.view === 'room' || it.view === 'page')
      emit(ctx, it.x, it.y - n / 2, n * 1.6, it.view === 'page' ? gold : warm, 0.4)
  },
}

// A thin line of gold runs once round it, and a little of it stays.
export function seam(it, b, w, x, y, n) {
  const age = w.time - it.at
  b.d('#d9a24e', x + 1, y + n - 1, n - 2, 1)
  if (age > 2.4) return
  const total = 4 * n
  const end = Math.min(1, age / 0.9) * total
  const at = (i) =>
    i < n
      ? [x + i, y]
      : i < 2 * n
        ? [x + n - 1, y + i - n]
        : i < 3 * n
          ? [x + 3 * n - 1 - i, y + n - 1]
          : [x, y + 4 * n - 1 - i]
  for (let i = 0; i < end; i++) {
    if (age > 1.6 && i % 3 === 0) continue
    const [u, v] = at(i)
    b.d(end < total && i > end - 7 ? cream : '#ffd36e', u, v, 1, 1)
  }
  emit(
    b.ctx,
    x + n / 2,
    y + n / 2,
    n + 34 * Math.max(0, 1 - age / 2.4),
    gold,
    Math.max(0, 1 - age / 2.4),
  )
}

/**
 * The place a square is missing from: a clean cut through ground, wall or trunk with something
 * else behind it. It lies exactly on its square of the grid, so put its letter where the square
 * should be, or beside it and move it with `dx` and `dy` (16 is one square).
 *
 *   h: hole({ art: 'marsh-2' })                     takes that one of the sixty-four and no other
 *   h: hole({ id: 'gap-3', keep: 'mended' })        takes the square whose `home` is 'gap-3'
 *
 * What it mends waits for `home:<art>`, or for the signal of `keep`.
 *
 * - `keep` a signal that is set for good once the square is back, to open or start something
 * - `when` signals it waits for: until then there is no hole
 * - `place(w, it) => [x, y]` holds it on something that moves: the middle of its lower edge
 * - `turned` it is missing from a ceiling: a square goes into it only when it has been turned over
 * - `solid` once filled it can be stood on
 * - `view` dusk, stars, sea, snow, page, room or eye
 * - `size` in pixels, 16
 */
export const hole = ({ size = side, view = 'dusk', art = null, ...own }) => {
  if (art && !squares[art]) throw Error('There is no square ' + art + ' in squares/list.js')
  return { kind: cut, free: true, w: size, h: size, size, view, art, id: art && 'hole-' + art, ...own }
}
