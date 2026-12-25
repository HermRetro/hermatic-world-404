import { backing } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { panels } from './cabinet.js'

// Behind the rooms. Everything is umber, only the cold rooms are blue.
export const back = backing({ tones: ['#1f1820', '#282025', '#31282a', '#3b302f'], reach: 40 })

/** A wall papered with a small figure, faded where nobody has moved the furniture. */
function papered({ tones, figure, every = 16 }) {
  const wall = backing({ tones, grain: 0.7, reach: 26 })
  const ink = tint(figure)
  return {
    tone(x, y, gap) {
      const row = Math.floor((y - 4) / every)
      const u = (((x + (row % 2) * (every / 2)) % every) + every) % every
      const v = (((y - 4) % every) + every) % every
      // A small drum with two sticks.
      const drum = (v === 5 || v === 9) && u > 4 && u < 11
      const side = v > 5 && v < 9 && (u === 5 || u === 10 || u === v)
      const sticks = v === 3 && (u === 6 || u === 9)
      if (gap > 5 && (drum || side || sticks) && drift(x * 0.02, y * 0.02, 31) > 0.36) return ink
      return wall.tone(x, y, gap)
    },
  }
}

// Rows of toys on boards, half in the dark: heads, and here and there a face that looks out.
function toys({ board = 40 } = {}) {
  const wall = backing({ tones: ['#16202a', '#1a2730', '#1e2d35', '#22343a'], grain: 0.5 })
  const [wood, light, shade, face, eye] = ['#4a2f38', '#7a4a3f', '#121a24', '#6b5148', '#17131f'].map(
    (one) => tint(one),
  )
  const coats = ['#54303d', '#2b4a55', '#38435f', '#5d4336', '#2f5049'].map((one) => tint(one))
  return {
    tone(x, y, gap) {
      const row = Math.floor((y - 4) / board)
      const v = (((y - 4) % board) + board) % board
      if (gap < 14) return wall.tone(x, y, gap)
      if (v >= board - 5) return v === board - 5 ? light : v === board - 1 ? shade : wood
      const place = Math.floor(x / 14)
      const who = speck(place, row, 41)
      if (who < 0.3) return wall.tone(x, y, gap)
      const u = (((x % 14) + 14) % 14) - 7
      const tall = 15 + Math.floor(speck(place, row, 42) * 13)
      const up = board - 5 - v
      if (up > tall) return wall.tone(x, y, gap)
      const head = tall - 5
      if (Math.hypot(u, up - head) < 4.6) {
        if (up === head && (u === -2 || u === 1)) return who > 0.75 ? tint('#ffcc87') : eye
        return u > 2 ? shade : face
      }
      if (up > head) return wall.tone(x, y, gap)
      const wide = 3 + ((head - up) * 3) / head
      if (Math.abs(u) > wide) return wall.tone(x, y, gap)
      return u > wide - 2 ? shade : coats[Math.floor(who * 50) % coats.length]
    },
  }
}

export const backs = {
  frost: backing({ tones: ['#141d36', '#192644', '#203153', '#293f63'], reach: 44 }),
  soot: backing({ tones: ['#1a141c', '#241a20', '#322226', '#432c29'], reach: 60 }),
  still: backing({ tones: ['#17151e', '#1c1a24', '#22202a', '#292731'], reach: 52, grain: 0.6 }),
  panel: panels({ tones: ['#1e1520', '#2b1c27', '#37242c', '#4d3233'] }),
  attic: panels({ tones: ['#1a1826', '#242233', '#2e2b3e', '#46405a'], wide: 32, tall: 400 }),
  paper: papered({ tones: ['#17242a', '#1c2e33', '#22393c', '#294546'], figure: '#3d5a52' }),
  toys: toys(),
}
