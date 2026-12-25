import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { air, colOf, rowOf } from '../../kit/tiles.js'

// The sky of the edge does not end at a horizon. It gets paler downwards, and goes on getting paler below
// everything there is, until it is nothing but light.
const R = Math.round
const S = Math.sin
const evening = [
  '#ab93ad',
  '#bf9fb1',
  '#d2abb8',
  '#dcb8be',
  '#e6c4c4',
  '#ecccca',
  '#f1d8d0',
  '#f5e0d6',
  '#f8e8dc',
  '#fff6ea',
]
// The same evening as it is on other clocks: early in the day it is cooler, around noon it has the most light.
const early = [
  '#9c97b6',
  '#aba3bc',
  '#bab0c3',
  '#c7bcc9',
  '#d4c9ce',
  '#dfd3d3',
  '#e8ddd8',
  '#f0e7dd',
  '#f7efe5',
  '#fffaf0',
]
const noon = [
  '#c6a9a9',
  '#d3b6ae',
  '#dfc2b3',
  '#e7ccb9',
  '#eed6c1',
  '#f3dfca',
  '#f7e7d5',
  '#faeee0',
  '#fcf4e9',
  '#fffbf3',
]
// One tone deeper: what somebody sees who has sat down on the last chair and stayed.
const dusk = [
  '#8c7596',
  '#a4839f',
  '#ba93a8',
  '#cba1ae',
  '#d9b0b6',
  '#e3bdbf',
  '#ebc9c6',
  '#f0d4cd',
  '#f4dfd6',
  '#f8e9de',
]
// What night adds to everything is one sheet of blue over the picture, so its own tones are lighter than they
// will be seen.
const night = [
  '#22294a',
  '#2b3459',
  '#364069',
  '#434e7a',
  '#535f8c',
  '#6a759f',
  '#838db2',
  '#9ea6c6',
  '#b9c0da',
  '#d6dbec',
]
/** The colour the dark has here, and how much of it there is outside and under a roof. */
export const blue = '#1a2350'
const [outside, inside] = [0.5, 0.34]
const border = 480
// Heights in the picture, from its middle, when she is on the road.
const steps = [-190, -128, -84, -52, -26, 0, 30, 66, 112]
// The land is 1600 pixels high. What is so far away moves this part of it.
const rate = 0.07
const middle = -640

const isNight = (w) => w.hour() >= 22 || w.hour() < 5
// Seconds in which it falls and lifts.
const falls = 5

/** How much night there is over this land, 0 to 1. */
export const nightOf = (land) => land.state.night ?? 0

/** Keeps it. Whoever wants stars at another hour sets `land.state.asked` to the time until they stay. */
export function nightfall(land, w, dt) {
  const goal = isNight(w) ? 1 : 0
  land.state.night = toward(land.state.night ?? goal, goal, dt / falls)
}

/** How dark it is, for the definition of the land. Lamps and fires make holes in it. */
export const darkOf = (w, h) => {
  const land = w.plane.landAt(h.x, h.y - 10)
  const open = w.plane.bitsAt(colOf(h.x), rowOf(h.y - 10)) & air
  // On the first steps out of the old road, which has a night of its own, it comes little by little.
  return nightOf(land) * (open ? outside : inside) * smooth((h.x - land.left) / border)
}

const still = { fog: 0, rain: 0, snow: 0 }
/**
 * Always evening, but from ten to five; and stars at any hour for whoever has asked for them. It never snows: the
 * ground that leaves is no roof for the caves below it.
 */
export function ownSky(w, land) {
  if ((land.state.asked ?? 0) > w.time) return { ...still, hour: 23.5 }
  return isNight(w) ? { snow: 0 } : { ...still, hour: 18.4 }
}

// So many colours lie between two skies.
const many = 12
const mixed = new Map()
const part = (tone, n) => parseInt(tone.slice(n, n + 2), 16)
/** All tones of one sky on their way to another, in twelve steps. */
function between(from, to, u) {
  const step = R(u * many)
  if (!step) return from
  if (step === many) return to
  const key = from[0] + to[0] + step
  if (!mixed.has(key))
    mixed.set(
      key,
      from.map((tone, n) => {
        const mix = (i) => part(tone, i) + ((part(to[n], i) - part(tone, i)) * step) / many
        return `rgb(${R(mix(1))}, ${R(mix(3))}, ${R(mix(5))})`
      }),
    )
  return mixed.get(key)
}

/** The light of the hour that every other land has just now. */
function byDay(hour) {
  if (hour < 5) return early
  if (hour < 12.5) return between(early, noon, smooth((hour - 6.5) / 5))
  return between(noon, evening, smooth((hour - 13) / 4.5))
}

// Under the island there are no stars, for as long as somebody lies there: a hole in them, as broad as a village
// and pointed at both ends. It is far off, so it moves with a part of what she moves.
const [lying, follows] = [{ x: 175, y: 64, w: 480, h: 74 }, 0.24]
function holderIn({ ox, oy, W, H, land, w }) {
  if (w.on(land, 'free')) return null
  const [cx, cy] = [ox + W / 2, oy + H / 2]
  const x = cx + (land.left + lying.x * 16 - cx) * follows
  const y = cy + (land.top + lying.y * 16 - cy) * follows
  const [wide, high] = [lying.w * follows * 1.4, lying.h * follows * 2]
  return {
    hides: (u, v) => Math.abs(u - x) < wide && Math.abs(v - y) < high * (1 - ((u - x) / wide) ** 2),
    lamps: [-32, -16, 0, 16, 32].map((u) => [R(x + u + 8), R(y - high * 0.6)]),
  }
}

function stars(b, scene, foot, share) {
  const { d } = b
  const { ox, oy, W, H, t, w } = scene
  const holder = holderIn(scene)
  const hides = holder?.hides
  // Its five lights stay where they are.
  if (holder) for (const [x, y] of holder.lamps) d('#fff3bb', x, y)
  for (let n = 0; n < 130 * share; n++) {
    const x = (((speck(n, 1, 71) * 1400 - ox * 0.03) % 1400) + 1400) % 1400
    const y = speck(n, 2, 71) ** 1.5 * (foot + 60)
    if (x > W || y > H || (hides && hides(ox + x, oy + y))) continue
    const wink = !w.reduced && n % 5 === 0 && S(t * 1.3 + n) > 0.6
    d(wink ? '#a8b0d8' : '#ffffff', ox + R(x), oy + R(y), n % 11 === 0 ? 2 : 1, n % 23 === 0 ? 2 : 1)
  }
}

/** When somebody throws them by the handful: each falls for a second, and there is always one on its way. */
function falling({ d }, { ox, oy, W, w, t }, foot) {
  for (let lane = 0; lane < 5; lane++) {
    const time = (w.reduced ? 0 : t) / (1.9 + lane * 0.37) + lane * 0.6
    const [n, u] = [Math.floor(time), w.reduced ? 0.5 : (time % 1) * 1.7]
    if (u > 1) continue
    const x = W * speck(n, lane, 91) + 90 * u
    const y = foot * (0.1 + 0.5 * speck(n, lane, 92)) + 120 * u
    for (let i = 0; i < 26; i += 2) {
      const pale = (1 - i / 26) * Math.min(1, 4 * (1 - u))
      if (pale > 0.12)
        d(
          pale > 0.6 ? '#ffffff' : pale > 0.3 ? '#c6cdec' : '#8d97c4',
          ox + R(x - i * 0.75),
          oy + R(y - i),
          2,
          2,
        )
    }
  }
}

/** The whole sky, in flat bands with ragged edges between them. */
export function paintEvening(b, scene) {
  const { ox, oy, W, H, w, land } = scene
  const dark = nightOf(land)
  const light = byDay(w.sky.clock())
  const deeper = land.state.deeper ?? 0
  const tones = between(deeper ? between(light, dusk, deeper) : light, night, dark)
  const { d } = b
  const shift = R((middle - (oy + H / 2)) * rate)
  const line = (n) => R(H / 2 + shift + steps[n])
  d(tones[0], ox, oy, W, H)
  for (let n = 0; n < steps.length; n++) {
    const y = line(n)
    if (y > H) break
    d(tones[n + 1], ox, oy + Math.max(0, y), W, H)
    // Long flat wisps carry each tone a little way into the next.
    for (let i = -1; i < W / 40 + 2; i++) {
      const cell = i + Math.floor((ox * 0.05) / 40)
      const x = ox + cell * 40 - R(ox * 0.05)
      const long = 14 + 60 * speck(cell, n, 41)
      const v = y + R(9 * (speck(cell, n, 42) - 0.5))
      if (v > 1 && v < H) d(tones[speck(cell, n, 43) < 0.5 ? n : n + 1], x, oy + v - 1, long, 2)
    }
  }
  if (dark > 0.5) stars(b, scene, H * 0.6 + shift, dark * 2 - 1)
  if (dark > 0.9 && w.weather() === 'stars') falling(b, scene, H * 0.6 + shift)
  // Two long clouds that are only the undersides of something lit from below.
  for (const [seed, high, tone] of [
    [3, -70, 4],
    [8, -30, 6],
  ]) {
    for (let x = 0; x < W; x += 4) {
      const u = Math.floor((x + ox * 0.045 + (w.reduced ? 0 : scene.t * 0.7)) / 4)
      const thick = R(22 * (drift(u * 0.021, seed, 5) - 0.52))
      if (thick < 1) continue
      const y = H / 2 + shift + high
      if (y - thick < 0 || y > H) continue
      d(tones[tone - 2], ox + x, oy + R(y - thick * 1.4), 4, thick)
      d(tones[tone + 2], ox + x, oy + R(y - thick * 0.4), 4, 2)
    }
  }
}
