import { size } from '../../kit/tiles.js'
import { still } from '../../kit/paint/decor.js'
import { hangs } from './bough.js'

// The curtain: vines as high as a house on the end of a bough. It goes up and down with it, and is a thing of its
// own because one sees it from far below, where the bough is out of sight.
const long = 13

// Five strands as high as a house, close together, leaf over leaf. The evening comes through between them, and the
// wind has cut them straight below.
const back = ['#0e1f2c', '#142c38', '#1d4a45', '#23564a']
const front = ['#0e1f2c', '#23564a', '#3a7a55', '#6fa05c']
const vines = still(100, long * size, (b, w, h) => {
  const strands = Array.from({ length: 5 }, (_, n) => ({
    x: 24 + n * 12,
    tones: n % 2 ? back : front,
    ends: h - 4 - (n % 2 ? 9 : 0) - (n % 3) * 3,
    seed: n * 1.7,
  }))
  for (const { x, tones, ends, seed } of [...strands].sort((a, c) => (a.tones === back ? -1 : 1) - (c.tones === back ? -1 : 1))) {
    const at = (y) => x + 2.6 * Math.sin(y * 0.043 + seed) + 1.2 * Math.sin(y * 0.12 + seed)
    for (let y = 0; y < ends - 6; y++) b.d(tones[0], at(y), y, 2, 1)
    for (let y = ends - 8, n = 0; y > -8; y -= 5, n++) {
      const side = n % 2 ? 1 : -1
      const out = 4.5 + b.rnd() * 3
      const [u, v] = [at(y) + side * out * 0.7, y + 2]
      // A leaf like a drop, its tip outwards and down.
      for (let i = 0; i < 8; i++) {
        const half = 3.4 * Math.sin(((i + 1) / 9) * Math.PI) ** 0.8
        b.d(tones[0], u + side * i * 0.45 - half - 1, v + i, half * 2 + 3)
      }
      for (let i = 0; i < 7; i++) {
        const half = 2.7 * Math.sin(((i + 1) / 8.5) * Math.PI) ** 0.8
        b.d(side < 0 ? tones[2] : tones[1], u + side * i * 0.45 - half, v + i, half * 2 + 1)
      }
      b.d(tones[3], u - 2, v + 1, 3, 1)
      b.d(side < 0 ? tones[3] : tones[2], u - 2 + side, v + 2, 1, 3)
      if (tones === front && side < 0 && b.rnd() < 0.22) b.d('#ffe59a', u - 3, v + 2, 2, 1)
    }
  }
}) // prettier-ignore

const kind = {
  layer: -2,
  step(it) {
    it.bough ??= it.land.things.find((one) => one.id === it.land.id + '/' + it.on)
  },
  paint(it, b) {
    if (!it.bough) return
    // Gather the strands at the tip. The wind moves the free ends,
    // the ligature travels the full stroke of the branch.
    const bottom = Math.round(it.homeY + hangs(it.bough))
    const top = bottom - long * size
    for (const dx of [-24,-12,0,12,24]) {
      b.line('#102738',it.x+dx,top+3,it.x+10,top-17,4)
      b.line('#4c8857',it.x+dx,top+3,it.x+10,top-17,2)
    }
    vines(b.ctx, it.x, bottom)
  },
}

/** Its square is the one over its lower end while nothing weighs on the bough `on`. */
export const curtain = ({ on, ...more }) => ({ kind, on, w: 100, h: long * size, free: true, ...more })
