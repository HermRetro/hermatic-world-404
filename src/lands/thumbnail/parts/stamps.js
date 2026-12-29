import { cream, ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'

import { circle, ring } from '../../kit/ring.js'
import { blockAt, corner } from '../lattice.js'
import { lit } from './focus.js'
import { sizeOf, stamp } from '../look/stamps.js'

// Five small pictures and an empty frame. Each picture is a room as it lies in the dark, with somebody black and
// white in it. Whoever goes there and sits down where she sits on the stamp has her picture taken.

const R = Math.round
const patience = 2
/** @returns {[number, number]} */
const place = (col, row) => [corner[0] + col * 16, corner[1] + row * 16]
const close = (h, [x, y], aside, up) => Math.abs(h.x - x) < aside && h.y <= y + 3 && h.y > y - up
const gone = (w) => w.found.has('on:road/home-thumbnail')

// The basket that comes down to the jetty from the canopy, half way along its cable.
const middle = -5272
const stop = place(230, 52)[0]
const lands = ({ ends }) => ends?.some((end) => Math.abs(end.x - stop) < 40)
const inBasket = (h) => h.ride?.stance === 'sit' && !!h.ride.ride && lands(h.ride.ride)
const onTheLine = (h) => inBasket(h) && Math.abs(h.x - middle) < 170

/** Letter in the save, and where she has to be. */
const sights = {
  jetty: { letter: 'j', here: (h) => close(h, place(225, 52), 26, 22) },
  lawn: { letter: 'l', here: (h) => close(h, place(43.5, 54), 20, 16) },
  hall: {
    letter: 'h',
    here: (h, w) => close(h, place(99.5, gone(w) ? 74 : 69), 44, 14),
    // Its own glow and the light in the chimney belong to the place, and so does the lantern on its hook.
    counts: (light, it) =>
      !light.beam && !near(light, it.square, 40) && !(it.hung.has && near(light, it.hung.has, 6)),
  },
  cellar: { letter: 'c', here: (h) => close(h, place(136.5, 74), 24, 4) },
  sky: { letter: 's', here: onTheLine, counts: () => false },
}
const near = (light, it, up) => !!it && Math.hypot(light.x - it.x, light.y - it.y + up) < 6

const hasIt = (it, name) => it.land.kept.stamps.includes(sights[name].letter)
const all = (it) => Object.keys(sights).every((name) => hasIt(it, name))

/** Whether it is as dark round her as on the stamp. */
function dim(it, w, { counts }) {
  const { x, y } = w.hero
  const [col, row] = blockAt(x, y - 10)
  return !lit(
    w.lights.filter((light) => !counts || counts(light, it)),
    col,
    row,
  )
}

function taken(it, w, name) {
  const h = w.hero
  it.land.kept.stamps += sights[name].letter
  w.save()
  w.noise('click', h.x, h.y - 20)
  ring(w, it.land, h.x, h.y - 18, { from: 26, to: 5, lasts: 0.4 })
  // One point of light goes home into the album.
  w.add(it.land, { kind: point, x: h.x, y: h.y - 20, w: 8, h: 8, goal: [it.x, it.y - 60] })
  w.event ??= 'secret'
  if (!all(it)) return
  w.set(it.land, it.sets, true, true)
}

const point = {
  layer: 6,
  start(it, w) {
    it.from = [it.x, it.y]
    it.born = w.time
  },
  step(it, w) {
    const age = w.time - it.born
    if (age > 2.6) return w.remove(it)
    const [dx, dy] = [it.goal[0] - it.from[0], it.goal[1] - it.from[1]]
    const far = Math.max(1, Math.hypot(dx, dy))
    const long = Math.max(0, age - 0.7) ** 2 * 260
    it.x = it.from[0] + (dx / far) * Math.min(far, long)
    it.y = it.from[1] - 26 * Math.min(1, age * 1.6) + (dy / far) * Math.min(far, long)
    if (w.ticks % 6 === 0) w.puff({ x: it.x, y: it.y, count: 1, life: 0.5, spread: 6, glow: true })
  },
  near(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d('#c57351', x - 3, y - 1, 7, 3)
    b.d('#c57351', x - 1, y - 3, 3, 7)
    b.d(cream, x - 1, y - 1, 3, 3)
  },
}

// Four corners as in a photograph album close round her while she keeps still. Where a light is on her that is
// not on the stamp they stop half way and stay open.
const mount = {
  always: true,
  layer: 6,
  near(it, b, w) {
    const { part, open } = it
    if (!part) return
    const { hero } = w
    const [x, y] = [R(hero.x), R(hero.y) - 14]
    const far = R(46 - 22 * Math.min(1, part))
    const tone = open ? '#b0805a' : '#fff3bb'
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const [u, v] = [x + s * far, y + t * R(far * 0.86)]
        for (let n = 0; n < 9; n += open ? 2 : 1) {
          b.d(tone, u - s * n, v)
          b.d(tone, u, v - t * n)
        }
        b.d(ink, u + s, v + t)
        if (open) continue
        for (let n = 1; n < 6; n++) for (let k = 1; k < 6 - n; k++) b.d(peach, u - s * n, v - t * k)
      }
    if (!open && part > 0.98) circle(b, x, y, 20, cream)
  },
}

function watch(it, w, dt) {
  const h = w.hero
  const sits = h.sit > 0.15 || inBasket(h)
  const name = sits && Object.keys(sights).find((one) => !hasIt(it, one) && sights[one].here(h, w))
  const { frame } = it
  if (!name) return void (it.still = frame.part = 0)
  if (name === 'sky' && h.ride.ride.v > 60) h.ride.ride.v = 60
  frame.x = h.x
  frame.y = h.y
  frame.open = !dim(it, w, sights[name])
  it.still = frame.open ? Math.min(patience * 0.5, it.still + dt) : it.still + dt
  frame.part = it.still / patience
  if (it.still < patience) return
  it.still = frame.part = 0
  taken(it, w, name)
}

// Left upper corner of each picture on the wall, from the middle of the floor, one pixel to a square.
const hung = {
  jetty: [-46, -124],
  lawn: [1, -125],
  hall: [-45, -96],
  cellar: [-17, -97],
  sky: [-16, -70],
  terrace: [-19, -43],
}

const gold = ['#c98446', '#ffcc87', '#fff3bb']
const wood = ['#5a3540', '#84614f', '#b0805a']
/** @param {any} b @param {string[]} tones */
function framed(b, x, y, wide, high, tones) {
  const [dark, mid, light] = tones
  b.d(ink, x - 3, y - 3, wide + 6, high + 6)
  b.d(mid, x - 2, y - 2, wide + 4, high + 4)
  b.d(light, x - 2, y - 2, wide + 4, 1)
  b.d(dark, x - 2, y + high + 1, wide + 4, 1)
  b.d(ink, x - 1, y - 1, wide + 2, high + 2)
}
const shown = (it, w, name) => (name === 'hall' && gone(w) ? 'hallAfterRide' : name)

// The same room is visible in the hollow stone on the terrace.
export function missingStamp(it, w) {
  const name = Object.keys(sights).find((one) => !hasIt(it, one))
  return name ? shown(it, w, name) : 'terrace'
}

const kind = {
  always: true,
  layer: -4,
  reach: 4,
  sign: { x: 0, y: -8 },
  start(it, w) {
    const find = (name) => it.land.things.find((one) => one.name === name && !one.gone)
    it.square = find('big')
    it.hung = find('lantern-2-hook')
    it.still = 0
    it.frame = w.add(it.land, { kind: mount, x: it.x, y: it.y, w: 100, h: 100, part: 0, open: false })
  },
  touchedBy: { lens: true },
  toolPoint: (it) => ({ x: it.x, y: it.y - 42 }),
  prompt: () => 'Look',
  use(it, w) {
    w.read({ look: 'postcard', leaves: leavesOf(it, w) })
    return 'read'
  },
  step(it, w, dt) {
    watch(it, w, dt)
    // The last frame fills before her eyes, whenever she comes here next.
    const h = w.hero
    if (all(it) && !w.kept(it) && Math.abs(h.x - it.x) < 60 && Math.abs(h.y - it.y) < 40)
      done(w, it, { y: it.y - 32 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [name, [u, v]] of Object.entries(hung)) {
      const last = name === 'terrace'
      const [wide, high] = sizeOf(name, 1)
      const has = last ? all(it) : hasIt(it, name)
      framed(b, x + u, y + v, wide, high, has ? gold : wood)
      if (!last || has) stamp(b, shown(it, w, name), x + u, y + v, 1)
      else {
        b.d('#cfc09f', x + u, y + v, wide, high)
        b.d('#b8a888', x + u, y + v, wide, 1)
        // Somebody has written very small below it.
        for (const [k, n] of [[-3, 2], [0, 2], [3, 2]]) b.d('#4b3a63', x + u + 20 + k, y + v + 13, n, 1) // prettier-ignore
      }
    }
  },
}

const large = 4
function leavesOf(it, w) {
  const { words, label } = it
  const leaf = (name, has) => {
    const [wide, high] = sizeOf(name, large)
    return {
      shows: words[name].shows,
      card: [wide + 16, high + 16],
      tall: high,
      art(b) {
        if (has) {
          b.d(gold[0], -5, -5, wide + 10, high + 10)
          b.d(gold[1], -4, -4, wide + 8, high + 8)
          b.d(ink, -1, -1, wide + 2, high + 2)
        }
        stamp(b, name, 0, 0, large)
      },
    }
  }
  const five = Object.keys(sights).map((name) => leaf(shown(it, w, name), hasIt(it, name)))
  return [...five, all(it) ? leaf('terrace', true) : { text: label }]
}

/** The wall of stamps: `words` tell each picture to whoever cannot see it, `label` stands under the empty frame. */
export const stamps = (options) => ({
  id: 'stamp-wall',
  kind,
  w: 92,
  h: 124,
  sets: 'stamps',
  free: true,
  ...options,
})
