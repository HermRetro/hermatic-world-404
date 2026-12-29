import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { bell } from './fair.js'
import { ink, brass, copper, gold, ivory, rose, rim } from './ironwork.js'
import { blue, jewel } from './pocket.js'
import { beacon, drafts, ringHits } from './tools.js'

const { sin, cos, round, PI } = Math
const stone = '#392f49',
  slate = '#615065',
  trim = '#a27471',
  soot = '#211c36'

function streamer(b, x, y, t, lit) {
  const { line, d } = b
  line(ink, x - 1, y - 41, x - 1, y, 3)
  line(copper, x, y - 41, x, y)
  for (let i = 0; i < 21; i++) {
    const v = y - 36 + sin(t * 3 - i / 4) * i * 0.16
    d(lit ? rose : slate, x - i, v, 1, 6 - i / 5)
    d(lit ? ivory : trim, x - i, v)
  }
  b.disk(gold, x, y - 41, 2)
}

// The service gantry clears the full sweep of the canvas sails. It
// feeds the grain chute across the gap to its east.
export function windpump(b, t) {
  const { d, line } = b
  const y = -251
  for (const x of [4132, 4180]) {
    d(ink, x - 5, y + 3, 10, -95 - y)
    d('#674055', x - 3, y + 4, 6, -96 - y)
    d('#b96859', x - 3, y + 5, 1, -97 - y)
    for (let i = 0; i < 4; i++) {
      const v = y + 8 + i * 36
      d(ink, x - 7, v, 14, 7)
      d(brass, x - 6, v + 1, 12, 2)
      line(ink, x - 2, v + 29, 4155, v, 4)
      line('#965256', x - 1, v + 29, 4156, v + 1)
    }
    d(ink, x - 8, -105, 16, 14)
    d(slate, x - 7, -103, 14, 3)
  }
  d(ink, 4131, -106, 51, 13)
  for (let i = 0; i < 6; i++) d('#9d6560', 4135 + 7 * i, -105, 4, 11)
  rim(b, 4124, y, 65)
  streamer(b, 4131, y, t, true)
}

function stonePost(b, x, y, z) {
  const { d } = b
  d(ink, x - 13, y, 27, z - y)
  for (let j = 0; j < z - y; j += 15) {
    const h = Math.min(14, z - y - j - 1)
    d(stone, x - 11, y + j, 23, h)
    d(slate, x + 6, y + j, 5, h)
    d(trim, x + 10, y + j, 1, h)
    d(slate, x - 11, y + j, 22, 1)
  }
  for (const v of [y + 3, z - 20]) {
    d(ink, x - 16, v, 33, 12)
    d(stone, x - 14, v + 2, 29, 7)
    d(trim, x - 14, v + 1, 29)
    d(slate, x - 14, v + 8, 29, 2)
  }
}

function lintel(b, x, y) {
  for (let i = -47; i < 48; i++) {
    const gap = round(47 - Math.sqrt(47 ** 2 - i ** 2))
    b.d(ink, x + i, y + 6, 1, 24 + gap)
    b.d(slate, x + i, y + 5, 1, 23 + gap)
    b.d(stone, x + i, y + 6, 1, 19 + gap)
  }
  for (let i = 1; i < 16; i++) {
    const a = (i * PI) / 16
    b.line(soot, x + 46 * cos(a), y + 77 - 46 * sin(a), x + 64 * cos(a), y + 77 - 64 * sin(a))
  }
  b.d(ink, x - 6, y + 9, 13, 27)
  b.d(slate, x - 4, y + 11, 9, 22)
  b.d(trim, x - 4, y + 31, 9, 2)
}

export function belfry(b, g, t) {
  const { ctx, line, d, disk } = b
  const x = 1186,
    y = -312
  const ready = g.finds.has('belfry'),
    lit = g.finds.has('signal')
  const echo = g.echo
  const age =
    echo && echo.id === 'twilight-ruins' && ringHits(echo.x, echo.y, { x: g.site.left + x, y: -203 })
      ? g.time - echo.at
      : 99
  lintel(b, x, y)
  for (const u of [1134, 1238]) stonePost(b, u, y + 1, -135)
  d(ink, 1121, -250, 130, 9)
  d('#684055', 1123, -248, 126, 6)
  d(trim, 1123, -248, 126)
  for (let i = -3; i < 4; i++) d(copper, x + i * 15, -247, 2, 2)
  const v = ready && !g.reduced && age < 3.8 ? 9 * sin(age * 9) * (1 - age / 3.8) : 0
  line(ink, x - 2, -246, x + v - 2, -201, 5)
  line(brass, x, -246, x + v, -201, 2)
  if (ready) halo(ctx, x, -203, 47, copper)
  bell(b, x + v, -203, 2.55, ready)
  if (ready) for (let i = 0; i < 3; i++) disk(gold, x - 13 + i * 13, -242, 2)
  // West-facing lens and the arm that carries it, in the same plane as
  // the triangular socket in the drowned carousel.
  const u = beacon.x
  line(ink, u - 2, y - 15, 1130, y + 54, 6)
  line(brass, u, y - 15, 1132, y + 55, 2)
  d(ink, u - 6, y - 1, 53, 6)
  d(brass, u - 3, y, 49)
  disk(ink, u, beacon.y, 21)
  disk(lit ? gold : brass, u, beacon.y, 18)
  disk(soot, u, beacon.y, 15)
  jewel(b, u, beacon.y, 11, lit)
  if (lit) {
    halo(ctx, u, beacon.y, 64, gold)
    hull(b, '#ffdb9727', [
      [u - 15, beacon.y - 5],
      [u - 15, beacon.y + 5],
      [u - 245, beacon.y - 73],
      [u - 245, beacon.y - 136],
    ])
  }
  rim(b, 1112, y, 129)
  streamer(b, 1237, y, t, lit)
}

export function vent(b, g, site, t) {
  const draft = drafts.find((v) => v.id === site.id)
  if (!draft || (draft.needs && !g.finds.has(draft.needs))) return
  const top = g.finds.has('signal') ? -527 : draft.top
  const { x, bottom: y } = draft
  const { d, line } = b
  for (let i = 0; i < 18; i++) {
    const s = (i * 0.618 + t * 0.48) % 1
    const v = y - 6 + (top - y) * s
    const u = x + sin(t * 2.4 + 2 * i) * 18 + cos(i * 17) * 10
    const color = i % 3 ? '#ffffc297' : '#fafff5c9'
    if (i % 3 === 1) {
      line(color, u, v, u + 2, v - 9)
      d(color, u + 1, v - 9, 3)
    } else {
      d(color, u, v, 3)
      d(color, u - 1, v + 1)
    }
  }
  for (let n = 0; n < 2; n++) {
    const v = y - 17 - 16 * ((t * 1.5 + n * 0.5) % 1)
    for (const sign of [-1, 1]) line(n ? ivory : blue, x, v - 3, x + 5 * sign, v)
  }
}
