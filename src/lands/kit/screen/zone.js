/**
 * A part of the world seen through effects. Without `effects` it does nothing.
 *
 *   z: zone({ w: 160, h: 96, effects: [ripple()], when: 'pump' })
 *
 * It lies `h` high above its foot and `w` wide around it, or is a circle with a stepped edge
 * around that middle when it is `round`. With `when` it comes and goes.
 */
export const zone = (own) => ({ kind: kinds.zone, w: 96, h: 96, effects: [], ...own })

const kinds = {
  zone: {
    screen(it, w) {
      if (!w.meets(it)) return []
      const middle = { x: it.x, y: it.y - it.h / 2, radius: it.w / 2 }
      return it.round ? it.effects.map((one) => ({ area: middle, ...one })) : it.effects
    },
  },
}
