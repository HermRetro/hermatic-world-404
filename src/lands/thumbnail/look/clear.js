import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { reduce, setting, kettleFlight } from './exposure.js'
import { brush } from '../../../art/brush.js'
import { drift, plain, speck, tint } from '../../kit/paint/raster.js'
import { cloudTall, clouds, cloudWide, discAt, drifting, footOf, lineOf, treeAt } from './scene.js'
import { mapViews } from '../../kit/map-view.js'
import { pieceOf, side } from './pieces.js'
import { airAt, mix } from './tones.js'

// The same distance as `far.js`, as it really looks. A lamp shows it: in its circle there are no dots, there
// are leaves on the trees and somebody's bench. It is painted a piece at a time, see `pieces.js`.

const sketches = new Map()

const steps = (a, b, n) => Array.from({ length: n }, (_, i) => tint(mix(a, b, i / (n - 1))))
// Two tones into each other in the way of a pixel painter.
const weave = (x, y) => (((x & 1) * 2 + (y & 1) * 3 + ((x >> 1) & 1) + ((y >> 1) & 1) * 2) % 8) / 8

function skyTone(foot, hour) {
  const air = airAt(hour)
  const inks = air.sky.map((one) => tint(one))
  const { x: sx, y } = discAt(hour, air.night)
  const sy = foot + y
  const [star, dim] = [tint('#fff3bb'), tint(mix(air.sky[4], '#d6f0e0', 0.45))]
  return (x, y) => {
    const far = Math.hypot(x - sx, y - sy)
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
  const [land, sky] = air[name]
  // Mist behind the path leaves a clean edge on the nearest grass.
  const tintOf = name === 'near' ? '#322844' : '#695376'
  const body = mix(land, tintOf, 0.25)
  const edge = mix(sky, body, 0.25)
  const fine = name === 'near' ? 1 : name === 'mid' ? 0.7 : 0.45
  const rim = tint(mix(edge, air.disc, 0.25))
  const slope = steps(edge, body, 5)
  const fog = steps(body, air.mist, 8)
  const patch = steps(mix(body, edge, 0.35), air.mist, 8)
  const hedge = steps(mix(body, air.wood[name], 0.7), air.mist, 8)
  const trunk = mix(air.wood[name], body, 0.5)
  const leaves = [
    tint(mix(trunk, '#171933', 0.23)),
    tint(trunk),
    tint(mix(trunk, edge, 0.35)),
    tint(mix(trunk, air.disc, 0.22)),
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
          if (Math.abs(u) <= Math.max(2, tree.high / 40)) return leaves[0]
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
      if (up < tree.high - r && Math.abs(u) <= Math.max(2, tree.high / 26)) return leaves[0]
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

// The painters of one hour, one for each layer.
const painters = new Map()
function painterOf(layer, foot, at) {
  const name = layer === 'sky' ? 'sky' : layer.name
  const own = painters.get(name)
  if (own?.at === at && own.foot === foot) return own.tone
  const tone = layer === 'sky' ? skyTone(foot, at) : rangeTone(layer, foot, at)
  painters.set(name, { at, foot, tone })
  return tone
}

// The highest there is of a range, over its foot. What lies above it need not be painted at all.
const heights = new Map()
function heightOf(one) {
  let high = heights.get(one)
  if (high) return high
  const hills = one.waves.reduce((sum, [, own]) => sum + own, 0)
  high = hills + Math.max(0, ...(one.knolls ?? []).map((own) => own.high)) + (one.wood?.high ?? 0) + 8
  heights.set(one, high)
  return high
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
  const ctx = plain(image)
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

// Drawings that only the light changes. The old one will do until there is time for the new one: one in a frame.
let spare = 1
function kept(name, at, make) {
  const own = sketches.get(name)
  if (own && (own.at === at || spare-- <= 0)) return own.image
  const image = make()
  sketches.set(name, { at, image })
  return image
}
const drawn = (name, w, h, paint) => (tones) =>
  kept(name, tones.dark + tones.rim, () => {
    const image = canvas(w, h)
    paint(brush(image.getContext('2d')), tones)
    return image
  })

// How far apart the outermost feet of these are.
const feet = { lamp: 50, mill: 50, house: 60, crown: 40, roof: 60, church: 40, sheep: 20 }

// The mill, its sails turned by so many eighths of a quarter of a turn.
export const sails =
  (n) =>
  ({ d, line }, tones) => {
    for (let v = 0; v < 74; v++) {
      const half = 13 + Math.floor(v * 0.16)
      d(v % 7 ? tones.dark : tones.mid, 50 - half, 50 + v, half * 2)
      d(tones.rim, 50 - half, 50 + v, 2)
    }
    for (let v = 0; v < 14; v++) d(tones.mid, 50 - 4 - v, 38 + v, 8 + v * 2)
    d(tones.rim, 46, 37, 8, 1)
    d('#fff3bb', 47, 74, 6, 8)
    d(tones.dark, 50, 74, 1, 8)
    for (let k = 0; k < 4; k++) {
      const turn = ((k + 0.5 + n / 4) * Math.PI) / 2
      const [u, v] = [Math.cos(turn) * Math.SQRT2, Math.sin(turn) * Math.SQRT2]
      const at = (far, aside) => [50 + u * far - v * aside, 46 + v * far + u * aside]
      line(tones.dark, 50, 46, ...at(33, 0), 2)
      for (let far = 10; far < 34; far += 4) line(tones.mid, ...at(far, 0), ...at(far, 7))
      line(tones.mid, ...at(10, 7), ...at(33, 7))
    }
  }

const views = {
  lamp: drawn('lamp', 72, 66, ({ d }, tones) => {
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
  ...Object.fromEntries([0, 1, 2, 3].map((n) => ['mill' + n, drawn('mill' + n, 100, 124, sails(n))])),
  house: drawn('house', 84, 84, ({ d }, tones) => {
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
  // One oak that is a wood by itself, with a lantern hung in it.
  crown: drawn('crown', 156, 150, ({ d, disk, rnd }, tones) => {
    for (let v = 60; v < 150; v++) {
      const half = 5 + Math.round(Math.max(0, v - 128) ** 1.5 / 10)
      d(tones.dark, 78 - half, v, half * 2)
      d(tones.mid, 78 - half, v, 2)
    }
    const heads = [
      [34, 72, 26],
      [118, 70, 28],
      [56, 46, 30],
      [98, 44, 32],
      [76, 70, 30],
      [76, 28, 22],
    ]
    for (const [x, y, r] of heads) disk(tones.dark, x, y, r)
    for (const [x, y, r] of heads) disk(tones.leaf, x - 2, y - 3, r - 3)
    for (const [x, y, r] of heads)
      for (let n = 0; n < r * 2; n++) {
        const [u, v] = [rnd() * 2 - 1, rnd() * 2 - 1]
        if (u * u + v * v > 0.8) continue
        d(u + v < -0.3 ? tones.rim : u + v < 0.3 ? tones.mid : tones.dark, x + u * r, y + v * r, 3, 1)
      }
    d(tones.dark, 110, 92, 1, 14)
    d('#ffd98a', 108, 106, 5, 6)
  }),
  roof: drawn('roof', 72, 60, ({ d }, tones) => {
    d(tones.dark, 50, 6, 8, 24)
    d(tones.rim, 50, 6, 8, 1)
    for (let v = 0; v < 24; v++) d(v % 4 ? tones.mid : tones.dark, 32 - v, 12 + v, 8 + v * 2)
    d(tones.rim, 32, 11, 8, 1)
    d(tones.dark, 12, 36, 48, 24)
    d('#ffd98a', 38, 42, 9, 9)
    d(tones.dark, 42, 42, 1, 9)
    d(tones.mid, 20, 42, 9, 18)
  }),
  church: drawn('church', 60, 96, ({ d }, tones) => {
    for (let v = 0; v < 34; v++) d(tones.mid, 30 - (v >> 2), v, 1 + (v >> 1))
    d(tones.rim, 30, 0, 1, 34)
    d(tones.dark, 20, 34, 20, 62)
    d(tones.rim, 20, 34, 1, 62)
    d('#ffd98a', 27, 42, 6, 9)
    d(tones.dark, 29, 42, 2, 9)
    for (let v = 0; v < 16; v++) d(tones.mid, 38, 60 + v, 6 + v)
    d(tones.dark, 38, 76, 22, 20)
  }),
  // It has been there all the time.
  sheep: drawn('sheep', 34, 26, ({ d, disk }, tones) => {
    for (const x of [9, 13, 21, 25]) d(tones.dark, x, 18, 2, 8)
    disk(tones.dark, 17, 13, 12, 8)
    disk('#e9dfc4', 17, 12, 11, 7)
    d('#fff3bb', 10, 6, 12, 2)
    d(tones.dark, 25, 3, 7, 8)
    d(tones.dark, 23, 4, 3, 2)
    d('#fff3bb', 29, 5)
  }),
}

/**
 * Paints one layer as it really looks. `rows` are the long rows of blocks that have light on them; the
 * picture is already cut to them. `layer` is 'sky' or one of `ranges`, `fine` the size of its smallest dots,
 * `sail` how far the sails of the mill have turned.
 */
export function clear(s, rows, hour, layer, fine = 1, sail = 0) {
  const { ctx, foot } = s
  const at = Math.round(hour * 3) / 3
  const name = layer === 'sky' ? 'sky' : layer.name
  const air = airAt(hour)
  const head = layer === 'sky' ? -Infinity : foot - heightOf(layer)
  const wanted = new Set()
  for (const { x, y, w } of rows)
    for (let v = Math.floor(y / side); v * side < y + 32; v++) {
      if ((v + 1) * side <= head) continue
      for (let u = Math.floor(x / side); u * side < x + w; u++) wanted.add(u + ',' + v)
    }
  const tone = () => painterOf(layer, foot, at)
  for (const spot of wanted) {
    const [u, v] = spot.split(',').map(Number)
    ctx.drawImage(pieceOf(name, u, v, at, tone, fine), u * side, v * side)
  }
  // A paused map has no later frames to finish recoloring the drawings.
  const still = import.meta.env?.DEV && mapViews.has(s.w)
  spare = still ? Infinity : 1
  if (layer === 'sky') {
    setting(s, at, air)
    for (const [n, cloud] of clouds.entries())
      drifting(cloud, s.t, s.left, s.right, (x) =>
        ctx.drawImage(
          kept(n, still ? hour : at, () => cloudOf(cloud.puff, air)),
          x,
          foot - cloud.up,
        ),
      )
    return
  }
  const [body, edge] = air[name]
  const tones = {
    dark: mix(body, '#11172f', 0.45),
    mid: mix(body, edge, 0.35),
    rim: mix(edge, air.disc, 0.4),
    leaf: air.wood[name],
  }
  if (name === 'mid' && s.w.found.has('on:thumbnail/kettle')) kettleFlight(s, layer, air)
  for (const { what, x, deep = 0 } of layer.stands ?? []) {
    const image = views[what === 'mill' ? what + (sail % 4) : what](tones)
    const y = Math.round(foot + footOf(layer, x, feet[what]) + deep)
    const left = x - (image.width >> 1)
    if (left > s.right || left + image.width < s.left || y - image.height > s.bottom || y < s.top)
      continue
    const stamp = fine === 1 ? image : reduce(image)
    ctx.drawImage(stamp, left, y - image.height + 3, image.width, image.height)
    if (what === 'lamp' || what === 'house' || what === 'roof') {
      const [dx, dy] = { lamp: [-25, -57], house: [-15, -19], roof: [7, -13] }[what]
      if (fine > 1)
        s.shine(x + dx, y + dy, what === 'lamp' ? 43 : 27, 0xffd986, what === 'roof' ? 0.36 : 0.56)
    }
  }
}
