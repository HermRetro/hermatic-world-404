import { landmark } from '../expansions/landmarks.js'
import {
  ring,
  stain,
  windowpane,
  cottage,
  mill,
  lamp,
  timber,
  pennant,
} from '../scenery/near/workshop.js'
import { footing, motes, onRepair } from '../scenery/near/strip.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'
import { lineOf } from '../life/craft.js'
const { sin, cos, round, abs } = Math

// Silhouettes live on the near bank. Windows and wheels are baked into
// the strip, only the small actions in front of them have to be repainted.
function roost(add, p, start, homes) {
  for (const [u, w, h, bank] of homes)
    add(start + u, w + 33, h + w + 120, (b, move, ground) => {
      const y = -bank
      const { dark, face, trim } = stain(p)
      const low = footing(b, p, w + 32, ground, bank - 14)
      for (const x of [-w * 0.33, w * 0.33]) timber(b, p, x, y, low(x) + 16, 4)
      cottage(b, p, move, 0, y, w, h)
      // A passer-by briefly blocks one pane, then the next.
      move((b, t) => {
        const x = round(((t * 9 + u) % 168) - 84)
        const y0 = y - round(h * 0.51)
        for (const dx of [-1, 1]) {
          const win = round((dx * w) / 4.8)
          if (abs(win - x) < 5) {
            b.disk(dark, x, y0 - 1, 2)
            b.d(dark, x - 2, y0 + 1, 5, 6)
          }
        }
      })
      if (start === 0)
        onRepair(move, (b, t, open) => {
          if (!open) return
          const v = y - h - 6
          b.line(dark, 0, v, 0, v - 20 * open, 2)
          for (let i = 0; i < 19 * open; i++)
            b.d(trim, -i, v - 20 * open + sin(t * 2 + i * 0.3 + u) * 1.7, 1, 9 - i * 0.4)
        })
      if (w > 80) {
        b.d(dark, -w * 0.6, y, w * 1.2, 6)
        b.d(face, -w * 0.6, y, w * 1.2)
        b.d(trim, w * 0.42, y - 8, 2, 8)
      }
    })
}

function aerostat(b, p, x, y, r) {
  const { dark, shadow, trim, face, glow } = stain(p)
  for (const i of [-1, 1]) b.line(dark, x + i * r * 0.65, y + r * 0.79, x + i * 6, y + r * 1.75, 2)
  b.disk(dark, x, y, r + 2, r * 1.22 + 2)
  b.disk(face, x, y, r, r * 1.22)
  b.disk(shadow, x, y, r * 0.65, r * 1.22)
  b.disk(trim, x, y, r * 0.28, r * 1.22)
  b.d(dark, x - 10, y + r * 1.62, 21, 11)
  b.d(trim, x - 9, y + r * 1.63, 19, 2)
  b.d(glow, x - 4, y + r * 1.63 + 3, 5, 5)
}
function gear(b, x, y, r, t, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (let i = 0; i < 16; i++) {
    const a = t + (i * Math.PI) / 8
    const u = cos(a),
      v = sin(a)
    b.line(dark, x + u * (r - 6), y + v * (r - 6), x + u * (r + 7), y + v * (r + 7), 9)
    if (i % 2) b.line(face, x, y, x + u * (r - 4), y + v * (r - 4), 5)
  }
  ring(b, dark, x, y, r - 4, r - 4, 0, 8)
  ring(b, shadow, x, y, r - 4, r - 4, 0, 5)
  ring(b, trim, x, y, r - 2, r - 2)
  b.disk(dark, x, y, 14)
  b.disk(trim, x, y, 9)
  b.disk(face, x, y, 5)
}

export function skyline(add, p, s) {
  if (s.town.extension) return landmark(add, p, s)
  const start = s.town.start
  const { face, trim, shadow, dark, glow } = stain(p)
  switch (s.id) {
    case 'sunset-lake':
      roost(add, p, 0, [
        [1992, 66, 56, 28],
        [2176, 91, 70, 61],
        [3582, 68, 66, 30],
        [3725, 77, 55, 68],
      ])
      break
    case 'harbour':
      roost(add, p, start, [
        [283, 83, 69, 26],
        [763, 104, 114, 45],
        [1555, 72, 95, 24],
        [1691, 79, 83, 21],
      ])
      add(start + 940, 513, 500, (b, move) => {
        lineOf(b, dark, -380, -87, 377, -192, 81, 3)
        for (const [x, y] of [
          [-380, -87],
          [377, -192],
        ])
          timber(b, p, x, y - 20, 325, 5)
        onRepair(move, (b, t, open) => {
          const k = 0.5 - 0.5 * cos(t * 0.12)
          const x = -380 + 757 * k,
            y = -87 - 105 * k + 324 * k * (1 - k)
          b.line(dark, x, y, x, y + 18, 2)
          b.d(shadow, x - 15, y + 17, 30, 16)
          b.d(trim, x - 17, y + 15, 34, 4)
          b.d(glow, x - 11, y + 21, 5, 6)
          if (open) {
            b.d(trim, x - 1, y + 33, 2, 14 * open)
            b.d(face, x - 9, y + 46, 18, 12)
            b.line(glow, x - 9, y + 46, x, y + 52)
            b.line(glow, x, y + 52, x + 9, y + 46)
          }
          aerostat(b, p, 284 + sin(t * 0.12) * 34, -313 + sin(t * 0.4) * 14, 32)
          aerostat(b, p, -288 + cos(t * 0.09) * 60, -249 + cos(t * 0.3) * 18, 21)
        })
      })
      break
    case 'burrows':
      for (const [x, y, r] of [
        [180, -102, 53],
        [490, -194, 83],
        [907, -293, 65],
        [1397, -212, 90],
        [1733, -103, 49],
      ]) {
        add(start + x, r + 29, 570, (b, move) => {
          const { disk, d, line } = b
          for (const dir of [-1, 1]) {
            const u = r * 0.6 * dir
            line(dark, u, y, u * 1.3, -563, 8)
            line(face, u, y, u * 1.3, -563, 2)
          }
          disk(dark, 0, y, r, round(r * 0.84))
          disk(shadow, 0, y - 2, r - 5, round(r * 0.84) - 5)
          for (let i = -3; i <= 3; i++) {
            const u = i * r * 0.2
            line(face, u, y - r * 0.53, u * 0.61, y + r * 0.61, 2)
          }
          disk(dark, 0, y - r * 0.36, r + 13, r * 0.37)
          disk(face, 0, y - r * 0.42, r + 10, r * 0.32)
          d(trim, -r - 4, y - r * 0.28, 2 * r + 9, 3)
          for (const dx of [-0.38, 0.38]) windowpane(b, p, r * dx, y + 8, 7, 9)
          lamp(move, p, 0, y + r * 0.8, 23, 4)
          onRepair(move, (b, t, open) => {
            if (!open) return
            for (const k of [-1, 1]) {
              const a = k * (r * 0.7 + sin(t + x) * 2)
              b.line(face, a, y - r * 0.56, a + k * 5, y - r * 0.56 - 23 * open, 3)
              b.disk(trim, a + k * 10, y - r * 0.56 - 23 * open, 9 * open, 4 * open)
            }
          })
          motes(move, p, 0, y + 19, r + 20, 104, true, 11)
        })
      }
      break
    case 'clockwork':
      for (const [x, y, r, dir] of [
        [173, -102, 48, 1],
        [791, -234, 71, -1],
        [970, -224, 47, 1],
        [1365, -167, 84, -1],
        [1575, -131, 56, 1],
      ]) {
        add(start + x, r + 34, 440, (b, move) => {
          timber(b, p, 0, y - 14, 323, 17)
          b.line(dark, 0, y, -r - 23, y + 285, 8)
          b.line(dark, 0, y, r + 23, y + 285, 8)
          onRepair(move, (b, t, open) => {
            const a = (dir * t * 5) / r
            gear(b, 0, y, r, a, p)
            if (open) {
              b.disk(glow, 0, y, 6 * open)
              b.line(trim, 0, y, cos(a) * r * 0.68 * open, y + sin(a) * r * 0.68 * open, 2)
              halo(b.ctx, 0, y, 36, glow)
            }
          })
        })
      }
      break
    case 'drowned':
      for (const [x, w, h] of [
        [109, 93, 143],
        [405, 58, 99],
        [783, 116, 185],
        [1208, 68, 123],
        [1588, 100, 153],
        [1744, 51, 102],
      ]) {
        add(start + x, w + 20, h + 100, (b, move) => {
          const { d, line } = b
          for (let i = -w / 2; i <= w / 2; i++) {
            const y = -h + abs(i) * 0.82
            d(dark, i, y, 1, 325 - y)
            if (abs(i) < w / 2 - 4) d(shadow, i, y + 6, 1, 317 - y)
            d(face, i, y + 2, 1, 12)
            if (i % 7 === 0) d(trim, i, y + 2)
          }
          for (let y = -h + w * 0.46 + 30; y < 0; y += 45)
            for (const q of [-1, 1]) windowpane(b, p, q * w * 0.24, y, 5, 9, y > -65)
          line(dark, 0, -h, 0, -h - 43, 3)
          onRepair(move, (b, t, open) => {
            if (!open) return
            b.disk(glow, 1, -h - 43, 3 * open)
            halo(b.ctx, 1, -h - 43, round(19 + 6 * sin(t + x)), glow)
          })
          if (w > 90) pennant(move, p, 0, -h - 43, 29, 11)
          move((b, t) => {
            for (let i = 0; i < 15; i++)
              b.d(
                i % 3 ? face : trim,
                -w * 0.5 + ((i * 21) % w) + sin(t + i) * 6,
                -15 + i * 4,
                8 + (i % 4) * 3,
              )
          })
        })
      }
      break
    case 'amber':
      roost(add, p, start, [
        [165, 83, 63, 27],
        [1525, 91, 65, 53],
        [1687, 81, 53, 34],
      ])
      add(start + 553, 178, 302, (b, move, ground) => {
        footing(b, p, 156, ground, 11)
        mill(b, p, move, 0, -3, 142)
      })
      add(start + 1035, 292, 230, (b, move, ground) => {
        for (const u of [-192, -98, 3, 151]) {
          const y = ground(u) - 75
          timber(b, p, u, y, ground(u) + 20, 6)
          for (let i = -2; i <= 2; i++) {
            const x = u + 17 * i,
              v = y + abs(i) * 6
            b.disk(shadow, x, v, 28, 21)
            b.disk(face, x, v - 7, 26, 18)
            b.disk(trim, x - 10, v - 7, 3)
          }
        }
        onRepair(move, (b, t, open) => {
          if (!open) return
          for (const u of [-192, -98, 3, 151]) {
            const y = ground(u) - 75
            for (let i = -1; i <= 1; i++) b.disk(glow, u + i * 20, y + 5 * sin(t + i + u), 3 * open)
          }
        })
        motes(move, p, 0, -102, 247, 80, false, 16)
      })
      break
    case 'whispering-pines':
      add(start + 1061, 244, 260, (b, move, ground) => {
        footing(b, p, 240, ground, 14)
        for (let i = -4; i <= 4; i++) {
          const x = i * 41,
            y = ground(x)
          timber(b, p, x, y - 50, y + 14, 6)
          for (let j = 0; j < 5; j++) b.d(shadow, x - 15 + j * 7, y - 51, 5, 5 + (j % 2) * 6)
        }
        onRepair(move, (b, t, open) => {
          if (open) {
            for (let i = -4; i < 4; i++) {
              const u = i * 41
              b.line(shadow, u, ground(u) - 44, u + 41, ground(u + 41) - 44, 7)
              const f = (t * 0.62 + i + 4) % 1
              const v = ground(u) * (1 - f) + ground(u + 41) * f
              b.d(trim, u + 36 * f, v - 44, 5, 2)
            }
          }
          const x = sin(t * 0.13) * 127
          for (let i = 0; i < 7; i++) {
            const a = x + 21 * sin(t * 0.6 + 5 * i),
              y = -67 + 11 * sin(i + t)
            b.disk(glow, a, y, 1.4)
            halo(b.ctx, a, y, 10, p.light)
          }
        })
      })
      break
    case 'seam':
      for (const [x, y, w, h] of [
        [171, -71, 91, 142],
        [641, -142, 94, 189],
        [1028, -167, 116, 221],
        [1411, -329, 90, 153],
        [1736, -114, 79, 141],
      ]) {
        add(start + x, w + 77, 558, (b, move) => {
          const inverted = x === 641 || x === 1411
          const q = inverted ? -1 : 1
          for (let i = 0; i < 5; i++) {
            const a = i * 23 - w * 0.5
            const v = y - q * (h - 32 * abs(i - 2))
            b.d(dark, a, v, 27, q * 529)
            b.d(i % 2 ? face : shadow, a + 2, v + q * 2, 23, q * 525)
            b.d(trim, a + 2, v + q * 6, 23, 2)
            for (let k = 0; k < 4; k++) b.d(dark, a + 2, v + q * (10 + k * 7), 16, 1)
            windowpane(b, p, a + 12, v + q * 65, 5, 7, i === 1)
          }
          onRepair(move, (b, t, open) => {
            for (let i = 0; i < 6; i++) {
              const k = (i / 6 + t * 0.065) % 1
              const u = sin(t * 0.6 + 2 * i) * 51,
                y0 = y - q * k * 140
              b.d(blend(p.light, p.mid, 0.56), u, y0, 10, 4 + sin(12 * k) * 3)
              b.line(dark, u + 2, y0 + 2, u + 7, y0 + 2)
              if (open) b.d(glow, u + 7, y0, 3, open * 3)
            }
          })
        })
      }
  }
}
