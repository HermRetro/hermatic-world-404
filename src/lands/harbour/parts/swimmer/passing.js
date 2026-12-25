import { toward } from '../../../kit/numbers.js'
import { size } from '../../../kit/tiles.js'
import { calm, seen } from '../../behind/calm.js'
import { tailed } from './body.js'

// Long before anybody calls it, it goes by. Where the sky is widest, over the gulf and from the meadow, something as
// long as a street swims past behind the ropes with one lit window, and is gone for minutes. It is the only hint
// that there is one more here than there are flags for.
const [first, seldom] = [9, 270]
const [pace, frightened] = [21, 6]
// Squares of the land from which there is enough sky, and the height it keeps over her there.
const wide = [
  // Between the rocks at the jetty, for whoever has just arrived.
  { from: [58, 40], to: [72, 57], over: 104 },
  { from: [100, 20], to: [166, 62], over: 96 },
  { from: [203, 0], to: [280, 34], over: 60 },
]
/** How large it is and how much of the evening lies between, before she has been on its back and after. */
const nearness = (it, w) => (w.on(it.land, 'whale') ? [0.75, 0.92] : [0.5, 0.8])

const place = ({ land }, h) => {
  const [col, row] = [(h.x - land.left) / size, (h.y - land.top) / size]
  return wide.find(({ from, to }) => col > from[0] && col < to[0] && row > from[1] && row <= to[1])
}

export function start(it) {
  it.lull = first
  it.pass = null
}

export function step(it, w, dt) {
  const h = w.hero
  if (it.pass || it.phase !== 'away') seen(it.land, w)
  if (it.pass) {
    const { pass } = it
    pass.age += dt
    pass.fright = Math.max(0, pass.fright - dt)
    pass.sunk = toward(pass.sunk, pass.fright ? 1 : 0, dt * 0.3)
    // Called by what it is not, it comes itself.
    if (pass.age * pace > pass.way || it.phase !== 'away') it.pass = null
    return
  }
  const here = place(it, h)
  if (it.phase !== 'away' || !here || h.old) return
  it.lull -= dt
  if (it.lull > 0 || !calm(it.land, w)) return
  const [scale, clear] = nearness(it, w)
  it.lull = seldom
  it.pass = {
    age: 0,
    sunk: 0,
    fright: 0,
    scale,
    clear,
    x: h.x,
    y: h.y - here.over,
    way: 760 + tailed * scale,
  }
  w.noise('sigh', h.x + 260, h.y - 60, { soft: true })
}

/** Something loud: it goes a little deeper for a while, as the shy do. */
export function hear(it, w, { name }) {
  if (it.pass && /thud|bell|crack|roar/.test(name)) it.pass.fright = frightened
}

/** Where it is seen: it hangs far behind, so it goes along with half of what she walks. */
export function placeOf({ pass }, { ox, oy, W, H, w }) {
  const { age, sunk, scale, clear, x, y, way } = pass
  const gone = w.reduced ? way * 0.45 : age * pace
  const k = 0.5
  return [
    x + (ox + W / 2 - x) * k + W / 2 + 40 - gone,
    y + (oy + H / 2 - y) * k + sunk * 70,
    scale,
    // Where nothing may move it stands there for a while, and fades.
    clear * (w.reduced ? Math.min(1, age / 3, (way / pace - age) / 3) : 1),
  ]
}
