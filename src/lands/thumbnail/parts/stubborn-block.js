import { corner } from '../lattice.js'
import { dots } from '../look/dots.js'
import { done } from '../../kit/parts/finds/done.js'
import { sizeOf, stamp } from '../look/stamps.js'
import { missingStamp } from './stamps.js'
import { ask } from './focus.js'

// One block on the terrace stays a block whatever light there is. It sounds hollow. Once somebody has worked out
// why, it gives in: dots of thirty-two, sixteen, eight, four, and then it is only the way down.

const long = 1.3
const [wide, high] = [32, 64]
/** The hole and the rope in it, in blocks. The lamp below does not reach them, and she has to get out again. */
export const wayDown = [
  [91, 16],
  [91, 17],
]
const hexOf = (n) =>
  '#' +
  [n & 255, (n >> 8) & 255, (n >> 16) & 255].map((one) => one.toString(16).padStart(2, '0')).join('')
const edge = (hex) => (hex === '#a9a25a' ? '#b7b069' : '#a9a25a')

const there = (it, w) => !w.kept(it) || w.time - it.at < long
const kind = {
  always: true,
  layer: 3,
  reach: 12,
  first: (it, w) => ((it.x - w.hero.x) * w.hero.dir > 0 ? 12 : 0),
  touchedBy: { fork: true },
  toolPoint: (it, w) => ({ x: it.x + Math.sign(w.hero.x - it.x) * 17, y: it.y - 49 }),
  sign: { x: 0, y: 26 },
  start(it) {
    it.at = -99
    it.knocked = -9
  },
  // Its upper half is above the meadow, the lower one closes the hole. It opens together with the hatch.
  box: (it, w) =>
    w.kept(it) || w.on(it.land, it.when)
      ? null
      : { left: it.x - 16, right: it.x + 16, top: it.y - high, bottom: it.y - high / 2 },
  prompt: (it, w) => (w.kept(it) ? null : 'Knock'),
  use(it, w) {
    it.knocked = w.time
    w.call('knock', it.x, it.y - 40, it, 200)
    w.noise('barrel', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w) {
    const h = w.hero
    if (w.kept(it)) return ask(it.land, it, wayDown)
    if (!w.on(it.land, it.when)) return
    if (Math.abs(h.x - it.x) > 190 || Math.abs(h.y - it.y) > 150) return
    it.at = w.time
    done(w, it, { y: it.y - 48 })
  },
  paint(it, b, w) {
    if (!there(it, w)) return
    const tone = tones()
    const [x, y] = [Math.round(it.x) - wide / 2, Math.round(it.y) - high]
    if (!w.kept(it)) {
      const shake = w.reduced || w.time - it.knocked > 0.2 ? 0 : 1
      for (const [n, one] of tone.entries()) {
        b.d(one, x + shake, y + n * 32, 32, 32)
        b.d(edge(one), x + shake, y + n * 32, 1, 32)
      }
      b.d('#e2d587', x + shake, y, 32, 4)
      // Each shutter opens with a photograph. Knocking makes the
      // next missing picture rise directly out of the block.
      for (let n = 0; n < 5; n++) {
        const u = x + 4 + n * 5 + shake
        b.d('#54465c', u, y + 13, 4, 6)
        b.d(it.land.kept.stamps.includes('jlhcs'[n]) ? '#ffe0a0' : '#8b794b', u + 1, y + 14, 2, 3)
      }
      if (w.time - it.knocked < 3.2) {
        const picture = missingStamp(it, w)
        const [width, height] = sizeOf(picture, 1)
        const u = x + 16 - width / 2
        b.d('#372b42', u - 3, y - height - 19, width + 6, height + 6)
        b.d('#ffcc87', u - 2, y - height - 18, width + 4, height + 4)
        stamp(b, picture, u, y - height - 16, 1)
        for (const v of [5, 10]) b.d('#ffe0a0', x + 15, y - v, 2, 2)
      }
      return
    }
    const age = (w.time - it.at) / long
    const size = [16, 8, 4, 4][Math.min(3, Math.floor(age * 4))]
    for (let v = 0; v < high; v += size)
      for (let u = 0; u < wide; u += size) {
        // They go one after the other, always the same ones first.
        const turn = (((u * 7 + v * 13) / size) * 5) % 17
        if (turn / 17 < age * 1.15 - 0.1) continue
        b.d(tone[v < 32 ? 0 : 1], x + u, y + v, size - (size > 4 ? 1 : 0), size - (size > 4 ? 1 : 0))
      }
  },
}
let made = null
// The same two tones the meadow has beside it.
const tones = () => {
  if (made) return made
  const rock = dots(0)
  const at = (col, row) => hexOf(rock.tone(corner[0] + col * 16 + 16, corner[1] + row * 16 + 16, 16))
  return (made = [at(186, 32), at(180, 32)])
}

/** The square is the lower left of its four by two. */
export const stubbornBlock = {
  id: 'stone-block',
  kind,
  w: wide,
  h: high,
  dx: 8,
  when: 'stamps',
  free: true,
}
