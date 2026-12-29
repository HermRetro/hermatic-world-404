import { cream, ink } from '../../../art/brush.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { flock } from '../../kit/parts/creatures/index.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { at } from '../../kit/place.js'
import { write } from '../../kit/text/write.js'
import { lies } from '../parts/greatbird.js'
import { spot } from '../parts/spot.js'
import { prints } from '../texts.js'

// Somebody lies on this meadow, or somebody is it. Sung to sleep more deeply she lets a wing hang, and it is warm
// under there.
const R = Math.round
const within = 160
const pulse = 1.6

const ear = {
  always: true,
  layer: 6,
  start: (it) => (it.at = null),
  hear(it, w, { name, x, y }) {
    if (w.kept(it) || it.at !== null || !lies(it.land)) return
    if (Math.hypot(x - it.x, y - it.y) > within) return
    if (name==='fork-hum') {
      it.stirred=w.time
      w.noise('tune:lullaby',it.x,it.y,{notes:2,soft:true})
    }
    if (name !== 'tune:lullaby') return
    it.at = w.time
    w.noise('great-breath', it.x, it.y, { range: 900 })
  },
  step(it, w) {
    if (it.at === null || w.time - it.at < 1.6 || w.kept(it)) return
    w.shake = 0.15
    w.noise('rustle', it.x, it.y)
    w.puff({ x: it.x, y: it.y, vx: 20, vy: -20, spread: 60, wide: 40, count: 16, life: 1.4, gravity: 40, size: 2, colors: ['#8fae62', '#c98a68', '#f3c98f'] }) // prettier-ignore
    done(w, it, { sets: 'wing' })
  },
  // Long before that one can see where the feathers are: they rise a little when something hums.
  paint(it, b, w) {
    const age = w.time - (it.at ?? it.stirred ?? -9)
    if (age > 1.6 || w.kept(it)) return
    const lift = w.reduced ? 2 : R(3 * Math.sin((age / 1.6) * Math.PI))
    for (let n = 0; n < 5; n++) b.d('#f3c98f', it.x - 22 + n * 10, it.y - 4 - lift - (n % 2), 7, 2)
  },
}

const under = (w, it) => w.on(it.land, 'wing') && lies(it.land)
/** Her heart, for whoever sits there. */
const heart = {
  start: (it) => (it.next = 0),
  step(it, w) {
    const h = w.hero
    if (!w.meets(it) || w.quiet < 1 || !w.touching(it, h, 0) || w.time < it.next) return
    it.next = w.time + pulse
    ring(w, it.land, it.x - 30, it.y - 26, { from: 8, to: 74, lasts: 1.5 })
    w.noise('thud-above', it.x, it.y, { volume: 0.5, size: 1.4 })
  },
}

// A piece of what somebody has got out of before.
const shard = {
  layer: -1,
  start: (it) => void (it.beside = false),
  step: (it, w) => void (w.meets(it) && mention(it, w, prints.shell)),
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    for (let v = 0; v < 20; v++) {
      const half = R(26 * Math.sqrt(1 - ((19 - v) / 20) ** 2)) + (v % 3 === 0 ? 1 : 0)
      b.d(ink, x - half - 1, y - 20 + v, half * 2 + 2, 1)
      b.d(v < 5 ? '#b5e3dc' : v < 13 ? '#7cc3c9' : '#4a9bb0', x - half, y - 20 + v, half * 2, 1)
    }
    b.d(cream, x - 12, y - 17, 7, 1)
    // Scratched from the inside, so from here it reads the right way round.
    write(b, prints.shell, x, y - 12, { font: 'small', align: 'center', color: '#1d3f5c' })
  },
}

export const wing = [
  at(88, 12, { kind: ear, id: 'wing-ear', free: true, w: 60, h: 40 }),
  at(85, 15, spot({ id: 'wing-room', w: 100, h: 44, when: under })),
  at(85, 15, { kind: heart, w: 100, h: 44, free: true, when: under }),
  at(87, 15, { kind: shard, w: 54, h: 20, free: true, dx: -4, dy: 2, when: under }),
  // When it snows, all of them have the same idea.
  at(
    85,
    14,
    flock({ id: 'snow-finches', n: 8, home: [0, 0], goal: [0, 14], weighs: 0, bold: true, when: (w, it) => under(w, it) && w.weather() === 'snow' }), // prettier-ignore
  ),
].flat()
