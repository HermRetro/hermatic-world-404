import { brush } from '../../art/brush.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { remember } from '../adventure/tools.js'

const nets = 'open-sunset-lake-nets'
const lamp = 'open-coast-lens'
const run = 'silver-run'
export const keys = [run]

export function update(g) {
  if (!g.finds.has(run) && g.finds.has('catch') && g.finds.has(nets) && g.finds.has(lamp))
    remember(g, run)
}

// The work order is open. Each end of the route can point to the next
// missing part, even if the visitor already brought back a fish.
export function exchange(g, p) {
  if (p.plan !== 'pond' && p.plan !== 'tower') return
  if (!g.finds.has(nets)) return 'The nets at Minnow & Son need mending.'
  if (!g.finds.has(lamp)) return 'Good nets. Now we need the coast light.'
  if (!g.finds.has('catch')) return 'Try a cast. Show us where they bite.'
  return p.plan === 'pond'
    ? 'Mind the gulls. We landed a full net!'
    : 'Three lights. Both hands home safe.'
}

const { sin, PI, round, abs } = Math
const berth = 50
const boom = 39 // The descending net clears the bow even at the waterline.

// Two working shores, each with its own tide. The fishing ground is
// east of the boatshed. Stay long enough and see the net leave the boat,
// rise dripping from the lake, then travel back to the shed on its davit.
export function passage(t, fishing) {
  const phase = t % 33
  const out = smooth((phase - 3) / 10)
  const home = smooth((phase - 20) / 10)
  const lower = smooth((phase - 13) / 1.5) - smooth((phase - 17) / 2.5)
  const unloading = smooth((phase - 30) / 1.5)
  return {
    travel: out - home,
    wake: sin(PI * out) - sin(PI * home),
    net: fishing ? lower : 0,
    load: fishing ? smooth((phase - 17) / 2.5) - unloading : 0,
    offload: fishing ? unloading : 0,
  }
}

function light(b, p, x, y) {
  b.d(p.near, x - 2, y - 3, 5, 7)
  b.d(p.light, x - 1, y - 2, 3, 4)
  halo(b.ctx, x, y, 13, p.light)
}

function wharf(b, p, sea, lit, landed, offload) {
  const { d, line, disk } = b
  const face = blend(p.near, p.far, 0.41)
  // A low shed on split piles, in the same plane as the catch boat.
  for (const x of [-58, -36, -9]) {
    d(p.near, x, -19, 4, 20)
    line(p.near, x, -1, x + 9, -11, 2)
  }
  d(p.near, -67, -11, 69, 4)
  d(p.far, -66, -11, 65)
  if (sea) {
    d(p.near, -53, -48, 3, 41)
    line(p.near, -52, -41, 15, -35, 2)
    line(p.near, -50, -29, -17, -38, 2)
    line(p.near, -17, -38, -17, -18)
    d(face, -29, -16, 18, 5)
    d(p.near, -28, -15, 16, 1)
    if (lit) light(b, p, -51, -48)
  } else {
    d(p.near, -66, -30, 43, 19)
    d(face, -65, -29, 35, 16)
    hull(b, p.near, [
      [-73, -29],
      [-47, -41],
      [-22, -35],
      [-16, -29],
    ])
    line(p.far, -72, -29, -47, -41)
    line(p.near, -41, -35, 15, -35, 2)
    line(p.near, -26, -20, -8, -35, 2)
    d(p.near, -45, -23, 11, 12)
    d(lit ? p.light : p.mid, -61, -23, 9, 6)
    d(p.near, -57, -24, 1, 8)
  }
  if (!lit) {
    // Leave some slack in the mooring line.
    line(p.near, -6, -15, 9, -8)
    line(p.near, 9, -8, berth - 31, -10)
  }
  if (landed) {
    // The same pale tails that ride home in the net are here to
    // stay, including when the camera misses the landing.
    const x = -21
    for (let j = 0; j < 3; j++) {
      d(p.light, x + 3 + j * 4, -18 + (j % 2), 2, 4)
      d(p.rim, x + 3 + j * 4, -17 + (j % 2), 3)
    }
    d(p.near, x, -15, 16, 5)
    d(p.far, x + 1, -14, 14, 2)
    if (offload > 0 && offload < 1) {
      const from = berth - boom
      const u = round(from + (x + 7 - from) * offload)
      const v = -17 - round(8 * sin(PI * offload))
      line(p.near, u, -35, u, v)
      for (const side of [-1, 1]) line(p.near, u, v - 3, u + 4 * side, v + 1)
      disk(p.far, u, v + 2, 5, 3)
      d(p.light, u - 4, v + 1, 4)
      d(p.rim, u, v + 2, 4)
    }
  }
}

function crew(b, p, x, y, stroke) {
  const { d, disk, line } = b
  d(p.near, x - 3, y - 6, 7, 8)
  d(p.mid, x - 2, y - 6, 5, 8)
  disk(p.near, x, y - 9, 4)
  d(p.haze, x, y - 10, 4, 4)
  d(p.near, x + 2, y - 10)
  d(p.rim, x - 3, y - 14, 7, 3)
  d(p.far, x - 4, y - 12, 10, 2)
  line(p.near, x, y - 5, x + 4, y - 5 + stroke, 2)
  d(p.haze, x + 5, y - 5 + stroke, 2, 2)
}

function trawler(b, p, t, sea, trip, lit) {
  const { d, line, disk } = b
  const { wake, net, load } = trip
  const stroke = sin(t * 4)
  const y = round(sin(t * 2.1))
  const red = blend(p.far, p.haze, 0.38)
  if (sea) {
    d(p.near, -23, y - 28, 6, 16)
    d(red, -23, y - 25, 6, 3)
    d(p.near, -24, y - 23, 23, 16)
    d(red, -26, y - 23, 26, 3)
    for (let j = 0; j < 3; j++) d(lit ? p.light : p.mid, -21 + 6 * j, y - 18, 4, 5)
    if (lit)
      for (let j = 0; j < 5; j++) {
        const u = (t * 0.45 + j / 5) % 1
        disk(p.far + '66', -20 - u * 19, y - 28 - u * 19 + sin(t + 3 * u), 1 + 3 * u)
      }
  }
  const mast = sea ? 2 : -13
  const top = y - (sea ? 54 : 39)
  d(p.near, mast, top, 2, y - top)
  line(p.near, -29, y - 9, mast, top + 5)
  // The float and net hang on the same line throughout the haul.
  const pivot = top + (sea ? 21 : 15)
  const lip = round((y - 22) * (1 - net) + 3 * net)
  line(p.near, mast, pivot + 5, boom, pivot, 2)
  line(p.near, mast, top + 3, boom, pivot)
  line(p.near, boom, pivot, boom, lip)
  for (const sign of [-1, 1]) {
    line(p.near, boom, lip, boom + sign * 5, lip + 5)
    line(p.far, boom + sign * 5, lip + 4, boom + sign * 3, lip + 10)
  }
  if (lip >= -9) {
    const width = 5 + round(4 * sin(t * 4))
    d(p.light, boom - width, -1, width + 1)
    d(p.rim, boom + 2, -2, 10 - width)
  }
  if (net > 0 && net < 1) {
    for (let j = 0; j < 6; j++) d(p.rim, boom - 5 + j * 2, lip + 9 + ((16 * t + j * 11) % 9), 1, 2)
  }
  if (load > 0 && !trip.offload) {
    disk(p.far, boom, lip + 7, 5, round(load * 5))
    for (let j = -1; j <= 1; j++) d(p.light, boom + 2 * j - 1, lip + 6 + (j % 2) * 2, 3)
  }
  if (lit) {
    light(b, p, mast, top + 3)
    for (let j = 0; j < 11; j++) d(red, mast - j, top - 4 + sin(2 * t - j * 0.51), 1, 4 - j * 0.24)
  }
  crew(b, p, sea ? 12 : -4, y - 9, round(stroke))
  if (!sea) {
    const angle = round(stroke * 7 * abs(wake))
    line(p.near, -16 + angle, -1, 0, y - 13 + round(stroke), 2)
    d(p.far, -17 + angle, -2, 4, 2)
  }
  hull(b, p.near, [
    [-30, y - 10],
    [19, y - 9],
    [32, y - 14],
    [23, 1],
    [-22, 1],
  ])
  hull(b, red, [
    [-27, y - 8],
    [19, y - 7],
    [27, y - 10],
    [22, -4],
    [-24, -4],
  ])
  d(p.rim, -28, y - 10, 47)
  if (abs(wake) > 0.12) {
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.8 + i * 0.24) % 1
      d(
        i % 3 ? p.far : p.rim,
        Math.sign(wake) * (24 + 30 * u * abs(wake)),
        -1 - (i % 3),
        round(6 * (1 - u)) + 1,
      )
    }
  }
}

// Place the boats before the mirror samples the waterline. Each route
// stays inside its water panel so the whole boat scrolls out of view.
export function flotilla(ctx, site, p, x, top, frame, index) {
  const sea = site.id === 'coast'
  if (!(sea && index === 1) && !(site.id === 'sunset-lake' && index === 4)) return
  const left = x + (sea ? 194 : 251)
  if (top - 77 > ctx.canvas.height || left - 73 > ctx.canvas.width || left + 353 < 0) return
  const { finds, t, foundAt } = frame
  const key = sea ? lamp : nets
  const lit = finds?.has(key)
  const restored = finds?.has(run)
  // Restoring a moored boat starts its trip at the dock. On return
  // visits the two crews are at different points in their rounds.
  const start = foundAt?.[key] ?? (sea ? -12 : -5)
  const cycle = !lit ? 0 : foundAt ? t - start : 23
  const trip = passage(cycle, restored)
  const b = brush(ctx)
  ctx.save()
  ctx.translate(left, top)
  wharf(b, p, sea, lit, restored, trip.offload)
  if (sea && lit) {
    for (let i = 0; i < 2; i++) {
      const x = 130 + i * 160
      const y = round(sin(1.72 * t + i))
      b.d(p.near, x - 1, y - 12, 3, 13)
      b.d(p.near, x - 4, y - 4, 9, 7)
      light(b, p, x, y - 12)
    }
  }
  // Both boats back out under the shore crane and come home bow first.
  const boat = berth + round((sea ? 176 : 205) * trip.travel)
  ctx.translate(boat, 0)
  ctx.scale(-1, 1)
  trawler(b, p, t, sea, trip, lit)
  ctx.restore()
}
