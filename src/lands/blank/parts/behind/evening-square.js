// The Square of Evening. One block is missing in the back of the Nought, and through that hole the last sun
// falls onto the white: a single square, the only colour there. It wanders with the hour, from the plank along
// the first line and over the Stamp, and when the sun goes down it stands for a while exactly in the tooth that
// is missing there. Whoever stands before the hole takes the light away. At night the moon does the same, pale.
//
// Once the gold square has come home the hole is closed, and it is the whole seat of the Nought that lies on
// the paper, with whoever sits in it.
import { emit } from '../../../../lighting/lights.js'
import { across, down, fold } from '../../look/places.js'
import { girl } from '../../look/shade.js'
import { size } from '../../../kit/tiles.js'
import { everywhere } from '../everywhere.js'

const hole = { x: across(175), y: down(33) }
/** At which hour its upper left corner is where, in columns and rows. */
const suns = [
  [16.4, 167, 33],
  [17.2, 162, 38],
  [18.3, 155, 38.6],
  [18.8, 152, 37.6],
  [19.3, 143, 37.2],
  [19.5, 140, 37],
  [20.3, 140, 37],
  [20.6, 139, 37],
]
const moons = [
  [21.4, 168, 27],
  [24, 160, 31],
  [27, 150, 34],
  [28.8, 147, 36],
]

function placeAt(list, hour) {
  if (hour < list[0][0] || hour > list.at(-1)[0]) return null
  const n = Math.max(
    1,
    list.findIndex(([at]) => at >= hour),
  )
  const [a, b] = [list[n - 1], list[n]]
  const u = (hour - a[0]) / (b[0] - a[0])
  const ends = Math.min(hour - list[0][0], list.at(-1)[0] - hour)
  return {
    x: Math.round(across(a[1] + (b[1] - a[1]) * u)),
    y: Math.round(down(a[2] + (b[2] - a[2]) * u)),
    // It comes and goes in four steps.
    power: Math.min(1, Math.ceil(ends * 14) / 4),
  }
}

const inTheWay = (h) =>
  h && h.x + 7 > hole.x && h.x - 7 < hole.x + size && h.y > hole.y + 3 && h.y - 32 < hole.y + size - 3

const tones = { sun: ['#ffcc87', '#ffdca6', 0xffcc87], moon: ['#b9cbe8', '#d5e0f0', 0x93beff] }

/** Where it stands now and how bright, or null. Whoever wants to be found by it can ask. */
export function squareOfEvening(w) {
  const weather = w.weather()
  if (weather === 'rain' || weather === 'storm' || weather === 'fog') return null
  const hour = w.hour()
  const sun = placeAt(suns, hour)
  if (sun) return { ...sun, tone: tones.sun }
  const moon = placeAt(moons, hour < 12 ? hour + 24 : hour)
  return moon && { ...moon, tone: tones.moon }
}

const kind = {
  layer: -4,
  paint(it, b, w) {
    if (w.hero?.old) return
    const light = squareOfEvening(w)
    if (!light) return
    const [low, high, glow] = light.tone
    const { x, y, power } = light
    if (w.found.has('home:gold')) return seat(b, w, x - 16, y - 32, light)
    if (inTheWay(w.hero)) return
    b.ctx.globalAlpha = 0.72 * power
    b.d(low, x, y, size, size)
    b.d(high, x + 2, y + 2, size - 4, size - 4)
    b.ctx.globalAlpha = 1
    emit(b.ctx, x + 8, y + 8, 30, glow, 0.3 * power)
  },
}

function seat(b, w, x, y, { tone, power }) {
  b.ctx.globalAlpha = 0.5 * power
  b.d(tone[0], x, y, 3 * size, 5 * size)
  b.d(tone[1], x + 2, y + 2, 3 * size - 4, 5 * size - 4)
  const h = w.hero
  // The sill lies in front of the hole on this side as well: her shadow sits where she does.
  if (h && h.x > across(174.5) && h.x < across(179.5) && Math.abs(h.y - down(36)) < 6)
    girl(b, x + 24 + Math.round((h.x - across(177.5)) / 2), y + 5 * size, 'stand', h.dir)
  b.ctx.globalAlpha = 1
}

export const eveningSquare = { kind, ...everywhere, x: fold + 600, w: 1500, id: 'evening-square' }
