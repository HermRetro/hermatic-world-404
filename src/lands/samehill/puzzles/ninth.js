import { at } from '../../kit/place.js'
import { indoors, surface } from '../fog.js'
import { shell } from '../look/ninth.js'

// The Ninth Hill. Nobody can lift the fog off the hill, but the hill can be lifted out of the fog: the small one
// up the tree, and then sitting still beside it until it has the heart to look round.
const size = 16
const lasts = 6
/** So deep the surface goes, in pixels, until there is nothing left of it above the ground. */
const depth = 330
/** The fog stays in the dips: nobody shall see the ring close. */
const [dip, edge] = [6, 5]
const round = 1920 / 90
const clamp = (u) => Math.max(0, Math.min(1, u))
const thing = (land, name) => land.things.find((one) => one.name === name)

/** Whether the snail has been set down above the surface, on a bough of the tree. */
function isUp(land, w) {
  const snail = (land.state.small ??= thing(land, 'snail'))
  return w.carried !== snail && snail.y < surface && land.state.tree !== 'now'
}

/** 1 on the hill, 0 where the fog has to stay. */
function onTheHill(land, h) {
  const col = (h.x - land.left) / size
  return clamp((Math.min(col - 100, 180 - col) - dip) / edge)
}

function met(land, w) {
  land.state.met = w.time
  land.state.nod = w.time
  const h = w.hero
  w.call('hum', h.x - 200, h.y - 20, null, 600, { sound: 'rumble' })
  if (w.on(land, 'clear')) return
  w.set(land, 'clear', true, true)
  w.save()
}

export function step(land, w, dt) {
  const { state } = land
  const h = w.hero
  const col = (h.x - land.left) / size
  state.other = clamp((state.other ?? 0) + (state.company ? dt : -dt) * 0.9)
  const up = isUp(land, w)
  if (!up || h.old || col < 82 || col > 198) state.open = false
  else if (state.company) state.open = true
  // Those who know each other need no waiting.
  else if (w.on(land, 'clear') && h.y < land.top + 12 * size && onTheHill(land, h)) state.open = true
  state.sinking = clamp((state.sinking ?? 0) + ((state.open ? 1 : -1.6) * dt) / lasts)
  const seen = w.reduced ? Math.floor(state.sinking * 4) / 4 : state.sinking
  const clear = seen * onTheHill(land, h)
  if (clear > 0.62 && !((state.clear ?? 0) > 0.62) && state.sinking > 0.62 && !state.greeted) {
    state.greeted = true
    met(land, w)
  }
  if (!state.sinking) state.greeted = false
  state.clear = clear
  state.sunk = Math.round(depth * clear)
  // On the bench one is taken along.
  const goal = clear > 0.9 && h.ride?.bench ? round : 0
  state.stride = (state.stride ?? 0) + Math.max(-dt * 9, Math.min(dt * 5, goal - (state.stride ?? 0)))
  state.walked = (state.walked ?? 0) + state.stride * dt
  if (!w.reduced && state.stride > 8 && w.ticks % 480 === 0)
    w.noise('thud', h.x, h.y + 200, { volume: 0.35 })
}

// As wide as the picture and as deep, wherever on the hill she looks from.
const ninth = {
  id: 'ninth',
  w: 1280,
  h: 960,
  free: true,
  kind: {
    always: true,
    near(it, b, w) {
      const { clear = 0 } = it.land.state
      if (clear > 0 && !indoors(w.hero)) shell(b, it.land, (clear - 0.2) / 0.8)
    },
  },
}
export const things = [at(140, 19, ninth)]
