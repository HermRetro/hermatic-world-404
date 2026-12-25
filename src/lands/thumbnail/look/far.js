import { across, block, corner, down } from '../lattice.js'
import { speck } from '../../kit/paint/raster.js'
import { clear } from './clear.js'
import {
  cloudTall,
  clouds,
  cloudWide,
  crownOf,
  discAt,
  drifting,
  footOf,
  insideOf,
  lineOf,
} from './scene.js'
import { airAt, mix } from './tones.js'

// The distance, as somebody saw it who had very few dots. Sky, sun and hills lie on the block lines of the
// land itself: when she walks, the hills go by underneath the dots, and a dot that is half hill and half sky
// has the colour between them. Where a lamp burns there are no dots: `clear` paints what is really there.
const clamp = (n) => Math.max(0, Math.min(1, n))

// Past the edge of the land its dots thin out, and the ordinary evening is behind them.
const thins = 13
/** Whether a block of the distance is there at all. */
export function there(col, row, land) {
  const x = corner[0] + col * block
  // Under the hill they end sooner than beside it.
  const under = (land.bottom - corner[1] - (row + 1) * block) * 4
  const edge = Math.min(x - land.left, land.right - x - block, under) / block
  if (edge >= thins) return true
  return speck(col, row, 77) * 0.55 + speck(col, 0, 78) * 0.45 < (edge + 1.5) / thins
}

const lit = (col, row, land) =>
  col >= 0 && row >= 0 && col < across && row < down && land.state.sharp?.[row * across + col] === 1

/** Goes through the dots in sight: `each(x, y, col, row)`, x and y in the pixels of the layer. */
function dots(s, size, each) {
  const [left, top] = [s.left + s.dx, s.top + s.dy]
  const c0 = Math.floor((left - corner[0]) / size)
  const c1 = Math.floor((s.right + s.dx - 1 - corner[0]) / size)
  const r0 = Math.floor((top - corner[1]) / size)
  const r1 = Math.floor((s.bottom + s.dy - 1 - corner[1]) / size)
  for (let c = c0; c <= c1; c++) each(corner[0] + c * size - s.dx, c, r0, r1)
}
const rowTop = (s, row, size) => corner[1] + row * size - s.dy

// The blocks in sight that have light on them, as long rows in the pixels of the layer.
function windows(s, land) {
  const rows = []
  const r0 = Math.floor((s.top + s.dy - corner[1]) / block)
  const r1 = Math.floor((s.bottom + s.dy - 1 - corner[1]) / block)
  const c0 = Math.floor((s.left + s.dx - corner[0]) / block)
  const c1 = Math.floor((s.right + s.dx - 1 - corner[0]) / block)
  for (let r = r0; r <= r1; r++) {
    let run = null
    for (let c = c0; c <= c1; c++) {
      if (!lit(c, r, land) || !there(c, r, land)) run = null
      else if (run) run.w += block
      else {
        run = { x: corner[0] + c * block - s.dx, y: corner[1] + r * block - s.dy, w: block }
        rows.push(run)
      }
    }
  }
  return rows
}

function inLight(s, land, hour, layer) {
  const rows = windows(s, land)
  if (!rows.length) return
  const { ctx } = s
  ctx.save()
  ctx.beginPath()
  for (const { x, y, w } of rows) ctx.rect(x, y, w, block)
  ctx.clip()
  clear(s, rows, hour, layer)
  ctx.restore()
}

// Nothing of it is painted ahead: all of it depends on where the dots lie.
const bare = { period: 32, up: 1, down: 1, over: null, under: null, seed: 0, *paint() {} }

const covers = (from, size, a, b) => clamp((Math.min(from + size, b) - Math.max(from, a)) / size)

const points = [4, 12, 20, 28]
// How much of a dot a cloud fills, in sixteenths, with its corner at `x`, `y` of the cloud.
function share(puff, x, y) {
  if (x < -block || y < -block || x > cloudWide || y > cloudTall) return 0
  let n = 0
  for (const v of points) for (const u of points) if (insideOf(puff, x + u, y + v)) n++
  return n / 16
}

/** Sky in whole dots: bands, a square sun or moon with its corners cut, clouds that drift, stars. */
export function sky() {
  return {
    ...bare,
    ground: () => 0,
    live({ d }, s) {
      const { w } = s
      const land = w.lands.get('thumbnail')
      const hour = w.hour()
      const air = airAt(hour)
      const disc = discAt(hour, air.night)
      const [sx, sy] = [disc.x, s.foot + disc.y]
      const { half } = disc
      const shown = []
      for (const cloud of clouds)
        drifting(cloud, s.t, s.left - block, s.right + block, (x) =>
          shown.push({ x, y: s.foot - cloud.up, puff: cloud.puff }),
        )
      dots(s, block, (x, col, r0, r1) => {
        for (let row = r0; row <= r1; row++) {
          if (lit(col, row, land) || !there(col, row, land)) continue
          const y = rowTop(s, row, block)
          const far = Math.hypot(x + 16 - sx, (y + 16 - sy) * 1.2)
          const up = (s.foot - y - 16) / 46 - (air.night ? 0 : 1.1 * clamp(1 - far / 230))
          // Between two bands some dots belong to the next one, mostly two or three together.
          const n = Math.floor(up + (speck(col >> 1, row, 6) + speck(col, row, 7) - 1) * 0.5)
          let tone = air.sky[Math.max(0, Math.min(air.sky.length - 1, n))]
          if (air.night && n > 1 && speck(col, row, 9) > 0.965) tone = mix(tone, '#d6f0e0', 0.5)
          const [u, v] = [covers(x, block, sx - half, sx + half), covers(y, block, sy - half, sy + half)]
          const cut = Math.abs(x + 16 - sx) > half - 18 && Math.abs(y + 16 - sy) > half - 18
          if (u * v) tone = mix(tone, air.disc, u * v * (cut ? 0.3 : 1))
          for (const cloud of shown) {
            const part = share(cloud.puff, x - cloud.x, y - cloud.y)
            if (!part) continue
            // Lit where it is thick and the light comes in: from above by day, from below in the evening.
            const below = share(cloud.puff, x - cloud.x, y - cloud.y + block)
            const above = share(cloud.puff, x - cloud.x, y - cloud.y - block)
            const face = air.low ? below < above : above < below
            tone = mix(tone, air.cloud[face ? 0 : above && below ? 2 : 1], part * 0.95)
          }
          d(tone, x, y, block, block)
        }
      })
      inLight(s, land, hour, 'sky')
    },
  }
}

// What stands on a range, in dots of sixteen pixels. The foot is under the middle of the lowest row.
const pictures = {
  lamp: { rows: ['o   ', 'B   ', 'B   ', 'BEEE'], wide: 30, light: [-24, -56] },
  mill: { rows: ['E B E', ' EBE ', ' BEB ', 'E B E', ' BBB ', ' BBB ', 'BBBBB'], wide: 50 },
  house: { rows: ['  E B', ' EEEB', 'EEEEE', 'BoBBB', 'BBBBB'], wide: 60, light: [-16, -24] },
}

/** A range of hills in the dots of its size, see `scene.js`. */
export function range(one) {
  const { name, size, seed, stands = [] } = one
  const quarters = [0.125, 0.375, 0.625, 0.875].map((n) => n * size)
  return {
    ...bare,
    ground: (x) => lineOf(one, x),
    live({ d }, s) {
      const { w } = s
      const land = w.lands.get('thumbnail')
      const hour = w.hour()
      const air = airAt(hour)
      const [body, edge] = air[name]
      const per = block / size
      dots(s, size, (x, col, r0, r1) => {
        const big = Math.floor(col / per)
        const tops = quarters.map((u) => {
          const line = s.foot + lineOf(one, x + u)
          return [line, line - crownOf(one, x + u)]
        })
        const ground = (tops[0][0] + tops[3][0]) / 2
        for (let row = r1; row >= r0; row--) {
          const y = rowTop(s, row, size)
          let [full, wood] = [0, 0]
          for (const [line, top] of tops) {
            full += covers(y, size, top, Infinity) / 4
            wood += covers(y, size, top, line) / 4
          }
          if (!full) {
            if (y < ground - 120) break
            continue
          }
          const over = Math.floor(row / per)
          if (lit(big, over, land) || !there(big, over, land)) continue
          const deep = y - ground
          let tone = deep < size * 0.6 ? edge : mix(edge, body, 0.5 + deep / (size * 5))
          if (wood) tone = mix(tone, air.wood[name], Math.min(1, wood / full))
          else if (speck(col, Math.round(deep / size), seed + 6) > 0.88) tone = mix(tone, edge, 0.3)
          // Down in the valleys it is misty, and the mist goes by in long rows.
          const low = deep - size * 1.5
          if (low > 0) {
            const row4 = Math.floor((x - s.t * (3 + (over % 3) * 2)) / (block * 3))
            tone = mix(tone, air.mist, low / 210 + (speck(row4, over, seed) - 0.5) * 0.6)
          }
          if (full < 0.97) {
            s.ctx.globalAlpha = Math.ceil(full * 6) / 6
            d(tone, x, y, size, size)
            s.ctx.globalAlpha = 1
          } else d(tone, x, y, size, size)
        }
      })
      for (const { what, x: at } of stands) {
        const { rows, light, wide } = pictures[what]
        const col = Math.round((at + s.dx - corner[0]) / 16)
        const row = Math.round((s.foot + footOf(one, at, wide) + s.dy - corner[1]) / 16)
        const c0 = col - (rows[0].length >> 1)
        const r0 = row - rows.length
        rows.forEach((line, r) =>
          [...line].forEach((sign, c) => {
            const [big, over] = [(c0 + c) >> 1, (r0 + r) >> 1]
            if (sign === ' ' || lit(big, over, land) || !there(big, over, land)) return
            const tone = sign === 'o' ? '#fff3bb' : sign === 'E' ? edge : mix(body, '#11172f', 0.4)
            d(tone, corner[0] + (c0 + c) * 16 - s.dx, corner[1] + (r0 + r) * 16 - s.dy, 16, 16)
          }),
        )
        if (light)
          s.shine(
            corner[0] + col * 16 - s.dx + light[0],
            corner[1] + row * 16 - s.dy + light[1],
            what === 'lamp' ? 46 : 30,
            0xffd986,
            0.7,
          )
      }
      inLight(s, land, hour, one)
    },
  }
}
