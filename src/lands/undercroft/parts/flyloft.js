import { ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { iron, wood } from '../furniture/piece.js'

// Over the stage hang a moon and a cloud of boards, each on its cord. The moon's cord runs through the cloud's
// wheel: whoever lets the cloud down hauls the moon up again, and the cloud stays down only once the moon has
// taken its hook out. Moon, cloud, moon, and there are two steps up to where the scenery sleeps.

const R = Math.round
const S = Math.sin
const [wide, thick] = [48, 24]

const moon = still(wide, 40, ({ d, disk }) => {
  disk(ink, 24, 19, 19)
  disk('#ffe29c', 24, 19, 18)
  disk('#e0a052', 30, 15, 13)
  disk('#ffe29c', 27, 17, 13)
  d('#b9743f', 14, 24, 8, 2)
  d('#b9743f', 12, 15, 3, 3)
  // A bar behind it, for whoever changes the bulb.
  d(ink, 0, 0, wide, 6)
  d(wood[3], 1, 1, wide - 2, 3)
  d('#ffdcae', 1, 1, wide - 2)
})
const cloud = still(wide + 10, 34, ({ d, disk }) => {
  const puffs = [[13, 18, 11], [29, 15, 14], [45, 19, 10]] // prettier-ignore
  for (const [x, y, r] of puffs) disk(ink, x, y, r + 1)
  d(ink, 3, 18, 52, 13)
  for (const [x, y, r] of puffs) disk('#8d9fb0', x, y, r)
  d('#8d9fb0', 4, 19, 50, 10)
  for (const [x, y, r] of puffs) disk('#cfc5d2', x - 1, y - 2, r - 3)
  for (let x = 6; x < 54; x += 9) d('#6c7ba0', x, 27, 5, 2)
  d(ink, 5, 0, wide, 6)
  d(wood[3], 6, 1, wide - 2, 3)
  d('#ffdcae', 6, 1, wide - 2)
})

const flown = {
  always: true,
  layer: -1,
  start(it, w) {
    const both = w.on(it.land, it.sets)
    it.moon = it.cloud = both
    it.at = { moon: both ? 1 : 0, cloud: both ? 1 : 0 }
    it.pulled = { moon: -9, cloud: -9 }
  },
  pull(it, w, what) {
    it.pulled[what] = w.time
    if (w.on(it.land, it.sets)) return
    if (what === 'moon') {
      it.moon = !it.moon
      if (!it.moon) it.cloud = false
    } else if (it.moon) {
      it.cloud = true
      it.moon = false
    } else it.dip = w.time
    if (it.moon && it.cloud) done(w, it, { x: it.x, y: it.y - 60 })
  },
  step(it, w, dt) {
    for (const what of ['moon', 'cloud']) {
      const goal = it[what] ? 1 : 0
      const before = it.at[what]
      const pace = w.reduced ? 9 : 0.9
      it.at[what] += Math.max(-dt * pace, Math.min(dt * pace, goal - before))
      if (before !== goal && it.at[what] === goal) w.noise(goal ? 'wood' : 'rope', it.x, it.y - 60)
    }
  },
  box(it) {
    const steps = []
    for (const [what, up] of Object.entries(it.steps))
      if (it.at[what] === 1) {
        const top = it.y - up
        steps.push({ left: it.x - wide / 2, right: it.x + wide / 2, top, bottom: top + 5, ledge: true })
      }
    return steps
  },
  paint(it, b, w) {
    const { ctx, d } = b
    const x = R(it.x)
    for (const [what, up] of Object.entries(it.steps)) {
      const age = w.time - (it.dip ?? -9)
      const dip = what === 'cloud' && age < 0.8 && !w.reduced ? R(12 * S((age / 0.8) * Math.PI)) : 0
      const top = R(it.y - it.high + (it.high - up) * it.at[what]) + dip
      for (const u of [-20, 19])
        d('#8d82a6', x + u, R(it.y) - it.high - 60, 1, top - R(it.y) + it.high + 60)
      if (what === 'moon') moon(ctx, x, top + 40)
      else cloud(ctx, x, top + 34)
    }
  },
}
/** Moon and cloud. `steps` says how high over the stage each of them hangs when it is down, `high` when it is up. */
export const scenery = (options) => ({
  kind: flown,
  w: wide,
  h: thick,
  high: 170,
  steps: { cloud: 48, moon: 96 },
  free: true,
  era: 'now',
  ...options,
})

const cord = {
  touchedBy:{bobbin:true,key:true},
  passing: true,
  layer: 0,
  reach: 2,
  start: (it) => (it.hit = -9),
  prompt: (it, w) => (w.hero.ground ? prompts.pull : null),
  wants: () => null,
  use(it, w) {
    it.scene ??= it.land.things.find((one) => one.name === it.of)
    it.hit = w.time
    it.scene.kind.pull(it.scene, w, it.what)
    w.noise('ratchet', it.x, it.y - 30)
    return 'operate'
  },
  paint(it, { d, disk }, w) {
    const age = w.time - it.hit
    const down = age < 0.5 && !w.reduced ? R(7 * S((age / 0.5) * Math.PI)) : 0
    const [x, y] = [R(it.x), R(it.y) - 30 + down]
    for (let v = -150; v < 0; v += 3) d(v % 2 ? '#cfc5d2' : '#8d82a6', x, y + v, 1, 3)
    d(ink, x - 5, y, 11, 11)
    d(iron[1], x - 4, y + 1, 9, 9)
    // What hangs at its other end is painted on the handle.
    if (it.what === 'moon') disk('#ffe29c', x, y + 5, 3)
    else {
      disk('#cfc5d2', x - 1, y + 5, 2)
      d('#cfc5d2', x - 3, y + 5, 7, 3)
    }
    d(peach, x - 4, y + 1, 9)
  },
}
/** One of the two cords. `of` is the scenery, `what` moon or cloud. */
export const sceneryCord = (options) => ({ kind: cord, w: 6, h: 34, era: 'now', ...options })
