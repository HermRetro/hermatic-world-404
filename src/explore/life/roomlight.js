import { halo } from '../scenery/light.js'
import { hull } from '../../lands/kit/behind/marks.js'

// A lamp throws a pool onto its own floor. Daylight comes through particular
// panes and hits the wall at a slant. Both are baked behind the furniture.
const brass = '#ffa755',
  spring = '#75f4e0',
  glass = '#8bd6ff'
const lamps = {
  kiln: [
    [-74, -119],
    [109, -119],
  ],
  lodge: [
    [99, -83],
    [-136, -223],
  ],
  chimney: [
    [-20, -246],
    [200, -49],
  ],
  garden: [
    [-57, -93],
    [171, -124],
  ],
  pond: [[38, -83]],
  keel: [[-35, -69, spring]],
  well: [[72, -68, spring]],
  steam: [
    [-109, -117, spring],
    [214, -85],
  ],
  fishtrap: [
    [-172, -114],
    [209, -96, spring],
  ],
  archive: [[55, -78]],
  stacks: [
    [-91, -82],
    [-121, -222],
  ],
  sorting: [[-82, -98]],
  negative: [[-48, -75, '#fe7558']],
  gantry: [[155, -93]],
  rubber: [[-11, -91, glass]],
  loft: [
    [-56, -83],
    [210, -131],
  ],
  terrarium: [[116, -155, spring]],
  organ: [
    [-271, -121],
    [143, -258],
    [237, -258],
  ],
}

function shaft(b, x, y, w, drop, reach, color) {
  // Thin breaks in the light pick out the glazing bars.
  /** @type {[number,number,string][]} */
  const panes = [
    [0, 0.16, '17'],
    [0.2, 0.67, '10'],
    [0.7, 0.91, '14'],
    [0.96, 1, '1b'],
  ]
  for (const [from, to, alpha] of panes) {
    const a = x + w * from,
      z = x + w * to
    hull(b, color + alpha, [
      [a, y],
      [z, y],
      [z + reach, y + drop],
      [a + reach, y + drop],
    ])
  }
}

export function roomLight(b, c, p, night) {
  const { d, ctx } = b
  const x = p.left - p.x,
    w = p.right - p.left
  d('#090d2c' + (night ? '5a' : '18'), x - 12, -580, w + 24, 580)
  // Contact shadows below the exposed rafters and along the skirting.
  for (const f of p.floors) {
    const y = Math.round(f.top - p.y)
    for (let j = 1; j <= 6; j++) d(c.ink + '10', f.left - p.x, y - j * 5, f.right - f.left, j * 5)
  }
  for (const [u, v, col = brass] of lamps[p.plan] ?? []) {
    const floors = p.floors.filter((f) => f.left <= u + p.x && u + p.x <= f.right)
    const ceiling = floors.find((f) => f.top < p.y + v)
    const y = ceiling ? ceiling.top - p.y + 9 : v - 60
    const base = floors.filter((f) => f.top >= p.y + v).at(-1)?.top - p.y
    const height = base - v
    for (let j = 1; j <= 5; j++) {
      const r = height * 0.12 * j
      hull(b, col + (night ? '09' : '06'), [
        [u - 3, v + 3],
        [u + 3, v + 3],
        [u + r, base],
        [u - r, base],
      ])
    }
    halo(ctx, u, v, Math.min(98, Math.round(v - y + 54)), col)
    d('#fff5c1', u - 2, v - 2, 5, 6)
  }
  const sun = night ? '#83bbff' : '#ffdb8c'
  switch (p.plan) {
    case 'lodge':
      shaft(b, -55, -268, 90, 124, 96, sun)
      halo(ctx, 251, -32, 126, '#ff762f')
      break
    case 'chimney':
      shaft(b, -60, -246, 97, 102, -67, glass)
      halo(ctx, -211, -27, 123, '#ff8e44')
      break
    case 'garden':
      halo(ctx, -307, -28, 138, '#ff812e')
      break
    case 'terrarium':
      shaft(b, -171, -368, 165, 368, -145, glass)
      shaft(b, 93, -329, 71, 329, -155, night ? glass : '#d4ffcf')
      break
    case 'organ':
      shaft(b, 220, -262, 58, 118, -145, '#f8846a')
      shaft(b, -45, -72, 28, 72, -63, sun)
      break
    case 'pond':
      shaft(b, -276, -84, 42, 84, 62, glass)
      shaft(b, 59, -118, 49, 118, 79, glass)
      break
    case 'keel':
      shaft(b, -112, -253, 57, 109, 76, spring)
      shaft(b, 183, -166, 49, 166, 58, spring)
      break
    case 'tower':
      halo(ctx, 0, -466, 158, night ? '#ffe06e' : glass)
      halo(ctx, 112, -58, 100, brass)
      break
    case 'mycelium':
      halo(ctx, -96, -205, 131, spring)
      halo(ctx, 100, -160, 107, '#96ff88')
      break
    case 'bazaar':
      for (const u of [-145, -69, 11]) halo(ctx, u, -187, 88, '#ff8752')
      break
    case 'kiln':
      halo(ctx, -256, -56, 170, '#ff692c')
      break
  }
}
