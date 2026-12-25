// Plans of the lands as pictures, drawn without a browser.
//
//   node tools/lands/plan.mjs out.png burrows            one land: rooms, things, signals, openings
//        [--scale 8]    pixels for a square, 4 to 16     [--bench name]   tests/lands/benches/name.js
//        [--area 1,0,2,2]   only these rooms: column, row, how many across, how many down
//   node tools/lands/plan.mjs out.png --world            everything: lands, old trails, borders, rides
//        [--scale 2]    [--area=-3300,600,0,2300]        only this part, in world coordinates
//
// In the plan of a land the seams between rooms are green where both sides are open and red where only
// one is. Every thing carries its letter, and its id if there is room. A line leads from what sets a
// signal to what waits for it. A red corner marks what check.mjs calls an error, a yellow one a warning.
// With a result of explore.mjs, squares she reached are green, those she could not red, and those she
// cannot leave again orange.
import { parseArgs } from 'node:util'
import { createWorld } from '../../src/lands/kit/world.js'
import { lands as places, borders } from '../../src/lands/places.js'
import { solid, ledge, water, climb, thorn, air, veil, hidden } from '../../src/lands/kit/tiles.js'
import { size, wide, tall } from '../../src/lands/kit/tiles.js'
import { left, right, floorAt, paths, shafts, regions, regionAt } from '../../src/atlas.js'
import { load, loadAll, plansOf, started } from './read.mjs'
import { check } from './check.mjs'
import { wiresOf, walk } from './specs.mjs'
import { picture } from './picture.mjs'

const night = '#11172f'
const mint = '#86ffdc'
const red = '#ff6b6b'
const gold = '#ffd36b'
const ground = ['#454a68', '#454a68', '#7a4a52', '#8a5a4a', '#3f6660', '#5d4a78', '#6b6f86']
const open = '#2a3158'
const lines = [mint, gold, '#ff9ecb', '#8fc7ff', '#c9a4ff', '#ffa36b', '#b6e86a', '#f0f0f0']

/** One land as a picture. `result` comes from explore.mjs, `others` are its neighbours. */
export function planOf(def, { scale = 8, area = null, source = '', others = [], result = null } = {}) {
  const problems = check(def, { source, others })
  if (problems.some((one) => ['size', 'sign', 'letter', 'overlap', 'grid', 'raise'].includes(one.kind)))
    throw Error(def.id + ' cannot be drawn yet, run check.mjs first')
  const land = result?.land ?? createWorld().raise(def)
  const { sheet, col0, row0 } = land
  const [i0, j0, across, down] = area ?? [0, 0, sheet.cols / wide, sheet.rows / tall]
  const edge = 14
  const view = {
    sheet,
    scale,
    c0: i0 * wide,
    r0: j0 * tall,
    cols: Math.min(sheet.cols, across * wide),
    rows: Math.min(sheet.rows, down * tall),
    x: (c) => edge + (c - i0 * wide) * scale,
    y: (r) => edge + (r - j0 * tall) * scale,
    // The same for places in the world.
    px: (x) => edge + ((x - land.left) / size - i0 * wide) * scale,
    py: (y) => edge + ((y - land.top) / size - j0 * tall) * scale,
  }
  const p = picture(view.cols * scale + 2 * edge, view.rows * scale + 2 * edge, night)
  squares(p, view)
  if (result) tint(p, view, result)
  things(p, view, land)
  rooms(p, view, def, sheet)
  wires(p, view, land)
  const plans = plansOf(def)
  for (const { room, col, row, grave } of problems) {
    const plan = plans.find((one) => one.name === room)
    if (!plan) continue
    const [x, y] = [view.x(plan.col - col0 + col), view.y(plan.row - row0 + row)]
    p.line(grave ? red : gold, x, y, x + scale, y, 2)
    p.line(grave ? red : gold, x, y, x, y + scale, 2)
  }
  return p
}

function each({ c0, r0, cols, rows, sheet }, visit) {
  for (let r = r0; r < Math.min(sheet.rows, r0 + rows); r++)
    for (let c = c0; c < Math.min(sheet.cols, c0 + cols); c++) visit(c, r, r * sheet.cols + c)
}

function squares(p, view) {
  const { sheet, scale: s } = view
  const { bits, stuff, lean, cols, owner } = sheet
  each(view, (c, r, i) => {
    const [x, y] = [view.x(c), view.y(r)]
    const b = bits[i]
    const nobody = owner[i] < 0
    p.d(nobody ? '#0c1026' : b & solid ? ground[stuff[i]] : b & air ? '#3d5a8a' : open, x, y, s, s)
    if (b & hidden) p.d(night, x, y, s, s, 0.4)
    if (b & veil) for (let n = 0; n < s; n += 2) p.d('#8a7f9a', x + n, y + ((n * 3) % s), 1, 1)
    if (b & water) p.d('#2f86a6', x, y, s, s, 0.8)
    if (lean[i])
      for (let n = 0; n < s; n++) {
        const high = lean[i] > 0 ? n + 1 : s - n
        p.d(ground[stuff[i]], x + n, y + s - high, 1, high)
        p.d('#ffcc87', x + n, y + s - high)
      }
    const above = r > 0 ? i - cols : -1
    if (b & solid && above >= 0 && !(bits[above] & solid) && !lean[above]) p.d('#ffcc87', x, y, s, 1)
    if (b & ledge) p.d('#d48a59', x, y, s, Math.max(1, s / 4))
    if (b & climb) p.d('#7fd6a0', x + s / 2 - 1, y, b & ledge ? 3 : 1, s)
    if (b & thorn) for (let n = 1; n < s; n += 3) p.d(red, x + n, y + s / 2 - (n % 2), 1, s / 2)
  })
}

// Green is where she was, orange where she was and cannot leave, red where she could be but never was.
function tint(p, view, { reached, brushed, goal, lost }) {
  const trap = new Set(lost.map((node) => node.i))
  const look = (i) => {
    if (reached[i]) return trap.has(i) ? ['#ff9a3d', 0.7] : ['#4dffb0', 0.5]
    if (goal[i] === 1 && !brushed[i]) return ['#ff4a5a', 0.55]
    return brushed[i] ? ['#4dffb0', 0.16] : null
  }
  each(view, (c, r, i) => {
    const found = look(i)
    if (found) p.d(found[0], view.x(c), view.y(r), view.scale, view.scale, found[1])
  })
}

function rooms(p, view, def, sheet) {
  const { scale: s } = view
  const { cols, rows, owner, bits } = sheet
  const at = (c, r) => (c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c)
  const free = (i) => i >= 0 && owner[i] >= 0 && !(bits[i] & solid)
  each(view, (c, r, i) => {
    for (const [j, x, y, w, h] of [
      [at(c + 1, r), view.x(c + 1) - 1, view.y(r), 2, s],
      [at(c, r + 1), view.x(c), view.y(r + 1) - 1, s, 2],
      c === 0 && [-1, view.x(0) - 1, view.y(r), 2, s],
      r === 0 && [-1, view.x(c), view.y(0) - 1, s, 2],
    ].filter(Boolean)) {
      if ((j >= 0 ? owner[j] : -1) === owner[i] && j >= 0) continue
      const sides = Number(free(i)) + Number(free(j))
      p.d(sides === 2 ? mint : sides ? red : '#8b7f97', x, y, w, h, sides ? 1 : 0.6)
    }
  })
  for (const plan of plansOf(def)) {
    const [c, r] = [plan.room.at[0] * wide, plan.room.at[1] * tall]
    for (let n = 0; n < plan.cols; n += 10)
      p.text(String(n), view.x(c + n) + 1, view.y(r) - 9, { color: '#8b7f97' })
    for (let n = 10; n < plan.rows; n += 10)
      p.text(String(n), view.x(c) + 3, view.y(r + n), { color: '#8b7f97' })
    p.text(plan.name, view.x(c) + 4, view.y(r) + 4, { on: night })
  }
}

const letterOf = (it) => /\/([a-zA-Z0-9])(\/|$)/.exec(it.name)?.[1]

function things(p, view, land) {
  const { scale: s } = view
  for (const it of land.things) {
    const [x, y] = [view.px(it.homeX), view.py(it.homeY)]
    const w = (it.w / size) * s
    const h = (it.h / size) * s
    const color = it.kind.use ? gold : it.kind.box ? '#ffa36b' : '#d8d2ff'
    p.frame(color, x - w / 2, y - h, Math.max(3, w), Math.max(3, h))
    const spot = it.room && it.col !== undefined
    const char = spot && plansOf({ ...land.def, rooms: [it.room] })[0]
    const sign = char ? char.map[it.row - char.row][it.col - char.col] : (letterOf(it) ?? '')
    const label = [sign, it.spec?.id ?? (it.name.includes(',') ? '' : it.name)].filter(Boolean).join(' ')
    p.text(s < 6 ? sign : label, x - 2, y - h - 9, { color, on: night })
  }
}

// From everything that sets a signal to everything that waits for it.
function wires(p, view, land) {
  const names = new Map()
  const note = (name, side, it) => {
    if (!names.has(name)) names.set(name, { sets: [], waits: [] })
    names.get(name)[side].push([view.px(it.homeX), view.py(it.homeY - it.h / 2)])
  }
  for (const it of land.things) {
    const { sets, waits } = wiresOf(it)
    for (const name of sets) note(name, 'sets', it)
    for (const name of waits) note(name, 'waits', it)
  }
  for (const [n, [name, { sets, waits }]] of [...names].entries()) {
    const color = lines[n % lines.length]
    for (const from of sets)
      for (const to of waits) {
        p.line(color, ...from, ...to, 1, 3)
        p.text(name, (from[0] + to[0]) / 2 - name.length * 3, (from[1] + to[1]) / 2 - 3, {
          color,
          on: night,
        })
      }
  }
}

/** Everything on one sheet, so it can be seen what lies over or beside what. */
export function worldPlan(loaded, { scale = 2, area = null } = {}) {
  const written = new Map(loaded.map((one) => [one.def.id, one.def]))
  const bounds = area ?? [
    Math.min(left, ...places.map((one) => one.left)) - 160,
    Math.min(-900, ...places.map((one) => one.top)) - 160,
    Math.max(right, ...places.map((one) => one.right)) + 160,
    Math.max(700, ...places.map((one) => one.bottom)) + 160,
  ]
  const [x0, y0, x1, y1] = bounds
  const zoom = scale / size
  const X = (x) => (x - x0) * zoom
  const Y = (y) => (y - y0) * zoom
  const p = picture(Math.ceil((x1 - x0) * zoom), Math.ceil((y1 - y0) * zoom), night)
  for (let x = Math.ceil(x0 / 640) * 640; x < x1; x += 640) {
    p.d('#1f2750', X(x), 0, 1, p.height)
    if (x % 1280 === 0) p.text(String(x), X(x) + 2, 2, { color: '#8b7f97' })
  }
  for (let y = Math.ceil((y0 - 4) / 320) * 320 + 4; y < y1; y += 320) {
    p.d('#1f2750', 0, Y(y), p.width, 1)
  }
  for (const place of places) {
    const def = written.get(place.id)
    const color = '#5d6aa8'
    if (def) landSquares(p, def, X, Y, scale)
    p.frame(
      def ? mint : color,
      X(place.left),
      Y(place.top),
      X(place.right) - X(place.left),
      Y(place.bottom) - Y(place.top),
    )
    p.text(place.name + (def ? '' : ' (not written)'), X(place.left) + 4, Y(place.top) + 4, {
      on: night,
      color: def ? mint : color,
    })
  }
  trails(p, X, Y, x0, x1)
  for (const { land, trail, x, y } of borders) {
    p.frame(gold, X(x) - 3, Y(y) - 6, 7, 8, 1)
    p.text((trail || 'main road') + ' > ' + land, X(x) + 6, Y(y) - 14, { color: gold, on: night })
  }
  for (const { def } of loaded) rides(p, def, X, Y)
  for (let y = Math.ceil((y0 - 4) / 640) * 640 + 4; y < y1; y += 640)
    p.text(String(y), 2, Y(y) + 2, { color: '#8b7f97', on: night })
  return p
}

function landSquares(p, def, X, Y, s) {
  const { sheet, left: x0, top: y0 } = createWorld().raise(def)
  if (!sheet) return
  for (let r = 0; r < sheet.rows; r++)
    for (let c = 0; c < sheet.cols; c++) {
      const i = r * sheet.cols + c
      const b = sheet.bits[i]
      const color =
        b & solid
          ? ground[sheet.stuff[i]]
          : b & water
            ? '#2f86a6'
            : b & ledge
              ? '#d48a59'
              : b & climb
                ? '#7fd6a0'
                : b & air
                  ? '#3d5a8a'
                  : '#1b2145'
      p.d(color, X(x0 + c * size), Y(y0 + r * size), s, s)
    }
}

function trails(p, X, Y, x0, x1) {
  for (let x = Math.max(left, x0); x < Math.min(right, x1); x += 4)
    p.d('#ffcc87', X(x), Y(floorAt(x)), 1, 2)
  for (const [name, route] of paths) {
    if (!name) continue
    for (let n = 1; n < route.length; n++)
      p.line('#ff9ecb', X(route[n - 1].x), Y(route[n - 1].y), X(route[n].x), Y(route[n].y), 2)
    p.text(name, X(route[0].x), Y(Math.min(...route.map((one) => one.y))) - 12, {
      color: '#ff9ecb',
      on: night,
    })
  }
  for (const { x, top, bottom } of shafts) p.line('#7fd6a0', X(x), Y(top.y), X(x), Y(bottom.y), 1, 2)
  for (let x = left, last = -1; x < right; x += 10) {
    const n = regionAt(x)
    if (n !== last) p.text(regions[n].name.toUpperCase(), X(x) + 4, Y(floorAt(x)) + 10, { on: night })
    last = n
  }
}

// Whatever says where it leads.
function rides(p, def, X, Y) {
  const land = createWorld().raise(def)
  for (const it of land.things) {
    const ends = []
    walk({ it: { ...it } }, (key, value) => {
      if (key !== 'to' && key !== 'path' && key !== 'points') return
      for (const one of Array.isArray(value?.[0]) || typeof value?.[0] === 'object' ? value : [value]) {
        const [x, y] = Array.isArray(one) ? one : [one?.x, one?.y]
        if (typeof x === 'number' && typeof y === 'number') ends.push([x, y])
      }
    })
    let from = [it.homeX, it.homeY]
    for (const to of ends) {
      p.line(gold, X(from[0]), Y(from[1]), X(to[0]), Y(to[1]), 1, 3)
      from = to
    }
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      area: { type: 'string' },
      bench: { type: 'string' },
      scale: { type: 'string' },
      world: { type: 'boolean' },
    },
  })
  const [file, id] = positionals
  const area = values.area?.split(',').map(Number)
  const scale = values.scale && Number(values.scale)
  const all = await loadAll()
  if (values.world) return worldPlan(all, { scale: scale || 2, area }).save(file)
  const { def, source } = values.bench ? await load(values.bench, true) : await load(id)
  const others = all.filter((one) => one.def.id !== def.id)
  planOf(def, { scale: scale || 8, area, source, others }).save(file)
}

if (started(import.meta)) await main()
