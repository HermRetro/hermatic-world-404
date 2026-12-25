import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt } from '../atlas.js'
import { brush, ink } from '../../art/brush.js'

const basins = new WeakMap()
const deep = '#193554',
  blue = '#24647b',
  teal = '#479ba5',
  mint = '#83d8d6',
  foam = '#cefff4'

export function poolLevel(site) {
  return Math.min(
    -3,
    floorAt(site.x - 20, site.trail) - site.y,
    floorAt(site.x + 20, site.trail) - site.y,
  )
}

function basin(site) {
  const ground = (dx) => floorAt(site.x + dx, site.trail) - site.y
  const dir = ground(-42) > ground(42) ? -1 : 1
  const level = poolLevel(site)
  const left = dir < 0 ? 128 : 60
  const image = canvas(188, 107)
  const ctx = image.getContext('2d')
  ctx.translate(left, 24)
  const { d, disk, rock, between } = brush(ctx, 5408 + site.x)
  const slate = [ink, '#202a49', '#36546b', '#699092']

  // Sink the level pool into the high bank, then let the lip spill downhill.
  rock(-dir * 32, level + 7, 11, 15, slate)
  rock(dir * 31, ground(dir * 31) + 4, 11, ground(dir * 31) - level + 10, slate)
  disk(ink, 0, level + 7, 43, 14)
  disk(deep, 0, level + 6, 42, 13)
  disk(blue, 0, level + 4, 39, 11)
  disk(teal, 0, level + 2, 34, 7)
  disk(mint, 0, level + 1, 26, 4)
  for (let i = 0; i < 30; i++) {
    d(i % 3 ? teal : mint, between(-28, 23), level + between(3, 13), between(2, 8))
  }
  const flow = []
  for (let i = 21; i <= 115; i++) {
    const x = i * dir
    const drop = Math.max(0, ground(x) - level - 4)
    const wave = Math.sin(i * 0.22)
    const y = level + 6 + Math.round(drop * Math.min(1, (i - 21) / 14) + wave * 2)
    const w = Math.round(10 + wave * 2)
    flow.push(y)
    d(ink, x, y + 2, 1, w + 2)
    d(deep, x, y, 1, w + 1)
    d(blue, x, y - 2, 1, w)
    d(teal, x, y - 2, 1, w * 0.48)
    if (i % 6 < 4) d(mint, x, y - 2)
    if (i % 5 < 3) d(teal, x, y + 4, 1, 2)
  }

  // Wet stepping stones follow the walkable surface. The tail disappears
  // under a final shelf of rock at the low end.
  for (const [i, w, h] of [
    [-37, 8, 8],
    [-26, 6, 5],
    [-13, 5, 4],
    [2, 6, 4],
    [17, 5, 4],
    [30, 6, 4],
    [43, 5, 4],
    [60, 8, 6],
    [73, 5, 4],
    [92, 8, 5],
    [115, 10, 13],
  ]) {
    const x = i * dir
    const top = ground(x)
    rock(x, top + h, w, h, slate)
    d('#90bec0', x - w + 2, top, w + 2)
    d('#478192', x - w, top + h, w + 2)
  }
  for (const i of [-32, -22, -16, 9, 36, 49, 64, 80, 99, 110]) {
    const x = dir * i
    const top = Math.max(ground(x) + 11, level + 16)
    rock(x, top + 4, i % 3 ? 5 : 7, 5, slate)
  }
  return { image, left, dir, level, flow }
}

export function runoff(ctx, d, site, x, y, t) {
  if (!basins.has(site)) basins.set(site, basin(site))
  const { image, left, dir, level, flow } = basins.get(site)
  ctx.drawImage(image, x - left, y - 24)
  for (let i = 0; i < 12; i++) {
    const u = x - 22 + i * 4
    const v = y + level - Math.abs(Math.sin(t * 5 + i * 2)) * 4
    d(mint, u - 2, v, 6, 4)
    d(i % 3 ? teal : mint, u - 4, y + level + 6 + (i % 2), 5)
    d(foam, u, v, 3, 2)
  }
  for (let i = 0; i < 16; i++) {
    const p = (t * 1.7 + i * 0.37) % 1
    const u = x + (i % 2 ? 1 : -1) * (10 + (i % 7) + p * 17)
    d(foam, u, y + level - p * (1 - p) * (24 + (i % 5) * 9), 1, (i % 2) + 1)
  }
  for (let i = 0; i < 9; i++) {
    const j = Math.floor((t * 33 + i * 10) % (flow.length - 5))
    d(mint, x + dir * (j + 21), y + flow[j] + 4, 3)
  }
}
