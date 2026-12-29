import { stain, windowpane, ring, pennant, timber, cottage } from '../scenery/near/workshop.js'
import { motes, onRepair } from '../scenery/near/strip.js'
import { halo } from '../scenery/light.js'
import { lineOf } from '../life/craft.js'
const { sin, cos, round, abs, PI } = Math

// Local compositions on the near bank. Each has a fixed footprint. Long
// loops turn back on themselves so nothing relocates as the camera passes.
export function landmark(add, p, s) {
  const { face, dark, shadow, trim, glow } = stain(p)
  const { start, extension: e } = s.town
  const at = (x, draw) => add(start + x, 187, 504, draw)
  const id = s.id
  const west = e.house && e.house[2] > 970
  const center = e.signal[1]
  const focus = Math.min(1590, Math.max(321, center + (west ? -196 : 196)))
  const deck = e.walks[e.signal[0]]
  const y = Math.min(
    -117,
    Math.max(-360, (deck[3] - s.floor.surface(s.town.left + focus) + s.town.base) * 0.65 - 72),
  )
  at(focus, (b, move, ground) => {
    const { line, disk, d } = b
    function post(x, top, r = 6) {
      timber(b, p, x, top, ground(x) + 82, r)
    }
    function lantern(x, v, r = 5) {
      disk(dark, x, v, r + 3)
      disk(glow, x, v, r)
      halo(b.ctx, x, v, r * 4, glow)
    }
    const axle = (u, v, r, rate, n = 9) => {
      ring(b, dark, u, v, r, r, 0, 8)
      ring(b, trim, u, v, r, r, 0, 1)
      move((b, t) => {
        for (let j = 0; j < n; j++) {
          const a = (j * PI * 2) / n + t * rate
          b.line(shadow, u, v, u + cos(a) * r, v + sin(a) * r, 4)
          b.disk(face, u + cos(a) * r, v + sin(a) * r, 4)
        }
        b.disk(dark, u, v, 10)
        b.disk(trim, u, v, 4)
      })
    }
    const vapour = (x, v, r, col) => {
      move((b, t) => {
        for (let i = 0; i < 7; i++) {
          const f = (t * 0.14 + i / 7) % 1
          b.disk(
            col + '70',
            x + f * (22 + sin(5 * f + t) * 13),
            v - f * r,
            round(1 + sin(PI * f) * 10),
            round(1 + sin(PI * f) * 7),
          )
        }
      })
    }
    const waves = (x, v, r) => {
      onRepair(move, (b, t, open) => {
        const reach = id === 'still' ? 1 - 0.88 * open : 1 + 0.25 * open
        for (let j = 0; j < 3; j++) {
          const f = ((t * 0.21 + j / 3) % 1) * reach
          ring(b, face, x, v, r * f, r * f * 0.72, 0, 2)
          b.disk(glow, x + r * f * cos(t + j), v + r * f * 0.72 * sin(t + j), 2)
        }
      })
    }
    const sail = (x, v, k, col) => {
      line(dark, x, v + 26, x, v - 75, 4)
      for (let j = 0; j < 55; j++) d(col, x + k * 4, v - 69 + j, k * (3 + round(j * 0.7)), 1)
      pennant(move, p, x, v - 76, 22, 8, k)
    }
    const sprout = (x, v, h, k) => {
      const a = x + k * 20
      line(shadow, x, ground(x) + 50, a, v, 7)
      line(face, x + 1, ground(x) + 39, a, v, 2)
      onRepair(move, (b, t, open) => {
        const z = a + 4 * sin(t * 0.67 + x) - k * open * 26
        b.line(face, a, v, z, v - h, 3)
        b.disk(shadow, z, v - h, 8, 24)
        b.disk(trim, z - 2, v - h - 5, 3, 12)
      })
    }
    switch (id) {
      case 'blank':
        // A paper animal jumps out of the page, leaving the ruled lines intact.
        for (let j = -2; j <= 2; j++) line(face, -132, y + j * 24, 132, y + j * 24)
        line(trim, -91, y - 76, -91, y + 78)
        move((b, t) => {
          const a = t * 0.54,
            x = sin(a) * 92,
            v = y + 31 - abs(sin(a * 5)) * 40,
            k = cos(a) > 0 ? 1 : -1
          b.disk(shadow, x, v, 19, 13)
          b.disk(face, x + k * 15, v - 15, 11)
          for (let j = 0; j < 2; j++)
            b.line(face, x + 15 * k, v - 17, x + k * (5 + 8 * j), v - 49 + cos(5 * a) * 6, 5)
          b.disk(glow, x + 20 * k, v - 16, 2)
          b.disk(trim, x - 18 * k, v - 5, 6)
        })
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = 0; i < 6 * open; i++) {
            b.disk(trim, -70 + i * 24, y + 44 + (i % 2) * 5, 3, 1)
            b.disk(trim, -74 + i * 24, y + 48 + (i % 2) * 5, 2, 1)
          }
        })
        break
      case 'frames':
        for (let x of [-57, 57]) post(x, y, 5)
        for (let i = -98; i <= 99; i += 9) d(face, i, y + 31, 5, 4)
        d(shadow, -104, y - 43, 208, 68)
        onRepair(move, (b, t, open) => {
          for (let i = -2; i <= 2; i++) {
            const x = round(i * 39 + (Math.floor(t * 2) % 3) * 4 * (1 - open)),
              v = y - 17
            b.d(face, x - 17, v - 21, 35, 54)
            const a = t * 0.73 + i * 0.64 * (1 - 2 * open)
            b.line(dark, x - 14, v, x, v + 12 * sin(a), 3)
            b.line(dark, x, v + 12 * sin(a), x + 14, v - 6, 3)
            b.disk(glow, x - 11 + 22 * open, v - 13, 3)
          }
        })
        break
      case 'deadair':
        for (let i of [-1, 1]) line(dark, i * 38, ground(i * 38) + 60, 0, y, 6)
        for (let i = 1; i <= 9; i++) line(face, -i * 3, y + i * 16, i * 3, y + i * 16 - 16, 3)
        post(0, y - 47, 2)
        lantern(0, y - 42, 3)
        waves(0, y - 42, 86)
        break
      case 'sleeper':
        for (const x of [-95, 73]) post(x, y + 2)
        d(dark, -139, y - 9, 277, 14)
        for (let i = -1; i <= 1; i++) {
          const x = i * 82
          d(shadow, x - 39, y - 57, 78, 49)
          d(face, x - 39, y - 53, 78, 4)
          for (let j = -1; j <= 1; j++) windowpane(b, p, x + 21 * j, y - 31, 6, 8, j !== i)
        }
        vapour(107, y - 58, 86, trim)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -1; i <= 1; i++)
            if (open > (i + 1) * 0.32) windowpane(b, p, i * 103, y - 31, 6, 8, true)
        })
        break
      case 'rail':
        post(0, y, 14)
        axle(0, y, 53, -0.24, 6)
        line(shadow, -112, y + 20, 0, y - 35, 5)
        line(shadow, 0, y - 35, 112, y + 20, 5)
        for (let k of [-1, 1]) {
          post(112 * k, y + 16, 5)
          onRepair(move, (b, t, open) => {
            const v = y + 87 + 37 * k * cos(t * 0.46) - 30 * open
            b.line(shadow, 112 * k, y + 19, 112 * k, v, 2)
            b.d(dark, 112 * k - 15, v, 30, 23)
            b.d(trim, 112 * k - 10, v + 6, 20, 6)
          })
        }
        break
      case 'frost':
        for (let i = -2; i <= 2; i++) {
          const x = 56 * i,
            v = y + abs(i) * 44
          for (let j = 0; j < 47; j++) {
            const u = x - 23 + j,
              z = v + abs(28 - j) * 3
            d(j < 28 ? shadow : face, u, z, 1, ground(u) - z + 40)
            d(trim, u, z, 1, 10)
          }
        }
        motes(move, p, -126, y - 58, 244, 248, true, 46)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -2; i <= 2; i++) {
            if (open < abs(i) * 0.44) continue
            const v = y + abs(i) * 44
            b.disk(glow, 56 * i + 5, v, 2)
            halo(b.ctx, 56 * i + 5, v, 22, glow)
          }
        })
        break
      case 'thumbnail':
        for (let i = -3; i <= 3; i++)
          for (let j = -3; j <= 3; j++) {
            const x = 21 * i,
              v = y + 21 * j
            if (abs(i) + abs(j) > 4) continue
            d(shadow, x, v, 20, 20)
            onRepair(move, (b, t, open) => {
              const phase = t * 1.18 + i * 0.4 + j * 0.75
              if (abs(i) + abs(j) < 3 * open) {
                b.d(j < 0 ? trim : face, x + 2, v + 2, 16, 16)
                if (j === 0) b.d(glow, x + 4, v + 6, 5, 7)
                return
              }
              b.d(
                cos(phase) > 0 ? face : trim,
                x + 2,
                v + 10 - abs(8 * sin(phase)),
                16,
                16 * abs(sin(phase)),
              )
            })
          }
        break
      case 'canopy':
        post(-25, y - 14, 19)
        for (const k of [-1, 1]) {
          line(shadow, -25, y + 59, 103 * k, y - 28, 17)
          for (let j = 0; j < 5; j++)
            disk(j % 2 ? shadow : face, (j * 22 + 11) * k, y - 23 - 23 * sin(j), 39, 32)
        }
        for (let i = 0; i < 3; i++) {
          const x = i * 57 - 58,
            v = y + 41 + 27 * sin(i * 2)
          lineOf(b, dark, x, y - 38, x, v, 0, 3)
          disk(shadow, x, v, 21, 30)
          disk(dark, x, v + 1, 10, 11)
          lantern(x, v + 2, 4)
        }
        motes(move, p, -102, y - 10, 205, 118, false, 26)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = 0; i < 8; i++) {
            const f = (t * 0.21 + i / 8) % 1
            const x = (i % 3) * 57 - 58 + 10 * sin(t + i * 4)
            const v = y + 40 + 115 * f * open
            b.line(trim, x - 3, v - 2, x + 4, v + 1)
            b.disk(glow, x, v, 1)
          }
        })
        break
      case 'cloud':
        onRepair(move, (b, t, open) => {
          // Wind skates bank on long, jointed fins.
          for (let j = -1; j <= 1; j++) {
            const x = j * 86 + 14 * cos(t * 0.4 + j),
              v = y + 43 * sin(t * 0.35 + j) - open * (1 - abs(j) * 0.5) * 46
            const f = sin(t * 1.4 + j * (1 - open))
            for (let i = -40; i <= 40; i++) {
              const a = abs(i) / 40,
                h = 18 * (1 - a) ** 1.6
              const z = v + f * a * a * 26 + 7 * a
              b.d(a > 0.75 ? trim : face, x + i, z - h, 1, h + 4)
              b.d(shadow, x + i, z, 1, 1 + h * 0.5)
            }
            b.disk(shadow, x, v, 11, 14)
            for (const k of [-1, 1]) b.disk(glow, x + k * 5, v - 6, 1)
            for (let k = 0; k < 35; k++)
              b.d(face, x + sin(t * 2 - k * 0.12) * k * 0.27, v + 12 + k, 2, 2)
          }
        })
        break
      case 'moonlit-heights':
        disk(face, 0, y, 54)
        disk(trim, 0, y, 49)
        disk(shadow, 19, y - 15, 44)
        move((b, t) => {
          const x = cos(t * 0.41) * 86,
            v = y + sin(t * 0.41) * 24
          ring(b, face, 0, y, 86, 24)
          b.disk(glow, x, v, 7)
          halo(b.ctx, x, v, 27, glow)
        })
        onRepair(move, (b, t, open) => {
          if (!open) return
          b.disk(trim, 87, y + 48, 19 * open)
          b.disk(shadow, 89, y + 43, 16 * open)
        })
        break
      case 'observatory':
        post(0, y, 12)
        for (let j = -1; j <= 1; j++) ring(b, face, 0, y, 84, 43, j * 0.91, 2)
        lantern(0, y, 14)
        onRepair(move, (b, t, open) => {
          for (let j = -1; j <= 1; j++) {
            const q = j * 0.91,
              a = t * (0.41 + j * 0.18) + j
            const x = 84 * cos(a),
              z = 43 * sin(a)
            const u = x * cos(q) - z * sin(q),
              v = y + z * cos(q) + x * sin(q)
            if (open) b.line(trim, 0, y, round(u * open), y + round((v - y) * open))
            b.disk(glow, u, v, 4 + j * 2)
          }
        })
        break
      case 'edge':
        for (let j = 0; j < 5; j++) {
          const x = -112 + j * 52
          onRepair(move, (b, t, open) => {
            // The fragments find their order but still drift together.
            const v =
              y + (1 - open) * 57 * sin(t * 0.33 + j * 0.81) + open * (6 * sin(t * 0.48) - j * 14)
            for (let k = 0; k < 5; k++) b.d(k ? shadow : trim, x + k * 4, v + k * 7, 45 - k * 9, 7)
            b.disk(glow, x + 19, v + 38, 2)
          })
        }
        break
      case 'unfinished':
        for (const i of [-1, 1]) {
          line(face, 106 * i, y - 97, 106 * i, y + 87)
          line(face, -142, y + 62 * i, 135, y + 62 * i)
        }
        move((b, t) => {
          const q = t * 0.28,
            x = cos(q) * 66,
            v = y + sin(q) * 66
          ring(b, face, 0, y, 66, 66)
          b.line(trim, 0, y, x, v, 2)
          b.line(dark, x, v, x + 37, v - 64, 9)
          b.line(trim, x, v, x + 37, v - 64, 4)
          b.disk(glow, x, v, 3)
        })
        onRepair(move, (b, t, open) => {
          if (!open) return
          ring(b, trim, 0, y, 43 * open, 43 * open)
          b.line(face, -38 * open, y, 38 * open, y)
          b.line(face, 0, y - 38 * open, 0, y + 38 * open)
        })
        break
      case 'samehill':
        for (let i = -1; i <= 1; i++) {
          const x = i * 82,
            v = y + 36 * abs(i)
          post(x, v, 7)
          cottage(b, p, move, x, v, 54, 38)
          pennant(move, p, x, v - 64, 21, 9, i || 1)
        }
        onRepair(move, (b, t, open) => {
          if (!open) return
          const x = 123,
            v = y - 56 * open
          b.line(shadow, x, v, x, ground(x) + 28, 4)
          b.d(face, x - 17, v - 19, 34, 19)
          for (let i = 0; i < 13; i++) b.d(shadow, x - 19 + i, v - 20 - i, 38 - 2 * i, 1)
          b.d(glow, x - 3, v - 13, 6, 8)
        })
        break
      case 'marsh':
        for (let i = -3; i <= 3; i++) sprout(i * 39, y + 65 + 24 * sin(i * 1.7), 63, i < 0 ? -1 : 1)
        motes(move, p, -105, y - 18, 215, 155, false, 23)
        break
      case 'twilight-ruins':
        for (const k of [-1, 1]) post(k * 59, y, 14)
        ring(b, shadow, 0, y, 60, 60, 0, 14)
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6
          line(face, 0, y, cos(a) * 55, y + sin(a) * 55, 3)
        }
        move((b, t) => {
          const a = t * 0.2
          b.disk(glow, cos(a) * 42, y + sin(a) * 42, 8)
          halo(b.ctx, cos(a) * 42, y + sin(a) * 42, 30, glow)
        })
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = 0; i < open * 12; i++) {
            const a = (i * PI) / 6
            b.disk(glow, cos(a) * 60, y + sin(a) * 60, 3)
          }
        })
        break
      case 'crystal-caverns':
        for (let i = -2; i <= 2; i++) {
          const x = 49 * i,
            v = y + 38 * abs(i)
          for (let j = -19; j <= 19; j++)
            d(j < -6 ? face : shadow, x + j, v + abs(j) * 2, 1, ground(x + j) - v - abs(j) * 2 + 60)
          onRepair(move, (b, t, open) => {
            const v0 = v + 42 + abs(sin(t * 0.49 + i * 0.47 * (1 - open))) * 79
            if (open > abs(i) * 0.39) halo(b.ctx, x, v0 - 6, 36, glow)
            b.line(trim, x - 17, v0, x + 17, v0 - 15, 2)
            b.disk(glow, x - 6, v0 - 5, 2)
          })
        }
        break
      case 'waterworks':
        for (let i = -1; i <= 1; i++) {
          post(i * 71, y + 38 * i, 20)
          axle(i * 71, y + 38 * i, 37, i === 0 ? -0.34 : 0.34, 8)
        }
        vapour(-71, y - 72, 73, face)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -1; i <= 1; i++) {
            const a = t * (i === 0 ? -0.34 : 0.34)
            b.disk(glow, i * 71 + cos(a) * 31, y + i * 38 + sin(a) * 31, 3 * open)
          }
        })
        break
      case 'undercroft':
        for (let i = -2; i <= 2; i++) {
          const v = y + 24 * abs(i)
          line(shadow, i * 56, v - 210, i * 56, v, 2)
          disk(dark, i * 56, v, 21, 31)
          disk(face, i * 56, v + 8, 16, 18)
          lantern(i * 56, v + 13)
          vapour(i * 56, v - 22, 67, shadow)
        }
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -2; i <= 2; i++) {
            if (abs(i) > open * 2) continue
            const x = i * 56,
              v = y + abs(i) * 24 + 13
            halo(b.ctx, x, v, round(39 + 6 * sin(t * 3 - i)), glow)
            b.line(trim, x - 3, v + 17, x + 4 * sin(t * 2 - i), v + 32, 2)
          }
        })
        break
      case 'mines':
        for (const k of [-1, 1]) post(k * 132, y - 55 * k, 7)
        line(dark, -132, y + 55, 132, y - 55, 4)
        onRepair(move, (b, t, open) => {
          const x = 123 * sin(t * 0.31),
            v = y - (x * 55) / 132
          for (const k of [-1, 1]) b.line(shadow, x, v, x + k * 16, v + 33, 2)
          b.disk(trim, x, v, 5)
          b.d(dark, x - 20, v + 31, 40, 28)
          b.d(face, x - 20, v + 32, 39, 4)
          b.d(glow, x - 13, v + 42, 6, 6)
          if (open)
            for (let i = -1; i <= 1; i++) b.disk(trim, x + i * 8, v + 31, 5, open * (9 - abs(i) * 4))
        })
        break
      case 'still':
        for (const k of [-1, 1]) {
          const v = y + 53 * k
          disk(shadow, 0, v, 27, 44)
          disk(face, 0, v + 19 * k, 17, 16)
          line(shadow, 0, v, 0, v + 130 * k, 5)
        }
        waves(0, y, 69)
        break
      case 'root':
        for (let k of [-1, 1]) {
          line(shadow, k * 123, y - 209, k * 68, y, 22)
          line(shadow, k * 68, y, 0, y + 41, 16)
          for (let j = 0; j < 4; j++) {
            const x = k * (18 + 26 * j),
              v = y + 52 - 17 * j
            line(dark, x, v - 45, x, v, 3)
            disk(face, x, v, 12, 23)
            lantern(x, v + 6, 4)
          }
        }
        motes(move, p, -122, y - 27, 221, 176)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (const side of [-1, 1])
            for (let i = 0; i < 4; i++) {
              if (i > 3 * open) continue
              const x = side * (18 + 26 * i),
                v = y + 58 - 17 * i
              b.disk(trim, x, v - 9, 14, 5)
              halo(b.ctx, x, v, 34, glow)
            }
        })
        break
      case 'overflow':
        for (let k of [-1, 1]) {
          post(k * 61, y, 21)
          disk(dark, 61 * k, y, 38)
          ring(b, face, 61 * k, y, 35, 35, 0, 7)
          onRepair(move, (b, t, open) => {
            for (let i = 0; i < 11; i++) {
              const fall = (i / 11 + t * 0.42) % 1
              const f = fall + (1 - 2 * fall) * open
              b.d(i % 3 ? face : trim, 61 * k + i * 4 - 20, y + 17 + f * 191, 2, 10 + f * 16)
            }
          })
        }
        break
      case 'underside':
        for (let j = -1; j <= 1; j++) {
          const v = y - 18 * cos(j * 3)
          d(dark, j * 86 - 33, v - 202, 66, 210)
          for (let i = -38; i <= 38; i++) d(shadow, j * 86 + i, v, 1, 42 - abs(i))
          windowpane(b, p, j * 86, v - 34, 9, 14)
          vapour(j * 86 + 23, v + 24, -116, face)
        }
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -1; i <= 1; i++) {
            const x = i * 86,
              v = y - 18 * cos(i * 3)
            windowpane(b, p, x, v - 34 - 67 * open, 9, 14, true)
          }
        })
        break
      case 'rainwell':
        for (let i = -2; i <= 2; i++) {
          const x = i * 45,
            v = y + 29 * abs(i)
          d(shadow, x - 2, v - 209, 5, 209)
          disk(face, x, v, 17, 26)
          d(trim, x - 20, v + 13, 41, 6)
          onRepair(move, (b, t, open) => {
            const a = t * 1.4 + i * (1 - open)
            if (open) halo(b.ctx, x, v + 14, round(34 + 8 * sin(a)), glow)
            b.line(dark, x, v + 13, x + 11 * sin(a), v + 34, 2)
            b.disk(glow, x + 11 * sin(a), v + 34, 5)
          })
        }
        break
      case 'shore':
        post(-44, y, 5)
        post(44, y, 5)
        sail(0, y, 1, face)
        sail(-8, y, -1, shadow)
        for (let i = 0; i < 19; i++) d(dark, -77 + i, y - 7 + i, 154 - 2 * i)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -2; i <= 2; i++) if (abs(i) < open * 3) b.d(glow, i * 22, y - 4, 9, 4)
        })
        break
      case 'coast':
        for (let i = -5; i <= 5; i++) {
          const x = i * 23,
            v = y + 41 - 29 * cos(i * 0.63)
          line(dark, x, v, x + 8, ground(x + 8) + 72, 11)
          disk(face, x, v, 10, 17)
          line(shadow, x, v, x + 26, v + 10 * sin(i * 0.63), 7)
        }
        motes(move, p, -84, y - 6, 193, 153, false, 16)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -5; i <= 5; i++) {
            const x = i * 23,
              v = y + 41 - 29 * cos(i * 0.63)
            if (abs(i) > 5 * open) continue
            b.disk(glow, x, v, 3)
            halo(b.ctx, x, v, round(16 + 6 * sin(2 * t - i)), glow)
          }
        })
        break
      case 'ember':
        for (let i = -2; i <= 2; i++) {
          const x = i * 53,
            v = y + 36 * cos(i * 1.9)
          post(x, v, 10)
          line(dark, x, v + 59, x - 28, v - 14, 7)
          vapour(x, v, 79, shadow)
          lantern(x, v + 6, 3)
        }
        motes(move, p, -136, y - 66, 225, 196, false, 36)
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (let i = -2; i <= 2; i++) {
            const x = i * 53,
              v = y + 36 * cos(i * 1.9)
            b.disk(trim, x - 25, v - 14, 12 * open, 5 * open)
            b.disk(face, x - 35, v - 19, 9 * open, 4 * open)
          }
        })
        break
      case 'glass':
        ring(b, shadow, 0, y, 71, 71, 0, 9)
        for (let k of [-1, 1]) {
          post(k * 69, y, 8)
          line(face, -47, y + k * 47, 47, y - k * 47, 6)
        }
        onRepair(move, (b, t, open) => {
          for (let i = 0; i < 29 * open; i++) {
            b.d(trim, -36 + i, y + 40 - i, 73 - 2 * i, 1)
          }
          for (let j = 0; j < 12; j++) {
            const f = (j / 12 + t * 0.22) % 1
            b.disk(glow, sin(j * 11) * 27 * f, y - 33 + f * 69, 1)
          }
        })
        break
      case 'silent':
        for (let k of [-1, 1]) post(k * 118, y, 9)
        for (let j = 0; j < 3; j++) lineOf(b, shadow, -122, y + 11 * j, 122, y + 11 * j, 32, 2)
        onRepair(move, (b, t, open) => {
          const x = sin(t * 0.29) * 112,
            v = y + 32 * (1 - (x / 122) ** 2) + 22
          b.line(shadow, x, v, x, v + 24, 2)
          b.d(face, x - 19, v + 22, 39, 24)
          b.line(trim, x - 18, v + 23, x, v + 36)
          b.line(trim, x, v + 36, x + 18, v + 23)
          if (open) b.disk(glow, x, v + 36, 4 * open)
        })
        break
      case 'basin':
        for (let i = 0; i < 5; i++) {
          const r = 32 + i * 13
          onRepair(move, (b, t, open) => {
            const a = t * (0.39 + i * 0.041) + i * 2.71
            if (open) b.disk(trim, -r * cos(a), y - r * sin(a), 3 * open)
            for (let k = 0; k < 11; k++)
              b.disk(k ? face : glow, r * cos(a - k * 0.05), y + r * sin(a - k * 0.05), k ? 2 : 5)
          })
        }
    }
  })
}
