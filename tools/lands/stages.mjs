// A land as a handful of pictures of everything in it at once: all at rest, what opens open, what moves at each
// of its stops, what she can carry carried away, and every page that has shown.
import { colOf, rowOf } from '../../src/lands/kit/tiles.js'
import { bodily } from './poses.mjs'
import { loose } from './prober.mjs'

const none = { x: 0, y: 0, here: false, boxes: [], floor: null, rope: null, pools: [] }
const wide = { x: 420, above: 260, below: 900 }

// Everything a pose takes up, as boxes.
const extent = ({ boxes, floor, rope, pools }) => {
  const list = [...boxes, ...pools]
  if (rope) list.push({ left: rope[0] - 8, top: rope[1], right: rope[0] + 8, bottom: rope[2] })
  const heights = floor?.heights.filter((y) => y !== null)
  if (heights?.length)
    list.push({
      left: floor.left,
      top: Math.min(...heights),
      right: floor.left + floor.heights.length,
      bottom: Math.max(...heights),
    })
  return list
}

/**
 * @param {any} land
 * @param {any} views see views.mjs
 */
export function staging(land, views) {
  const { cols, rows } = land.sheet
  const { col0, row0 } = land
  const count = cols * rows
  let stands = new Map()
  let shown = new Set()

  /** Marks every square that boxes cover or touch. */
  function cover(marks, boxes, mark = 1) {
    for (const b of boxes) {
      const c1 = Math.min(cols - 1, colOf(b.right) - col0 + 1)
      const r1 = Math.min(rows - 1, rowOf(b.bottom) - row0 + 1)
      for (let r = Math.max(0, rowOf(b.top) - row0 - 1); r <= r1; r++)
        for (let c = Math.max(0, colOf(b.left) - col0 - 1); c <= c1; c++) marks[r * cols + c] = mark
    }
    return marks
  }

  // What stands on some pages only is there where one of them shows.
  function shows({ it }, pose, view) {
    if (!it.page) return true
    const [c, r] = [colOf(pose.x) - col0, rowOf(pose.y - 4) - row0]
    if (c < 0 || c >= cols || r < 0 || r >= rows) return true
    const pages = [...land.pages.keys()]
    const i = r * cols + c
    const names = [it.page].flat()
    return [view.now, view.then].some((leaf) => leaf && names.includes(pages[leaf.names[i]]))
  }

  function picture(solids, choose, view) {
    const one = { boxes: [], floors: [], ropes: [], pools: [], poses: new Map(), view, falls: new Map() }
    const varied = new Uint16Array(count)
    for (const solid of solids) {
      const chosen = choose(solid)
      const pose = shows(solid, chosen, view) ? chosen : none
      one.poses.set(solid.it.id, pose)
      one.boxes.push(...pose.boxes)
      one.pools.push(...pose.pools)
      if (pose.floor) one.floors.push(pose.thing)
      if (pose.rope) one.ropes.push(pose.thing)
      if (!solid.varied) continue
      // Every state has a number of its own, so two pictures can be told apart square by square.
      const state = 2 + solid.stops.indexOf(chosen) + (pose === none ? 16 : 0)
      cover(cover(varied, extent(solid.rest), state), extent(pose), state)
    }
    const n = views.list.indexOf(view)
    if (n > 0) {
      const [first] = views.list
      const other = (side, i) =>
        view[side] &&
        (view[side].names[i] !== first[side].names[i] || view[side].bits[i] !== first[side].bits[i])
      for (let i = 0; i < count; i++) if (other('now', i) || other('then', i)) varied[i] += 64 * n
    }
    return { ...one, varied }
  }

  /** What is different from the last time, as marked squares. */
  function changes(solids) {
    const now = new Map(solids.map(({ it, list }) => [it.id, list.flatMap(extent)]))
    const placed = (list = []) => list.map((b) => [b.left, b.top, b.right, b.bottom]).join(' ')
    const marks = new Uint8Array(count)
    for (const name of new Set([...now.keys(), ...stands.keys()]))
      if (placed(now.get(name)) !== placed(stands.get(name)))
        cover(cover(marks, now.get(name) ?? []), stands.get(name) ?? [])
    const [first] = views.list
    for (const view of views.list) {
      if (shown.has(view)) continue
      for (let i = 0; i < count; i++)
        if (
          view === first ||
          view.now.names[i] !== first.now.names[i] ||
          view.now.bits[i] !== first.now.bits[i]
        )
          marks[i] = 1
    }
    stands = now
    shown = new Set(views.list)
    return marks
  }

  /**
   * The pictures for everything that has been seen so far: `{ stages, marks, soaked }`, where `marks` are the
   * squares around whatever is new, `soaked` those that a pool has covered and `turns` those where something
   * turns her over: water with two sides, or a kind that says `overturns`.
   */
  function arrange({ poses, view }) {
    const solids = land.things.filter(bodily).map((it) => {
      const list = (poses.get(it.id) ?? []).filter((pose) => pose.here)
      if (!list.length) list.push(none)
      const plain = !it.kind.floor && !it.kind.rope && !it.kind.pool
      const open = plain && it.kind.box && list.find((one) => !one.boxes.length)
      const stops = open ? [open] : loose(it) ? [list[0], none] : list
      return { it, list, rest: list[0], stops, varied: list.length > 1 || loose(it) || !!it.page }
    })
    const most = Math.max(0, ...solids.map((one) => (one.varied ? one.stops.length : 0)))
    const stop = (n) => (one) => one.stops[Math.min(n, one.stops.length - 1)]
    const rest = (one) => one.rest
    const stages = [
      picture(solids, rest, view),
      ...Array.from({ length: most }, (_, n) => picture(solids, stop(n), view)),
      ...views.list
        .filter((one) => one !== view)
        .flatMap((one) => [picture(solids, rest, one), picture(solids, stop(0), one)]),
    ]
    for (const [n, one] of stages.entries()) one.n = n
    const soaked = new Uint8Array(count)
    for (const { list } of solids) for (const { pools } of list) cover(soaked, pools)
    const turns = new Uint8Array(count)
    for (const it of land.things) {
      const box = { left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }
      if (it.kind.overturns) cover(turns, [box])
      if (it.two) for (const { pools } of poses.get(it.id) ?? []) cover(turns, pools)
    }
    return { stages, marks: changes(solids), soaked, turns }
  }

  const close = (b, at) =>
    b.left < at.x + wide.x &&
    b.right > at.x - wide.x &&
    b.top < at.y + wide.below &&
    b.bottom > at.y - (at.turned ? wide.below : wide.above)
  const around = (one, at) => Math.abs(one.x - at.x) < one.w / 2 + wide.x

  /** Whether somebody has come so far from `at` that other things may be near her than there. */
  function strayed(at, h) {
    const rise = (at.y - h.y) * (at.turned ? -1 : 1)
    if (!at.turned !== !h.turned || Math.abs(h.x - at.x) > wide.x / 2) return true
    return rise > wide.above / 2 || -rise > wide.below / 2
  }

  /** Lets the world be as in a picture, for somebody at `at`. */
  function enter(w, one, at) {
    views.show(one.view)
    w.boxes = one.boxes.filter((b) => close(b, at))
    w.floors = one.floors.filter((it) => around(it, at))
    w.ropes = one.ropes.filter((it) => around(it, at))
    w.pools = one.pools
    w.columns = null
  }
  return { arrange, enter, strayed, cover }
}
