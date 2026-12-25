import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { toward } from '../../kit/parts/machinery.js'
import { piece } from '../../kit/parts/pieces/index.js'
import { square } from '../../kit/parts/squares/square.js'
import { small } from '../../kit/parts/views/small.js'
import { little, sash } from '../look/little-room.js'
import { arrow, places } from './arrow.js'

// A lit room with its door against the rock. It is only a window: whoever takes it by its bar can put it down
// somewhere else. What the Arrow does with it, see `arrow.js`.
const size = 16
// The tip holds it by the middle of its bar, ninety pixels over its foot.
const held = 90
// Where it comes to stand: over which column its middle is, on the saucers that have room for it.
const stands = { 1: 118.5, 3: 46.5, 6: 155.5 }
const spot = (n) => [-2640 + stands[n] * size, places[n].y + held]
// Through the glass on its wall one sees where it is not.
const views = { shelf: [146, 21, 20, 14], cliff: [38, 27, 20, 14] }
const drifting = 26
const inks = { sky: '#5b6fae', wall: '#2f4275', rock: '#8fa3c8', edge: '#ffffff', boards: '#c57351' }

const arrowOf = (land) => land.things.find((one) => one.kind === arrow().kind)

/** Whether she is in it. */
const inside = (it, h) => Math.abs(h.x - it.x) < 40 && h.y > it.y - 84 && h.y < it.y - 8

const pane = {
  layer: -1,
  reach: 26,
  start: (it, w) => (it.up = w.kept(it) ? 1 : 0),
  box: (it) =>
    it.up > 0.9
      ? null
      : {
          left: Math.round(it.x) - 8,
          right: Math.round(it.x) + 8,
          top: Math.round(it.y) - 64,
          bottom: Math.round(it.y),
        },
  // Whatever has come along with her does not stand in front of the catch.
  first: () => 20,
  // The catch is on the inside.
  prompt: (it, w) => (w.kept(it) ? null : w.hero.x > it.x ? 'Open' : 'Knock'),
  use(it, w) {
    if (w.hero.x < it.x) w.call('glass', it.x, it.y - 30, it, 90)
    else if (done(w, it)) w.call('shut', it.x, it.y - 30, it, 160)
    return 'operate'
  },
  step(it, w, dt) {
    if (w.kept(it)) it.up = w.reduced ? 1 : Math.min(1, it.up + dt * 2.4)
  },
  paint: (it, b) => sash(b, Math.round(it.x), Math.round(it.y), it.up),
}

const map = `
=======
:......
:......
:......
p..q.v.
=======
`

/**
 * The Window. Which saucer it stands at is kept in `land.kept.window`. The list starts with the room itself.
 */
export function room({ id }) {
  const [own, ...crew] = piece({
    id,
    map,
    bare: true,
    x: spot(6)[0],
    y: spot(6)[1],
    rests: [1, 3, 6],
    things: {
      p: { kind: pane, id: id + '-pane', w: 16, h: 64, free: true },
      q: square({
        art: 'overflow-3',
        // Beside the lamp, as if it were another.
        place: (w, it) => [it.aboard.x - 20, it.aboard.y - 32],
        trust: (w, it) => inside(it.aboard, w.hero),
      }),
      v: small({
        at: views.cliff,
        scale: 2,
        frame: 'wood',
        mount: 'wall',
        inks,
        dx: -14,
        dy: -26,
        free: true,
      }),
    },
    draw(it, b, w, t) {
      little(b, it.x, it.y, { sway: Math.round(it.sway), t: w.reduced ? 0 : t })
      emit(b.ctx, it.x + 2, it.y - 62, 84, '#ffcc87', 0.75)
    },
    grasp: (it) => (it.phase === 'stands' ? [it.x, it.y - held] : null),
    taken(it, w) {
      it.phase = 'hangs'
      w.call('loosen', it.x, it.y, it, 260)
      w.puff({ x: it.x, y: it.y, wide: 100, count: 12, spread: 30, vy: -8 })
    },
    let(it, w, n) {
      it.phase = 'stands'
      it.land.kept.window = n
      w.save()
      w.call('thud', it.x, it.y, it, 320)
      w.puff({ x: it.x, y: it.y, wide: 110, count: 14, spread: 46, vy: -20 })
    },
  })
  const base = own.kind
  const kind = {
    ...base,
    light: (it) => ({ x: it.x, y: it.y - 60, radius: 90 }),
    start(it, w) {
      ;[it.homeX, it.homeY] = spot(it.land.kept.window)
      it.phase = 'stands'
      it.sway = 0
      base.start(it, w)
      it.view = it.crew.find((one) => one.part)
      face(it)
    },
    step(it, w, dt) {
      base.step(it, w, dt)
      const one = arrowOf(it.land)
      const flies = one?.held === it
      if (flies) hang(it, one, dt)
      // The lamp swings after it, and a little to and fro when it has been put down.
      const pull = flies && one.route?.length ? Math.sign(one.route[0].x - one.x) * -4 : 0
      it.sway = w.reduced ? 0 : toward(it.sway, pull, dt * 9)
      face(it)
    },
  }
  return [{ ...own, kind }, ...crew]
}

// On its way the tip moves along the bar, so that it comes down where there is room for it.
function hang(it, one, dt) {
  const goal = stands[one.goal]
  // Beside the shelf and in the dip there is rock.
  if (!goal || one.x > places[6].x - 40 || one.y > places[3].y) return
  one.grip.x = toward(one.grip.x, spot(one.goal)[0] - places[one.goal].x, drifting * dt)
}

function face(it) {
  const { view } = it
  if (!view) return
  const part = it.x > -1000 ? views.cliff : views.shelf
  if (view.part === part) return
  view.part = part
  view.seen = undefined
}
