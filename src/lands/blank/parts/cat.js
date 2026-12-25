// The Cat, black as ink. It was here before her: it sits on the end of a line that begins nowhere. When she
// comes near it goes ahead, straight on up, and where it walks there is a line, as with her.
import { animal } from '../../kit/parts/creatures/manners.js'
import { cat as tom } from '../../kit/parts/creatures/cat.js'
import { mood } from '../../kit/parts/creatures/being.js'
import { across, down, wire } from '../look/places.js'
import { falling } from './line/strokes.js'

/** Where it sits first, where its slope meets the Wire, and where on that it sits down. */
export const perches = { first: [164, 34], corner: [148, wire.row], last: 144.5 }
const pace = 90
// It lets her come so near.
const wary = 96

const [startX, startY] = [across(perches.first[0]) + 8, down(perches.first[1]) + 8]
const climb = startX - across(perches.corner[0])
const whole = climb + across(perches.corner[0]) - across(perches.last)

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

const { paint } = tom().kind
const kind = animal('cat', {
  start(it, w) {
    it.dir = 1
    it.pace = 0
    mood(it, 'sit')
    settle(it, w.on(it.land, 'cat-up') ? whole : 0)
  },
  hum: () => 'cat',
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < wary && Math.abs(h.y - it.y) < wary
    if (it.way === 0 && !it.pace) {
      if (!near) return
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
  paint,
})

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
