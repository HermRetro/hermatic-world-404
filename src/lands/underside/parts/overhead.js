import { sign } from '../../kit/parts/notes/sign.js'
import { size } from '../../kit/tiles.js'

/** A sign of the kit that stands on the lower face of `row`, head down, for whoever stands there as well. */
export function overhead({ land, col, row, text, ...more }) {
  const upright = sign({ text, ...more })
  return {
    ...upright,
    x: land.at[0] + (col + 0.5) * size,
    y: land.at[1] + (row + 1) * size + upright.h,
    turned: true,
    kind: {
      ...upright.kind,
      // Up there one does not read it in passing, unless one is up there.
      prompt: () => 'Read',
      use(it, w) {
        w.say(text.replace(/\n/g, ' '), it)
        return 'read'
      },
      paint(it, b, w) {
        const { ctx } = b
        ctx.save()
        ctx.translate(2 * Math.round(it.x), 2 * Math.round(it.y) - it.h)
        ctx.scale(-1, -1)
        upright.kind.paint(it, b, w)
        ctx.restore()
      },
    },
  }
}
