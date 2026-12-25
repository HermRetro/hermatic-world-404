// A line in pencil: thin, grey, a little wobbly. It is there until somebody rubs it out, which is a signal, and
// then the outlines on both sides of it are open to each other.
const lead = '#8b8fa8'
const crumb = '#555d80'

/**
 * @param {{ id?: string, to: number[], until: string, [more: string]: any }} options `to` columns and rows from the middle of its
 * square's foot, `until` the signal that is on while it is rubbed out
 */
export const pencilled = ({ to: [across, down], until, ...more }) => ({
  ...more,
  until,
  across: across * 16,
  down: down * 16,
  free: true,
  kind: {
    layer: 1,
    paint(it, b, w) {
      const rubbed = w.on(it.land, it.until)
      const long = Math.max(Math.abs(it.across), Math.abs(it.down))
      for (let n = 0; n <= long; n++) {
        const x = it.x + (it.across * n) / long + Math.round(Math.sin(n * 0.7) * 0.7)
        const y = it.y + (it.down * n) / long
        if (!rubbed) b.d(lead, x, y)
        else if (n % 7 === 0) b.d(crumb, x + (n % 3) - 1, y)
      }
    },
  },
})
