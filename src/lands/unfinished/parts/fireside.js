import { cream, ink, peach } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { doneWith } from '../look/deeds.js'

// When everything in the land has ink for good there is nothing left to rub out and nothing to draw again. Then the
// eraser and the pencil sit down on a bench by the fire, side by side, and are pleased. If anything is taken back they
// get up without a word.
const R = Math.round
const unseen = 420

const some = (it, name) => it.land.things.find((one) => one.name === name)
// The dog goes about, and what the compasses draw is never the same: those two do not count.
const fixed = (land) =>
  land.things.filter((one) => one.kind.outline && one.mouth && !one.last && !one.on)
/** Whether everything that is drawn here has ink that stays. */
const finished = (land) =>
  fixed(land).every((one) => one.real && land.kept.good.includes((one.source ?? one).name))

const kind = {
  always: true,
  layer: 1,
  reach: 18,
  start(it, w) {
    it.sat = false
    it.at = -9
    it.fresh = true
  },
  prompt: (it) => (it.sat ? 'Touch' : null),
  wants: () => null,
  use(it, w) {
    it.at = w.time
    w.noise('spring', it.x, it.y)
    w.noise('pencil', it.x, it.y)
    return 'operate'
  },
  step(it, w) {
    if (!it.fresh && w.ticks % 30) return
    const all = finished(it.land)
    const pair = [some(it, 'eraser'), some(it, 'pencil')]
    const h = w.hero
    // They sit down and get up where she does not see it.
    const away = [it, ...pair.filter((one) => !one.gone)].every(
      (one) => Math.hypot(one.x - h.x, one.y - h.y) > unseen,
    )
    if (all !== it.sat && (away || it.fresh)) {
      it.sat = all
      for (const one of pair) one.gone = all
      if (!all) for (const one of pair) w.begin(one)
    }
    it.fresh = false
    w.set(it.land, 'all', it.sat)
    if (all && !w.kept(it)) done(w, it, { x: h.x, y: h.y - 20 })
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 27, y - 12, 54, 5)
    d('#9f514b', x - 26, y - 11, 52, 3)
    d(peach, x - 26, y - 11, 52, 1)
    for (const u of [-22, 17]) {
      d(ink, x + u, y - 8, 6, 8)
      d('#6d3945', x + u + 1, y - 8, 4, 8)
    }
    if (!it.sat) return
    const bump = w.time - it.at < 0.5 && !w.reduced ? 2 : 0
    const nod = w.reduced ? 0 : R(Math.sin(t * 1.1) * 0.7 + 0.5)
    // The eraser, on its worn side and leaning back a little.
    for (let v = 0; v < 24; v++) {
      const u = x - 24 + (v >> 3)
      d(ink, u, y - 35 + v + bump, 32, 1)
      if (v && v < 23) d(v < 4 ? '#e8a08f' : '#c9747a', u + 1, y - 35 + v + bump, 30, 1)
      if (v > 5 && v < 23) d(v < 9 ? '#5b92c4' : '#2f649c', u + 9, y - 35 + v + bump, 22, 1)
      if (v > 11 && v < 17) d(cream, u + 9, y - 35 + v + bump, 22, 1)
    }
    // The pencil, half as wide and just as content.
    d(ink, x + 13, y - 31 + nod, 9, 13)
    d('#a45658', x + 14, y - 30 + nod, 7, 2)
    d('#8b8fa8', x + 14, y - 28 + nod, 7, 2)
    d('#ed965b', x + 14, y - 26 + nod, 7, 8)
    d('#ffcc87', x + 14, y - 26 + nod, 2, 8)
    for (const [n, half] of [3, 2, 1].entries()) d(cream, x + 17 - half, y - 18 + n * 2, 2 * half + 1, 2)
    d(ink, x + 17, y - 13, 1, 2)
  },
}
export const fireside = (options) => ({ kind, w: 54, h: 30, ...options })

const lead = '#8b8fa8'
/** From then on the pencil draws one small picture on every visit, of something she has done. */
const deedsKind = {
  layer: -2,
  start(it, w) {
    it.n = 0
  },
  step(it, w) {
    if (w.ticks % 30 || !w.on(it.land, 'all'))
      return void (it.n ||= Math.floor(it.land.kept.deeds / 100))
    // How many there are, and the visit on which the last of them was drawn.
    const visit = w.visits('unfinished') % 100
    const [n, last] = [Math.floor(it.land.kept.deeds / 100), it.land.kept.deeds % 100]
    it.n = n
    if (last === visit || n >= it.places) return
    it.n = n + 1
    it.land.kept.deeds = it.n * 100 + visit
  },
  paint(it, { line }, w) {
    const all = doneWith(w)
    for (let n = 0; n < Math.min(it.n, all.length); n++) {
      const x = R(it.x) + n * 38
      const y = R(it.y) - (n % 2) * 6
      for (const path of all[n])
        for (let i = 1; i < path.length; i++)
          line(lead, x + path[i - 1][0], y + path[i - 1][1], x + path[i][0], y + path[i][1])
    }
  },
}
/** `places` how many there is room for on the wall, 38 pixels apart. */
export const deeds = ({ places = 5, ...more }) => ({
  kind: deedsKind,
  places,
  w: 16,
  h: 30,
  free: true,
  ...more,
})
