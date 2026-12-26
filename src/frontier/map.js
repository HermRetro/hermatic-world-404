import { routes } from './routes.js'
import { network } from '../game/completion.js'
import { brush, cream, peach } from '../art/brush.js'

export function chartRoutes(g, cv, stats, location) {
  const ctx = cv.getContext('2d'),
    { d, disk, line } = brush(ctx)
  const { tales, puzzles, trials, seen } = g.journey
  const { width: W, height: H } = cv
  const step = W / 6
  const { stars, signals } = network(g)
  ctx.clearRect(0, 0, W, H)
  for (let i = 0; i < 125; i++) d('#464c72', (i * 47) % W, (i * 29) % H, 2)
  const nodes = routes.map((zone, i) => ({ x: ((i % 6) + 0.5) * step, y: i < 6 ? 41 : H - 54, zone }))
  for (let i = 0; i < 6; i++) {
    const { x, y, zone } = nodes[i]
    // A lit origin opens only the outward journey. Leave the opposite
    // half dark until that station has also been repaired.
    const middle = Math.round((y + 30 + H - 81) / 2)
    line(tales.state(zone.id).restored ? '#db956b' : '#3d4160', x, y + 30, x, middle)
    line(tales.state(zone.shortcut).restored ? '#db956b' : '#3d4160', x, middle, x, H - 81)
    if (i % 6 < 5) for (const Y of [y, H - 54]) line('#737394', x, Y, x + step, Y)
  }
  // Both long roads continue at the opposite edge of the other row.
  for (const y of [41, H - 54]) {
    for (const x of [step / 2, W - step / 2]) {
      const side = x < W / 2 ? -1 : 1
      line('#737394', x, y, x + side * (step / 2 - 12), y)
      for (let j = -3; j <= 3; j++) d(cream, x + side * (step / 2 - 12 - Math.abs(j)), y + j, 2)
    }
  }
  ctx.textAlign = 'center'
  ctx.font = W < 550 ? '8px Retro' : '13px Retro, monospace'
  for (const { zone, x, y } of nodes) {
    const { restored } = tales.state(zone.id)
    const here = zone === g.away.zone
    disk('#101831', x, y, 11)
    disk(here ? cream : seen.has(zone.id) ? '#95b6dc' : '#55527a', x, y, 8)
    disk(restored ? '#ff9f55' : '#23264a', x, y, 6)
    if (here) for (let i = 0; i < 5; i++) d(cream, x - 4 + i, y - 19 + i, 9 - i * 2)
    if (puzzles.solved(zone.id) || trials.solved(zone.id)) {
      d(peach, x + 11, y - 6, 7)
      d(peach, x + 14, y - 9, 1, 7)
    }
    ctx.fillStyle = here ? cream : seen.has(zone.id) ? peach : '#9b9cb5'
    ctx.fillText(zone.name.split(' ')[0].toUpperCase(), x, y + 22, step - 3)
  }
  stats.textContent = signals + '/12 signals · ' + stars + '/12 stars'
  location.textContent = g.away.zone.name + (signals === routes.length ? ' · Pip is home' : '')
  cv.setAttribute('aria-label', location.textContent + ', ' + stats.textContent)
  return nodes
}
