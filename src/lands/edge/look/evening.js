import { drift, speck } from '../../kit/paint/raster.js'

// The sky of the edge does not end at a horizon. It gets paler downwards, and goes on getting paler below
// everything there is, until it is nothing but light.
const R = Math.round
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
const night = [
  '#1d2646',
  '#232d4d',
  '#2a3554',
  '#313d5c',
  '#384464',
  '#465273',
  '#556081',
  '#646d90',
  '#727a9a',
  '#7f86a4',
]
// Heights in the picture, from its middle, when she is on the road.
const steps = [-190, -128, -84, -52, -26, 0, 30, 66, 112]
// The land is 1600 pixels high. What is so far away moves this part of it.
const rate = 0.07
const middle = -640

export const isNight = (w) => w.hour() >= 22 || w.hour() < 5

function stars({ d }, { ox, oy, W, H, t, w }, foot) {
  for (let n = 0; n < 130; n++) {
    const x = (((speck(n, 1, 71) * 1400 - ox * 0.03) % 1400) + 1400) % 1400
    const y = speck(n, 2, 71) ** 1.5 * (foot + 60)
    if (x > W || y > H) continue
    const wink = !w.reduced && n % 5 === 0 && Math.sin(t * 1.3 + n) > 0.6
    d(wink ? '#a998ab' : n % 7 ? '#cfd3e4' : '#fff6ea', ox + R(x), oy + R(y), n % 11 === 0 ? 2 : 1, 1)
  }
}

/** The whole sky, in flat bands with ragged edges between them. */
export function paintEvening(b, scene) {
  const { ox, oy, W, H, w } = scene
  const dark = isNight(w)
  const tones = dark ? night : evening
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
  if (dark) stars(b, scene, H * 0.6 + shift)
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
