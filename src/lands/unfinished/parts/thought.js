// Far off somebody is drawing on the wall. Nobody is ever seen there, only the line that grows, stops, thinks again and
// goes on. When it is finished it stays for a while, pales, and the next idea begins.
const tones = { line: '#6b9ad6', no: '#446db0', tip: '#dfeeff' }
const pace = 46
const rest = 0.9
const doubt = 1.8
const stays = 9
const pales = 3
const R = Math.round

/** Every pixel of a stroke in its order, and when it begins and ends. */
function plan(idea) {
  let at = 1.5
  const strokes = idea.map(({ line, no = false }) => {
    const dots = []
    for (let i = 1; i < line.length; i++) {
      const [[x, y], [X, Y]] = [line[i - 1], line[i]]
      const long = Math.max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let n = 0; n < long; n++)
        dots.push([R(x + ((X - x) * n) / long), R(y + ((Y - y) * n) / long)])
    }
    const from = at
    at += dots.length / pace
    const to = at
    at += no ? doubt : rest
    return { dots, no, from, to }
  })
  return { strokes, drawn: at, lasts: at + stays + pales }
}

const kind = {
  layer: -1,
  start(it) {
    it.plans = it.ideas.map(plan)
    it.round = it.plans.reduce((sum, one) => sum + one.lasts, 0)
  },
  paint(it, b, w) {
    let t = (w.time + it.after) % it.round
    let n = 0
    while (t > it.plans[n].lasts) t -= it.plans[n++].lasts
    const { strokes, drawn } = it.plans[n]
    if (w.reduced) t = drawn
    const [x, y] = [R(it.x), R(it.y)]
    // Paling it first loses every second pixel, then all but every fourth.
    const pale = t < drawn + stays ? 0 : t < drawn + stays + pales / 2 ? 2 : 4
    for (const { dots, no, from, to } of strokes) {
      if (t < from) break
      const wrong = no && t > to + doubt / 2
      const last = Math.min(dots.length, Math.ceil((t - from) * pace))
      for (let i = 0; i < last; i++) {
        if ((wrong && i % 3 === 2) || (pale && i % pale)) continue
        b.d(wrong ? tones.no : tones.line, x + dots[i][0], y + dots[i][1], 1, 1)
      }
      if (last < dots.length) b.d(tones.tip, x + dots[last - 1][0] - 1, y + dots[last - 1][1] - 1, 2, 2)
    }
  },
}

/** `ideas` one after the other, `after` seconds it is ahead, so that not all of them begin at once. */
export const thought = ({ ideas, after = 0 }) => ({ kind, ideas, after, w: 150, h: 90, free: true })
