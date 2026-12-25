import { fits, shiftX, shiftY } from '../body.js'
import { sense } from '../sense.js'
import { aboard, free, isLoad } from './aboard.js'
import { apart, herSpan, over, rock, spanOf, within } from './outlines.js'
import { cut } from '../boxes.js'

// Things that move together: all of them take the step, or none does. What rests on them, hangs in
// them or lies in them comes along, and nobody and nothing is ever pressed against anything.
//
// What a thing says about it: `blocked` is 'stop' (whoever is in the way holds it, and so does whatever
// it carries against a wall), 'push' (it moves them aside or leaves them behind, and stops only where there
// is no room for that) or 'through' (it never stops). `shape` gives its outline, see parts/pieces/shape.js;
// without one its boxes are its outline. `frame` is a window outside of which it does not exist.
const R = Math.round
// Farther than this in one go and she would slip through a board.
const stride = 2
// And what nothing stops does not move farther than this but is somewhere else, like a carriage that comes
// round again.
const leap = 96
const nowhere = [0, 0]

// What belongs to a piece behind a window is only there as far as it can be seen, like the piece itself.
function shown(it) {
  const { aboard: piece } = it
  const span = spanOf(it)
  return piece?.frame && within(piece, it.x, it.y - 2) ? cut(span, piece.frame) : span
}

/** Adds `w.could` and `w.place`, and answers what `w.glide` does for several things at once. */
export function together(w) {
  const { along, herWay } = aboard(w)
  /**
   * What held up the last move that was refused: `{ it, by, x, y }`, `by` being 'rock', her or a thing.
   * `it.stuck` says the same for as long as that thing does not get on.
   */
  w.stuck = null

  // ---- Moving

  const nudge = (it, dx, dy) => {
    it.x += dx
    it.y += dy
  }
  const nudgeBox = (b, dx, dy) => {
    b.left += dx
    b.right += dx
    b.top += dy
    b.bottom += dy
  }
  // In a window every pixel of a move shows another part of them.
  function relay(framed) {
    w.boxes = w.boxes.filter((b) => !framed.has(b.thing))
    for (const it of framed) w.boxes.push(...w.boxesOf(it))
  }
  function shift({ all, her }, sign = 1) {
    for (const b of w.boxes) {
      const way = all.get(b.thing)
      if (way && !b.thing.frame) nudgeBox(b, sign * way[0], sign * way[1])
    }
    const framed = new Set()
    for (const [it, [dx, dy]] of all) {
      nudge(it, sign * dx, sign * dy)
      if (it.frame) framed.add(it)
    }
    if (framed.size) relay(framed)
    if (!her) return
    const h = w.hero
    const [dx, dy] = her
    nudge(h, sign * dx, sign * dy)
    h.lastFloor += sign * dy
    const { hold } = h
    if (hold?.kind === 'cable') nudge(hold, sign * dx, sign * dy)
    // Her hands know where the rope was; it has not moved for them.
    if (hold?.kind === 'rope' && hold.thing) {
      hold.x += sign * dx
      hold.top += sign * dy
      hold.bottom += sign * dy
    }
  }

  // Moves one thing a little more than the rest, and remembers to take it back.
  function aside(move, it, dx, dy) {
    nudge(it, dx, dy)
    for (const b of w.boxes) if (b.thing === it) nudgeBox(b, dx, dy)
    move.extra.push([it, dx, dy])
  }

  function undo(move) {
    for (const [it, dx, dy] of move.extra.reverse()) {
      nudge(it, -dx, -dy)
      for (const b of w.boxes) if (b.thing === it) nudgeBox(b, -dx, -dy)
    }
    for (const [it, under] of move.taken) it.under = under
    shift({ all: move.all, her: undefined }, -1)
    move.recall()
  }

  /** Remembers how she is, and puts her back that way. */
  function memory(h) {
    if (!h) return () => {}
    const { x, y, vx, vy, ground, lastFloor, hold } = h
    const at = { ...hold }
    return () => {
      Object.assign(h, { x, y, vx, vy, ground, lastFloor })
      if (hold?.kind === 'cable' || hold?.kind === 'rope') Object.assign(hold, at)
    }
  }

  // ---- What may be in the way

  // The solid boxes of every thing that moves, with those of whatever is built into it.
  function fronts(all, ways) {
    const list = new Map()
    for (const [it, way] of ways)
      list.set(way, {
        it,
        way,
        boxes: [],
        left: Infinity,
        top: Infinity,
        right: -Infinity,
        bottom: -Infinity,
      })
    for (const b of w.boxes) {
      const way = all.get(b.thing)
      const front = way && !free(b.thing) && list.get(way)
      if (!front) continue
      front.boxes.push(b)
      front.left = Math.min(front.left, b.left)
      front.top = Math.min(front.top, b.top)
      front.right = Math.max(front.right, b.right)
      front.bottom = Math.max(front.bottom, b.bottom)
    }
    return [...list.values()]
  }

  const held = (it, by, x, y) => {
    w.stuck = it.stuck = { it, by, x, y }
    return false
  }

  /** Whether the moved things clear the rock, each other and whatever else stands there. */
  function solid(all, list) {
    for (const front of list) {
      const { it, way, boxes } = front
      if (it.blocked === 'through') continue
      const hit = rock(w, it, ...way)
      if (hit) return held(it, 'rock', ...hit)
      for (const o of w.boxes) {
        if (o.ledge || !over(o, front) || free(o.thing)) continue
        const other = all.get(o.thing)
        if (other === way || o.thing?.blocked === 'through' || o.thing?.aboard?.blocked === 'through')
          continue
        const [dx, dy] = other ?? nowhere
        if (dx === way[0] && dy === way[1]) continue
        for (const b of boxes) {
          if (b.ledge || apart(b, o) || !over(b, o)) continue
          // What overlapped before was built that way.
          if (over(b, o, way[0] - dx, way[1] - dy)) continue
          return held(it, o.thing, Math.max(b.left, o.left), Math.max(b.top, o.top))
        }
      }
    }
    return true
  }

  // A floor that comes up under somebody takes them along instead of pressing them.
  function lifted(list, span, [dx, dy], s, wide, down) {
    let best = null
    const feet = s > 0 ? span.bottom : span.top
    const middle = (span.left + span.right) / 2
    for (const front of list) {
      const { way } = front
      if ((way[1] - dy) * s >= 0 || !over(span, front, 0, -s)) continue
      for (const b of front.boxes) {
        if (b.left >= middle + wide || b.right <= middle - wide || apart(b, span)) continue
        if (b.ledge && (s < 0 || !down)) continue
        const top = s > 0 ? b.top : b.bottom
        const deep = (feet - top) * s
        if (deep <= 0 || deep > (dy - way[1]) * s) continue
        if (!best || (best.top - top) * s > 0) best = { top, thing: b.thing, by: feet - top, front }
      }
    }
    return best
  }

  // What a load runs into where it is now, if it did not do so before the move.
  function clash(all, it, way) {
    const span = shown(it)
    if (!span) return null
    const old = it.era === 'then'
    for (let x = span.left; ; x = Math.min(x + 6, span.right - 1)) {
      if (w.plane.filled(x, span.top, span.bottom, old)) return 'rock'
      if (x === span.right - 1) break
    }
    for (const b of w.boxes) {
      if (b.ledge || b.thing === it || apart(b, it) || !over(span, b)) continue
      const [dx, dy] = all.get(b.thing) ?? nowhere
      if (!over(span, b, way[0] - dx, way[1] - dy)) return b.thing
    }
    return null
  }

  function loads(move, list) {
    const { all } = move
    for (const it of w.awake) {
      if (!isLoad(w, it)) continue
      const way = all.get(it)
      const near = list.some((front) => over(spanOf(it), front, 0, 2) || over(spanOf(it), front, 0, -2))
      if (!way && !near) continue
      const up = near && it.vy >= 0 && lifted(list, spanOf(it), way ?? nowhere, 1, it.w / 2, true)
      if (up) {
        aside(move, it, 0, up.top - it.y)
        move.taken.push([it, it.under])
        it.under = up.thing
      }
      const hit = clash(all, it, way ?? nowhere)
      if (!hit) continue
      const front = list.find((one) => one.way === (all.get(hit) ?? way)) ?? (up && up.front)
      if (!front) continue
      const { blocked = 'stop' } = front.it
      if (blocked === 'through') {
        // Its own things go through with it; what somebody brought along stays at the wall.
        if (front.way === way && it.aboard !== front.it) stay(move, it)
        continue
      }
      if (blocked === 'push' && (front.way === way ? stay(move, it) : push(move, it, front.way)))
        continue
      return held(front.it, it, it.x, it.y)
    }
    return true
  }

  // What it carries against a wall stays behind on it.
  function stay(move, it) {
    aside(move, it, -move.all.get(it)[0], 0)
    return !clash(move.all, it, nowhere)
  }

  // From here on it goes along, with everything piled up on it.
  function push({ all }, it, way) {
    const pile = [it, ...w.awake.filter((one) => one !== it && isLoad(w, one) && w.rests(one.under, it))]
    if (pile.some((one) => all.has(one))) return false
    for (const one of pile) {
      all.set(one, way)
      nudge(one, ...way)
      for (const b of w.boxes) if (b.thing === one) nudgeBox(b, ...way)
    }
    if (w.rests(w.hero?.ground, it)) nudge(w.hero, ...way)
    return pile.every((one) => !clash(all, one, way))
  }

  function her(move, list) {
    const h = w.hero
    if (!move.sound) return true
    const own = move.her ?? nowhere
    const s = sense(h)
    const up = !h.hold && h.vy * s >= 0 && lifted(list, herSpan(h), own, s, 5, !(h.dropping > 0))
    if (up) {
      h.y -= up.by
      h.vy = 0
      h.ground = up.thing
    }
    const clear = () => fits(w, h, R(h.x), R(h.y))
    if (clear()) return true
    // She did fit, so something that moved is to blame: what presses her, or else what carries her.
    const span = herSpan(h)
    const by = w.boxes.find((b) => {
      const way = !b.ledge && over(span, b) && move.all.get(b.thing)
      return way && way !== move.her
    })
    const way = (by && move.all.get(by.thing)) ?? move.her
    const front = list.find((one) => one.way === way) ?? (up ? up.front : list[0])
    const { blocked = 'stop' } = front.it
    if (blocked !== 'stop') {
      // Without its boxes the others stop her where she cannot go.
      const boxes = w.boxes
      w.boxes = boxes.filter((b) => move.all.get(b.thing) !== front.way)
      const rides = front.way === move.her
      if (rides) nudge(h, -own[0], -own[1])
      const [dx, dy] = rides ? own : [front.way[0] - own[0], front.way[1] - own[1]]
      if (dy * s < 0) shiftY(w, h, dy)
      if (dx) shiftX(w, h, dx)
      if (dy * s > 0) h.y += dy
      w.boxes = boxes
      if (clear() || blocked === 'through') return true
    }
    return held(front.it, h, h.x, h.y)
  }

  // ---- One step

  /** Takes a step of a few pixels, or says no and leaves everything as it was. */
  function step(ways) {
    const all = along(ways)
    const h = w.hero
    const sound = !!h && !h.ride && fits(w, h, R(h.x), R(h.y))
    const move = { all, her: herWay(all), sound, extra: [], taken: [], recall: memory(h) }
    shift(move)
    const list = fronts(all, ways)
    if (solid(all, list) && loads(move, list) && her(move, list)) return move
    undo(move)
    return null
  }

  function run(wanted, stay) {
    const jumps = ([it, x, y]) =>
      it.blocked === 'through' && Math.max(Math.abs(x - it.x), Math.abs(y - it.y)) > leap
    if (!stay || !wanted.some(jumps)) return pull(wanted, stay)
    const moves = wanted.filter((move) => !jumps(move))
    if (moves.length && !pull(moves, true)) return false
    w.place(wanted.filter(jumps))
    return true
  }

  function pull(moves, stay) {
    const from = moves.map(([it]) => [it.x, it.y])
    const goal = moves.map(([it, x, y]) => [R(x) - R(it.x), R(y) - R(it.y)])
    const long = Math.max(...goal.flat().map(Math.abs))
    const steps = Math.ceil(long / stride)
    const done = []
    let fine = true
    // Whole pixels while it moves; the fractions are put back at the end.
    for (const [it] of moves) [it.x, it.y] = [R(it.x), R(it.y)]
    const gone = goal.map(() => [0, 0])
    for (let n = 1; n <= steps && fine; n++) {
      const ways = new Map()
      for (const [i, [it]] of moves.entries()) {
        const next = goal[i].map((d) => R((d * n) / steps))
        const way = [next[0] - gone[i][0], next[1] - gone[i][1]]
        gone[i] = next
        ways.set(it, way)
      }
      const move = step(ways)
      if (move) done.push(move)
      else fine = false
    }
    if (!fine || !stay) {
      for (const move of done.reverse()) undo(move)
      for (const [i, [it]] of moves.entries()) [it.x, it.y] = from[i]
      return fine
    }
    for (const [it, x, y] of moves) {
      it.x = x
      it.y = y
      it.stuck = null
      settle(it)
    }
    const last = done.at(-1)
    if (last) for (const [it] of moves) load(it, last.all)
    for (const { extra, taken } of done) for (const [it] of [...extra, ...taken]) seat(it)
    return true
  }
  // So that nothing is left behind once she is far away and it sleeps.
  function load(it, all) {
    if (!it.freight) return
    for (const [one, way] of all) if (one.what !== undefined && way === all.get(it)) it.freight.add(one)
  }
  const seat = (it) => {
    if (!it.under || !('seatX' in it) || !('x' in it.under)) return
    it.seatX = it.x - R(it.under.x)
    it.seatY = it.y - R(it.under.y)
  }

  /** The home of everything built into it goes along. */
  function settle(it) {
    for (const one of it.crew ?? []) {
      one.homeX = R(it.x) - it.w / 2 + one.berth[0]
      one.homeY = R(it.y) - it.h + one.berth[1]
      settle(one)
    }
  }

  // `[a, b], dx, dy` and `[[a, dx, dy], [b, dx, dy]]` mean the same thing in the end.
  const listed = (things, dx, dy) =>
    (Array.isArray(things) ? things : [things]).map((one) =>
      Array.isArray(one)
        ? [one[0], one[0].x + one[1], one[0].y + one[2]]
        : [one, one.x + dx, one.y + dy],
    )

  /**
   * Whether solid things may move by so many pixels without squeezing anybody. One thing, several that
   * move alike, or `[[a, dx, dy], [b, dx, dy]]` for several that do not. `w.stuck` says what is in the way.
   */
  w.could = (things, dx = 0, dy = 0) => run(listed(things, dx, dy), false)

  /**
   * Sets things down somewhere else at once, asking nobody. What lies on them comes along, she does not:
   * for whatever comes round from the other end of the world, and for a clock that is set.
   */
  w.place = (moves) => {
    const ways = new Map(moves.map(([it, x, y]) => [it, [R(x) - R(it.x), R(y) - R(it.y)]]))
    const all = along(ways)
    if (w.hero?.ground && herWay(all)) w.hero.ground = null
    for (const [it] of moves) [it.x, it.y] = [R(it.x), R(it.y)]
    shift({ all, her: undefined })
    for (const [it, x, y] of moves) {
      it.x = x
      it.y = y
      settle(it)
    }
  }

  /** Moves several things to new places, `[[a, x, y], [b, x, y]]`: all of them, or none and false. */
  return (moves) => run(moves, true)
}
