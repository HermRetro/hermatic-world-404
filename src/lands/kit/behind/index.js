import { director } from './director.js'
import { areasOf, prepare, show } from './stage.js'

export { airs } from './tones.js'
export { hollow, cavern, rockface, roots, fog } from './layers/cave.js'
export { hills, woods, sea, clouds, ruins, viaduct } from './layers/places.js'
export { works, city, clockwork, shelves } from './layers/built.js'
export { squares, page, noise } from './layers/odd.js'
export { strider } from './actors/strider.js'
export { leviathan } from './actors/leviathan.js'
export { sleeper } from './actors/sleeper.js'
export { threader } from './actors/threader.js'
export { eyes } from './actors/eyes.js'
export { copycat } from './actors/copycat.js'
export { wanderer, lanternFar } from './actors/wanderer.js'
export { perchers } from './actors/perchers.js'
export { train } from './actors/train.js'
export { flock } from './actors/flock.js'
export { dropout } from './actors/dropout.js'
export { arrow } from './actors/arrow.js'
export { cursor } from './actors/cursor.js'
export { stilt } from './actors/stilt.js'
export { windows } from './actors/windows.js'
export { passing } from './actors/passing.js'
export { tableau } from './actors/tableau.js'
export { somebody } from './actors/somebody.js'
export { apart, taken } from './apart.js'
export { blackout } from './actors/blackout.js'
export { gardener } from './actors/gardener.js'
export { door } from './actors/door.js'
export { signaller } from './actors/signaller.js'
export { shyworks } from './actors/shyworks.js'
export { beast } from './actors/beast.js'
export { legs } from './actors/legs.js'
export { leaves } from './actors/leaves.js'
export { bough } from './actors/bough.js'
export { spider } from './actors/spider.js'
export { drops } from './actors/drops.js'

// She has to be this near a land for anything to stir behind it.
const near = 480

/**
 * Everything behind a land, and what passes in front of it.
 *
 * `withBackdrop(land, { layers, actors, front })` puts it all in place; a land needs nothing else.
 *
 * `layers`, the farthest first: `{ name, depth, y, art, rooms?, drift?, rise? }`. Depth 0 is where she
 * walks and 1 never moves. `y` is the floor she sees the layer from: its own ground lies at the height
 * of her feet there, a little nearer the middle of the picture the deeper it is. `rooms` are names,
 * `[column, row]` or rectangles: only there does the layer show, and it takes the place of the last
 * one as she comes in. `drift` and `rise` move it by itself, in pixels a second; `drift: (w, t) => pixels` says how
 * far it has gone instead, for a country that goes by only while something walks.
 * `sways: (w, t) => pixels` moves it up and down with everybody on it, for a hill that breathes.
 * `shows: (w) => 0 to 1` is how much of it there is: clouds by day over the same clouds by night. Lift the far ones,
 * `y` 40 to 130 above the floor, or their ground hides behind the nearer ones.
 *
 * `actors` stand in a layer: `{ on: 'name' }`. `x` and `y` are places in the world: the actor is in
 * the middle of the picture when the camera is there. Without a `y` it stands on the ground of its
 * layer. Every actor also takes
 * - `comes`: when it happens. Left out, small ones are always there and large ones come now and then.
 * - `rooms`: where she has to be for it. Something that passes and has no `x` needs this or its
 *   layer's.
 * - `hint: { x, y }`: a place in the world it looks at, walks to or points at.
 * - `sets`: a signal that is on once it is over; kept for good if it comes only once.
 * - `id`: its name in a save, `<land>/behind/<id>`. Give one to anything that comes once. One with a colon is
 *   the whole name, where the world has agreed on it: `'lantern:marsh'`.
 *
 * `comes: { rooms, quiet, dark, hour: [20, 5], weather: 'rain', when: 'signal', facing: 'away',
 * from: 3, every: 2, perVisit, hears: ['bell'], still: 5, after: 1, chance: 1, rest: 90, once }`: every
 * condition named has to hold for `after` seconds. `from`, `every` and `perVisit` count her visits to the
 * land: not before the third, every second one, once in each. `hears` holds for three seconds after such a sound, `still` once she has sat for so long.
 * Then it happens with this `chance`. `rest` is the number of seconds before it may happen again. What
 * has a `when` or `hears` answers at once; everything else waits for the silence after the last happening to
 * pass.
 *
 * Two rules hold for the whole world, whatever a land asks for: there is one sighting of the arrow a day
 * (`arrow`, `cursor`), and everything on long legs is one heron (`stilt`, `strider`), who is never in two
 * lands in the same hour. See `apart.js`.
 *
 * What lies behind her has no end: where `w.shift` moves her to a place that looks the same, it goes on
 * without a break. A painter of its own has to ask with `x - land.shifted` for that.
 *
 * `front` takes actors that are nearer than she is; `depth` is below 0 there. `silence` is how many
 * seconds pass between two large happenings.
 *
 * @param {{ layers: any[], actors?: any[], front?: any[], silence?: number }} plan
 */
export function backdrop({ layers, actors = [], front = [], silence }) {
  const back = layers.map(placed)
  const fore = front.map((one) => placed({ depth: one.depth ?? -0.35, y: 0 }))

  function cast(land) {
    const counts = {}
    const set = (spec, layer) => {
      const { act } = spec
      const n = (counts[act.name] = (counts[act.name] ?? 0) + 1)
      const it = { ...spec, name: spec.id ?? act.name + n, anywhere: act.passes && spec.x === undefined }
      // Out of sight, as in the world: printing an actor must not print all of it.
      Object.defineProperties(it, { land: { value: land }, layer: { value: layer } })
      it.id = land.id + '/behind/' + it.name
      it.homeX = it.x = (spec.x ?? 0) * layer.rate
      it.homeY = it.y =
        spec.y === undefined
          ? layer.y * layer.rate + (layer.art?.ground?.(it.x - (Number(layer.drift) || 0)) ?? 0)
          : spec.y * layer.rate
      return it
    }
    return {
      back: actors.map((one) => {
        const layer = one.on ? back.find((l) => l.name === one.on) : back.at(-1)
        if (!layer) throw Error(land.id + ' has no layer ' + one.on + ' for ' + one.act.name)
        return set(one, layer)
      }),
      front: front.map((one, i) => set(one, fore[i])),
    }
  }

  function start(land, w) {
    land.shifted = 0
    for (const layer of [...back, ...fore]) layer.areas = areasOf(land, layer.rooms)
    const { back: far, front: close } = cast(land)
    const all = [...far, ...close]
    for (const it of all) it.act.start?.(it, w)
    land.state.behind = { far, close, happen: director(land, w, all, { silence }) }
  }

  return {
    start,
    /** One step of everybody behind the land. Goes into the land's own `step`. */
    step(land, w, dt) {
      const { x, y } = w.hero
      if (
        x < land.left - near ||
        x > land.right + near ||
        y < land.top - near ||
        y > land.bottom + near
      ) {
        // Nobody sees it now, so it may lie where it was made.
        land.shifted = 0
        return
      }
      land.state.behind.happen.step(dt)
    },
    /** Goes into `look.backdrop`. */
    paint(ctx, scene) {
      show(ctx, scene, back, scene.land.state.behind.far)
    },
    /** Goes into `look.front`. */
    front(ctx, scene) {
      prepare(back, scene)
      const { close } = scene.land.state.behind
      // Only what is there has to go through the dark.
      if (close.some((it) => it.shown > 0)) scene.shade((own) => show(own, scene, fore, close))
    },
  }
}

/**
 * A land with everything behind it in place: `export default withBackdrop({ id, at, rooms, look }, {
 * layers, actors, front })`. What the land already does in its own `start`, `step` and `look.front`
 * stays.
 */
export function withBackdrop(land, plan) {
  const behind = backdrop(plan)
  return {
    ...land,
    look: {
      ...land.look,
      backdrop: behind.paint,
      front(ctx, scene) {
        land.look.front?.(ctx, scene)
        behind.front(ctx, scene)
      },
    },
    start(own, w) {
      behind.start(own, w)
      land.start?.(own, w)
    },
    step(own, w, dt) {
      behind.step(own, w, dt)
      land.step?.(own, w, dt)
    },
  }
}

const placed = (layer) => ({ ...layer, rate: 1 - layer.depth, alpha: 1 })
