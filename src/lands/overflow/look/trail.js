import { wide } from './big-letters.js'

// Something small has got there first. The fourth pane has the mark of
// a round thing rolled aside. The fifth goes up the wall.
const R = Math.round
const [dark, back, silver] = ['#454878', '#9594ae', '#bfd1d5']
const turn = 4 * wide
const length = 6 * wide

function point(n) {
  if (n <= turn) return [n, 0]
  if (n < turn + wide) return [turn, turn - n]
  return [n - wide, -wide]
}

export function trail(it, b, w, left, floor) {
  if (w.found.has('overflow/ledge-cord')) return
  const t = w.reduced ? 0 : w.time
  const u = w.reduced ? 0.82 : (t / 16) % 1
  const at = Math.min(length, R(length * u / 0.9))
  const y = floor - 9
  for (let n = 1; n < length; n += 3) {
    const [dx, dy] = point(n)
    const glints = n < at && at - n < 24 && (n % 5) < 2
    if (n % 11 > 6 && !glints) continue
    const x = left + dx
    b.d(glints ? silver : back, x, y + dy, 2, 1)
    if (n % 5 === 0) b.d(back, x, y + dy - 2, 1, 1)
  }
  // Along the trail, over the edge, out of sight. It stays on the
  // last corner in calm. The trail fades once the rope is down.
  const [x, v] = point(at)
  b.ctx.save()
  b.ctx.globalAlpha *= w.reduced ? 1 : Math.max(0, Math.min(1, u * 12, (0.98 - u) * 14))
  b.ctx.translate(left + x, y + v)
  if (at > turn && at < turn + wide) b.ctx.rotate(-Math.PI / 2)
  b.disk(dark, -2, -7, 7)
  b.disk(back, -2, -7, 6)
  b.disk(dark, -1, -6, 4)
  b.d(silver, -3, -8, 3, 2)
  b.d(silver, -9, -2, 17, 2)
  b.d(silver, 6, -5, 4, 4)
  for (const i of [6, 10]) {
    const top = -8 + R(Math.sin(t * 2 + i))
    b.line(back, 8, -4, i, top, 1)
    b.d(silver, i, top, 2, 2)
  }
  b.ctx.restore()
}
