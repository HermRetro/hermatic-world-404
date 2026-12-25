import { look } from '../../../src/lands/burrows/look.js'
import { looks } from '../../../src/lands/kit/parts/folk/index.js'

// Everybody in every pose, a row for each, and the last one only as a shadow. For looking at:
//
//   node tools/lands/shoot.mjs out.png --bench faces --sheet 2 --area=48000,6404,48640,6564
const still = { gaze: 0, turn: false, seen: false, blink: false, mouth: 0, n: 0 }
const poses = [
  {},
  { act: 'work', n: 1 },
  { act: 'work', n: 4 },
  { act: 'walk', step: 0 },
  { act: 'ask' },
  { act: 'sit', seat: 9 },
  { act: 'work', job: 'reads', seat: 0, n: 1 },
  { act: 'doze', seat: 9, blink: true },
  { act: 'lie', blink: true },
  { act: 'wave' },
  { act: 'carry', step: 2 },
  { act: 'climb', step: 1 },
]
// Some of them in what else they can have on.
const dressed = [
  ['ash', 'hat'],
  ['sol', 'nightcap'],
  ['etta', 'wet'],
  ['maybe', 'nose'],
  ['maybe', 'full'],
  ['hodge', 'scarf'],
  ['stranger', 'hat'],
  ['burl', 'bare alone'],
].map(([name, wears]) => ({
  show: (ctx, x, y, pose, dir) => looks[name].show(ctx, x, y, { ...pose, wears }, dir),
}))
const row = 60
const step = 50
const all = [...Object.values(looks), ...dressed]

function shadow(draw) {
  const page = document.createElement('canvas')
  page.width = 120
  page.height = 90
  const ctx = page.getContext('2d')
  draw(ctx, 60, 80)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#11172f'
  ctx.fillRect(0, 0, 120, 90)
  return page
}

const gallery = {
  paint(it, b) {
    const { one, x, y } = it
    b.d('#8a86a0', x, y - 54, 640, row)
    b.d('#5d5878', x, y, 640, 1)
    // Two of them are as long as two others.
    const long = one === looks.etta || one === looks.dot || one === dressed[2]
    for (const [i, pose] of poses.entries())
      if (!long || i % 2) one.show(b.ctx, x + 26 + i * step, y, { ...still, act: 'idle', ...pose }, 1)
    const dark = shadow((ctx, u, v) => one.show(ctx, u, v, { ...still, act: 'work', n: 1 }, 1))
    b.ctx.drawImage(dark, x + 556, y - 80)
  },
}

const floors = Math.ceil((all.length * row) / 320) + 1
export default {
  id: 'faces',
  at: [48000, 6404],
  look,
  rooms: Array.from({ length: floors }, (_, j) => ({
    at: [0, j],
    map: Array(20)
      .fill('.'.repeat(39) + '#')
      .join('\n'),
    things: {},
  })),
  things: all.map((one, j) => ({
    kind: gallery,
    id: 'row' + j,
    one,
    x: 48000,
    y: 6404 + j * row + 54,
    w: 3000,
    h: row,
  })),
}
