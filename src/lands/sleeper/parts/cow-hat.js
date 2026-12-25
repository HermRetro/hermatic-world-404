import { brush } from '../../../art/brush.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { takeFrom } from '../../kit/parts/folk/gifts.js'
import { done } from '../../kit/parts/finds/done.js'
import { prompts } from '../../words.js'
import { lineOf, xOf } from '../line.js'

// The cow of the Crossing leans over her gate wherever there is no wall between her and the train, and she has
// always wanted a hat. In sixty-nine seconds the same cow comes by in it.
const head = [276, 31 * 16 - 8]
const gaps = [
  [156, 163],
  [196, 203],
]
const R = Math.round

const hat = pattern(-7, -8, [
  '....KKKKKK....',
  '...KgPPPPPK...',
  '...KgPPPPPK...',
  '...KrrrrrRK...',
  'KKKKKKKKKKKKKK',
  'KgPPPPPPPPPPVK',
  '.KKKKKKKKKKKK.',
])

/** Part of the country, painted before all walls; `still` where nothing runs past. */
export function cowHat(ctx, land, left, right, still) {
  if (!land.state.hatted) return
  let x = xOf(land, 'c') + head[0]
  if (still) x = land.left + 640 * R((x - head[0] - land.left) / 640) + head[0]
  if (x > left - 20 && x < right + 20) hat(brush(ctx), R(x), land.top + head[1] - 1)
}

const kind = {
  always: true,
  reach: 62,
  start(it, w) {
    it.land.state.hatted = !!w.on(it.land, 'cow-hat')
    it.since = -999
  },
  step(it, w) {
    const { land } = it
    it.x = xOf(land, 'c') + head[0]
    const col = (it.x - land.left) / 16
    it.near = gaps.some(([from, to]) => col > from && col < to)
    if (!land.state.hatted || w.on(land, 'clue-1')) return
    // The same one, and she has been all the way round.
    const before = lineOf(land).phi
    if (it.went === undefined) it.went = before
    const round = before - it.went > 4000 || before < it.went
    if (round && Math.abs(w.hero.x - it.x) < 230 && w.hero.y > land.top + 19 * 16)
      w.set(land, 'clue-1', true, true)
  },
  prompt: () => null,
  wants: (it, w, load) =>
    it.near && load.what === 'bowler' && !it.land.state.hatted ? prompts.give : null,
  first: () => 20,
  use(it, w) {
    takeFrom(w, 'cow')
    it.land.state.hatted = true
    it.went = lineOf(it.land).phi
    done(w, it, { y: it.y - 20 })
    w.call('hum', it.x, it.y - 10, it, 200)
    w.puff({ x: it.x, y: it.y - 24, count: 8, vy: -24, colors: ['#ffcc87', '#c9a0a8'] })
    return 'operate'
  },
}

/** She takes the bowler from whoever stands in a gap beside wagon 6. */
export const cow = (more = {}) => ({
  kind,
  id: 'cow',
  sets: 'cow-hat',
  era: 'now',
  w: 30,
  h: 60,
  free: true,
  ...more,
})
