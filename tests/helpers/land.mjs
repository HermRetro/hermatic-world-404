import { newGame, advance } from '../../src/game/index.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { setAt, setUpon, thingIn } from '../../tools/lands/setting.mjs'

/**
 * A land with her in it and nobody drawing. `def` is a land or the name of one, `road` for the old trails.
 * `kept` is what the land remembers, as in a save. With `upon`, the id of a thing, she is set down on top of that,
 * a flap or a raft, which `x` and `y` alone go through as they look for the ground of the map, unless its top is
 * right there. Keys are written as `'right+jump'`; the first step of a run
 * presses, the rest hold. `visits` is how often she has been there before.
 */
export function open(def, { x = 0, y = 0, upon = '', gear = [], found = [], kept = {}, visits = 0 }) {
  const g = newGame()
  g.started = true
  const id = typeof def === 'string' ? def : def.id
  const names = [...found, ...gear.map((name) => 'gear:' + name)]
  const w = lands().wake(g, { found: names, kept: { [id]: kept }, visits: { [id]: visits } })
  const land = w.lands.get(def) ?? w.raise(typeof def === 'string' ? landPack(def).default : def)
  const seat = upon && thingIn(land, upon)
  if (upon && !seat) throw Error(land.id + ' has nothing by the name of ' + upon)
  lands().visit(g, { land: land.id, x: seat?.x ?? x, y: seat?.y ?? y })
  const h = g.hero
  if (seat) setUpon(w, h, seat)
  else setAt(w, h, x, y)
  const events = []
  function run(keys = '', ticks = 1, until = null) {
    const on = new Set(keys.split('+').filter(Boolean))
    for (let i = 0; i < ticks; i++) {
      const first = i === 0
      const event = advance(g, {
        left: on.has('left'),
        right: on.has('right'),
        up: on.has('up'),
        down: on.has('down'),
        held: on.has('jump'),
        holdUse: on.has('use'),
        holdTool: on.has('tool'),
        tool: first && on.has('tool'),
        jump: first && on.has('jump'),
        use: first && on.has('use'),
        upTap: first && on.has('up'),
        drop: first && on.has('down'),
      })
      if (event) events.push(event)
      if (until?.()) return true
    }
    return !until
  }
  /** The thing with this id or letter. */
  const thing = (name) => thingIn(land, name)
  return { g, w, h, land, events, run, thing }
}
