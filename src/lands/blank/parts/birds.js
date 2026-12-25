// The birds on the Wire, as small as commas. There is one more of them every time she comes, and one in the row
// is square. Whoever lands among them sends them up: they go round once and come down on the newest line, for
// they like to be the first. Whoever sits down hears them, one after the other. And they know every tune.
import { luck } from '../../kit/parts/creatures/being.js'
import { at } from '../../kit/place.js'
import { level } from './line/strokes.js'
import { across, down, picture, wire } from '../look/places.js'

const most = 9
/** Where on the Wire they sit, in squares, and between them the square one. */
const row = [150, 151.1, 152.6, 149.2, 153.4, 154.9, 148.1, 156.2, 157.5]
const wary = 64
/** Seconds: in the air, and sitting on her line before they go back. */
const [flies, stays] = [2.6, 14]
const notes = [0, 2, 4, 2, 1, 3, 4, 1, 0]
const between = 0.62

const seat = (n) => ({ x: across(row[n]), y: down(wire.row) })

// One on each of the strokes she drew last. Who finds no room there goes to the upper edge of the Picture.
function perchOf(it, n) {
  const last = it.trail.at(-1 - n)
  return last && Math.abs(last.col - 150) < 40
    ? { x: across(last.col) + 8, y: down(last.row) + (last.kind === level ? 0 : 8) }
    : { x: across(picture.right - 4) + n * 9 - 40, y: down(picture.top) }
}

// Strokes dry, and then nobody knows any more which was the last. The birds do.
function watch(it) {
  const one = it.land.state.wet?.at(-1)
  if (!one || one === it.newest) return
  it.newest = one
  it.trail.push({ col: one.col, row: one.row, kind: one.kind })
  if (it.trail.length > most) it.trail.shift()
}

// In a bow from where it is to where it wants to be.
function bow(bird, u) {
  const { from, to } = bird
  const s = u * u * (3 - 2 * u)
  const round = Math.sin(u * Math.PI)
  bird.x = from.x + (to.x - from.x) * s + 60 * bird.way * Math.sin(u * Math.PI * 2)
  bird.y = from.y + (to.y - from.y) * s - (46 + 9 * bird.n) * round
}

function send(it, w, where) {
  it.birds.forEach((bird, n) => {
    const to = where(n)
    Object.assign(bird, {
      from: { x: bird.x, y: bird.y },
      to,
      at: -n * 0.07,
      up: true,
      dir: to.x < bird.x ? -1 : 1,
    })
  })
  it.since = 0
  w.noise('wings', it.birds[0].x, it.birds[0].y)
}

const kind = {
  name: 'bird',
  animal: true,
  always: true,
  layer: 1,
  start(it, w) {
    it.seed = 77
    it.birds = []
    it.trail = []
    Object.assign(it, { away: false, since: 0, tune: 0, song: null })
    kind.gather(it, w)
  },
  gather(it, w) {
    const many = Math.min(most, 3 + Math.max(0, w.visits(it.land.id) - 1))
    for (let n = it.birds.length; n < many; n++)
      it.birds.push({
        n,
        ...seat(n),
        dir: n % 3 ? -1 : 1,
        way: n % 2 ? 1 : -1,
        at: 0,
        up: false,
        wait: 0,
      })
  },
  hear(it, w, { name, x }) {
    if (name.startsWith('tune:')) Object.assign(it, { tune: 1.2, tuneX: x })
    else if ((name === 'thud' || name === 'crack' || name === 'knock') && !it.away) kind.rise(it, w)
  },
  rise(it, w) {
    it.away = true
    // Their line is the newest at this moment. If she goes on drawing, all the better.
    send(it, w, (n) => perchOf(it, n))
  },
  step(it, w, dt) {
    const h = w.hero
    if (w.ticks % 60 === 0) kind.gather(it, w)
    watch(it)
    it.tune = Math.max(0, it.tune - dt)
    it.since += dt
    const flying = it.birds.some((bird) => bird.up)
    const [first] = it.birds
    const close = it.birds.some((bird) => Math.abs(bird.x - h.x) < wary && Math.abs(bird.y - h.y) < 40)
    const hasty = Math.abs(h.vx) > 60 || !h.ground
    if (!flying && close && hasty && !it.away) kind.rise(it, w)
    else if (!flying && it.away && it.since > stays && Math.abs(across(row[1]) - h.x) > wary + 40) {
      it.away = false
      send(it, w, seat)
    }
    for (const bird of it.birds) {
      if (bird.up) {
        bird.at += dt / flies
        if (w.reduced && bird.at > 0) bird.at = 1
        if (bird.at >= 1) Object.assign(bird, bird.to, { up: false })
        else if (bird.at > 0) bow(bird, bird.at)
      } else if ((bird.wait -= dt) < 0) {
        // It looks about, now here, now there.
        bird.wait = 1.4 + 3.5 * luck(it)
        bird.dir = it.tune ? Math.sign(it.tuneX - bird.x) || 1 : luck(it) < 0.5 ? -1 : 1
      }
    }
    it.x = first.x
    it.y = first.y
    sing(it, w, h, dt)
  },
  paint(it, b, w, t) {
    for (const bird of it.birds) one(it, b, w, t, bird)
  },
}

// She sits, and they sing the row up and down, each its own note.
function sing(it, w, h, dt) {
  const near = Math.abs(h.x - it.x) < 230 && Math.abs(h.y - it.y) < 130
  if (w.quiet < 1 || !near || it.birds.some((bird) => bird.up)) return void (it.song = null)
  it.song ??= { at: -0.6, last: -1 }
  it.song.at += dt
  const n = Math.floor(it.song.at / between)
  if (n === it.song.last || n < 0) return
  it.song.last = n
  const long = notes.length + 5
  if (n % long >= notes.length) return
  const bird = it.birds[n % it.birds.length]
  bird.sings = w.time
  w.play({ x: bird.x, y: bird.y, h: 8, name: it.name, kind }, notes[n % long], {
    name: 'chirp',
    over: 6,
    range: 200,
  })
}

const black = '#11172f'
function one(it, b, w, t, bird) {
  const [x, y] = [Math.round(bird.x), Math.round(bird.y)]
  const { dir } = bird
  if (bird.up && bird.at > 0) {
    const flap = Math.floor(t * 7 + bird.n) % 2
    b.d(black, x - 3, y - 5, 6, 3)
    b.d(black, x + (dir > 0 ? 3 : -5), y - 6, 2, 2)
    if (flap) {
      b.d(black, x - 2, y - 9, 2, 4)
      b.d(black, x - 3, y - 11, 2, 3)
    } else b.d(black, x - 2, y - 3, 3, 3)
    return
  }
  const sings = w.time - (bird.sings ?? -9) < 0.3
  const nods = it.tune > 0 && !w.reduced && Math.floor(t * 2.5 + bird.n * 0.5) % 2 ? 1 : 0
  b.d(black, x - 3, y - 5, 7, 4)
  b.d(black, x - dir * 5, y - 3, 3, 1)
  b.d(black, x + dir * 2 - 1, y - 8 + nods - (sings ? 1 : 0), 4, 4)
  b.d('#fffdf2', x + dir * 3, y - 7 + nods - (sings ? 1 : 0), 1, 1)
  b.d(black, x + dir * 5, y - 6 + nods - (sings ? 1 : 0), sings ? 2 : 1, 1)
  b.d(black, x - 1, y - 1, 1, 1)
  b.d(black, x + 2, y - 1, 1, 1)
}

export const birds = at(150, wire.row - 1, { kind, id: 'birds', free: true, w: 90, h: 14, keen: 400 })
