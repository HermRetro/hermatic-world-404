import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { dusky, fogOver, lies } from './sight.js'

// The lamps along the boards from the hill. They stand at three heights, and each has a note of its own: low
// ones are low. In fog there is one more than there is, and one less. The water has the right ones.
const R = Math.round
const heights = { low: 24, middle: 54, high: 86 }
const notes = { low: 0, middle: 2, high: 4 }
const [wood, face, edge] = ['#4a4450', '#6d6262', '#c9b48c']

const posts = {}
const post = (height, lit) =>
  (posts[height + lit] ??= still(22, heights[height] + 14, (b, w, h) => {
    const x = w / 2
    b.d(ink, x - 3, 12, 6, h - 12)
    b.d(wood, x - 2, 12, 4, h - 13)
    b.d(face, x - 2, 12, 1, h - 13)
    b.d(ink, x - 5, h - 5, 10, 5)
    b.d(face, x - 4, h - 4, 8, 3)
    b.d(edge, x - 4, h - 4, 8, 1)
    for (let v = 26; v < h - 8; v += 17) b.d(ink, x - 2, v, 4, 1)
    // A small house of glass, with a roof and a knob on it.
    b.d(ink, x - 6, 3, 12, 12)
    b.d(lit ? '#ff994c' : '#2b3050', x - 5, 4, 10, 10)
    b.d(lit ? '#ffdf85' : '#3a4a5c', x - 3, 5, 6, 8)
    b.d(lit ? '#fff9e0' : '#5f7a80', x - 1, 6, lit ? 3 : 1, 5)
    b.d(ink, x - 1, 4, 1, 10)
    b.d(ink, x - 8, 1, 16, 4)
    b.d('#c57351', x - 7, 2, 14, 2)
    b.d(edge, x - 7, 2, 9, 1)
    b.d(ink, x - 2, -1, 4, 3)
    b.d(edge, x - 1, 0, 2, 1)
    b.d(ink, x - 7, 14, 14, 2)
    b.d(edge, x - 6, 14, 12, 1)
  }))

/** The sixth post burns by the light of the hill, once that lamp has its square back. */
const reached = (it, w) => it.nature === 'dark' && w.found.has('home:samehill-2')
const burns = (it, w) => (it.nature !== 'dark' || reached(it, w)) && dusky(it.land, w)

function lampOf(it, b, w, lit) {
  const glow = Math.max(0, 1 - (w.time - it.rung) * 1.1)
  post(it.height, lit || glow > 0.1)(b.ctx, R(it.x), it.y)
  const y = it.y - heights[it.height] - 4
  if (!lit && glow <= 0.1) return
  emit(b.ctx, it.x, y, 54 + 34 * glow, undefined, 0.9 + glow)
}

const kind = {
  layer: -2,
  start(it) {
    it.rung = -9
    it.side = 0
    it.there = it.nature === 'false' ? 0 : 1
    if (it.nature === 'false') it.twin = false
    // The water has never heard that it is out.
    if (it.nature === 'dark')
      it.twin = (one, b, w) => post(one.height, true)(b.ctx, R(one.x), one.y) ?? void w
  },
  step(it, w, dt) {
    const goal =
      it.nature === 'false'
        ? Number(lies(it.land, w, it.x))
        : it.nature === 'dark' && !reached(it, w)
          ? 1 - fogOver(it.land)
          : 1
    it.there += Math.max(-dt, Math.min(dt, goal - it.there))
    const h = w.hero
    const side = Math.abs(h.y - it.y) < 100 ? Math.sign(R(h.x - it.x)) : 0
    const passed = side && it.side && side !== it.side
    if (side || !Math.abs(h.y - it.y)) it.side = side || it.side
    if (Math.abs(h.x - it.x) > 60) it.side = 0
    if (!passed || it.nature === 'false' || w.on(it.land, 'low')) return
    ring(it,w)
  },
  touchedBy:{bobbin: ring},
  acceptsTool:(it,w)=> !w.on(it.land,'low') && (it.nature!=='false' || it.there>0.3),
  toolPoint:it=>({x:it.x,y:it.y-Math.min(32,heights[it.height])}),
  paint(it, b, w) {
    if (it.there <= 0.02) return
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * (Math.ceil(it.there * 4) / 4)
    lampOf(it, b, w, burns(it, w))
    ctx.globalAlpha = before
  },
}

function ring(it,w) {
    if(it.nature==='false') {
      it.there=0
      w.noise('hush',it.x,it.y-24)
      return 'operate'
    }
    const heard = it.land.state.lamps ??= []
    heard[it.place]=notes[it.height]
    it.rung = w.time
    w.play(it, notes[it.height], {
      name: 'lamp',
      sound: 'glass-note',
      up: heights[it.height],
      over: 16,
      range: 90,
    })
    return 'operate'
}

/** `height` 'low', 'middle' or 'high'; `nature` 'false' is one that only fog makes, 'dark' one only the water has lit. */
export const lampPost = ({ height, nature = 'true', place }) => ({
  kind,
  place,
  height,
  nature,
  w: 16,
  h: heights[height],
})
