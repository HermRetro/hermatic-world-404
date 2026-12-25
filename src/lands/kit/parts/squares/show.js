import { rose } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { size } from '../../tiles.js'
import { speck } from '../../paint/raster.js'
import { shining, viewOf } from './faces.js'
import { works } from './habits.js'

const R = Math.round
const span = 26

const peeks = (it, w) => (w.time + speck(R(it.homeX), 5) * 3) % 3.1 < 1

function placeOf(it, w) {
  let x = R(it.x + it.slipX)
  const y = R(it.y + it.slipY)
  // Behind something it looks out now and then, on the side away from her.
  if (it.hidden && it.cover) {
    const out = it.cover.x < w.hero.x ? -1 : 1
    x = R(it.cover.x + out * (it.cover.w / 2 - (peeks(it, w) ? 2 : 9)))
  }
  return { x, y }
}

// Buried, only the top of it shows, level with the ground and a pixel too high to be true.
function buried(it, ctx, x, y, w) {
  const deep = R(it.depth) - (peeks(it, w) ? 4 : 0)
  const high = Math.max(2, size + 1 - deep)
  const image = viewOf(it.face, it.picture, 0, 0)
  ctx.drawImage(image, 0, span / 2 - 9, span, high, x - span / 2, y - high, span, high)
}

// How far it has tipped over the corner it turns on, in quarters of a side.
function tipOf(it, w) {
  const still = { turn: it.turn, tip: 0, dx: 0, dy: size / 2 }
  const { move } = it
  if (w.reduced) return still
  if (it.mode === 'follow' && !it.still) {
    const tip = Math.floor(((it.travel / size) % 1) * 4)
    return tipped(it.turn, tip, it.way, 0, size / 2 + [0, 2, 3, 2][tip])
  }
  if (!move || move.toX === move.x) return still
  const step = Math.min(3, Math.floor(move.u * 4))
  if (!step) return still
  const angle = (step / 4) * (Math.PI / 2)
  // The corner it turns over stays where it is on the ground.
  const c = Math.cos(angle) * 8
  const s = Math.sin(angle) * 8
  const dx = move.high ? 0 : (8 - (c - s) - size * move.u) * move.way
  return tipped(it.turn, step, move.way, dx, c + s)
}
const tipped = (turn, tip, way, dx, dy) =>
  way < 0 && tip ? { turn: (turn + 3) % 4, tip: 4 - tip, dx, dy } : { turn, tip, dx, dy }

function lying(it, ctx, x, y, w) {
  const { turn, tip, dx, dy } = tipOf(it, w)
  const flat = it.mode === 'faint' ? 1 : 0
  const half = span / 2
  ctx.drawImage(viewOf(it.face, it.picture, turn, tip), R(x + dx) - half, R(y - dy) - half + flat)
  if (tip) return
  // The light catches its upper edge wherever it lies.
  ctx.fillStyle = rose
  ctx.fillRect(x - 7, y - size - 1 + flat, 13, 1)
}

/** A loose square with everything it goes on doing. */
export function show(it, b, w, t) {
  const { x, y } = placeOf(it, w)
  const habit = works[it.work]
  habit?.under?.(it, b, w, t, x, y)
  if (it.depth > 0) buried(it, b.ctx, x, y, w)
  else lying(it, b.ctx, x, y, w)
  habit?.over?.(it, b, w, t, x, y)
  const shine = shining[it.from]
  if (shine) emit(b.ctx, x, y - 8, shine.radius, shine.color, shine.power * (it.depth ? 0.4 : 1))
}
