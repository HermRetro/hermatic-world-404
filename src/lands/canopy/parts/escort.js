import { cream, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { wings } from '../../kit/parts/creatures/wings.js'
import { xOf, yOf } from '../squares.js'

// Wherever air goes up in this land a finch lets itself be carried by it. Whoever comes by on an umbrella is
// something like a finch, and it comes along. So does the next one: the eight places lie on one road, round the whole
// street. On the ground they sit down beside her and have patience for four seconds.
const S = Math.sin
const C = Math.cos
const patience = 4
const circling = 3.4
// How near she has to come, in pixels to the side and up or down.
const near = [66, 120]
// Where they sit beside her, the nearest first.
const seats = [-15, 15, -25, 26, -36, 37, -47, 48, -58, 59, -70, 71, 82, -83]

/** What she stands on at this place beside her, or null if there is nothing under it. */
function floorBeside(w, h, x) {
  const { ground } = h
  if (ground?.kind?.floor) {
    if (Math.abs(x - ground.x) > ground.w / 2) return null
    return ground.kind.floor(ground, Math.round(x), w) ?? null
  }
  // Ground goes up and down by a few pixels.
  const at = Math.round(x)
  for (let y = Math.round(h.y) - 7; y < h.y + 8; y++)
    if (w.plane.filled(at, y, y + 1) || w.plane.boards(at, y))
      return w.plane.filled(at, y - 12, y - 1) ? null : y
  return null
}

/** Beside her umbrella, in two short rows and a little behind, or once round it. */
function flying(it, w, h, n) {
  const all = it.joined.length
  const place = it.joined.indexOf(n)
  const t = w.reduced ? 0 : it.clock
  if (it.round > 0) {
    const a = (place / all) * 2 * Math.PI + (w.reduced ? 0 : it.round * 3.2)
    return [h.x + 66 * C(a), h.y - 44 + 34 * S(a), S(a) > 0 ? 1 : -1]
  }
  const side = place % 2 ? 1 : -1
  const back = 26 + 13 * (place >> 1)
  return [
    h.x + side * back - h.dir * 10 + 3 * S(t * 2.1 + n),
    h.y - 62 + 8 * (place >> 1) + 4 * S(t * 3.3 + n * 1.7),
    h.dir,
  ]
}

const still = (h) => !!h.ground && Math.abs(h.vx) < 12

/** Where finch `n` wants to be now: `[x, y, looks to, sits]`. */
function goalOf(it, w, h, n) {
  if (!it.joined.includes(n)) {
    // In its own warm air it goes round and round, on open wings.
    const [x, y] = it.homes[n]
    const a = w.reduced ? n : it.clock * 1.1 + n * 1.9
    return [x + 20 * C(a), y + 7 * S(a), S(a) > 0 ? -1 : 1, false]
  }
  if (still(h)) {
    const place = it.joined.indexOf(n)
    const free = it.beside[place]
    if (free) return [free[0], free[1], free[0] < h.x ? 1 : -1, true]
  }
  return flying(it, w, h, n)
}

const kind = {
  always: true,
  layer: 4,
  start(it) {
    it.wings = wings.finch
    // With the evening on them, or nobody would see who is with her.
    it.dye = { B: '#b0605a', L: '#e09a68', V: '#8387ad' }
    it.clock = it.round = it.down = 0
    it.homes = it.places.map(([c, r]) => [xOf(c) + 8, yOf(r)])
    it.at = it.homes.map(([x, y]) => ({ x, y, dir: 1, sits: false }))
    /** Who is with her, in the order they came. */
    it.joined = []
    it.beside = []
    it.stood = 0
  },
  step(it, w, dt) {
    const h = w.hero
    if (!h || w.landOf(h.x, h.y - 8) !== it.land) return
    it.clock += dt
    const down = !h.gliding && (h.ground || h.hold || h.swimming || h.ride)
    it.down = down ? it.down + dt : 0
    it.stood = still(h) ? it.stood + dt : 0
    if (it.round > 0) it.round = Math.max(0, it.round - dt)
    invite(it, w, h)
    it.land.state.flyingFinches = it.joined.length
    // Where they could sit, looked for once each time she stands still.
    if (it.stood > 0.1 && !it.beside.length)
      it.beside = seats
        .map((dx) => [h.x + dx, floorBeside(w, h, h.x + dx)])
        .filter(([, y]) => y !== null)
    if (!it.stood) it.beside = []
    for (const [n, one] of it.at.entries()) follow(it, w, h, n, one, dt)
  },
  paint(it, b, w) {
    if(it.down>0 && it.joined.length && !w.on(it.land,it.sets)){
      // One seed beside the first passenger for each second left.
      const first = it.at[it.joined[0]]
      const left = Math.ceil(patience-it.down)
      for(let n=0;n<left;n++) b.d(peach,first.x-6+4*n,first.y-14,2,2)
    }
    for (const [n, { x, y, dir, sits }] of it.at.entries()) {
      const looks = sits && Math.floor(it.clock * 0.9 + n * 0.37) % 5 === 0 ? 'peck' : 'sit'
      it.wings.draw(it, b, w, n, x, y, dir, sits ? looks : 'fly')
    }
  },
}

function invite(it, w, h) {
  if (w.on(it.land, it.sets)) {
    // Now they know her: they come from wherever they are as soon as she flies or stands still for a moment.
    const comes = h.gliding || (it.stood > 0.8 && !w.carried && !h.ground?.give)
    if (comes && !it.joined.length) {
      it.joined = it.homes.map((_, n) => n)
      for (const [n, one] of it.at.entries())
        Object.assign(one, { x: h.x + (n % 2 ? 1 : -1) * (190 + n * 14), y: h.y - 150 - n * 9 })
      w.noise('bird', h.x, h.y - 60, { volume: 0.6 })
    }
    // Whoever runs is left alone.
    if (it.joined.length && it.down > 0.3 && !it.stood) away(it, w, h)
    return
  }
  // A short whistle calls them back from the verge before they go.
  const answer=w.gear.tools.pocket.last
  if (it.joined.length && answer?.tool==='flag' && it.heard!==answer.at) {
    it.down=0
    it.heard=answer.at
    w.noise('bird',h.x,h.y-35,{volume:0.5})
  }
  if (it.down > patience && it.joined.length) return away(it, w, h)
  if (!h.gliding) return
  for (const [n, [x, y]] of it.homes.entries()) {
    if (it.joined.includes(n) || Math.abs(h.x - x) > near[0] || Math.abs(h.y - 20 - y) > near[1])
      continue
    it.joined.push(n)
    // Every one of them has a note, and together they are a tune.
    const note = it.joined.length - 1
    w.call('chime', it.at[n].x, it.at[n].y, it, 200, { note, sound: 'pluck', pitch: 0.5 })
    w.noise('bird', it.at[n].x, it.at[n].y, { volume: 0.35 })
    w.puff({ x: it.at[n].x, y: it.at[n].y, vy: -20, spread: 40, count: 6, life: 0.8, gravity: 20, size: 2, colors: [cream, peach] }) // prettier-ignore
    if (it.joined.length < it.homes.length) continue
    // The ring is closed, wherever she began it.
    it.round = circling
    done(w, it, { x: h.x, y: h.y - 40 })
  }
}

function away(it, w, h) {
  w.noise('wings', h.x, h.y - 10)
  it.joined = []
  it.beside = []
}

function follow(it, w, h, n, one, dt) {
  const with_ = it.joined.includes(n)
  const [x, y, dir, sits] = goalOf(it, w, h, n)
  const far = Math.hypot(x - one.x, y - one.y)
  // Too far for a finch: it is where it lives, and nobody has seen it get there.
  if (!with_ && far > 700) return void Object.assign(one, { x, y, dir, sits: false })
  const speed = with_ ? Math.max(260, far * 5) : 220
  const step = Math.min(1, (speed * dt) / Math.max(1, far))
  one.x += (x - one.x) * step
  one.y += (y - one.y) * step
  one.dir = far > 24 ? Math.sign(x - one.x) || 1 : dir
  one.sits = !!sits && far < 4
}

/** Eight finches over eight `places`, `[column, row]` each. `sets` is on for good once all of them fly with her. */
export const escort = ({ places, ...more }) => ({
  kind,
  free: true,
  era: 'now',
  places,
  w: 200 * 16,
  h: 80 * 16,
  ...more,
})
