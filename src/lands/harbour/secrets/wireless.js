import { calm } from '../../../nature/air.js'
import { dayLength } from '../../../nature/climate.js'
import { forecastAt } from '../../../nature/simulation.js'
import { sunsetHour } from '../../../nature/sun.js'
import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { skyTile } from '../../kit/parts/finds/weathers.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { write } from '../../kit/text/write.js'
import { prints } from '../texts.js'

// Secrets 6 and 12, both in the House Between: a wireless without a picture, and a dial that says more in the dark.
const R = Math.round
/** Every so many seconds it shows for so long what comes next instead of its test picture. */
const [every, shows] = [10, 5]
/** How far it looks ahead, and how many seconds one bar beside the picture stands for. */
const [ahead, bar] = [140, 35]

const houseOf = (it) => (it.house ??= it.land.things.find((one) => one.name === 'house'))
/** The floor of the room under the middle of the house, wherever it hangs. */
export const floorOf = (it) => {
  const house = houseOf(it)
  return house ? [R(house.x), R(house.y) - 16] : [it.homeX, it.homeY]
}

/** What the sky does by itself in a while, `{ sky, bars }`: the next weather that is another one than now. */
function next(w, x) {
  const seconds = ((w.sky.day() * 24 + w.sky.clock() - sunsetHour) / 24) * dayLength
  const at = (later) => forecastAt({ seconds: seconds + later, preview: {}, air: calm() }, x).weather
  const now = at(0)
  for (let later = bar; later <= ahead; later += bar)
    if (at(later) !== now) return { sky: at(later), bars: R(later / bar) }
  return { sky: now, bars: 0 }
}

const cabinet = still(46, 34, (b, w, h) => {
  // A bracket on the wall, and a box with rounded shoulders on it.
  b.d(ink, 1, h - 5, w - 2, 5)
  b.d('#9f514b', 2, h - 4, w - 4, 2)
  b.d('#ffcc87', 2, h - 4, w - 4, 1)
  b.d(ink, 5, 1, w - 10, h - 6)
  b.d(ink, 3, 4, w - 6, h - 9)
  b.d('#6d3945', 6, 2, w - 12, h - 8)
  b.d('#6d3945', 4, 5, w - 8, h - 11)
  b.d('#c57351', 6, 2, w - 12, 1)
  // The round glass, and the cloth that the voice comes through.
  b.disk(ink, 17, 14, 13, 12)
  b.disk('#c57351', 17, 14, 12, 11)
  b.disk('#1b2344', 17, 14, 11, 10)
  for (const v of [8, 12, 16]) b.d('#d48a59', 34, v, 6, 2)
  b.disk('#ffcc87', 37, 23, 2)
})

const wireless = {
  layer: -2,
  start(it) {
    it.look = 0
    it.says = null
  },
  step(it, w) {
    ;[it.x, it.y] = floorOf(it)
    const { sky, bars } = it.says ?? {}
    if (it.says && w.time < it.look + 1) return
    it.look = w.time
    const asked = w.sky.asked()
    it.says = asked ? { sky: asked, bars: 0 } : next(w, it.x)
    if (it.says.sky !== sky && sky) w.noise('tuning', it.x, it.y - 60, { soft: true })
    else if (it.says.bars < bars) w.noise('tick', it.x, it.y - 60, { soft: true })
  },
  paint(it, b) {
    cabinet(b.ctx, it.x + 46, it.y - 39)
  },
}
// Over the square that has come home to it.
const picture = {
  layer: 0,
  paint(it, b, w, t) {
    const [x, y] = floorOf(it)
    const [X, foot] = [x + 40, y - 48]
    if (!w.on(it.land, 'home:deadair-2')) return
    emit(b.ctx, X, foot - 8, 34, '#a5f3ee', 0.45)
    if (w.time % every > shows || !it.set?.says) return
    const { sky, bars } = it.set.says
    if (sky === 'clear') sun(b, X, foot)
    else skyTile(b, sky, X, foot, w.reduced ? 0 : t)
    // One bar for each while that will pass until then.
    for (let n = 0; n < 4; n++) b.d(n < bars ? '#a5f3ee' : '#2b5b86', X + 17, foot - 2 - n * 4, 6, 2)
  },
  step(it) {
    it.set ??= it.land.things.find((one) => one.name === 'wireless')
    ;[it.x, it.y] = floorOf(it)
  },
}
function sun(b, x, foot) {
  b.d(ink, x - 8, foot - 16, 16, 16)
  b.d('#2f7f97', x - 7, foot - 15, 14, 14)
  b.disk('#ffcc87', x, foot - 8, 4)
  b.disk('#fff3bb', x - 1, foot - 9, 2)
}

// The bare brass at the end of the scale. Somebody has written on it with paint that only shines by itself.
const bare = {
  layer: 1,
  step(it) {
    ;[it.x, it.y] = floorOf(it)
  },
  paint(it, b) {
    const dark = Math.max(0, ((houseOf(it)?.shut ?? 0) - 0.6) / 0.4)
    if (!dark) return
    b.ctx.globalAlpha = dark
    b.disk('#0d1424', it.x - 2, it.y - 88, 9)
    for (const u of [-1, 0]) b.d('#a8f5c6', it.x - 1 + u, it.y - 95, 1, 7)
    write(b, prints.dark, it.x - 1, it.y - 73, { font: 'small', color: '#a8f5c6', align: 'center' })
    b.ctx.globalAlpha = 1
    emit(b.ctx, it.x - 2, it.y - 80, 40, '#86ffdc', 0.6 * dark)
  },
}

export const parlour = [
  at(131, 41, { kind: wireless, id: 'wireless', w: 40, h: 40, free: true }),
  at(131, 41, { kind: picture, id: 'wireless-picture', w: 40, h: 40, free: true }),
  at(133, 38, hole({ art: 'deadair-2', view: 'dusk', layer: -1, place: (w, it) => screen(it) })),
  at(131, 41, { kind: bare, id: 'bare-brass', w: 40, h: 40, free: true }),
]
function screen(it) {
  const [x, y] = floorOf(it)
  return [x + 40, y - 48]
}
