import { at } from '../../kit/place.js'
import { grass, lamp, wood } from '../look/colours.js'
import { boots, picture } from './homely.js'
import { heightAt } from './small-life.js'
import { fresh, swung, touchable } from './touchable.js'

// What only stands about, and still would rather be asked: the picture and the boots under the hill, the woodpile
// at the fire, the stone with the groove on the way up from the hollow.
const R = Math.round
const S = Math.sin

/** Draws something that stands still a little beside where it stands. */
const moved = (kind, it, b, w, t, dx, dy) => {
  b.ctx.save()
  b.ctx.translate(dx, dy)
  kind.paint(it, b, w, t)
  b.ctx.restore()
}

/** On the turf itself, which slopes. That is where the painter has put what belongs to it. */
const stands = (it) => (it.y = heightAt(it.land, it.x))

const drawing = picture()
/** Somebody has knocked in the picture as well, and in the picture on its wall. */
const inside = [0.5, 0.9, 1.2]
const hung = {
  ...drawing,
  id: 'picture',
  kind: touchable({
    word: 'knock',
    rest: 1.6,
    layer: drawing.kind.layer,
    start: (it) => (it.owed = 3),
    answer(it, w) {
      w.noise('knock', it.x, it.y - 16)
      it.owed = 0
    },
    step(it, w) {
      if (it.owed === inside.length || w.time - it.since < inside[it.owed]) return
      w.noise('knock', it.x, it.y - 16, { volume: 0.4 / 2 ** it.owed, soft: true })
      it.owed++
    },
    paint: (it, b, w, t) => moved(drawing.kind, it, b, w, t, R(swung(it, w, { wide: 2, long: 1.6 })), 0),
  }),
}

const pair = boots()
/** They stamp, twice, as after a long way through wet grass. */
const stamping = {
  ...pair,
  id: 'boots',
  kind: touchable({
    word: 'knock',
    rest: 0.9,
    layer: pair.kind.layer,
    answer(it, w) {
      w.call('steps', it.x, it.y - 2, it, 160, { sound: 'step wood' })
      w.puff({
        x: it.x,
        y: it.y - 2,
        vy: -14,
        wide: 16,
        count: 5,
        life: 0.6,
        colors: [grass[3], wood[2]],
      })
    },
    paint(it, b, w, t) {
      const age = w.time - it.since
      const up = age < 0.6 && !w.reduced ? R(4 * Math.abs(S((age / 0.6) * 2 * Math.PI))) : 0
      moved(pair.kind, it, b, w, t, 0, -up)
    },
  }),
}

/** Six logs, six notes, and none of them ever burns. */
const tune = [0, 2, 4, 3, 1, 4]
const logs = {
  id: 'woodpile',
  era: 'now',
  w: 26,
  h: 24,
  kind: touchable({
    word: 'tap',
    rest: 0.25,
    layer: -2,
    reach: 6,
    start: stands,
    answer: (it, w) =>
      void w.play(it, tune[(it.times - 1) % tune.length], { name: 'knock', up: 22, range: 150 }),
    paint(it, b, w) {
      const u = fresh(it, w, 0.5)
      if (!u) return
      const n = (it.times - 1) % 6
      const row = n < 3 ? 0 : n < 5 ? 1 : 2
      const [x, y] = [it.x - 10 + row * 5 + (n - [0, 3, 5][row]) * 10, it.y - 4 - row * 8]
      b.disk(lamp[2], R(x), R(y), 2)
      b.d(lamp[4], R(x) - 1, R(y) - 1, 2, 2)
    },
  }),
}

/** A light runs along the groove to the middle, and there it is gone. */
const [radius, turns, runs] = [12, 2.25 * 2 * Math.PI, 2.4]
const stone = {
  id: 'grooved',
  era: 'now',
  w: 24,
  h: 22,
  kind: touchable({
    word: 'touch',
    rest: runs + 0.4,
    layer: -2,
    reach: 6,
    start(it) {
      stands(it)
      it.rung = true
    },
    answer(it, w) {
      it.rung = false
      w.noise('slide', it.x, it.y - 9, { volume: 0.4, soft: true })
    },
    step(it, w) {
      if (it.rung || w.time - it.since < runs) return
      it.rung = true
      w.play(it, 0, { up: 26, range: 200 })
    },
    paint(it, b, w) {
      const u = (w.time - it.since) / runs
      if (u > 1.15) return
      const [cx, cy] = [R(it.x), R(it.y) - 9]
      // Without motion the whole groove is lit and goes out again.
      const [from, to] = w.reduced ? [0, 1] : [Math.max(0, u - 0.16), Math.min(1, u)]
      for (let a = from * turns; a < to * turns; a += 0.05) {
        const r = (radius - 0.5) * (1 - a / turns)
        const head = w.reduced || a > (to - 0.03) * turns
        b.d(lamp[head ? 4 : 2], R(cx + r * Math.cos(a + 0.6)), R(cy + r * S(a + 0.6)))
      }
    },
  }),
}

export const byTheWay = [at(133, 23, hung), at(128, 24, stamping), at(219, 24, logs), at(69, 21, stone)]
