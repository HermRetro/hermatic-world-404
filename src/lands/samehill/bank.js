import { mapViews } from '../kit/map-view.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { surface } from './fog.js'
import { air } from './behind.js'

// The fog does not begin little by little. It stands on the land like a cliff, with the evening on its face,
// and one walks into it. Behind its face it is painted exactly as the fog she will be standing in.
const left = -12240
const period = 1280
const [wide, tall] = [640, 520]
const R = Math.round
const S = Math.sin

/** How far the face of the fog comes out, by the pixels below its surface: billows on a foot. */
const face = (v) =>
  R(
    (10 + 0.17 * v + 17 * Math.abs(S(v / 37 + 0.4)) + 6 * Math.abs(S(v / 15 + 1))) *
      Math.min(1, 0.3 + v / 40),
  )
const most = 130

// `at` is where the face stands, `way` in which direction one goes out.
const banks = [
  { at: left + 82 * 16, way: -1 },
  { at: left + 199 * 16, way: 1 },
]

function painted({ at, way }) {
  const image = canvas(wide, tall + 30)
  const ctx = image.getContext('2d')
  const x0 = way < 0 ? at - most : at + most - wide
  ctx.translate(-x0, 30)
  for (let x = Math.floor(x0 / period) * period; x < x0 + wide; x += period) {
    ctx.save()
    ctx.translate(x, 0)
    const all = air.paint(brush(ctx, 4711))
    while (!all.next().done);
    ctx.restore()
  }
  const { d } = brush(ctx)
  for (let y = -30; y < tall; y += 2) {
    const edge = at + way * face(Math.max(0, y))
    if (way < 0) ctx.clearRect(x0, y, edge - x0, 2)
    else ctx.clearRect(edge, y, x0 + wide - edge, 2)
    if (y < 2) continue
    const [rim, lit, shade] =
      y < 210 ? ['#f0d3b4', '#b9b0bd', '#93a0bb'] : ['#a9b7cc', '#8ea3bd', '#7288a9']
    const put = (tone, u, w) => d(tone, way < 0 ? edge + u : edge - u - w, y, w, 2)
    put(shade, 0, 17 + R(5 * S(y * 0.12)))
    put(lit, 0, 8 + R(3 * S(y * 0.2 + 1)))
    put(rim, 0, 2)
    // Long flat rags that have come loose from it.
    const rag = S(y * 0.143) + 0.6 * S(y * 0.37)
    if (rag > 1.12) put(y < 210 ? lit : shade, -R(20 + rag * 26), R(16 + rag * 10))
  }
  return { image, x0 }
}

const pictures = new Map()

const inside = (x) => x >= left + 80 * 16 && x < left + 200 * 16
const states = new WeakMap()

/**
 * From outside there is a face. Whoever has gone in sees only fog, as soon as the evening behind it has made
 * way for the fog of the ring.
 */
function shown(land, w, x) {
  const goal = inside(x) ? 0 : 1
  if (import.meta.env?.DEV && mapViews.has(w)) return goal
  const state = states.get(land)
  if (!state || w.time - state.at > 1 || w.time < state.at) {
    states.set(land, { at: w.time, since: w.time, goal, alpha: goal })
    return goal
  }
  if (goal !== state.goal) Object.assign(state, { goal, since: w.time })
  const dt = w.time - state.at
  state.at = w.time
  if (goal) state.alpha = Math.min(1, state.alpha + dt / 0.2)
  else if (w.time - state.since > 0.75) state.alpha = Math.max(0, state.alpha - dt / 0.6)
  return state.alpha
}

export function bank(ctx, { ox, oy, W, H, w, land }) {
  const down = surface + (land.state.sunk ?? 0)
  const alpha = shown(land, w, ox + W / 2)
  if (alpha <= 0) return
  for (const one of banks) {
    if (one.at + wide < ox || one.at - wide > ox + W || down > oy + H) continue
    if (!pictures.has(one)) pictures.set(one, painted(one))
    const { image, x0 } = pictures.get(one)
    ctx.save()
    ctx.globalAlpha *= alpha
    ctx.drawImage(image, x0, down - 30)
    ctx.restore()
  }
}
