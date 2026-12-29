import { across, block, blockAt, corner, down, reach } from '../lattice.js'
import { coarse, coarse1, fine } from '../rooms/index.js'

// Which blocks are sharp. Feet and eyes ask `page` for every square; everything else here only decides when
// that answer changes, and `w.change` sees to it that nothing ever closes on anybody.

// A lamp at the edge of its reach must not make a block flutter.
const slack = 0.15
// The clock of the plate moves only the lines in the album: columns 120 to 159, rows 20 to 41.
const album = { left: 60, right: 80, top: 10, bottom: 21 }
const inAlbum = (col, row) =>
  col >= album.left && col < album.right && row >= album.top && row < album.bottom

// The three thin walls, in blocks: column, first and last row. A wall is one thing. Light on any part of it brings
// all of it, and whatever keeps it from closing keeps all of it.
const thin = [
  [64, 24, 27],
  [86, 21, 25],
  [78, 32, 34],
]

// The three thin walls cannot resolve through wet ink, just as
// they cannot close through a boot, a bottle or the traveller.
function printedWall(w) {
  const mark = w.gear.tools.pocket.print
  if (!mark || mark.floor.land) return null
  return (
    thin.find(
      ([col, , bottom]) =>
        Math.abs(mark.x - corner[0] - (col * block + 8)) <= 12 &&
        Math.abs(mark.y - corner[1] - (bottom + 1) * block) < 4,
    ) ?? null
  )
}

const middle = (n, from, shift = 0) => from + n * block + block / 2 + shift * 16

/** Whether any of these lights reaches the middle of a block. A beam lights all blocks whose middle is in it. */
export function lit(lights, col, row, shift = 0) {
  const [x, y] = [middle(col, corner[0], shift), middle(row, corner[1])]
  for (const one of lights) {
    if (one.beam) {
      const { from, heading, run, wide } = one.beam
      const [u, v] = [x - from.x, y - from.y]
      const along = u * heading.dx + v * heading.dy
      if (along > -block / 2 && along < run && Math.abs(u * heading.dy - v * heading.dx) < wide / 2)
        return true
    } else {
      const far = one.radius * reach
      const [u, v] = [x - one.x, y - one.y]
      if (u * u + v * v <= far * far) return true
    }
  }
  return false
}

// Blocks that differ in the dark at all are few. The others only change their looks.
const key = (lights) =>
  lights
    .map((one) =>
      one.beam
        ? 'b' + Math.round(one.beam.run / 16) + one.beam.heading.dx + one.beam.from.x
        : Math.round(one.x / 2) + ',' + Math.round(one.y / 2) + ',' + Math.round(one.radius),
    )
    .join(' ')

// One light of a beam stands for all of it.
function sources(lights) {
  const beams = new Set()
  return lights.filter(({ beam }) => !beam || (!beams.has(beam) && beams.add(beam)))
}

/** The blocks near these lights that are sharp, as one map of zeros and ones. */
function survey(lights, shift, was) {
  const map = new Uint8Array(across * down)
  for (const one of lights) {
    const { beam } = one
    const far = beam ? 0 : one.radius * reach
    const box = beam
      ? [
          Math.min(beam.from.x, beam.from.x + beam.heading.dx * beam.run) - beam.wide / 2,
          Math.min(beam.from.y, beam.from.y + beam.heading.dy * beam.run) - beam.wide / 2,
          Math.max(beam.from.x, beam.from.x + beam.heading.dx * beam.run) + beam.wide / 2,
          Math.max(beam.from.y, beam.from.y + beam.heading.dy * beam.run) + beam.wide / 2,
        ]
      : [one.x - far, one.y - far, one.x + far, one.y + far]
    const [c0, r0] = blockAt(box[0], box[1])
    const [c1, r1] = blockAt(box[2], box[3])
    for (let r = Math.max(0, r0); r <= Math.min(down - 1, r1); r++)
      for (let c = Math.max(0, c0); c <= Math.min(across - 1, c1); c++) {
        const i = r * across + c
        if (!map[i] && lit([one], c, r, inAlbum(c, r) ? shift : 0)) map[i] = 1
      }
  }
  for (const [c, from, to] of thin) {
    const all = Array.from({ length: to - from + 1 }, (_, n) => (from + n) * across + c)
    if (all.some((i) => map[i])) for (const i of all) map[i] = 1
  }
  if (was) for (let i = 0; i < map.length; i++) if (was[i] && !map[i]) map[i] = 2
  return map
}

/** What the land remembers before anybody moves: everything is coarse. */
export function begin(land) {
  land.state.asked = new Map()
  Object.assign(land.state, { sharp: new Uint8Array(across * down), shift: 0 })
  land.state.focus = { key: '', until: Infinity, went: new Map(), turned: new Map() }
}

/**
 * A block that somebody who lives here has asked to be as it is drawn, though no light is on it. `who` asks
 * for as many as it likes, `[col, row]` in blocks, and for none when it has gone on.
 */
export function ask(land, who, blocks) {
  const { asked, focus } = land.state
  if (!blocks.length === !asked.has(who)) return
  if (blocks.length)
    asked.set(
      who,
      blocks.map(([col, row]) => row * across + col),
    )
  else asked.delete(who)
  focus.key = ''
}

/** Puts the light of all lamps in place at once, when the land is raised or loaded. */
export function settle(land, w) {
  const lights = land.things.flatMap((it) =>
    !it.cover && w.sideOf(it) ? (it.kind.light?.(it, w) ?? []) : [],
  )
  land.state.sharp = survey(sources(lights), 0, null)
  for (const blocks of land.state.asked.values()) for (const i of blocks) land.state.sharp[i] = 1
}

/** The page of the squares at a place: `now` is the land as drawn. */
export function page(x, y, w, land) {
  const { sharp, shift } = land.state
  if (!sharp) return 'coarse'
  let [col, row] = blockAt(x, y)
  if (row < 0 || row >= down || col < 0 || col >= across) return 'coarse'
  const moved = shift && inAlbum(col, row)
  if (moved) col = Math.max(album.left, blockAt(x, y, 1)[0])
  return sharp[row * across + col] ? 'now' : moved ? 'coarse1' : 'coarse'
}

// A clock change must honour the same open hatches and wet footprints as a lamp.
function focused(land, lights, shift, previous, print) {
  const next = survey(lights, shift, previous)
  for (const blocks of land.state.asked.values()) for (const i of blocks) next[i] = 1
  if (print) {
    const [col, top, bottom] = print
    for (let r = top; r <= bottom; r++) next[r * across + col] = 0
  }
  return next
}

/** Moves the block lines of the album one square to the right, or back. True once it holds everywhere. */
export function shiftLines(land, w, on) {
  const shift = on ? 1 : 0
  if (land.state.shift === shift) return true
  land.state.focus.key = ''
  return w.change(land, { shift, sharp: focused(land, sources(w.lights), shift, null, printedWall(w)) })
}

// She rises with the ground under her by one square at most. Any more, and the place waits for her.
const kindly = { if: 'lift', up: 16, aside: 0, or: 'wait' }

/** Asks every step which blocks have light on them now. */
export function step(land, w) {
  const { focus, sharp, shift } = land.state
  const lights = sources(w.lights)
  const print = printedWall(w)
  const now = key(lights) + (print ? ' ink' + print[0] : '')
  if (now === focus.key && w.time < focus.until) return
  if (now !== focus.key) focus.until = Infinity
  focus.key = now
  const next = focused(land, lights, shift, sharp, print)
  let changed = false
  for (let i = 0; i < next.length; i++) {
    if (next[i] === 2) {
      // Gone dark: it keeps its shape a moment longer.
      const until = focus.went.get(i) ?? w.time + slack
      focus.went.set(i, until)
      if (w.time < until) focus.until = Math.min(focus.until, until)
      else next[i] = 0
    } else if (next[i]) focus.went.delete(i)
    if (next[i]) next[i] = 1
    else focus.went.delete(i)
    if (next[i] === sharp[i]) continue
    changed = true
    focus.lastTurn = w.time
    focus.turned.set(i, w.time)
  }
  if (!changed) return
  w.change(land, { sharp: next }, kindly)
  // A single awkward footprint can force the whole change to roll
  // back. The lamps may never move again. Recheck after the grace time.
  if (land.state.sharp !== next) focus.until = Math.min(focus.until, w.time + slack)
}

/** The map that shows if everything were lit by these lights and nobody stood in the way, for tools and tests. */
export function mapUnder(lights, shift = 0) {
  const blur = coarse.map((line, row) =>
    [...line]
      .map((sign, col) => (shift && inAlbum(col >> 1, row >> 1) ? coarse1[row][col] : sign))
      .join(''),
  )
  return fine.map((line, row) =>
    [...line]
      .map((sign, col) => {
        const x = corner[0] + col * 16 + 8
        const moved = shift && inAlbum(col >> 1, row >> 1)
        const c = moved ? Math.max(album.left, blockAt(x, corner[1], 1)[0]) : col >> 1
        return lit(lights, c, row >> 1, moved ? 1 : 0) ? sign : blur[row][col]
      })
      .join(''),
  )
}
