import { fits, stature, crouch } from '../body.js'
import { sense } from '../sense.js'
import { boxFits } from '../boxes.js'
import { squareAt, closes } from '../plane.js'
import { roll } from './reach.js'
import { size, colOf, rowOf, leftOf, topOf } from '../tiles.js'

// Ground that changes while somebody is there. Whatever changes, squares that are put or a page that turns,
// goes the same way: do it, look who would be inside rock now that was not before, help them out of it or
// leave the ground as it was around them, or take everything back.
const R = Math.round
// A pixel or two of difference between two pages is a step she would take anyway.
const stride = 4
const lifting = 0.25
// Near by every pixel is tried. Further away every fourth will do, because she lands from there by herself.
const tries = (most, near) =>
  Array.from({ length: most + 1 }, (_, n) => n).filter((n) => n <= near || n % stride === 0)
const aside = (most) => tries(most, stride).flatMap((n) => (n ? [-n, n] : [0]))

/** @typedef {'wait' | 'lift' | 'refuse' | 'let'} Way what happens to somebody who is in the way */

/** @param {any} w */
export function changes(w) {
  // Whatever moves by itself has a speed: herself, loads, animals.
  function bodies() {
    const h = w.hero
    const list = w.awake.filter(
      (it) => typeof it.vx === 'number' && it !== w.carried && !it.gone && !it.away && w.sideOf(it),
    )
    if (h && !h.ride) list.push(h)
    return list
  }

  /** Whether there is room for a body, `up` pixels above its place and `to` pixels beside it. */
  function clear(body, up = 0, to = 0) {
    const x = R(body.x) + to
    if (body === w.hero) return fits(w, body, x, R(body.y) - sense(body) * up)
    const y = R(body.y) - up
    // Animals stand on slopes with one foot, so only the middle of them counts.
    const [slim, feet] = body.kind.shapes ? [0, 0] : [3, 5]
    const half = Math.max(2, R(body.w / 2) - slim)
    return boxFits(w, body, x - half, y - body.h, x + half, y - feet)
  }

  // The nearest free place above a body, for her also on her knees. Beside it there is nearly always room ahead
  // of a border that moves, which would sweep everybody along, so aside is only for where up leads nowhere.
  function gap(body, up, wide) {
    const her = body === w.hero
    const knees = her && !body.low && !body.hold && !body.swimming
    for (const low of knees ? [false, true] : [null]) {
      if (low) body.low = true
      for (const places of [[0], wide])
        for (const n of tries(low ? Math.min(up, stature - crouch) : up, size))
          for (const to of places)
            if (clear(body, n, to)) {
              if (low) body.low = false
              return { body, x: R(body.x) + to, y: R(body.y) - (her ? sense(body) : 1) * n, low: !!low }
            }
      if (low) body.low = false
    }
    return null
  }

  // Everything that can carry or stop somebody, now that other things may be there. The old lists stay as
  // they are, because somebody may be going through them.
  function regather() {
    if (!w.hero) return
    w.awake = []
    w.among = roll()
    w.pools = []
    w.boxes = []
    w.floors = []
    w.waken(w.hero)
    w.gather()
  }

  // Up to a stride she only takes a step. Further than that she is seen to rise.
  function raise(h, { x, y, low }, land) {
    const from = [h.x, h.y]
    h.low = low || h.low
    if (h.vy * sense(h) > 0) h.vy = 0
    h.x = x
    h.y = y
    if (Math.hypot(x - from[0], y - from[1]) <= stride || w.reduced || h.looking || h.hold) return
    let spent = 0
    ;[h.x, h.y] = from
    h.ground = null
    h.ride = {
      land: land.id,
      step(_, input, dt) {
        spent += dt
        const u = Math.min(1, spent / lifting)
        const ease = u * u * (3 - 2 * u)
        h.x = from[0] + (x - from[0]) * ease
        h.y = from[1] + (y - from[1]) * ease
        h.lastFloor = h.y
        if (u === 1) h.ride = null
      },
    }
  }

  function move(body, spot, land) {
    if (body === w.hero) return raise(body, spot, land)
    const { x, y } = body
    // Whoever stands on it comes along.
    if (!w.glide(body, spot.x, spot.y)) Object.assign(body, { x: spot.x, y: spot.y })
    if (body.vy > 0) body.vy = 0
    if (body.slipY === undefined) return
    body.slipX += x - body.x
    body.slipY += y - body.y
  }

  const around = (body) =>
    body === w.hero
      ? [body.x - 8, Math.min(body.y, body.y - sense(body) * stature), 16, stature]
      : [body.x - body.w / 2, body.y - body.h, body.w, body.h]

  // The place that closes around a body: every square beside another that would turn into rock there.
  function place(land, body, before, room) {
    const { cols, rows } = land.sheet
    const [x, y, wide, tall] = around(body).map(R)
    const [c0, r0] = [colOf(x), rowOf(y)]
    const [c1, r1] = [colOf(x + wide - 1), rowOf(y + tall - 1)]
    const middle = [(c0 + c1) / 2, (r0 + r1) / 2]
    const squares = new Map()
    const list = []
    const visit = (col, row) => {
      const i = squareAt(land, col, row)
      if (i < 0 || squares.has(i) || land.held.has(i)) return
      if (Math.abs(col - middle[0]) > room[0] / 2 || Math.abs(row - middle[1]) > room[1] / 2) return
      const was = before(col, row)
      const now = w.plane.showing(land, leftOf(col) + size / 2, topOf(row), false)
      if (was === now || !closes(land.pages.get(was), land.pages.get(now), i)) return
      squares.set(i, was)
      list.push([col, row])
    }
    for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) visit(col, row)
    for (const [col, row] of list) {
      visit(col - 1, row)
      visit(col + 1, row)
      if (row > land.row0) visit(col, row - 1)
      if (row < land.row0 + rows - 1) visit(col, row + 1)
    }
    return squares.size && squares.size < cols * rows ? squares : null
  }

  const hold = (land, squares) => {
    for (const [i, name] of squares) land.held.set(i, name)
    land.places.push(squares)
  }
  const letGo = (land, squares) => {
    for (const i of squares.keys()) land.held.delete(i)
    land.places.splice(land.places.indexOf(squares), 1)
  }

  /**
   * @param {any} land
   * @param {{ apply(): boolean, undo(): void, before?: (col: number, row: number) => string }} change
   * @param {{ if?: Way | ((body: any) => Way), up?: number, aside?: number, or?: 'wait' | 'refuse',
   *   room?: [number, number], check?: boolean }} options
   */
  function attempt(
    land,
    change,
    { if: way = 'wait', up, aside: wide, or = 'wait', room, check = false },
  ) {
    land.caught.length = 0
    if (land.raising || !w.hero) {
      if (!check) change.apply()
      return true
    }
    const free = bodies().filter((body) => clear(body))
    if (!change.apply()) return !change.before || !land.places.length
    regather()
    const back = () => {
      change.undo()
      regather()
      return false
    }
    const spots = []
    const waiting = []
    let refused = false
    // Herself first: a load that rises takes her along from wherever she is then.
    for (const body of free.reverse()) {
      if (body !== w.hero && !w.sideOf(body)) continue
      if (clear(body)) continue
      const word = typeof way === 'function' ? way(body) : way
      if (word === 'let') continue
      const far = word === 'lift' ? size : stride
      const spot = gap(body, up ?? far, aside(wide ?? (word === 'lift' ? stride : 0)))
      if (spot) spots.push(spot)
      else {
        land.caught.push(body)
        if ((word === 'lift' ? or : word) === 'refuse') refused = true
        waiting.push(body)
      }
    }
    if (refused || (waiting.length && !change.before)) return back()
    if (check) {
      back()
      return !waiting.length
    }
    const held = []
    for (const body of waiting) {
      const squares = place(land, body, change.before, room ?? [Infinity, Infinity])
      if (!squares) continue
      hold(land, squares)
      held.push(squares)
    }
    if (held.length) regather()
    if (waiting.some((body) => !clear(body))) {
      for (const squares of held) letGo(land, squares)
      return back()
    }
    for (const spot of spots) move(spot.body, spot, land)
    return !waiting.length
  }

  /**
   * Changes squares of a land for good, for feet and eyes at once: `at` is the column and row in the land, `map`
   * text or rows where a blank changes nothing, `page` one name or several. True once it is done.
   *
   * `if` says what happens to her, loads and animals that would be inside rock: `wait` changes nothing until they
   * have left, so ask again each step; `lift` moves them up to `up` (16) px straight up, or `aside` (4) px to a
   * side as well where that leads nowhere, and waits only if that is not enough; `refuse` is the same as `wait` for whoever does not ask again. With `check`
   * it only answers. The land remembers by itself what it changed and puts it again in `ground(land, w)`.
   */
  w.plane.put = (land, { at, map, page = 'now', ...options }) => {
    let written = []
    const pages = [page].flat().map((name) => {
      const one = land.pages.get(name)
      if (!one) throw Error(land.id + ' has no page ' + name)
      return one
    })
    const apply = () => {
      written = pages.map((one) => w.plane.write(land, one, at, map)).filter(Boolean)
      return written.length > 0
    }
    // Asked again and again it costs nothing once it is done.
    return attempt(land, { apply, undo: () => written.forEach((one) => one.undo()) }, options)
  }

  /**
   * Changes what the `page` of a land answers by: `values` are written to `land.kept` where the land keeps such a
   * value, otherwise to `land.state`. True once it holds everywhere.
   *
   * `if` as for `put`, but `wait` goes place by place: the ground changes everywhere except where somebody is in
   * the way. That place, all of it that would close, or `room` columns and rows around them, keeps its former page
   * until they have left. `refuse` changes nothing and says so, and `or: 'refuse'` does that when lifting is not
   * enough. `if` may be a function that is asked for everybody by themselves. With `check` it only answers;
   * `land.caught` lists who was in the way the last time.
   */
  w.change = (land, values, options = {}) => {
    const home = (name) => (name in land.kept ? land.kept : land.state)
    const former = Object.fromEntries(Object.keys(values).map((name) => [name, home(name)[name]]))
    const set = (all) => {
      for (const [name, value] of Object.entries(all)) home(name)[name] = value
    }
    const before = (col, row) => {
      set(former)
      const name = w.plane.showing(land, leftOf(col) + size / 2, topOf(row), false)
      set(values)
      return name
    }
    const apply = () => {
      set(values)
      return Object.entries(values).some(([name, value]) => former[name] !== value)
    }
    return attempt(land, { apply, undo: () => set(former), before }, options)
  }

  /** Lets go of every place that nobody is in the way of any more, and draws lines nobody has needed yet. */
  w.settle = () => {
    w.plane.ripen()
    let all = null
    for (const land of w.lands.values())
      for (const squares of [...land.places]) release(land, squares, (all ??= bodies()))
  }

  function touches(land, squares, body) {
    const { cols } = land.sheet
    const [x, y, wide, tall] = around(body)
    for (const i of squares.keys()) {
      const left = leftOf(land.col0 + (i % cols))
      const top = topOf(land.row0 + Math.floor(i / cols))
      if (x < left + size && x + wide > left && y < top + size && y + tall > top) return true
    }
    return false
  }

  // Trying costs as much as several steps, so it is not done again before somebody there has moved, or
  // something else may have.
  const patience = 15
  const tried = new WeakMap()
  function waits(squares, near) {
    const where = near.map(({ x, y, low }) => [x, y, low]).join()
    const last = tried.get(squares)
    if (last?.where === where && w.ticks - last.at < patience) return true
    tried.set(squares, { where, at: w.ticks })
    return false
  }

  function release(land, squares, all) {
    const near = all.filter((body) => touches(land, squares, body))
    if (waits(squares, near)) return
    const free = near.filter((body) => clear(body))
    letGo(land, squares)
    const inside = () => free.some((body) => !clear(body))
    if (!inside()) {
      regather()
      if (!inside()) return
      hold(land, squares)
      return regather()
    }
    hold(land, squares)
  }
}
