// Snow of Ink. Every few minutes it snows on the white for a while, short black dashes. What falls on a line
// that goes down runs along it and drips from its end, so that one sees from far away where every line ends.
// And where a line has dripped on the floor something comes up, drawn with one stroke like everything here: a
// blade, then a stalk, then a flower. Whoever draws nothing that slopes will never have any.
import { size } from '../../../kit/tiles.js'
import { speck } from '../../../kit/paint/raster.js'
import { across, down, fold, puddle, sheet } from '../../look/places.js'
import { depthOf, falling, kinds, level } from '../line/strokes.js'
import { ink } from '../line/paint.js'
import { everywhere } from '../everywhere.js'

const [first, every, lasts] = [75, 240, 25]
const most = 140
const around = { x: 330, up: 210, down: 200 }
const [falls, runs] = [150, 74]
/** Nothing comes up where somebody walks in and out, sits by a fire or wades. */
const kept = [
  [100, 101],
  [104, 108],
  [113, 124],
  [puddle.left - 2, puddle.right + 2],
  [166, 170],
]
const beds = 8
const mirror = (x) => 2 * fold - x

/** Every plant is three signs of the save: two for its column, counted from the fold, and one for its age. */
const read = (text) =>
  (text.match(/\d{3}/g) ?? []).map((one) => ({ col: Number(one.slice(0, 2)), age: Number(one[2]) }))
const write = (list) => list.map(({ col, age }) => String(col).padStart(2, '0') + age).join('')

const cellOf = (land, x, y) => [Math.floor((x - land.left) / size), Math.floor((y - land.top) / size)]

// The stroke that a drop falling from `from` to `to` comes down on.
function caught(land, x, from, to) {
  const [col, row] = cellOf(land, x, to)
  for (const r of [row - 1, row]) {
    const bits = land.state.line.at(col, r)
    if (bits)
      for (const kind of kinds) {
        const y = down(r) + depthOf(kind, Math.floor(x) - across(col))
        if (bits & kind && y >= from && y <= to) return { kind, col, row: r, y }
      }
  }
  return null
}

function run(it, one, dt) {
  const way = one.on.kind === falling ? 1 : -1
  one.x += way * runs * dt
  const col = Math.floor((one.x - it.land.left) / size)
  if (col !== one.on.col) {
    const row = one.on.row + 1
    // At the end of the line it hangs for a moment, and falls.
    if (!it.land.state.line.has(col, row, one.on.kind)) {
      one.x = across(one.on.col) + (way > 0 ? size - 1 : 0)
      // Below the stroke, or it would be caught by the same one again.
      one.y = down(row) + 2
      return Object.assign(one, { on: null, hangs: 0.35 + 0.5 * speck(one.n, 5, 33), dripped: true })
    }
    Object.assign(one.on, { col, row })
  }
  one.y = down(one.on.row) + depthOf(one.on.kind, Math.floor(one.x) - across(one.on.col))
  return one
}

function plant(it, w, x, y) {
  const col = Math.floor((x - fold) / size)
  const at = col + sheet.left
  if (y < down(52) || kept.some(([a, b]) => at >= a && at <= b)) return
  const old = it.plants.find((one) => Math.abs(one.col - col) < 2)
  // One snow brings each of them on by one.
  if (it.fed.has(old?.col ?? col)) return
  if (old) old.age = Math.min(3, old.age + 1)
  else if (it.plants.length < beds) it.plants.push({ col, age: 1 })
  else return
  it.fed.add(old?.col ?? col)
  it.land.kept.grown = write(it.plants)
}

function fall(it, w, one, dt) {
  if (one.hangs > 0) return void (one.hangs -= dt)
  if (one.dry) return void (one.dry -= dt)
  if (one.on) return void run(it, one, dt)
  const from = one.y
  one.y += falls * dt
  const on = caught(it.land, one.x, from, one.y)
  if (on) {
    one.y = on.y
    if (on.kind === level) one.dry = 2.5
    else one.on = on
  } else if (w.plane.filled(one.x, one.y, one.y + 1)) {
    one.dry = 3
    if (one.dripped) {
      plant(it, w, one.x, one.y)
      w.noise('plip', one.x, one.y, { volume: 0.3, pitch: 1.5 })
    }
  }
}

const kind = {
  always: true,
  layer: -5,
  start(it) {
    Object.assign(it, { drops: [], waits: first, left: 0, count: 0, next: 0 })
    Object.assign(it, { plants: read(it.land.kept.grown ?? ''), fed: new Set() })
  },
  step(it, w, dt) {
    const h = w.hero
    const inSight = h && h.x > fold - 120 && h.x < across(sheet.right) + 60
    if (it.left > 0) {
      it.left -= dt
      it.next -= dt
      if (inSight && it.next <= 0 && it.drops.length < most && !w.reduced) {
        const n = it.count++
        const x = Math.round(h.x + (speck(n, 1, 31) * 2 - 1) * around.x)
        // Thin at first and at the end.
        it.next = 0.03 + 0.16 * Math.abs(it.left / lasts - 0.5)
        if (x > fold + 4 && x < across(sheet.right) - 4)
          it.drops.push({ n, x, y: Math.max(down(1), h.y - around.up), on: null, hangs: 0, dry: 0 })
      }
      if (w.reduced && it.left <= 0) drip(it, w)
    } else if (inSight && (it.waits -= dt) <= 0) {
      Object.assign(it, { waits: every, left: lasts, fed: new Set() })
    }
    for (const one of it.drops) fall(it, w, one, dt)
    it.drops = it.drops.filter(
      (one) => one.dry >= 0 && (one.dry || one.on || one.hangs > 0 || one.y < down(sheet.rows - 1)),
    )
  },
  paint(it, b, w, t) {
    const dash = (x, y, v, long) => {
      b.d(ink, x, y + v, 1, long)
      // Behind there is a slope where in front it falls on.
      const u = mirror(x) - 1
      if (!w.plane.filled(u, y + v, y + v + long)) b.d('#8f8c94', u, y + v, 1, long)
    }
    for (const one of it.drops) {
      const [x, y] = [Math.round(one.x), Math.round(one.y)]
      if (one.dry) dash(x, y, 0, 1)
      else if (one.on || one.hangs > 0) dash(x, y, one.on ? -2 : 1, one.on ? 2 : 3)
      else dash(x, y, -5, 5)
    }
    // With reduced motion only the ends of the slopes are wet.
    if (w.reduced && it.left > 0) for (const [x, y] of ends(it.land, w)) dash(x, y, 1, 3)
    for (const { col, age } of it.plants) {
      const x = fold + col * size + 8
      const y = floorAt(it, w, col, x)
      if (y === null) continue
      sprout(b, ink, x, y, age, col, 1, w.reduced ? 0 : t)
      const u = mirror(x)
      sprout(b, w.lit(u, y - 10) > 0 ? '#e9e4d4' : '#5b5b66', u, y, age, col, -1, w.reduced ? 0 : t)
    }
  },
}
const heights = new Map()
function floorAt(it, w, col, x) {
  if (!heights.has(col)) {
    let y = down(51)
    while (y < down(59) && !w.plane.filled(x, y, y + 1, false)) y++
    heights.set(col, y)
  }
  return heights.get(col)
}

function ends(land, w) {
  const list = []
  for (const [col, row, kind] of land.state.line.all()) {
    if (kind === level) continue
    const way = kind === falling ? 1 : -1
    if (land.state.line.has(col + way, row + 1, kind)) continue
    const x = across(col) + (way > 0 ? size - 1 : 0)
    if (!w.hero || Math.abs(x - w.hero.x) < 400) list.push([x, down(row + 1)])
  }
  return list
}

// Without a drop that falls the plants still come on.
function drip(it, w) {
  for (const [x, y] of ends(it.land, w)) {
    let v = y
    while (v < down(58) && !w.plane.filled(x, v, v + 1)) v += 4
    plant(it, w, x, v)
  }
}

// One stroke each, and a little wind.
function sprout({ d }, tone, x, y, age, seed, way, t) {
  const tall = [0, 7, 19, 30][age] + (seed % 3) * 2
  const bend = (v) =>
    Math.round(way * ((v / tall) ** 2 * (4 + (seed % 4)) + (v / 30) * Math.sin(t * 1.1 + seed)))
  for (let v = 0; v < tall; v++) d(tone, x + bend(v), y - v, 1, 1)
  if (age < 2) return
  for (const [at, side] of [
    [0.35, 1],
    [0.55, -1],
  ])
    for (let n = 1; n < 6; n++)
      d(tone, x + bend(at * tall) + side * way * n, y - Math.round(at * tall) - (n < 4 ? n : 4), 1, 1)
  if (age < 3) return
  const [u, v] = [x + bend(tall), y - tall]
  if (seed % 3 === 0) {
    // Five loops, or as many as fit into so little room.
    for (const [a, c] of [
      [0, -5],
      [5, -1],
      [3, 4],
      [-3, 4],
      [-5, -1],
    ]) {
      d(tone, u + a - 1, v + c - 2, 3, 1)
      d(tone, u + a - 2, v + c - 1, 1, 3)
      d(tone, u + a + 2, v + c - 1, 1, 3)
      d(tone, u + a - 1, v + c + 2, 3, 1)
    }
  } else if (seed % 3 === 1) {
    for (let n = 0; n < 11; n++) {
      const a = Math.PI + (n / 10) * Math.PI
      const [p, q] = [Math.round(7 * Math.cos(a)), Math.round(7 * Math.sin(a))]
      d(tone, u + p, v + q, 1, 1)
      if (n % 2 === 0) for (let k = 2; k < 7; k++) d(tone, u + Math.round((p * k) / 7), v + Math.round((q * k) / 7), 1, 1) // prettier-ignore
    }
  } else
    for (let n = 0; n < 7; n++) {
      d(tone, u + way * (n % 2 ? 3 : -2), v - n * 2 + 6, 2, 2)
      d(tone, u, v - n * 2 + 6, 1, 2)
    }
}

export const inkSnow = { kind, ...everywhere, id: 'ink-snow' }
