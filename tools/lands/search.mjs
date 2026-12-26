// The search itself: from every place where she can stand, hang or swim she tries short pieces of movement and
// goes on from wherever that takes her, until nothing is new. Once for herself, and once for every sort of load.
import { ropeAt } from '../../src/lands/kit/climb.js'
import { colOf, rowOf, size } from '../../src/lands/kit/tiles.js'
import { walker, stand, hang, palms, swim } from './walker.mjs'

// How far one leap can carry her, in squares: up, to each side, and further to the side for every square she
// falls. The second is for tools in her hands, for wind and for springs.
const bare = { up: 6, across: 11, drift: 0.8 }
const blown = { up: 16, across: 34, drift: 1.5 }
// So many falls are remembered for one picture of the land, which takes some 20 MB.
const memory = 200000

/** Squares that lie together, as lists. */
export function patches({ cols, rows }, want) {
  const count = cols * rows
  const seen = new Uint8Array(count)
  const list = []
  for (let first = 0; first < count; first++) {
    if (seen[first] || !want(first)) continue
    seen[first] = 1
    const patch = [first]
    for (const i of patch) {
      const c = i % cols
      for (const [dc, dr] of beside) {
        const next = i + dr * cols + dc
        if (c + dc < 0 || c + dc >= cols || next < 0 || next >= count) continue
        if (seen[next] || !want(next)) continue
        seen[next] = 1
        patch.push(next)
      }
    }
    list.push(patch)
  }
  return list
}
const beside = [-1, 0, 1].flatMap((dr) => [-1, 0, 1].map((dc) => [dc, dr])).filter(([a, b]) => a || b)

/**
 * @param {any} w
 * @param {any} land
 * @param {{ scene: any, gear?: string[], load?: any, missing: (i: number, turned: boolean, old: boolean) => boolean,
 *   touched?: (i: number) => boolean, rode?: (it: any) => void, late: () => boolean, far?: ((node: any) => number) | null,
 *   tally: { steps: number } }} on
 *   `scene` holds the pictures of the land and `enter`; `missing(i)` says whether a square is still worth a leap,
 *   there or, with `old`, on the old page; `touched(i)` whether it is the middle of a thing; `rode` hears of
 *   everything that has carried her;
 *   `late` ends it; `far` lets it go first where that is least; `tally` counts the steps she takes
 */
export function search(
  w,
  land,
  { scene, gear = [], load = null, missing, late, touched, rode, far: gap = null, tally },
) {
  const { cols, rows, owner } = land.sheet
  const { col0, row0 } = land
  const count = cols * rows
  const pushers = land.things.filter((it) => it.kind.push && !it.kind.lifts)

  const reached = new Uint8Array(count)
  const overhead = new Uint8Array(count)
  const brushed = new Uint8Array(count)
  // Where she has been on the old page only.
  const glimpsed = new Uint8Array(count)
  const known = new Int32Array(count * 12).fill(-1)
  const nodes = []
  const links = []
  // The same without what she only reached from the last pixels of the ground.
  const sure = []
  // Where she leaves the land, one place for every stretch of its edge.
  const ways = new Map()
  let self = -1
  // Nothing new counts any more, she only looks at how she gets to what is known.
  let settled = false
  let stage = null
  let fresh = []
  const later = []
  const last = []

  const inColumn = (c, y) => {
    const r = rowOf(y) - row0
    if (c < 0 || c >= cols || r < 0 || r >= rows) return -1
    return owner[r * cols + c] < 0 ? -1 : r * cols + c
  }
  const indexAt = (x, y) => inColumn(colOf(x) - col0, y)
  const link = (n) => {
    if (self < 0 || n < 0) return
    links[self].add(n)
    if (!legs.onBrink()) sure[self].add(n)
  }
  // Whole pixels. Rounded up, a place in the water or on a rope could lie in the square she has just come from,
  // and she would never get any further.
  const whole = (v, square) => (square(Math.round(v)) > square(v) ? Math.floor(v) : Math.round(v))

  // A leap into the open sky over the land comes down again.
  function leave(h) {
    if (h.y < land.top) return
    const at = Math.floor(colOf(h.x) / 10) + ',' + Math.floor(rowOf(h.y) / 10)
    if (!ways.has(at)) ways.set(at, { x: Math.round(h.x), y: Math.round(h.y) })
  }

  /** Notes a place, new or not, and that there is a way to it from where she set out. */
  function meet(kind, h) {
    // Her hands say in which square she hangs, her feet everywhere else.
    const up = kind === hang ? (h.turned ? -palms : palms) : h.turned ? 0 : 1
    // The body stands on whole pixels, so its square is the one that the rounded place lies in.
    const i = indexAt(kind === swim ? h.x : Math.round(h.x), h.y - up)
    if (i < 0) {
      leave(h)
      return { n: -1, known: true }
    }
    const key = i * 12 + kind + (h.turned ? 3 : 0) + (h.old ? 6 : 0)
    if (known[key] >= 0) {
      link(known[key])
      return { n: known[key], known: true }
    }
    if (settled) return { n: -1, known: true }
    const n = nodes.length
    known[key] = n
    ;(h.old ? glimpsed : h.turned && kind === stand ? overhead : reached)[i] = 1
    link(n)
    nodes.push({
      n,
      i,
      kind,
      turned: !!h.turned,
      old: !!h.old,
      // On a rope she has hold of it by the rounded pixel.
      x: kind === swim ? whole(h.x, colOf) : Math.round(h.x),
      y: kind === stand ? Math.round(h.y) : whole(h.y, (y) => rowOf(y - up)),
      low: h.low,
      ...held(kind, h),
    })
    links.push(new Set())
    sure.push(new Set())
    if (nodes[n].ride) rode?.(nodes[n].ride)
    fresh.push(n)
    return { n, known: false }
  }
  // The thing that carries her, and how it was then.
  function held(kind, h) {
    const s = h.turned ? -1 : 1
    const rope = kind === hang && ropeAt(w, Math.round(h.x), h.y - s * palms, h.old)
    const thing = kind === hang ? rope?.thing : h.ground
    if (!thing?.kind) return { ride: null, seat: null }
    const it = thing.real ?? thing
    if (it.id === undefined) return { ride: null, seat: null }
    if (thing.real) return { ride: it, seat: stage?.poses.get(it.id) ?? null }
    // Seen while it really moved: the picture that comes closest to that.
    return { ride: it, seat: closest(it, it) }
  }
  function closest(it, { x, y }) {
    let best = null
    let away = Infinity
    for (const one of scene.stages) {
      const pose = one.poses.get(it.id)
      const off = pose?.here ? Math.hypot(pose.x - x, pose.y - y) : Infinity
      if (off < away) [best, away] = [pose, off]
    }
    return best
  }
  // A picture is set up for what is near one place. Whoever goes far from there takes it along: a long
  // floor leads past more than was near where it began.
  let centre = null
  function near(h) {
    if (centre && !scene.strayed(centre, h)) return
    centre = { x: h.x, y: h.y, turned: h.turned }
    scene.enter(w, stage, centre)
    w.wakeOnly(
      pushers.filter(
        (it) =>
          Math.abs(it.x - h.x) < it.w / 2 + 700 && Math.abs(it.y - it.h / 2 - h.y) < it.h / 2 + 700,
      ),
    )
  }
  // Answers with the square of her feet, `count` further on where she walks under the roof.
  function brush(h) {
    tally.steps++
    const s = h.turned ? -1 : 1
    const c = colOf(h.x) - col0
    const feet = inColumn(c, h.y - s)
    const middle = inColumn(c, h.y - s * 18)
    const head = inColumn(c, h.y - s * 33)
    if (feet >= 0) brushed[feet] = 1
    if (middle >= 0) brushed[middle] = 1
    else leave(h)
    if (head >= 0) brushed[head] = 1
    return feet < 0 ? -1 : h.turned ? feet + count : feet
  }
  const legs = walker(w, land, {
    meet,
    link,
    brush,
    near,
    load,
    tools: gear.length > 0,
    page: gear.includes('handheld'),
  })

  // The open squares that one leap from a place could possibly pass, nearest first. This is what keeps the
  // search short: nothing is tried from where there is nothing to be had. Where something turns her over on the
  // way, the leap goes on the other way up; those squares stand behind all others, `count` further on.
  const passed = new Int32Array(count * 2)
  let marked = 0
  // Warm air under an umbrella carries her as far up as it reaches.
  const lift = ({ x, y }) =>
    Math.max(
      0,
      ...pushers
        .filter((it) => Math.abs(it.x - x) < it.w / 2 + 160 && y > it.y - it.h && y < it.y + 160)
        .map((it) => Math.ceil(it.h / size)),
    )
  function envelope(node, far = false) {
    if (far ? node.far : node.envelope) return far ? node.far : node.envelope
    const windy = pushers.some(
      (it) =>
        !it.kind.pool &&
        Math.abs(it.x - node.x) < it.w / 2 + 260 &&
        Math.abs(it.y - node.y) < it.h + 260,
    )
    const { up: high, across, drift } = far || windy ? blown : bare
    const up = far ? Math.max(high, lift(node)) : high
    const s = node.turned ? -1 : 1
    const list = [node.i]
    // Where she set out, and where she can first have been turned over.
    const from = [node.i, -1]
    const mark = ++marked
    passed[node.i] = mark
    for (const n of list) {
      const over = n >= count ? 1 : 0
      const i = n % count
      const c = i % cols
      const [c0, r0] = [from[over] % cols, Math.floor(from[over] / cols)]
      for (const next of [c ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, i - cols, i + cols]) {
        const spot = next + over * count
        if (next < 0 || next >= count || passed[spot] === mark || scene.shut(next)) continue
        const fallen = (Math.floor(next / cols) - r0) * (over ? -s : s)
        if (fallen < -up || Math.abs((next % cols) - c0) > across + Math.max(0, fallen) * drift) continue
        passed[spot] = mark
        list.push(spot)
      }
      const other = over ? i : i + count
      if (!scene.turns[i] || passed[other] === mark) continue
      if (!over && from[1] < 0) from[1] = i
      passed[other] = mark
      list.push(other)
    }
    return (node[far ? 'far' : 'envelope'] = Int32Array.from(list))
  }
  // Which way up she is in a square of that list.
  const turnedIn = (node, n) => node.turned !== n >= count

  function enter(one, at) {
    stage = one
    if (one.falls.size > memory) one.falls.clear()
    const own = load ? (one.laden ??= new Map()) : one.falls
    if (own.size > memory) own.clear()
    legs.take(own)
    centre = null
    near(at)
  }

  // Whether she would find everything on her way as it was in another picture. What varies is marked with a square
  // around it, so what her body goes through is all there is to compare.
  function same(squares, { varied }, { varied: other }) {
    for (const square of squares) {
      const up = square >= count ? cols : -cols
      for (let k = 0, i = square % count; k < 3; k++, i += up) if (varied[i] !== other[i]) return false
    }
    return true
  }

  function expand(n, how) {
    const node = nodes[n]
    self = n
    // The pictures she has tried it in, with the squares she came through there.
    const tried = []
    const seats = new Set()
    const here = node.turned ? node.i + count : node.i
    const seated = (one) => node.ride && one.poses.get(node.ride.id) === node.seat
    // What carries her is where she met it, first of all.
    const { stages } = scene
    const own = node.ride ? stages.find(seated) : null
    for (const one of own ? [own, ...stages] : stages) {
      if (node.ride && !seated(one)) {
        const seat = one.poses.get(node.ride.id)
        if (!seats.has(seat)) carry(node, one)
        seats.add(seat)
        continue
      }
      // Only where something is different on her way does she get anywhere else.
      if (tried.some((was) => same(was.squares, was.one, one))) continue
      enter(one, node)
      legs.swept()
      how(node)
      tried.push({ one, squares: legs.swept().add(here) })
    }
  }
  /** Whether she can really be where she was seen to hang. What gave way under her hands holds nobody. */
  function holds(node) {
    if (node.kind !== hang || node.ride) return true
    return scene.stages.some((one) => {
      enter(one, node)
      return !!legs.body(node)
    })
  }
  // Carried by something that moves, she is taken along to wherever it goes.
  function carry(node, one) {
    const [was, now] = [node.seat, one.poses.get(node.ride.id)]
    if (!was?.here || !now?.here) return
    const at = { ...node, x: node.x + now.x - was.x, y: node.y + now.y - was.y }
    if (now.boxes[0] && was.boxes.length === now.boxes.length) {
      at.x = node.x + now.boxes[0].left - was.boxes[0].left
      at.y = node.y + now.boxes[0].top - was.boxes[0].top
    } else if (now.floor) at.y = now.floor.heights[Math.round(at.x) - now.floor.left] ?? at.y
    else if (now.rope && was.rope) {
      at.x = now.rope[0]
      at.y = node.y + now.rope[1] - was.rope[1]
    }
    at.x = Math.round(at.x)
    at.y = Math.round(at.y)
    enter(one, at)
    const h = legs.body(at)
    if (h) meet(node.kind, h)
  }

  // ---- in what order

  const umbrella = gear.includes('umbrella')
  const leap = (at) => legs.leap(at)
  const leapHard = (at) => legs.leap(at, true)
  const lacks = (node) => {
    const old = node.old || legs.differs(node)
    return (n) => missing(n % count, turnedIn(node, n), old)
  }
  const wanted = (node, want, far = false) => envelope(node, far).some(want)
  // The first in the row, or the one nearest to where it wants to get.
  function next(list) {
    if (!gap) return list.shift()
    let best = 0
    let least = gap(nodes[list[0]])
    for (let n = 1; n < list.length; n++) {
      const distance = gap(nodes[list[n]])
      if (distance < least) {
        best = n
        least = distance
      }
    }
    return list.splice(best, 1)[0]
  }

  /**
   * Goes on from every new place, first on foot, then in leaps where there is anything left to find, and
   * under the umbrella only when nothing else leads on. `done` ends it early.
   */
  function roam(done = () => false) {
    while ((fresh.length || later.length || last.length) && !late() && !done()) {
      if (fresh.length) {
        const n = fresh.shift()
        expand(n, legs.stroll)
        later.push(n)
        continue
      }
      if (!later.length) {
        const n = last.shift()
        if (nodes[n].glided || !wanted(nodes[n], lacks(nodes[n]), true)) continue
        nodes[n].glided = true
        expand(n, legs.glide)
        continue
      }
      const n = next(later)
      if (umbrella) last.push(n)
      if (nodes[n].leapt || !wanted(nodes[n], lacks(nodes[n]))) continue
      nodes[n].leapt = true
      expand(n, leap)
    }
  }

  // Whatever is still missing gets a second, stubborn look from the places nearest to it.
  // Not for long where it is only a square or two at the end of a floor.
  const patience = 20
  const stubborn = [new Uint8Array(count), new Uint8Array(count)]
  function insist() {
    const before = nodes.length
    for (const turned of [false, true]) {
      const done = stubborn[+turned]
      const left = patches(land.sheet, (i) => missing(i, turned, false) && !done[i])
      if (!left.length) continue
      // A leap can reach several patches. Read its squares just once, noting the first in each
      // patch. A try can find new places to leap from, even for the very next patch.
      const at = new Array(count)
      const seats = left.map((patch) => {
        const list = []
        for (const i of patch) at[i] = list
        return list
      })
      let read = 0
      for (const [p, patch] of left.entries()) {
        if (late()) break
        for (const i of patch) done[i] = 1
        const tries = patch.length > 2 || patch.some((i) => touched?.(i)) ? patience : 4
        for (; read < nodes.length; read++) {
          const node = nodes[read]
          if (node.insisted) continue
          const squares = envelope(node)
          for (let near = 0; near < squares.length; near++) {
            const n = squares[near]
            const list = at[n % count]
            if (list && list.at(-1)?.node !== node && turnedIn(node, n) === turned)
              list.push({ node, near })
          }
        }
        const nearest = seats[p].filter(({ node }) => !node.insisted).sort((a, b) => a.near - b.near)
        for (const { node } of nearest.slice(0, tries)) {
          if (!patch.some((i) => missing(i, turned, false)) || late()) break
          node.insisted = true
          expand(node.n, leapHard)
        }
      }
    }
    return nodes.length > before
  }

  /** Whatever moved, opened or turned at the marked squares may lead on from places she has already been to. */
  function wake(marks, opened = false) {
    for (const node of nodes) {
      // Leaps reach further where the ground itself has opened.
      if (opened) node.envelope = node.far = null
      if (!wanted(node, (i) => marks[i % count])) continue
      node.leapt = node.glided = node.insisted = false
      fresh.push(node.n)
    }
    for (const list of stubborn) for (const i of marks.keys()) if (marks[i]) list[i] = 0
  }

  /** Sets her down somewhere from outside: at the start, or where a thing took her. Answers with that place. */
  function arrive(place, from = -1) {
    self = from
    stage = scene.stages[0]
    return meet(place.kind ?? stand, uponIt(place))
  }
  // Something that gives a little under her is remembered without that. A few pixels beside where it is
  // known to be she would stand on nothing, and nothing would lead on from there.
  function uponIt(place) {
    const { ground, was } = place
    const seat = was && closest(ground, was)
    if (!seat) return place
    const at = {
      ...place,
      x: place.x + Math.round(seat.x - was.x),
      y: place.y + Math.round(seat.y - was.y),
    }
    stage = scene.stages.find((one) => one.poses.get(ground.id) === seat)
    return { ...at, ground: seat.thing }
  }
  function begin(place) {
    enter(scene.stages[0], place)
    const h = legs.body(place)
    self = -1
    return h ? meet(place.kind ?? stand, h) : null
  }

  return {
    nodes,
    links,
    sure,
    /** From now on, or until it is told otherwise, no new places are noted. */
    settle: (on) => void (settled = on),
    reached,
    overhead,
    glimpsed,
    brushed,
    ways,
    legs,
    holds,
    envelope,
    turnedIn,
    expand,
    leap,
    leapHard,
    patience,
    umbrella,
    pushers,
    roam,
    insist,
    wake,
    arrive,
    begin,
  }
}
