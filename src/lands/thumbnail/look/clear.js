import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { cloudTall, clouds, cloudWide, discAt, drifting, footOf, lineOf, treeAt } from './scene.js'
import { airAt, mix } from './tones.js'

// The same distance as `far.js`, as it really looks. A lamp shows it: in its circle there are no dots, there
// are leaves on the trees and somebody's bench. It is painted a piece at a time, for only where light falls.

const side = 128
const most = 180
const pieces = new Map()
let sketches = new Map()
let sketched = ''

const steps = (a, b, n) => Array.from({ length: n }, (_, i) => tint(mix(a, b, i / (n - 1))))
// Two tones into each other in the way of a pixel painter.
const weave = (x, y) => (((x & 1) * 2 + (y & 1) * 3 + ((x >> 1) & 1) + ((y >> 1) & 1) * 2) % 8) / 8

function skyTone(foot, hour) {
  const air = airAt(hour)
  const inks = air.sky.map((one) => tint(one))
  const { x: sx, y, half } = discAt(hour, air.night)
  const sy = foot + y
  const [disc, glow] = [tint(air.disc), tint(mix(air.disc, air.sky[0], 0.5))]
  const [star, dim] = [tint('#fff3bb'), tint(mix(air.sky[4], '#d6f0e0', 0.45))]
  return (x, y) => {
    const far = Math.hypot(x - sx, y - sy)
    if (far < half) return disc
    if (far < half + 3 && !air.night) return glow
    const up = (foot - y) / 46 - (air.night ? 0 : 1.1 * Math.max(0, 1 - far / 230))
    const n = Math.max(0, Math.min(inks.length - 1, Math.floor(up + weave(x, y) * 0.5 - 0.25)))
    if (n > 3 && !air.day) {
      const spark = speck(x, y, 91)
      if (spark > 0.9994) return star
      if (spark > 0.998) return dim
    }
    return inks[n]
  }
}

function rangeTone(one, foot, hour) {
  const { name, seed, wood } = one
  const air = airAt(hour)
  const [body, edge] = air[name]
  const fine = name === 'near' ? 1 : name === 'mid' ? 0.7 : 0.45
  const rim = tint(mix(edge, air.disc, 0.45))
  const slope = steps(edge, body, 5)
  const fog = steps(body, air.mist, 8)
  const patch = steps(mix(body, edge, 0.35), air.mist, 8)
  const hedge = steps(mix(body, air.wood[name], 0.7), air.mist, 8)
  const leaves = [
    tint(mix(air.wood[name], '#0e1530', 0.35)),
    tint(air.wood[name]),
    tint(mix(air.wood[name], edge, 0.35)),
    tint(mix(air.wood[name], air.disc, 0.45)),
  ]
  let last = NaN
  let line = 0
  let trees = []
  // A column at a time: nearly everything that costs something is the same all the way down.
  const stand = (x) => {
    last = x
    line = foot + lineOf(one, x)
    trees = []
    if (!wood) return
    const n = Math.floor(x / wood.every)
    for (let i = n - 2; i <= n + 2; i++) {
      const tree = treeAt(one, i)
      if (!tree) continue
      if (Math.abs(x - tree.x) < tree.half + 3)
        trees.push({ ...tree, ground: foot + lineOf(one, tree.x) + 2 })
    }
  }
  function leaf(x, y) {
    for (const tree of trees) {
      const up = tree.ground - y
      if (up < 0 || up > tree.high + 2) continue
      const u = x - tree.x
      const ragged = (speck(x >> 1, y >> 1, tree.salt) - 0.5) * 3 * fine
      if (tree.pine) {
        const tier = tree.high / 5
        const v = up - tier * 0.6
        if (v < 0) {
          if (Math.abs(u) <= Math.max(1, tree.high / 40)) return leaves[0]
          continue
        }
        const step = (v % tier) / tier
        const half = tree.half * (1 - v / tree.high) * (1.15 - 0.45 * step) + ragged
        if (Math.abs(u) > half) continue
        return u < -half * 0.45 ? leaves[step < 0.4 ? 3 : 2] : step < 0.25 ? leaves[0] : leaves[1]
      }
      const r = tree.half
      const v = tree.high - r - up
      const far = Math.hypot(u, v * 1.05)
      const lumps = r + ragged + 2 * fine * Math.sin(Math.atan2(v, u) * 5 + tree.salt)
      if (far < lumps) {
        const lit = -u * 0.8 - v * 0.6 + (speck(x >> 1, y >> 1, 12) - 0.5) * r * 0.7
        return leaves[lit > r * 0.62 ? 3 : lit > r * 0.12 ? 2 : lit > -r * 0.55 ? 1 : 0]
      }
      if (up < tree.high - r && Math.abs(u) <= Math.max(1, tree.high / 26)) return leaves[0]
    }
    return 0
  }
  return (x, y) => {
    if (x !== last) stand(x)
    const found = trees.length ? leaf(x, y) : 0
    if (found) return found
    const deep = y - line
    // Grass on the crest.
    if (deep < 0) return deep > -4 * fine && speck(x, 0, seed + 9) > 0.55 - deep * 0.09 ? rim : 0
    if (deep < 2) return rim
    const w = weave(x, y)
    const near = deep / (22 * fine + 6) + w - 0.5
    if (near < 4) return slope[Math.max(0, Math.floor(near))]
    // Fields with hedges between them, and then the mist of the valley.
    const low = Math.max(0, Math.min(7, Math.floor((deep - 40) / 26 + w * 1.4 - 0.7)))
    const field = drift(x * 0.012, deep * 0.022 + x * 0.004, seed + 20)
    const bed = drift(x * 0.012 + 0.02, (deep - 2) * 0.022 + x * 0.004, seed + 20)
    if (Math.floor(field * 7) !== Math.floor(bed * 7)) return hedge[low]
    const own = Math.floor(field * 7) & 1 ? patch : fog
    if (own === patch && (y + (x >> 3)) % 5 === 0) return fog[low]
    return own[low]
  }
}

function piece(tone, x0, y0) {
  const image = canvas(side, side)
  const ctx = image.getContext('2d')
  const data = ctx.createImageData(side, side)
  const out = new Uint32Array(data.data.buffer)
  for (let u = 0; u < side; u++) for (let v = 0; v < side; v++) out[v * side + u] = tone(x0 + u, y0 + v)
  ctx.putImageData(data, 0, 0)
  return image
}

// How deep every pixel of a cloud lies in it. Its shape never changes, only the light on it does.
const depths = new Map()
function depthOf(puff) {
  let deep = depths.get(puff)
  if (deep) return deep
  deep = new Float32Array(cloudWide * cloudTall)
  for (const [u, v, r] of puff)
    for (let y = Math.max(0, v - r); y < Math.min(cloudTall, v + r); y++)
      for (let x = Math.max(0, u - r); x < Math.min(cloudWide, u + r); x++) {
        const own = r - Math.sqrt((x - u) ** 2 + (y - v) ** 2)
        if (own > deep[y * cloudWide + x]) deep[y * cloudWide + x] = own
      }
  depths.set(puff, deep)
  return deep
}

// A cloud, thick in the middle, its edge lit from where the sun stands.
function cloudOf(puff, air) {
  const deep = depthOf(puff)
  const at = (x, y) => (x < 0 || y < 0 || x >= cloudWide || y >= cloudTall ? 0 : deep[y * cloudWide + x])
  const image = canvas(cloudWide, cloudTall)
  const ctx = image.getContext('2d')
  const data = ctx.createImageData(cloudWide, cloudTall)
  const out = new Uint32Array(data.data.buffer)
  const inks = air.cloud.map((one) => tint(one))
  const way = air.low ? 1 : -1
  for (let y = 0; y < cloudTall; y++)
    for (let x = 0; x < cloudWide; x++) {
      if (!at(x, y)) continue
      const ahead = at(x - 5, y + way * 9)
      const more = at(x - 9, y + way * 20)
      out[y * cloudWide + x] = inks[!ahead ? 0 : more < 3 + weave(x, y) * 5 ? 1 : 2]
    }
  ctx.putImageData(data, 0, 0)
  return image
}

function drawn(name, w, h, paint) {
  let image = sketches.get(name)
  if (!image) {
    image = canvas(w, h)
    paint(brush(image.getContext('2d')))
    sketches.set(name, image)
  }
  return image
}

// How far apart the outermost feet of these are.
const feet = { lamp: 50, mill: 50, house: 60 }

const views = {
  lamp: (tones) =>
    drawn('lamp' + tones.dark, 72, 66, ({ d }) => {
      d(tones.dark, 10, 10, 3, 56)
      d(tones.rim, 10, 10, 1, 56)
      d(tones.dark, 6, 6, 11, 6)
      d('#fff3bb', 7, 7, 9, 4)
      d(tones.dark, 8, 3, 7, 3)
      d(tones.dark, 26, 50, 40, 3)
      d(tones.rim, 26, 50, 40, 1)
      for (const v of [36, 41, 46]) d(tones.mid, 28, v, 36, 3)
      for (const u of [30, 60]) d(tones.dark, u, 34, 2, 32)
    }),
  mill: (tones) =>
    drawn('mill' + tones.dark, 100, 124, ({ d, line }) => {
      for (let v = 0; v < 74; v++) {
        const half = 13 + Math.floor(v * 0.16)
        d(v % 7 ? tones.dark : tones.mid, 50 - half, 50 + v, half * 2)
        d(tones.rim, 50 - half, 50 + v, 2)
      }
      for (let v = 0; v < 14; v++) d(tones.mid, 50 - 4 - v, 38 + v, 8 + v * 2)
      d(tones.rim, 46, 37, 8, 1)
      d('#fff3bb', 47, 74, 6, 8)
      d(tones.dark, 50, 74, 1, 8)
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        line(tones.dark, 50, 46, 50 + u * 38, 46 + v * 38, 2)
        for (let n = 10; n < 38; n += 4)
          line(tones.mid, 50 + u * n, 46 + v * n, 50 + u * n + v * 7, 46 + v * n - u * 7)
        line(
          tones.mid,
          50 + u * 10 + v * 7,
          46 + v * 10 - u * 7,
          50 + u * 37 + v * 7,
          46 + v * 37 - u * 7,
        )
      }
    }),
  house: (tones) =>
    drawn('house' + tones.dark, 84, 84, ({ d }) => {
      d(tones.dark, 60, 12, 9, 30)
      d(tones.rim, 60, 12, 9, 2)
      for (let v = 0; v < 30; v++) d(v % 5 ? tones.mid : tones.dark, 38 - v, 18 + v, 8 + v * 2)
      d(tones.rim, 38, 17, 8, 1)
      d(tones.dark, 12, 48, 60, 36)
      for (let v = 52; v < 84; v += 6) d(tones.mid, 12, v, 60, 1)
      d('#ffd98a', 20, 56, 13, 13)
      d(tones.dark, 26, 56, 1, 13)
      d(tones.dark, 20, 62, 13, 1)
      d(tones.mid, 46, 58, 14, 26)
      d(tones.dark, 57, 70, 1, 2)
    }),
}

/**
 * Paints one layer as it really looks. `rows` are the long rows of blocks that have light on them; the
 * picture is already cut to them. `layer` is 'sky' or one of `ranges`.
 */
export function clear(s, rows, hour, layer) {
  const { ctx, foot } = s
  const at = Math.round(hour * 3) / 3
  const name = layer === 'sky' ? 'sky' : layer.name
  const air = airAt(hour)
  const wanted = new Set()
  for (const { x, y, w } of rows)
    for (let v = Math.floor(y / side); v * side < y + 32; v++)
      for (let u = Math.floor(x / side); u * side < x + w; u++) wanted.add(u + ',' + v)
  // One that has the light of a quarter of an hour ago will do until there is time for a new one.
  let spare = 1
  let tone
  for (const spot of wanted) {
    const key = name + ' ' + spot
    const [u, v] = spot.split(',').map(Number)
    let own = pieces.get(key)
    if (!own || (own.at !== at && spare-- > 0)) {
      tone ??= layer === 'sky' ? skyTone(foot, at) : rangeTone(layer, foot, at)
      own = { at, image: piece(tone, u * side, v * side) }
    }
    pieces.delete(key)
    pieces.set(key, own)
    if (pieces.size > most) pieces.delete(pieces.keys().next().value)
    ctx.drawImage(own.image, u * side, v * side)
  }
  const day = String(at)
  if (sketched !== day) {
    sketches = new Map()
    sketched = day
  }
  if (layer === 'sky') {
    for (const [n, cloud] of clouds.entries())
      drifting(cloud, s.t, s.left, s.right, (x) => {
        let image = sketches.get(n)
        if (!image) sketches.set(n, (image = cloudOf(cloud.puff, air)))
        ctx.drawImage(image, x, foot - cloud.up)
      })
    return
  }
  const [body, edge] = air[name]
  const tones = {
    dark: mix(body, '#11172f', 0.45),
    mid: mix(body, edge, 0.35),
    rim: mix(edge, air.disc, 0.4),
  }
  for (const { what, x } of layer.stands ?? []) {
    const image = views[what](tones)
    ctx.drawImage(
      image,
      x - (image.width >> 1),
      Math.round(foot + footOf(layer, x, feet[what])) - image.height + 3,
    )
  }
}
