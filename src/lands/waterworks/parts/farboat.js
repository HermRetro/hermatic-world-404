import * as far from '../../kit/behind/index.js'

// The somebody with the lamp. In here the most distant ground is water, so he stands in a boat, far out between the
// arches, and only as much of him moves as moves in a boat.
const R = Math.round

/**
 * As `lanternFar`, `up` pixels over the ground of its layer.
 * @param {{ up: number } & Parameters<typeof far.lanternFar>[0]} options
 */
export const farBoat = ({ up, ...options }) => {
  const him = far.lanternFar(options)
  return {
    ...him,
    act: {
      ...him.act,
      paint(it, b, s) {
        const { ctx, d } = b
        ctx.save()
        ctx.translate(0, -up + (s.calm ? 0 : R(Math.sin(s.t * 0.9))))
        him.act.paint(it, b, s)
        const x = R(it.x)
        const foot = R(it.layer.y * it.layer.rate + (it.layer.art?.ground?.(it.x) ?? 0)) + 1
        d('#0b1a2b', x - 11, foot - 1, 23, 2)
        d('#0b1a2b', x - 9, foot + 1, 19, 2)
        d('#2f6b80', x - 11, foot - 1, 23, 1)
        // What little light the water gives back.
        d('#3d7f8f', x - 15, foot + 4, 9, 1)
        d('#8a7a5a', x + it.dir * 3 - 2, foot + 4, 5, 1)
        d('#5f6350', x + it.dir * 3 - 1, foot + 7, 3, 1)
        ctx.restore()
      },
    },
  }
}
