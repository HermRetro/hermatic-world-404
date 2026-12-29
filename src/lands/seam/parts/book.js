import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { colOf, leftOf, rowOf, size, topOf } from '../../kit/tiles.js'
import { crossing } from './crossing.js'
import { binding, drawFish, sizeOfFish } from './shoal.js'
import { along, inSea, middleOf, swim, wayTo } from './swim.js'

// Five books that turn into fish, and every fish does what its title says.
const R = Math.round
const edge = '#d6a066'

// Its picture on the cover, seven wide and five high, so that they differ in more than colour.
const pictures = {
  balloons: ['..XXX..', '.XXXXX.', '.XXXXX.', '..XXX..', '...X...'],
  potatoes: ['.......', '.XXXX..', 'XXX.XXX', '.XXXXX.', '.......'],
  moths: ['XX.X.XX', 'XXXXXXX', '.XXXXX.', '.XX.XX.', '.......'],
  hermits: ['XXXXXXX', 'X.....X', 'X.XX..X', 'X.....X', 'XXXXXXX'],
  whales: ['X.X....', '.X..XX.', '.XXXXXX', '..XXXXX', '.......'],
}

const cover =
  (name) =>
  ({ d }, w, h) => {
    const [body, light, shade] = binding(name)
    // It lies on its back, the leaves towards us and the picture on what one sees of the cover.
    d(ink, 0, 0, w, h)
    d(body, 1, 1, w - 2, h - 5)
    d(light, 1, 1, w - 2)
    d(shade, 1, 1, 2, h - 2)
    d(edge, 3, 1, 1, h - 5)
    d(cream, 3, h - 4, w - 4, 2)
    d(edge, 3, h - 3, w - 4)
    d(shade, 1, h - 2, w - 2)
    for (const [v, row] of pictures[name].entries())
      for (let u = 0; u < row.length; u++) if (row[u] === 'X') d(cream, 6 + u, 2 + v)
    // The ribbon that was its tail.
    d('#a45658', w - 5, h - 2, 2, 4)
  }

// ---- what each of them does

// Somebody who has nowhere to go comes up to the line to look at her.
function wander(it, w, dt, pace = 34) {
  const { land } = it
  const h = w.hero
  const out = it.x < land.left + 38 * size
  // In the Hem the line is below them. They keep off to one side, or they would lie down where they came from.
  it.goalX ??= out ? it.x + 56 : land.state.line + 14
  const x = out ? it.goalX : land.state.line + 12
  const y = out ? land.state.low - 10 : Math.max(h.y - 20, land.top + 8 * size)
  const [dx, dy] = [x - it.x, y - middleOf(it)]
  const go = (n) => (Math.abs(n) < 3 ? 0 : Math.max(-pace, Math.min(pace, n * 2)))
  const hit = swim(w, it, go(dx), go(dy), dt)
  if (hit.x) it.goalX = it.x
  if (Math.abs(dx) > 4) it.dir = Math.sign(dx)
  else it.dir = Math.sign(h.x - it.x) || it.dir
}

const nearby = 20
const often = 1.5
// Looks for a way now and then, and follows the last one meanwhile.
function seek(it, w, dt, pace, find) {
  if (w.time > (it.asked ?? -9) + often || !it.way) {
    it.asked = w.time
    it.way = find()
  }
  if (!it.way) return false
  return along(w, it, it.way, pace, dt) || null
}

const lightsIn = (w) =>
  w.awake.flatMap((it) => {
    if (!it.kind.light || !w.here(it) || it === w.carried) return []
    return [it.kind.light(it, w) ?? []].flat().map(({ x, y }) => ({ x, y, by: it }))
  }).concat(w.gear.tools.pocket.lights().map(({ x, y }) => ({ x, y, by: w.hero })))

const on = (it, w) =>
  w.boxes.find(
    (b) => b.thing && b.thing !== it && Math.abs(b.top - it.y) < 3 && b.left < it.x && b.right > it.x,
  )?.thing ?? null

const manners = {
  // Straight up until something stops it, and there it stays.
  balloons: {
    swim(it, w, dt) {
      it.up = Math.min(60, (it.up ?? 0) + 90 * dt)
      const before = it.y
      const { y } = swim(w, it, 0, -it.up, dt)
      if (y) it.up = 10
      if (y || it.y !== before) it.content = y
    },
  },
  // Down, and there it stays, whatever happens.
  potatoes: {
    begin: (it) => (it.fall = 0),
    swim(it, w, dt) {
      it.fall = Math.min(90, it.fall + 200 * dt)
      const before = it.y
      const { y } = swim(w, it, 0, it.fall, dt)
      if (!y && it.y === before) return
      // Whatever it lies on carries it and feels its weight.
      it.under = y ? on(it, w) : null
      if (y && !it.content) {
        w.puff({ x: it.x, y: it.y, vy: -8, spread: 26, wide: 9, count: 8, life: 1, gravity: 20 })
        w.noise('muffled', it.x, it.y)
      }
      it.content = y
    },
  },
  // To the nearest light it can reach, and round it.
  moths: {
    swim(it, w, dt) {
      if (w.time > (it.looked ?? -9) + often) {
        it.looked = w.time
        const lights = lightsIn(w).filter(
          ({ x, y }) => inSea(w, x, y) && Math.hypot(x - it.x, y - middleOf(it)) < nearby * size,
        )
        const at = (col, row) =>
          lights.find(({ x, y }) => Math.hypot(leftOf(col) + 8 - x, topOf(row) + 8 - y) < 1.6 * size)
        it.way = lights.length ? wayTo(w, it, at) : null
        const end = it.way?.at(-1)
        it.lamp = end ? at(...end) : null
      }
      if (!it.lamp) {
        it.content = false
        return wander(it, w, dt)
      }
      const { x, y } = it.lamp
      const far = Math.hypot(x - it.x, y - middleOf(it))
      if (far > 1.7 * size && !along(w, it, it.way ?? [], 62, dt)) return
      // Round it at one square's distance, as far as there is room.
      it.content = true
      it.round = (it.round ?? 0) + (w.reduced ? 0.6 : 2.4) * dt
      const [u, v] = [x + 17 * Math.cos(it.round) - it.x, y + 11 * Math.sin(it.round) - middleOf(it)]
      const pace = (n) => Math.max(-62, Math.min(62, n * 6))
      swim(w, it, pace(u), pace(v), dt)
      if (Math.abs(u) > 1) it.dir = Math.sign(u)
    },
  },
  // Into the nearest hole. Whoever lives there moves out.
  hermits: {
    swim(it, w, dt) {
      if (it.den) {
        it.content = true
        return
      }
      const dens = w.awake.filter((one) => one.kind.den && w.here(one))
      const at = (col, row) => dens.find((one) => colOf(one.x) === col && rowOf(one.y - 8) === row)
      const there = dens.length ? seek(it, w, dt, 74, () => wayTo(w, it, at, 40)) : false
      if (there === false) wander(it, w, dt)
      if (!there) return
      it.den = at(colOf(it.x), rowOf(middleOf(it)))
      it.den?.kind.den(it.den, w, it)
    },
    begin: (it) => (it.den = null),
  },
  // Up to where the sea ends, and round there as large ones do.
  whales: {
    begin: (it) => (it.course = null),
    swim(it, w, dt) {
      const top = w.levelAt(R(it.x), R(middleOf(it))) ?? it.y
      // The water of the castle has only just come in and still rises.
      if (it.course !== null && middleOf(it) > top + 64) it.course = it.way = null
      if (it.course === null) {
        const row = rowOf(top + 20)
        const there = seek(it, w, dt, 58, () => wayTo(w, it, (_, r) => r === row, 40))
        if (there === false) swim(w, it, 0, -40, dt)
        if (there) it.course = it.x
        return
      }
      it.content = true
      // Under the lampshade it has the whole surface, elsewhere what is round it.
      const { left } = it.land
      const lamp = it.x > left + 162 * size
      const [from, to] = lamp
        ? [left + 165 * size, left + 181 * size]
        : [it.course - 8 * size, it.course + 8 * size]
      if (it.x > to) it.dir = -1
      if (it.x < from) it.dir = 1
      const deep = top + 24 + (w.reduced ? 0 : 5 * Math.sin(w.time * 0.7)) - middleOf(it)
      if (swim(w, it, it.dir * 30, Math.max(-20, Math.min(20, deep * 2)), dt).x) it.dir = -it.dir
    },
  },
}

function paint(name) {
  return (it, b, w, t, x, y) => {
    const calm = w.reduced || !!w.on(it.land, 'night')
    const bob = calm || name === 'potatoes' ? 0 : R(1.4 * Math.sin(t * 2.2 + it.homeX))
    const frame = calm ? 0 : Math.floor(t * 3)
    // Asleep on the bottom only its eyes stand out; somebody in a hole looks out of it.
    if (name === 'moths') emit(b.ctx, x, y - 6, 26, 0xc9a6d8, 0.35)
    if (name === 'balloons') {
      for (let n = 0; n < 9; n++)
        b.d(
          n % 3 ? cream : edge,
          x - 1 + R(1.6 * Math.sin(n * 0.8 + (calm ? 0 : t * 3))),
          y + bob + n - 1,
          1,
        )
    }
    drawFish(b.ctx, name, x, y + bob, it.dir ?? 1, frame)
  }
}

/** `title` is one of the five of `prints.fishBooks` in small letters. She reads it when she takes it up. */
export function book({ title, ...more }) {
  const name = title
  const [wide, tall] = sizeOfFish(name)
  const made = crossing({
    id: name,
    name,
    w: 16,
    h: 12,
    paint: cover(name),
    solid: true,
    fish: { size: [Math.min(wide, 14), Math.min(tall, 14)], paint: paint(name), ...manners[name] },
    title,
    ...more,
  })
  const { use } = made.kind
  made.kind.use = (it, w, h) => {
    const answer = use(it, w, h)
    if (w.carried === it) w.say(title.toUpperCase(), it, { murmur: true })
    return answer
  }
  return made
}
