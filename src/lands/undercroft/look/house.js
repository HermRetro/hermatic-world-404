import { speck } from '../../kit/paint/raster.js'

// The front of a house as numbers: every wall, every buried house and every house far away is this one drawing,
// turned and coloured. `u` goes along its street, `v` upwards from it, both in pixels.

/** What a spot of a house front is. Whoever paints it has one tone for each. */
export const parts = {
  none: -1,
  wall: 0,
  shade: 1,
  light: 2,
  line: 3,
  glass: 4,
  lit: 5,
  roof: 6,
  tile: 7,
}
const { none, wall, shade, light, line, glass, lit, roof, tile } = parts

const storey = 40
const bay = 30

// A window with its sill, seen from its lower left corner. -1 where there is none.
function pane(a, b, wide, tall, burns) {
  if (a < -2 || a > wide + 1 || b < -3 || b > tall + 2) return none
  if (b < 0) return b === -3 ? line : light
  if (a < 0 || a >= wide || b >= tall) return line
  if (a === wide >> 1 || b === Math.round(tall * 0.6)) return line
  return burns ? lit : glass
}

/**
 * The part of the house at `u, v`. `wide` and `tall` are its wall without the roof, `n` makes each a little
 * different, and `burning` is how many of its windows are lit, 0 to 1.
 */
export function front(u, v, { wide, tall, n, burning = 0 }) {
  if (u < 0 || u >= wide || v < 0) return none
  const middle = Math.abs(u - wide / 2)
  if (v >= tall) {
    // A steep roof with a chimney, and tiles in rows.
    const slope = 0.75 + speck(n, 1, 61) * 0.5
    const top = tall + (wide / 2) * slope
    const over = v - tall
    if (over < 4) return over === 3 ? light : line
    const chimney = u > wide * 0.7 && u < wide * 0.7 + 11
    if (v > top - middle * slope) {
      if (!chimney || v > top - 4) return none
      return v > top - 8 ? light : u < wide * 0.7 + 3 ? shade : wall
    }
    if (v > top - middle * slope - 2) return light
    const row = Math.floor(over / 7)
    return over % 7 === 0 || (u + (row % 2) * 5) % 10 === 0 ? tile : roof
  }
  if (u < 1 || u >= wide - 1) return line
  const level = Math.floor(v / storey)
  const up = v - level * storey
  const bays = Math.max(1, Math.floor((wide - 8) / bay))
  const edge = (wide - bays * bay) / 2
  const k = Math.floor((u - edge) / bay)
  const a = Math.floor(u - edge - k * bay)
  const kind = speck(n, 3, 62)
  // The door stands in the lowest row.
  if (level === 0 && k === Math.floor(bays * speck(n, 2, 63))) {
    if (a > 7 && a < 23 && up < 32) {
      if (a === 8 || a === 22 || up === 31) return line
      return up > 23 ? glass : a === 15 || up === 12 ? line : a === 19 && up === 14 ? light : shade
    }
  } else if (k >= 0 && k < bays && speck(n * 7 + k, level, 64) > 0.12) {
    const got = pane(a - 9, Math.floor(up) - 11, 12, 18, speck(n * 5 + k, level, 65) < burning)
    if (got !== none) return got
    // Shutters on some houses, on others boards nailed across.
    if (kind < 0.35 && up > 10 && up < 30 && ((a > 1 && a < 7) || (a > 22 && a < 28)))
      return a === 2 || a === 23 || Math.floor(up) % 4 === 0 ? line : shade
  }
  if (up < 3 && level > 0) return up < 1 ? line : up > 2 ? wall : light
  // Corner stones.
  const side = Math.min(u, wide - 1 - u)
  if (side < (Math.floor(v / 8) % 2 ? 9 : 6)) return v % 8 < 1 ? line : light
  // Beams in one of three houses, bare brick in another.
  if (kind > 0.66) {
    if (a < 3 || Math.abs(up - (kind > 0.85 ? a : bay - a) - 4) < 2) return shade
  } else if (kind > 0.35) {
    const row = Math.floor(v / 5)
    if (speck(Math.floor(u / 26), Math.floor(v / 22), n) > 0.72)
      return v % 5 < 1 || (u + (row % 2) * 5) % 10 < 1 ? shade : wall
  }
  return wall
}

/** All windows of a front: the middle of each in its own `u, v`, and whether somebody has light. */
export function windowsOf({ wide, tall, n, burning = 0 }) {
  const bays = Math.max(1, Math.floor((wide - 8) / bay))
  const edge = (wide - bays * bay) / 2
  const door = Math.floor(bays * speck(n, 2, 63))
  const all = []
  for (let level = 0; level * storey + 32 < tall; level++)
    for (let k = 0; k < bays; k++) {
      if ((level === 0 && k === door) || speck(n * 7 + k, level, 64) <= 0.12) continue
      all.push({
        u: edge + k * bay + 15,
        v: level * storey + 20,
        lit: speck(n * 5 + k, level, 65) < burning,
      })
    }
  return all
}

/**
 * Houses that lie about. Each is `{ x, y, turn, wide, tall, n }`: the middle of its foot in the world and how
 * far it has turned, in quarters. Answers with the part at a place in the world, the last house wins.
 */
export function heap(houses) {
  const list = houses.map((one) => {
    const a = (one.turn * Math.PI) / 2
    return {
      ...one,
      c: Math.cos(a),
      s: Math.sin(a),
      reach: Math.hypot(one.wide / 2, one.tall + one.wide * 0.7),
    }
  })
  return (x, y) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const one = list[i]
      const [dx, dy] = [x - one.x, y - one.y]
      if (Math.abs(dx) > one.reach || Math.abs(dy) > one.reach) continue
      const got = front(
        Math.floor(dx * one.c + dy * one.s + one.wide / 2),
        Math.floor(dx * one.s - dy * one.c),
        one,
      )
      if (got !== none) return got
    }
    return none
  }
}

/** The same without an end: one house in most fields of `size` pixels, each lying as it fell. */
export function scattered({ size, share = 0.7, salt = 0 }) {
  const known = new Map()
  const house = (i, j) => {
    const key = i * 4096 + j
    if (known.has(key)) return known.get(key)
    const rnd = (n) => speck(i, j, salt + n)
    const wide = 64 + Math.floor(rnd(1) * 3) * 30
    const tall = 44 + Math.floor(rnd(2) * 2) * 40
    const turn = Math.floor(rnd(3) * 16) / 4
    const one =
      rnd(0) > share
        ? null
        : {
            wide,
            tall,
            n: Math.floor(rnd(4) * 999),
            x: (i + 0.3 + rnd(5) * 0.4) * size,
            y: (j + 0.3 + rnd(6) * 0.4) * size,
            c: Math.cos((turn * Math.PI) / 2),
            s: Math.sin((turn * Math.PI) / 2),
          }
    known.set(key, one)
    return one
  }
  return (x, y) => {
    const [i, j] = [Math.floor(x / size), Math.floor(y / size)]
    for (let b = j - 1; b <= j + 1; b++)
      for (let a = i - 1; a <= i + 1; a++) {
        const one = house(a, b)
        if (!one) continue
        const [dx, dy] = [x - one.x, y - one.y]
        // It is laid down by its middle, so it stays near its own field.
        const got = front(
          Math.floor(dx * one.c + dy * one.s + one.wide / 2),
          Math.floor(dx * one.s - dy * one.c + one.tall / 2),
          one,
        )
        if (got !== none) return got
      }
    return none
  }
}
