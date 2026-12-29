// The Cat, black as ink. It was here before her: it sits on the end of a line that begins nowhere. When she
// comes near it goes ahead, straight on up, and where it walks there is a line, as with her. Afterwards it is
// wherever a cat would be, on this side or the other, and nobody ever sees it arrive.
import { animal } from '../../kit/parts/creatures/manners.js'
import { cat as tom } from '../../kit/parts/creatures/cat.js'
import { mood } from '../../kit/parts/creatures/being.js'
import { footing, stand } from '../../kit/steer.js'
import { across, down, fold, house, wire } from '../look/places.js'
import { falling } from './line/strokes.js'
import { prompts } from '../../words.js'

/** Where it sits first, where its slope meets the Wire, and where on that it sits down. */
export const perches = { first: [164, 34], corner: [148, wire.row], last: 146.2 }
const pace = 90
// It lets her come so near.
const wary = 96

const [startX, startY] = [across(perches.first[0]) + 8, down(perches.first[1]) + 8]
const climb = startX - across(perches.corner[0])
const whole = climb + across(perches.corner[0]) - across(perches.last)

/** Out of the picture, so nobody sees it come or go. */
const unseen = { x: 700, y: 420 }
/** Seconds it lets itself be stroked before it remembers that it is a cat. */
const leans = 2.6
const walks = 46

// It goes ahead of her in the same way she does: the stroke grows under its feet.
function draw({ land }, x) {
  const col = Math.floor((x - land.left) / 16)
  const row = col - perches.first[0] + perches.first[1]
  const { line, threads } = land.state
  if (line.draw(col, row, falling)) threads.add(col, row, falling)
}

function settle(it, gone) {
  it.way = gone
  const up = Math.min(gone, climb)
  it.x = startX - gone
  it.y = startY - up
}

// The height of whatever would hold it near a place, also a stroke or a chair, or null.
function holding(w, it, x, y, reach) {
  for (let n = 0; n <= reach; n++)
    for (const v of n ? [y - n, y + n] : [y]) if (footing(w, it, x, v)) return Math.round(v)
  return null
}

// ---- where it is when it is not on its way: the Wire, the hooks, the roof, the barrel, and once the Chair
// stands at the table, of course the Chair

const spots = {
  wire: { x: across(perches.last), y: down(wire.row) },
  hooks: { x: across(98), y: down(37) },
  roof: { x: across(119) + 8, y: down(house.ridge + 1) },
  barrel: { x: across(124), y: down(53) },
}

function chairOf({ land }, w) {
  if (!w.on(land, 'chair')) return null
  const one = land.things.find((other) => other.name === 'chair' && w.carried !== other)
  return one && !land.state.desk?.open ? { x: one.x, y: one.y - 16 } : null
}

function haunt(it, w) {
  const h = w.hero
  if (h.x < fold) return spots.hooks
  const visits = Math.max(1, w.visits(it.land.id))
  const low = h.y > down(43)
  if (visits < 2) return spots.wire
  return (
    (visits % 2 || low ? chairOf(it, w) : null) ?? [spots.wire, spots.roof, spots.barrel][visits % 3]
  )
}

const far = (a, h) => Math.abs(a.x - h.x) > unseen.x || Math.abs(a.y - h.y) > unseen.y

// It changes over only while neither place is in the picture, and only to where something would hold it.
function moveOver(it, w) {
  const to = haunt(it, w)
  if (!to || (Math.abs(to.x - it.x) < 20 && Math.abs(to.y - it.y) < 20)) return
  if (!far(it, w.hero) || !far(to, w.hero)) return
  const y = holding(w, it, to.x, to.y, 10)
  if (y === null) return
  it.x = to.x
  it.y = y
  it.loose = to !== spots.wire
}

// ---- and what it does there

const hatOf = ({ land }) => land.things.find((other) => other.name === 'hat' && !other.gone)

// Set down beside it a hat is a house. Then the hat has two ears.
function moveIn(it, w) {
  const hat = hatOf(it)
  if (!hat) return
  if (it.in && (w.carried === hat || Math.abs(hat.x - it.inAt) > 4)) {
    Object.assign(it, { in: null, x: hat.x + (w.hero.x < hat.x ? 1 : -1) * 6, y: it.inY, loose: true })
    w.noise('cat', it.x, it.y - 8)
    return
  }
  const near = Math.abs(hat.x - it.x) < 60 && Math.abs(hat.y - it.y) < 24
  if (it.in || !it.wants || !near || w.carried === hat || !hat.under) return
  Object.assign(it, { in: hat, inAt: hat.x, inY: hat.y, wants: false })
  w.noise('rustle', hat.x, hat.y - 10)
}

// One step sideways along whatever carries it, up and down slopes. False where that ends.
function go(it, w, x, dt) {
  const way = Math.sign(x - it.x)
  it.dir = way || it.dir
  it.pace = walks
  const to = it.x + way * Math.min(Math.abs(x - it.x), walks * dt)
  const y = holding(w, it, to, it.y, 6)
  if (y === null) return void (it.pace = 0)
  it.x = to
  it.y = y
  it.loose = true
}

function live(it, w, dt) {
  const h = w.hero
  it.pace = 0
  it.fond = Math.max(0, it.fond - dt)
  moveIn(it, w)
  if (it.in) return Object.assign(it, { x: it.in.x, y: it.in.y })
  // She may have taken the chair or moved the hat out from under it.
  if (it.loose && !stand(w, it, dt)) return
  const hat = hatOf(it)
  const level = Math.abs(h.y - it.y) < 60
  // What she has on her head there is a good place for a cat.
  if (hat && w.carried === hat && level && Math.abs(h.x - it.x) < 260) {
    it.wants = true
    if (Math.abs(h.x - it.x) > 44) go(it, w, h.x, dt)
    else it.dir = Math.sign(h.x - it.x) || it.dir
    return
  }
  // Sits she still, it comes and sits down a square away, and looks the other way.
  if ((h.sit > 1 || w.time < it.called) && level && Math.abs(h.x - it.x) < 220) {
    const side = Math.sign(it.x - h.x) || 1
    const goal = h.x + side * 24
    if (Math.abs(goal - it.x) > 3) go(it, w, goal, dt)
    if (!it.pace) it.dir = side
    return
  }
  // On a narrow line she can step right onto it. Leave enough room
  // for the two silhouettes without slipping out of reach of her hand.
  if (h.ground && Math.abs(h.vx) < 4 && Math.abs(it.x - h.x) < 18 && Math.abs(it.y - h.y) < 10) {
    const side = Math.sign(it.x - h.x) || -h.dir
    for (const way of [side, -side]) {
      const x = h.x + way * 19
      if (holding(w, it, x, h.y, 6) === null) continue
      go(it, w, x, dt)
      if (it.pace) return
    }
  }
  it.dir = it.fond > 0 ? it.dir : h.x < it.x ? -1 : 1
  if (w.ticks % 30 === 0) moveOver(it, w)
}

const { paint } = tom().kind
const kind = animal('cat', {
  always: true,
  reach: 16,
  acceptsTool: (it, w) => !it.in && !w.hero.old && (!it.way || it.way >= whole),
  touchedBy: {
    flag(it, w) {
      it.called = w.time + 4
      if (it.way >= whole) w.noise('cat', it.x, it.y - 8)
    },
  },
  start(it, w) {
    Object.assign(it, { dir: 1, pace: 0, fond: 0, called: 0, in: null, wants: false, loose: false })
    mood(it, 'sit')
    settle(it, w.on(it.land, 'cat-up') ? whole : 0)
  },
  hum: () => 'cat',
  prompt: (it) => (it.way < whole || it.in || it.pace ? null : prompts.touch),
  // It leans on her hand, once. Then it remembers that it is a cat.
  use(it, w, h) {
    if (it.fond > 0) {
      it.dir = Math.sign(it.x - h.x) || 1
      w.noise('hop', it.x, it.y, { volume: 0.3 })
    } else {
      it.dir = Math.sign(h.x - it.x) || 1
      it.fond = leans
      w.noise('cat', it.x, it.y - 8)
    }
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < wary && Math.abs(h.y - it.y) < wary
    if (it.way >= whole) return live(it, w, dt)
    if (it.way === 0 && !it.pace) {
      if (!near && w.time >= it.called) return
      it.called = 0
      w.noise('cat', it.x, it.y - 8)
      it.pace = pace
      it.dir = -1
    }
    if (!it.pace) return void (it.dir = h.x < it.x ? -1 : 1)
    // On a slope it is no faster than on the level.
    const steep = it.way < climb ? Math.SQRT1_2 : 1
    settle(it, Math.min(whole, it.way + pace * steep * dt))
    if (it.way < climb) draw(it, it.x)
    if (it.way < whole) return
    it.pace = 0
    w.set(it.land, 'cat-up', true, true)
  },
  paint(it, b, w, t) {
    // The first few prints outlast the cat. They are on the stroke it
    // actually drew, so a traveller arriving late still sees the turn.
    if (it.way > 0 && !w.on(it.land, 'wind')) {
      for (let step = 20; step < Math.min(140, it.way - 9); step += 36) {
        const x = startX - step,
          y = startY - step
        b.d('#a27b67', x + 3, y - 6, 3, 3)
        b.d('#a27b67', x + 1, y - 7, 1, 2)
        b.d('#a27b67', x + 3, y - 9, 2, 2)
        b.d('#a27b67', x + 6, y - 8, 1, 2)
      }
    }
    if (it.in) return ears(it, b, w, t)
    const leans = it.fond > 1.4 && !w.reduced ? it.dir * 2 : 0
    it.x += leans
    paint(it, b, w, t)
    it.x -= leans
  },
})

// Two ears on either side of the tip, and now and then one of them turns.
function ears(it, b, w, t) {
  const [x, y] = [Math.round(it.x), it.in.y - 30]
  const twitch = !w.reduced && t % 3.7 < 0.2 ? 1 : 0
  for (const [u, up] of [
    [-11, 0],
    [5, twitch],
  ])
    // prettier-ignore
    for (let v = 0; v < 7; v++) {
      b.d('#11172f', x + u + 3 - (v >> 1), y - 4 + v + up + (u < 0 ? 4 : 0), 1 + 2 * (v >> 1), 1)
      if (v > 2) b.d('#8f8c94', x + u + 3, y - 4 + v + up + (u < 0 ? 4 : 0), 1, 1)
    }
}

const coat = {
  P: '#11172f',
  V: '#2b2a4d',
  g: '#2b2a4d',
  C: '#8f8c94',
  s: '#e9e4d4',
  Y: '#ffcc87',
}

export const cat = (more) => ({
  kind,
  w: 14,
  h: 14,
  weight: 0.5,
  shy: 0,
  minds: false,
  dye: coat,
  free: true,
  layer: 1,
  ...more,
})
