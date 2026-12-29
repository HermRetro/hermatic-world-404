import { solid, hidden, veil, size, leftOf, topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { beaten, gear, meshed } from './gear.js'
import { quiet } from './quiet.js'

// What lies in the ground of this land: wheels, one driving the next. They have been found by nobody, they are
// dark, and all of them keep the beat of the great clock. The same wheels show on some walls, a little lighter.
const inRock = { body: '#33262b', shade: '#281d24', rim: '#5b4334', hole: '#1b141d' }
const inWood = { body: '#3a2230', shade: '#2c1927', rim: '#6b3f38', hole: '#1b1220' }
const inFrost = { body: '#24304a', shade: '#1c2640', rim: '#43597a', hole: '#141a30' }
const inSoot = { body: '#2e2226', shade: '#221920', rim: '#53392f', hole: '#17121b' }
const onWall = { body: '#372a29', shade: '#271f22', rim: '#584537', hole: '' }
const tonesOf = { 1: inRock, 2: inWood, 3: inWood, 4: inFrost, 5: inSoot, 6: inWood }

// Radius and teeth. All teeth have one size, so any two of them fit.
const kinds = [64, 48, 32, 24, 16].map((r) => ({ r, teeth: r / 2 }))
const tooth = 5
// So much rock has to be left round a wheel.
const crust = 15

const shows = new Map()
function shown(tones, { r, teeth }) {
  let own = shows.get(tones)
  if (!own) shows.set(tones, (own = new Map()))
  if (!own.has(r)) own.set(r, gear({ r, teeth, tones }))
  return own.get(r)
}

/** Whether a disc has only squares of one sort under it. */
function lies(land, x, y, r, fits) {
  const { cols, rows } = land.sheet
  const [c0, c1] = [x - r, x + r].map((u) => Math.floor((u - land.left) / size))
  const [r0, r1] = [y - r, y + r].map((v) => Math.floor((v - topOf(land.row0)) / size))
  if (c0 < 0 || r0 < 0 || c1 >= cols || r1 >= rows) return false
  for (let row = r0; row <= r1; row++)
    for (let col = c0; col <= c1; col++) {
      const [left, top] = [leftOf(land.col0 + col), topOf(land.row0 + row)]
      const u = Math.max(left - x, x - left - size, 0)
      const v = Math.max(top - y, y - top - size, 0)
      if (u * u + v * v < r * r && !fits(row * cols + col)) return false
    }
  return true
}

/** Fills the places that fit with wheels: one is laid down, and others are hung on to it as long as there is room. */
function lay(land, fits, { every, near, links }) {
  const placed = []
  const free = (x, y, r, but) =>
    lies(land, x, y, r + near, fits) &&
    placed.every((o) => o === but || Math.hypot(o.x - x, o.y - y) > o.r + r + 2 * tooth + 4)
  const add = (x, y, kind, way, phase) => {
    const one = { x, y, ...kind, way, phase }
    placed.push(one)
    return one
  }
  for (let y = land.top + 24; y < land.bottom; y += every)
    for (let x = land.left + 24; x < land.right; x += every) {
      const [u, v] = [x, y].map((n, i) => Math.round(n + (speck(x, y, 11 + i) - 0.5) * every))
      const kind = kinds.slice(Math.floor(speck(x, y, 13) * 3)).find(({ r }) => free(u, v, r))
      if (!kind) continue
      let last = add(u, v, kind, speck(x, y, 14) < 0.5 ? -1 : 1, 0)
      for (let n = 0; n < links; n++) {
        let next = null
        for (let k = 0; k < 14 && !next; k++) {
          const other = kinds[Math.floor(speck(u + k, v, 20 + n) * kinds.length)]
          const angle = speck(u, v + k, 30 + n) * 2 * Math.PI
          const far = last.r + other.r + tooth - 1
          const [x1, y1] = [last.x + far * Math.cos(angle), last.y + far * Math.sin(angle)].map(
            Math.round,
          )
          if (free(x1, y1, other.r, last))
            next = add(x1, y1, other, -last.way, meshed(last, other.teeth, angle))
        }
        if (!next) break
        last = next
      }
    }
  return placed
}

const laid = new WeakMap()
function trainsOf(land, walls, but) {
  let all = laid.get(land)
  if (all) return all
  const { cols, bits, stuff, owner } = land.sheet
  const within = (i, areas) => {
    const [col, row] = [i % cols, Math.floor(i / cols)]
    return areas.some(([a, b, c, d]) => col >= a && row >= b && col <= c && row <= d)
  }
  const ground = (i) => owner[i] >= 0 && bits[i] & solid && stuff[i] < 7 && !within(i, but)
  const rock = lay(land, ground, {
    every: 132,
    links: 2,
    near: crust,
  })
  for (const one of rock) {
    const col = Math.floor((one.x - land.left) / size)
    const row = Math.floor((one.y - topOf(land.row0)) / size)
    const tones = quiet(one.x, one.y) > 0.6 ? inFrost : tonesOf[stuff[row * cols + col]]
    one.show = shown(tones ?? inRock, one)
  }
  const wall = lay(land, (i) => !(bits[i] & (solid | hidden | veil)) && within(i, walls), {
    every: 144,
    links: 1,
    near: 10,
  })
  for (const one of wall) one.show = shown(onWall, one)
  laid.set(land, (all = [...rock, ...wall]))
  return all
}

/**
 * Draws the wheels in the ground, and on the walls inside `walls`, `[column, row, column, row]` of the land.
 * `but` are places in the ground where something else lies. `pace(x, y, w)` is how many seconds a tooth takes there.
 * @param {{ walls?: number[][], but?: number[][], pace?: (x: number, y: number, w: any) => number }} [options]
 */
export function trains({ walls = [], but = [], pace = () => 1 } = {}) {
  return (ctx, { land, w, ox, oy, W, H }) => {
    for (const one of trainsOf(land, walls, but)) {
      const { x, y, r, way, phase, show } = one
      const far = r + tooth
      if (x + far < ox || x - far > ox + W || y + far < oy || y - far > oy + H) continue
      show(ctx, x, y, phase + way * beaten(w, pace(x, y, w)))
    }
  }
}
