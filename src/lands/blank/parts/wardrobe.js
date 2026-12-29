// The wardrobe. Its front has no handle that gives and its side door opens only from inside: today one comes
// too late. On the old page that door stands open. Whoever is inside sees it from inside.
import { ease } from '@hermretro/hermatic-engine/core/math'
import { door } from '../../kit/parts/gates/door.js'
import { done } from '../../kit/parts/finds/done.js'
import { across, down } from '../look/places.js'
import { front, hanger, hole, inside, leaf, peep, sideDoor, size } from '../look/wardrobe.js'

const [left, right] = [across(31), across(37)]
const [top, floor] = [down(51), down(56)]
const [near, far] = [across(32), across(36)]
/** Where the hangers hang on the rail. */
const rail = [near + 13, near + 34, near + 52]
const middle = 1
const seen = 3.4

const within = (h) => h.x > near - 4 && h.x < far + 9 && h.y > top + 16 && h.y <= floor + 2
export const isInside = (it) => !!it.land.state.wardrobe?.inside
const luz = ({ found }) => !found.has('page:crayon-8')

// How far each hanger has swung, in pixels. The middle one never quite comes to rest.
function swing(it, w, n) {
  if (w.reduced) return n === middle ? 3 : 0
  const since = w.time - it.pushed
  const calm = n === middle ? 1.6 * Math.sin(w.time * 2.1) : 0
  if (since > 5) return calm
  const fades = (1 - since / 5) ** 2
  return (
    calm * (1 - fades) +
    it.way * (6 - 2 * Math.abs(n - middle)) * fades * Math.cos(since * (4.4 + n * 0.5))
  )
}

const cupboard = {
  layer: -2,
  start(it, w) {
    Object.assign(it, { inside: false, open: 0, pushed: -9, way: 1, over: -1 })
    it.land.state.wardrobe = it
    if (w.hero && within(w.hero)) it.open = 1
  },
  step(it, w, dt) {
    const h = w.hero
    it.inside = within(h)
    const goal = it.inside ? 1 : 0
    it.open = w.reduced ? goal : it.open + Math.max(-dt * 3, Math.min(dt * 5, goal - it.open))
    // Her head goes along under the hangers and sets them swinging.
    const over = it.inside ? rail.findIndex((x) => Math.abs(h.x - x) < 7) : -1
    if (over >= 0 && over !== it.over && Math.abs(h.vx) > 20) jolt(it, w, Math.sign(h.vx), 0.35)
    it.over = over
    const { gate } = it.land.state
    if (gate && !gate.shut && !w.kept(it)) done(w, it, { x: far, y: floor - 30 })
  },
  paint(it, b, w) {
    inside(b.ctx, (near + far) / 2, floor)
    for (const [n, x] of rail.entries())
      hanger(b, x, top + 24, swing(it, w, n), n === middle ? '#d3cdc2' : '#5b5b66')
  },
}

function jolt(it, w, way, volume) {
  it.pushed = w.time
  it.way = way || 1
  w.noise('spoon', rail[middle], top + 26, { volume, pitch: 1.5 })
}

// On the old page: the door stands open, and what lies in there today already hangs there.
const once = {
  layer: -1,
  paint(it, b, w) {
    if (luz(w)) leaf(b, it.x, it.y)
    sideDoor(b, right - 6, floor, 60, 26)
  },
}

// Nobody can stand before the front of it: the floor there is its own. So the door answers for the keyhole.
const cover = {
  layer: 4,
  paint(it, b, w) {
    const { wardrobe, gate } = it.land.state
    // Four steps, as the light through the paper.
    const shut = 1 - Math.floor(ease(wardrobe?.open ?? 0) * 4) / 4
    if (!shut) return
    const shake = w.reduced || !(gate?.rattle > 0) ? 0 : Math.sign(Math.sin(gate.rattle * 55))
    b.ctx.globalAlpha = shut
    front[luz(w) ? 'lit' : 'dark'](b.ctx, (left + right) / 2 + shake, floor + 2)
    b.ctx.globalAlpha = 1
  },
  near(it, b, w) {
    const { wardrobe, gate } = it.land.state
    if (gate && !isInside(it) && !w.hero.old && (w.time < gate.focus || w.time - gate.looked < seen))
      peep(b, left + hole[0], top + hole[1], swing(wardrobe, w, middle), luz(w))
  },
}

const spec = door({ side: 'left' })
const { kind } = spec
// Once it has not opened, what is left is the keyhole.
const looks = (it, w) => it.shut && it.held && !w.hero.low && !isInside(it)
const word = (it, w) => {
  if (!looks(it, w)) return kind.prompt(it, w)
  return w.time - it.looked < seen ? null : 'Look'
}
const gateKind = {
  ...kind,
  // Seen from outside it is only an edge in the side of the wardrobe.
  layer: 5,
  start(it, w) {
    kind.start(it, w)
    it.looked = it.focus = -9
    it.land.state.gate = it
  },
  // Her glass sees under the rail. The thread can only pull the
  // handle she has reached from inside, on this side of the page.
  acceptsTool(it, w, tool) {
    if (!it.shut || w.hero.old) return false
    return tool === 'lens' ? !isInside(it) && w.hero.x > it.x : isInside(it)
  },
  touchedBy: {
    lens(it, w) {
      it.focus = w.time + seen
      jolt(it.land.state.wardrobe, w, -1, 0.25)
    },
    bobbin: true,
  },
  prompt: word,
  wants: (it, w) => (w.hero.low ? null : word(it, w)),
  use(it, w) {
    if (!looks(it, w)) return kind.use(it, w)
    it.looked = w.time
    // Nobody has touched it, and still it swings.
    jolt(it.land.state.wardrobe, w, 1, 0.15)
    return 'read'
  },
  // Coming over from the old page she may stand right in the doorway: then it does not hold her fast.
  box(it, w) {
    const { hero: h } = w
    return h && Math.abs(h.x - it.x) < 12 && within(h) && it.astride ? null : kind.box(it)
  },
  step(it, w, dt) {
    kind.step(it, w, dt)
    const { hero: h } = w
    it.astride = it.shut && Math.abs(h.x - it.x) < 11 && h.y > it.y - it.h && h.y <= it.y + 2
    if (Math.abs(h.x - it.x) > 30) it.looked = -9
    if (Math.abs(h.x - it.x) > 125 || !it.shut || h.old || isInside(it)) it.focus = -9
    if (it.rattle >= 0.3 - dt * 1.5 && it.rattle > 0) jolt(it.land.state.wardrobe, w, -1, 0.3)
  },
  paint(it, b, w) {
    const x = right - 6
    const shake =
      w.reduced || !(it.rattle > 0 || it.jolt > 0) ? 0 : Math.sign(Math.sin(it.rattle * 55)) || 1
    const wide = Math.round(26 * Math.min(1, Math.max(0, it.swing)))
    if (wide > 2) sideDoor(b, x, it.y, it.h + 4, wide)
    else if (isInside(it)) {
      // From inside: the panel, its bar and its handle.
      b.d('#d3cdc2', x - 1 + shake, it.y - it.h, 1, it.h)
      b.d('#171c38', x + shake, it.y - it.h, 5, it.h)
      b.d('#e9e4d4', x - 4 + shake, it.y - 27, 3, 2)
      b.d('#e9e4d4', x - 4 + shake, it.y - 25, 1, 5)
    }
  },
}

/** The door itself, set down in the right wall of the wardrobe. */
export const sideOfIt = (more) => ({ ...spec, kind: gateKind, style: 'wood', ...more })
export const wardrobe = (more) => ({ kind: cupboard, w: size.w, h: size.h, ...more })
export const itsFront = (more) => ({ kind: cover, w: size.w, h: size.h, ...more })
export const onceOpen = (more) => ({ kind: once, w: 12, h: 16, ...more })
