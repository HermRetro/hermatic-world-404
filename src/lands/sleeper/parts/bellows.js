import { ink } from '../../../art/brush.js'
import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'

// The leather between two carriages. Whoever comes down on it is thrown back up with a wheeze: ten squares,
// so the roofs are always within reach again. Each has its own note.
const rows = 10
const high = 32
const give = 9

const throwing = Math.sqrt(2 * defaultMovement.gravity * (rows * 16 + 6))

function wheeze(it, w, body, part) {
  if (body) body.vy = -throwing * part
  it.flat = 1
  // Whoever plays all seven of them is heard by the whole train (`parts/scale.js`).
  if (!body || body === w.hero) it.land.state.wheeze = { note: it.note, x: it.x, y: it.y }
  w.play(it, it.note % 5, { name: 'bellows', sound: 'puff', up: 40 })
  w.puff({ x: it.x, y: it.y - high, wide: 26, vy: -20, count: 5, colors: ['#7a4260', '#c57351'] })
}

const kind = {
  layer: 1,
  // Her boots squeeze the folds from above. An open umbrella can
  // play the same leather through the mouth underneath.
  touchedBy: {umbrella:(it,w)=>wheeze(it,w,null,0)},
  acceptsTool: (it,w)=>w.meets(it) && w.hero.y>it.y && it.flat<0.25,
  toolPoint:it=>({x:it.x,y:it.y-1}),
  start(it) {
    it.flat = 0
    it.held = 0
  },
  box: (it) => ({
    left: it.x - 32,
    right: it.x + 32,
    top: it.y - high,
    bottom: it.y - high + 6,
    ledge: true,
  }),
  push(it, w, h, input) {
    if (h.ground !== it || input.down) {
      it.held = 0
      return
    }
    if (++it.held < 6) return
    it.held = 0
    wheeze(it, w, h, 1)
    h.ground = null
    h.coyote = h.buffer = 0
    h.flung = true
  },
  step(it, w, dt) {
    it.flat = Math.max(0, it.flat - dt * 2.4)
    for (const one of w.awake)
      if (one.under === it && one.weight !== undefined && one.weight < 3) {
        one.under = null
        wheeze(it, w, one, 0.8 / Math.sqrt(Math.max(1, one.weight)))
      }
  },
  paint(it, { d }, w) {
    const down = w.reduced ? 0 : Math.round(give * Math.max(it.flat, it.held ? 0.7 : 0))
    const [left, top, foot] = [it.x - 32, it.y - high + down, it.y]
    d(ink, left, top, 64, foot - top)
    // Eight folds; pressed together they grow darker.
    for (let n = 0; n < 8; n++) {
      const x = left + n * 8
      d('#41234b', x, top + 1, 7, foot - top - 2)
      d('#5a3158', x, top + 1, 4, foot - top - 2)
      d('#9f514b', x + 1, top + 2, 1, foot - top - 4)
      d('#c57351', x, top, 7, 2)
      d('#ffcc87', x + 1, top, 4, 1)
    }
    // A single lip points down the train. Seven studs carry a successful
    // passage from one concertina to the next.
    d(ink,left+15,foot-6,34,6)
    for(let n=0;n<7;n++)
      d(n<(it.land.state.scale?.got??0)||w.on(it.land,'scale')?'#fee3a6':'#904557', left+43-4*n,foot-4,2,2)
    for (const x of [left, left + 60]) {
      d(ink, x, top - 2, 4, foot - top + 2)
      d('#ed965b', x + 1, top - 1, 1, foot - top)
    }
  },
}

/** Its square is the left one of the two in the middle, right above the gangway. */
export const bellows = ({ note, ...more }) => ({
  kind,
  era: 'now',
  note,
  w: 64,
  h: high,
  dx: 8,
  free: true,
  ...more,
  only:more.when,
})
