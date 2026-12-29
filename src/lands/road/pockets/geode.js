import { done } from '../../kit/parts/finds/done.js'
import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// A hollow full of amethyst beside the singing disc. It hums along when the disc goes by, and once somebody has played
// it its own tune the disc sings in two voices for good.
const floor = 596
const cool = '#c9a2ff'
const points = [
  [8, 26, -3],
  [19, 38, 2],
  [31, 22, -2],
  [58, 20, 2],
  [68, 34, -2],
  [76, 25, 3],
]

const stones = {
  touchedBy:{fork:true,bobbin:true},
  layer: -1,
  sign: { x: 0, y: -8 },
  start(it) {
    it.rung = -9
    it.voice = 0
  },
  prompt: () => prompts.tap,
  use(it, w) {
    const voice=w.hero.x < it.x ? 1 : 3
    const duet=w.time-it.rung<2.5 && it.voice && it.voice!==voice
    it.rung = w.time
    it.voice=voice
    if(duet) done(w,it,{sets:'second'})
    w.play(it, voice, { name: 'glass', up: 30, color: cool })
    return 'operate'
  },
  hear(it, w, { name }) {
    if (name !== 'tune:amethyst') return
    it.rung = w.time
    done(w, it, { sets: 'second' })
  },
  step(it, w) {
    const { ride } = w.hero.ride ?? {}
    it.hums = ride?.name === 'disc' && ride.v > 20
    if (it.hums) w.hold('glass', { id: it.id, pitch: -3, gain: 0.25, x: it.x, y: it.y })
  },
  paint(it, b, w, t) {
    const since = w.time - it.rung
    const rings = since < 2.5 ? 1 - since / 2.5 : 0
    const glow = 0.45 + 0.4 * rings + (it.hums ? 0.3 : 0) + (w.kept(it) ? 0.2 : 0)
    emit(b.ctx, it.x, it.y - 22, 70, cool, glow)
    const left = it.x - 40
    for (const [n, [u, tall, lean]] of points.entries()) spike(b, left + u, it.y, tall, lean, n)
    for (const [n, [u, tall, lean]] of points.entries())
      spike(b, left + ((u + 17) % 78) + 1, it.y - 64, -tall * 0.55, -lean, n + 1)
    const wink = rings ? (it.voice === 1 ? 4:1) : w.reduced ? 0 : Math.floor(t * 0.7) % points.length
    const [u, tall, lean] = points[wink]
    b.d('#ffffff', left + u + lean, it.y - tall + 2, 2, 2)
  },
}

/** A crystal from the floor, or with a negative height from the roof. */
function spike(b, x, y, tall, lean, n) {
  const way = Math.sign(tall)
  const long = Math.abs(tall)
  const [dark, face, light] =
    n % 2 ? ['#4a3a92', '#8463d6', '#d9c8ff'] : ['#5d3a86', '#a56fd0', '#f0c8ff']
  for (let v = 0; v < long; v++) {
    const half = Math.round(v > long - 7 ? (long - v) * 0.8 : 5)
    const u = Math.round(x + (lean * v) / long)
    const at = Math.round(y - way * v) - (way > 0 ? 1 : 0)
    b.d(ink, u - half - 1, at, 2 * half + 3)
    b.d(dark, u - half, at, 2 * half + 1)
    b.d(face, u - half, at, half + 2)
    b.d(light, u - half, at, 2)
  }
}

export const geode = [{ kind: stones, id: 'geode', x: 5624, y: floor, w: 78, h: 44 }]
