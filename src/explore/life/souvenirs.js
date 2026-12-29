import { loaf } from './bakehouse.js'
import { note, wheel } from './craft.js'
import { hull } from '../../lands/kit/behind/marks.js'

// Give each find a legible silhouette at walking scale. The same warm
// glint identifies a collectible even in the colder chambers.
export function souvenir(b, c, prize, x, y, t) {
  const { d, disk, line, ctx } = b
  const milk = '#fff1bd',
    gold = '#ffb45e',
    sea = '#7ae8df',
    rose = '#f87771',
    shadow = '#14112a'
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  const edge = (u, v, w, z, tone = gold) => {
    line(shadow, u - 1, v - 1, w - 1, z - 1, 4)
    line(tone, u, v, w, z, 2)
  }
  const ring = (r, tone) => {
    disk(shadow, 0, 0, r + 1)
    disk(tone, 0, 0, r)
    disk(c.iron, 0, 0, r - 2)
  }
  switch (prize) {
    case 'Warm loaf':
      loaf(b, 0, 6)
      for (const i of [-1, 1]) d(milk, i * 4 + Math.sin(t * 2 + i), -9, 1, 3)
      break
    case 'Pinecone':
      edge(0, -4, 2, -10, c.sage)
      disk(shadow, 0, 1, 7, 9)
      for (let j = 0; j < 4; j++)
        for (let k = -1; k <= 1; k++) {
          const u = (5 - j) * k
          disk(c.wood, u, 4 * j - 5, 2, 3)
          d(gold, u - 1, 4 * j - 7, 3)
        }
      break
    case 'Silk float':
      edge(0, -11, 0, 10)
      disk(shadow, 0, 0, 6, 8)
      disk(rose, 0, 0, 5, 7)
      disk(milk, 0, 3, 5, 4)
      d(c.red, -5, 0, 11, 2)
      d(milk, -2, -5, 2, 3)
      break
    case 'Skipping stone':
      disk(shadow, 0, 3, 11, 5)
      disk(c.steel, 0, 2, 10, 4)
      disk(c.ice, -1, 1, 7, 2)
      d(milk, -4, 0, 7)
      break
    case 'Tracing paper':
    case 'Last page':
    case 'Original sketch':
    case 'Weather report':
      d(shadow, -8, -10, 17, 21)
      d(prize === 'Tracing paper' ? '#cbffdcb2' : milk, -7, -9, 15, 19)
      if (prize === 'Weather report') {
        disk(gold, 2, -5, 3)
        disk(c.iron, -2, 0, 5, 2)
        for (let i = -4; i <= 4; i += 4) line(c.iron, i, 3, i - 1, 6)
      } else if (prize === 'Last page') {
        for (let j = -6; j < 5; j += 3) d(c.wood, -5, j, j < 3 ? 11 : 6)
        d(rose, 3, 4, 3, 9)
      } else if (prize === 'Tracing paper') {
        for (let j = -5; j <= 5; j += 5) d(c.pine, j, -9, 1, 19)
        for (let j = -6; j <= 6; j += 4) d(c.pine, -7, j, 15)
      } else {
        line(c.iron, -6, 5, 0, -5)
        line(c.iron, 0, -5, 5, 5)
        edge(-1, 6, 10, -7)
      }
      break
    case 'Spore jar':
      d(shadow, -7, -6, 15, 15)
      d(c.pine, -6, -5, 13, 13)
      d(gold, -5, -9, 11, 4)
      for (let i = 0; i < 6; i++) disk(milk, ((i % 3) - 1) * 4, 1 + 4 * Math.sin(t + i), 1)
      d(sea, -5, -4, 2, 9)
      break
    case 'Blue valve':
      wheel(b, { ...c, wood: sea, grain: '#4895fa' }, 0, 0, 10, t * 0.5)
      break
    case 'Wind-up mouse':
      edge(-1, -3, -1, -8)
      for (const u of [-3, 2]) disk(gold, u, -9, 2)
      line(gold, -13, -2, -7, 5)
      disk(shadow, 0, 3, 10, 6)
      disk(gold, 0, 3, 9, 5)
      disk(c.wood, 3, -1, 4)
      disk(milk, 3, -2, 2)
      d(shadow, 6, 1, 2, 2)
      break
    case 'Moon seed':
    case 'Glass seed':
      disk(shadow, 0, 4, 6)
      disk(prize === 'Moon seed' ? gold : sea, 0, 3, 5)
      disk(milk, -2, 2, 2)
      if (prize === 'Moon seed') {
        disk(c.dark, 2, 1, 4)
        edge(0, -4, -4, -8, c.sage)
      } else
        for (const q of [-1, 1])
          hull(b, c.ice, [
            [0, 0],
            [q * 8, -9],
            [q * 6, -2],
          ])
      break
    case 'Rain pearl':
      disk(shadow, 0, 1, 9)
      disk(c.steel, 0, 0, 8)
      disk(sea, 0, -1, 6)
      disk(milk, -2, -3, 3)
      break
    case 'Brass stamp':
      d(shadow, -10, 3, 21, 6)
      d(gold, -9, 4, 19, 3)
      d(c.wood, -3, -6, 7, 10)
      disk(shadow, 0, -6, 6, 5)
      disk(gold, 0, -6, 5, 4)
      d(milk, -3, -8, 5)
      break
    case 'Wool scarf':
      for (let i = 0; i < 5; i++) {
        d(i % 2 ? gold : rose, 1, i * 4 - 8, 6, 4)
        d(i % 2 ? rose : gold, 6 - i * 5, -7, 5, 7)
      }
      d(milk, 1, 8, 6, 1)
      break
    case 'White crayon':
      line(shadow, -10, 6, 3, -9, 7)
      line(milk, -9, 7, 4, -8, 5)
      line(c.steel, -6, 4, 1, -4, 5)
      d(milk, 8, -10, 2, 3)
      break
    case 'Unpunched ticket':
      d(shadow, -13, -7, 27, 15)
      d(gold, -12, -6, 25, 13)
      d(milk, -10, -4, 21, 9)
      for (let j = -6; j <= 6; j += 3) d(c.wood, 5, j)
      d(c.red, -7, -2, 8, 5)
      break
    case 'Lost frame':
      d(shadow, -11, -9, 23, 19)
      d(c.iron, -10, -5, 21, 11)
      for (let j = -9; j < 11; j += 4) for (const v of [-8, 6]) d(milk, j, v, 2, 2)
      disk(gold, 0, 0, 5)
      disk(c.iron, 2, -1, 4)
      break
    case 'Green lens':
      ring(9, gold)
      disk('#428e72', 0, 0, 6)
      line(sea, -4, 3, 2, -4, 2)
      break
    case 'Shell compass':
      ring(10, milk)
      hull(b, rose, [
        [5, -7],
        [1, 2],
        [-2, -1],
      ])
      hull(b, milk, [
        [-5, 7],
        [1, 2],
        [-2, -1],
      ])
      break
    case 'Honeycomb':
      for (let j = 0; j < 7; j++) {
        const u = j ? 7 * Math.sin((j * Math.PI) / 3) : 0,
          v = j ? 7 * Math.cos((j * Math.PI) / 3) : 0
        disk(milk, u, v, 4)
        disk(gold, u, v, 3)
        disk(c.wood, u, v, 2)
      }
      break
    case 'Silver tuning fork':
      edge(0, 0, 0, 10, sea)
      for (const q of [-1, 1]) {
        edge(q * 5, -9, q * 5, 0, milk)
        edge(q * 5, 0, 0, 1, milk)
      }
      break
    case 'Orchid mantis':
      disk(c.sage, 0, 4, 3, 7)
      for (const q of [-1, 1]) {
        edge(q * 2, -3, q * 10, -9, rose)
        disk(milk, q * 7, 2, 3, 5)
        disk('#f29ab3', 3 * q, -6, 4)
        disk(shadow, 4 * q, -7, 1)
      }
      break
    case 'Quartz heart':
      for (const q of [-1, 1]) disk(rose, q * 5, -3, 6)
      hull(b, '#e291f4', [
        [-11, -3],
        [10, -3],
        [0, 10],
      ])
      line(milk, -7, -3, -4, -7, 2)
      break
    case 'Second shadow':
      disk(shadow, 0, -3, 7)
      disk(shadow, -2, 5, 9, 5)
      d(milk, 1, -4, 2, 3)
      d(milk, 5, -4, 1, 3)
      break
    case 'Letter to tomorrow':
      note(b, c, 0, 0)
      disk(rose, 0, 2, 3)
      d(milk, -1, 1, 2)
  }
  const u = 10 + Math.sin(t * 2) * 2
  d(milk, u - 2, -11, 5)
  d(milk, u, -13, 1, 5)
  ctx.restore()
}
