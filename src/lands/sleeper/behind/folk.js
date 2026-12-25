import { besideAt } from './beside.js'
import { birds, stepBirds } from './birds.js'
import { hitcher, stepHitcher } from './hitcher.js'
import { keeper, stepKeeper } from './keeper.js'
import { moths, stepMoths } from './moths.js'

// Whoever lives on the country goes by with it. They are drawn behind the walls of the train, so a carriage
// shows them in its windows and its roof shows them whole.
/** @type {[string, (b: any, left: number, top: number, scene: any) => void][]} */
const living = [
  ['p', birds],
  ['g', hitcher],
  ['c', keeper],
  ['m', moths],
]

/** Paints them at `x`, the left edge of their piece, over the drawing of the piece itself. */
export function folk(b, scene) {
  const { land, w, ox, W } = scene
  if (!land.state.folk) return
  for (const [letter, paint] of living) {
    const x = besideAt(land, letter, w.reduced)
    if (x === null || x > ox + W || x + 640 < ox || x < land.left - 640) continue
    paint(b, x, land.top, scene)
  }
}

export function stepFolk(land, w, dt) {
  const state = (land.state.folk ??= {})
  stepBirds(land, w, dt, (state.birds ??= {}))
  stepHitcher(land, w, dt, (state.hitcher ??= {}))
  stepKeeper(land, w, dt, (state.keeper ??= {}))
  stepMoths(land, w, dt, (state.moths ??= {}))
}
