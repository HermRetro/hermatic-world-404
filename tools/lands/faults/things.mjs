// What stands in the land: under which name, on what ground, and in whose place.
import { floorUnder, looks, roofOver } from '../../../src/lands/kit/parts/movers/machinery.js'
import { colOf, rowOf, size, solid } from '../../../src/lands/kit/tiles.js'
import { keeps } from '../specs.mjs'
import { body } from '../world.mjs'

/** Built into something, or put there by something: it has no place of its own that could be wrong. */
const lent = (it) => !!it.aboard || !!it.fresh

export function names({ land }, tell) {
  const seen = new Map()
  for (const it of land.things) {
    if (it.fresh) continue
    if (!it.kind) {
      tell.thing('kind', true, it, 'the thing ' + it.name + ' has no kind')
      continue
    }
    if (it.kind.paper && !it.kind.paper.id)
      tell.thing('id', true, it, 'can be read, but without an id it is never in her book')
    if (!Number.isFinite(it.homeX) || !Number.isFinite(it.homeY)) {
      const text = 'has no place: give it a letter, at(column, row, …), or x and y'
      tell.room('place', true, null, 0, 0, 'the thing ' + it.name + ' ' + text)
    }
    if (seen.has(it.id)) tell.thing('id', true, it, 'the id ' + it.name + ' is used more than once')
    seen.set(it.id, it)
    const kept = /[,/]/.test(it.name) && !it.name.includes(':') && keeps(it)
    if (kept)
      tell.thing(
        'id',
        kept === true,
        it,
        (kept === true ? 'is' : 'may be') + ' remembered in the save, but has no id of its own',
      )
  }
}

/** Whether a floor, a rope or water of another thing is at a place. */
function lentBy({ poses }, it, x, y) {
  for (const [other, { boxes, floor, pools }] of poses) {
    if (other === it) continue
    if (boxes.some((b) => x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 4 && y <= b.bottom + 4))
      return true
    const height = floor?.heights[Math.round(x) - floor.left]
    if (height !== undefined && height !== null && Math.abs(height - y) <= 6) return true
    if (pools.some((pool) => x >= pool.left && x < pool.right && y > pool.top && y <= pool.bottom + 4))
      return true
    if (Math.abs(other.homeX - x) <= other.w / 2 && Math.abs(other.homeY - other.h - y) <= 4) return true
  }
  return false
}

/** A thing that is not `free` is set on the ground or on the roof. This finds those that missed it. */
export function loose(site, tell) {
  const { w, land } = site
  const { filled, boards } = w.plane
  for (const it of land.things) {
    const { homeX: x, homeY: y } = it
    const old = it.era === 'then'
    const [page] = [it.page].flat()
    if (it.col === undefined || it.free || it.dy || lent(it) || w.plane.wet(x, y - 8, old)) continue
    if (it.hang ? filled(x, y - 1, y, old, page) : filled(x, y, y + 1, old, page) || boards(x, y, old))
      continue
    // A load falls until it lies on something, and a lid lies on its edges.
    if (it.weight !== undefined && !it.hang) continue
    if (!it.hang && [3 - it.w / 2, it.w / 2 - 3].some((side) => filled(x + side, y, y + 1, old, page)))
      continue
    if (lentBy(site, it, x, y)) continue
    const text = it.hang ? 'hangs from nothing' : 'stands on nothing'
    tell.thing('float', true, it, 'the thing ' + it.name + ' ' + text + ' (or say free: true)')
  }
}

/** A letter leaves its square open, so one that slipped into the ground makes a hole of one square. */
export function buried({ land, cols, firm, fixed, inside }, tell) {
  // A thing of another page stands in the ground of that one.
  const firmFor = (it) => {
    const page = land.pages.get(it.era === 'then' ? 'then' : [it.page].flat()[0])
    if (!page) return firm
    return (c, r) => inside(c, r) && (!!(page.bits[r * cols + c] & solid) || !!page.lean[r * cols + c])
  }
  for (const it of land.things) {
    if (it.col === undefined || it.kind?.box || lent(it)) continue
    // Sounds and marks may sit in the ground on purpose.
    if (it.free && !used(it)) continue
    const [c, r] = [it.col - land.col0, it.row - land.row0]
    const around = [
      [c - 1, r],
      [c + 1, r],
      [c, r + (it.hang ? 1 : -1)],
    ]
    const full = firmFor(it)
    if (inside(c, r) && around.every((spot) => full(...spot) && !fixed(...spot)))
      tell.thing('rock', true, it, 'the thing ' + it.name + ' is shut in by rock on all sides')
  }
}

/**
 * She stands on whole pixels, so on a box that ends between two of them she finds no hold. This lets everything
 * that carries her move for a moment with her beside it.
 */
export function uneven({ w, land }, tell) {
  const rests = { land: land.id, step: () => null }
  for (const it of [...land.things]) {
    if (!it.kind?.box || it.gone || !Number.isFinite(it.x)) continue
    w.hero = { ...body(it.x, it.y), ride: rests }
    let off = null
    try {
      for (let n = 0; n < 48 && !off; n++) {
        w.step(w.hero, {}, 1 / 120)
        off = w.boxesOf(it).find(({ top }) => top % 1)
      }
    } catch {}
    if (off) {
      const text =
        'the top of ' + it.name + ' lies between two pixels (' + off.top + '), so she cannot stand on it'
      tell.thing('top', false, it, text)
    }
  }
}

const overlap = (a, b) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4
const apart = (a, b) =>
  (a.era && b.era && a.era !== b.era) ||
  (a.page && b.page && ![a.page].flat().some((name) => [b.page].flat().includes(name)))
const used = ({ kind }) => !!kind?.use
// A load that hangs on its hook or lies in its bowl is taken from there and put back.
const holds = (it, load) => load.weight !== undefined && !!it.kind.wants

/** Two things in one place: solid ones inside each other, or two of which E finds only one. */
export function crowds({ land, poses }, tell) {
  const things = land.things.filter((it) => it.kind && !lent(it))
  for (const [n, it] of things.entries())
    for (const other of things.slice(n + 1)) {
      if (apart(it, other) || it.on === other.id || other.on === it.id) continue
      const [mine, theirs] = [it, other].map((one) => poses.get(one).boxes.filter((b) => !b.ledge))
      if (mine.some((a) => theirs.some((b) => overlap(a, b))))
        tell.thing('crowd', true, it, 'the thing ' + it.name + ' is built into ' + other.name)
      else if (
        used(it) &&
        used(other) &&
        !holds(it, other) &&
        !holds(other, it) &&
        Math.abs(it.homeX - other.homeX) < 6 &&
        Math.abs(it.homeY - other.homeY) < 6
      )
        tell.thing(
          'crowd',
          false,
          it,
          'the things ' + it.name + ' and ' + other.name + ' stand in one place, and E finds only one',
        )
    }
}

/** Machines are drawn with what holds them, if there is any: a wall beside, a floor below or a roof above. */
export function held(site, tell) {
  const { w, poses } = site
  for (const [it, { boxes }] of poses) {
    if (!boxes.length || !it.free || !looks[it.style] || lent(it) || it.points || it.path) continue
    const [left, top] = [it.homeX - it.w / 2, it.homeY - it.h]
    const holds = [left + 5, it.homeX, left + it.w - 5].some(
      (x) => floorUnder(w, x, it.homeY, 9) !== null || roofOver(w, x, top - 1) !== null,
    )
    const beside = [left - 4, left + it.w + 4].some((x) => w.plane.filled(x, top + 4, top + 12))
    if (holds || beside || lentBy(site, it, it.homeX, it.homeY)) continue
    tell.thing(
      'float',
      true,
      it,
      'the thing ' +
        it.name +
        ' has no wall beside it, no floor within 9 squares below and no roof ' +
        'within 14 above',
    )
  }
}

/** Where a ride ends she needs room, and something to stand on. */
export function rides({ w, land }, tell) {
  for (const it of land.things) {
    if (!it.art || !it.ends || !it.line) continue
    for (const [n, { x, y }] of it.ends.entries()) {
      const there = w.plane.landAt(x, y - 8)
      if (!there) continue
      const which = 'the ' + (n ? 'far' : 'near') + ' end of the ride ' + it.name
      const spot = [colOf(x) - land.col0, rowOf(y - 1) - land.row0]
      if ([8, 24].every((up) => w.plane.filled(x, y - up, y - up + 1)))
        tell.spot('ride', true, ...spot, which + ' lies in rock')
      else if (
        floorUnder(w, x, y - 4, 5) === null &&
        !w.plane.wet(x, y + 4) &&
        ![-2, -1, 0, 1, 2].some((side) => ledgeUnder(w, x + side * size, y))
      )
        tell.spot('ride', false, ...spot, which + ' has nothing below it to step out on')
    }
  }
}
const ledgeUnder = (w, x, y) => {
  for (let v = Math.round(y) - 8; v < y + 5 * size; v++)
    if (w.plane.boards(x, v) || w.plane.filled(x, v, v + 1)) return true
  return false
}
