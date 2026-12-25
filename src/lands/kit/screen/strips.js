import { speck, drift } from '../paint/raster.js'

// Effects that only move parts of the picture. Each one lists what goes where,
// `[x, y, w, h, toX, toY, toW, toH]`, and never reaches out of its box. What is
// pushed out on one side comes in on the other.
const R = Math.round
const S = Math.sin
const mod = (a, n) => ((a % n) + n) % n

function slide(list, box, y, h, shift, from = y) {
  const dx = mod(shift, box.w)
  if (!dx && from === y) return
  list.push([box.x, from, box.w - dx, h, box.x + dx, y, box.w - dx, h])
  if (dx) list.push([box.x + box.w - dx, from, dx, h, box.x, y, dx, h])
}

// Neighbouring rows that move alike go in one piece.
function rows(box, shiftOf) {
  const list = []
  let from = box.y
  for (let y = box.y + 1; y <= box.y + box.h; y++) {
    if (y < box.y + box.h && shiftOf(y) === shiftOf(from)) continue
    slide(list, box, from, y - from, shiftOf(from))
    from = y
  }
  return list
}

function tear({ band, reach, share, crawl }, box, { oy }, t, level) {
  const down = Math.floor(t * crawl)
  return rows(box, (y) => {
    const i = Math.floor((y + oy - down) / band)
    const chance = speck(i, 3, 41)
    if (chance > share) return 0
    return R(level * reach * S(t * 0.45 + (chance / share) * 6.3 + i))
  })
}

const ripple = ({ reach, wave, speed }, box, { oy }, t, level) =>
  rows(box, (y) => R(level * reach * S(((y + oy) * 6.283) / wave + t * speed)))

// Drips start at whatever is there and end where they ran dry.
const grid = 72
const head = 9
function smear({ reach, share }, box, { ox, oy }, t, level) {
  const list = []
  const bottom = box.y + box.h
  for (let x = box.x - mod(box.x + ox, 2); x < box.x + box.w; x += 2) {
    const col = (x + ox) / 2
    const left = Math.max(x, box.x)
    const w = Math.min(x + 2, box.x + box.w) - left
    for (let j = Math.floor((box.y + oy) / grid) - 1; j * grid - oy < bottom; j++) {
      const wet = drift(col * 0.13, j * 7.3, 51)
      if (wet > share) continue
      const start = R(j * grid + drift(col * 0.05, j * 3.1, 52) * grid) - oy
      const run = reach * (1 - wet / share) * (0.55 + 0.45 * speck(col, j, 53))
      const long = R(level * run * (0.85 + 0.15 * S(t * 0.3 + col * 0.2)))
      const end = Math.min(start + head + long, bottom)
      if (long < 2 || end <= box.y || start + head >= bottom) continue
      // A drip that began above the picture goes on in the colour it came in with.
      if (start < box.y) list.push([left, box.y, w, 1, left, box.y, w, end - box.y])
      else list.push([left, start, w, head, left, start, w, end - start])
    }
  }
  return list
}

function mirror({ at, area }, box, { oy }, t) {
  const axis = R(at ?? (area.top + area.bottom) / 2) - oy
  const list = []
  for (let y = Math.max(box.y, axis); y < box.y + box.h; y++) {
    const from = 2 * axis - y - 1
    if (from < box.y) break
    const deep = y - axis
    slide(list, box, y, 1, deep > 3 ? R(1.4 * S(y * 0.7 + t * 1.3)) : 0, from)
  }
  return list
}

function shuffled({ band, every, area }, box, { oy }, t) {
  const count = Math.ceil((area.bottom - area.top) / band)
  const order = Array.from({ length: count }, (_, i) => i)
  const trade = (i, j) => ([order[i], order[j]] = [order[j], order[i]])
  for (let i = count - 1; i > 0; i--) trade(i, Math.floor(speck(i, count, 43) * i))
  const turn = Math.floor(t / every)
  trade(Math.floor(speck(turn, 1, 44) * count), Math.floor(speck(turn, 2, 44) * count))
  const list = []
  for (const [i, from] of order.entries()) {
    const y = R(area.top) + i * band - oy
    const source = R(area.top) + from * band - oy
    // Only what is in the picture can be shown somewhere else in it.
    const cut = Math.max(0, box.y - y, box.y - source)
    const end = Math.min(band, box.y + box.h - y, box.y + box.h - source)
    if (end > cut) slide(list, box, y + cut, end - cut, 0, source + cut)
  }
  return list
}

// The picture runs past sideways like a tape, every band a little faster or slower than the next. The faster,
// the longer the streaks, so nothing in it can flicker.
const tape = 24
const quickest = 40
function rush({ by, speed = 0 }, box) {
  const list = []
  const long = R(Math.min(quickest, speed / 60))
  for (let y = box.y; y < box.y + box.h; y += tape) {
    const h = Math.min(tape, box.y + box.h - y)
    const gone = R(by * (1 - 0.3 * speck(y / tape, 5, 47)))
    if (long < 8) {
      slide(list, box, y, h, gone)
      continue
    }
    for (let x = 0; x < box.w; x += long)
      list.push([box.x + mod(x - gone, box.w), y, 1, h, box.x + x, y, Math.min(long, box.w - x), h])
  }
  return list
}

export const strips = { tear, ripple, smear, mirror, shuffled, rush }
/** These grow from nothing instead of arriving square by square. */
export const grows = new Set(['tear', 'ripple', 'smear', 'rush'])
