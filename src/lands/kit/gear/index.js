import { carry } from './carry.js'
import { stick } from './stick.js'
import { handheld } from './handheld.js'
import { cable } from './cable.js'
import { umbrella } from './umbrella.js'
import { caplamp } from './caplamp.js'
import { pocket } from './pocket.js'

/**
 * What her hands can do. A thing in reach always answers E first, then what she
 * is holding, then what she brought along. Every tool may leave out what it does
 * not need:
 *
 * press(h, input, dt)   before anything else moves; true keeps the press for itself
 * use(h)                E with nothing in reach; true when it did something
 * forces(h, input, dt)  changes her speed before she moves
 * after(h, input, dt)   once she has moved
 * weight(h)             how much of her own weight it leaves her, from 0 to 1
 * full()                whether something is in her hands that Down and E would lay down
 * prompt(h)             what the use button says when nothing else is in reach
 * paint(b, t, ctx)      in the world, behind her
 * front(b, t, ctx)      in the world, before her
 * shine(b, t, ctx)      behind her, but over the dark: what gives its own light
 * glass(b, t, ctx)      over everything before her
 * lights()              what it shines on, as `{ x, y, radius, hot }`
 * shift(dx, came)       she was moved to a place that looks the same, `came` with her
 * drop(h, why)          let go of everything, because she is being wound back
 */
export function createGear(w) {
  const coat = pocket(w)
  const tools = [carry(w), stick(w), handheld(w), cable(w), umbrella(w), caplamp(w), coat]
  // Asked many times in every step: three places for what comes along instead of a list each time.
  const first = (name, a, b, c) => {
    for (const tool of tools) {
      const answer = tool[name]?.(a, b, c)
      if (answer) return answer
    }
    return null
  }
  const every = (name, a, b, c) => {
    for (const tool of tools) tool[name]?.(a, b, c)
  }
  const lamps = tools.filter((tool) => tool.lights)
  return {
    tools: Object.fromEntries(tools.map((tool) => [tool.name, tool])),
    has: (name) => w.found.has('gear:' + name),
    give: (name) => w.found.add('gear:' + name),
    press(h,input,dt) {
      coat.tick(h)
      return !!first('press', h, input, dt)
    },
    use: (h) => !!first('use', h),
    weight(h) {
      let least = 1
      for (const tool of tools) least = Math.min(least, tool.weight?.(h) ?? 1)
      return least
    },
    full: () => !!first('full'),
    prompt: (h) => first('prompt', h),
    forces: (h, input, dt) => every('forces', h, input, dt),
    after: (h, input, dt) => every('after', h, input, dt),
    paint: (b, t, ctx) => every('paint', b, t, ctx),
    front: (b, t, ctx) => every('front', b, t, ctx),
    shine: (b, t, ctx) => every('shine', b, t, ctx),
    glass: (b, t, ctx) => every('glass', b, t, ctx),
    shift: (dx, came) => every('shift', dx, came),
    drop: (h, why) => every('drop', h, why),
    lights: () => lamps.flatMap((tool) => tool.lights()),
  }
}
