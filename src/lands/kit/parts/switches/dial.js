import { ink, peach } from '../../../../art/brush.js'
import { looks, sheet, shelf, pilot, casing } from '../movers/machinery.js'
import { toward } from '../../numbers.js'
import { picture } from './pictures.js'
import { prompts } from '../../../words.js'

const R = Math.round

const dialFrame = shelf((style) =>
  sheet(33, 46, (b) => {
    const c = looks[style]
    b.d(ink, 11, 30, 11, 16)
    b.d(c.base, 12, 30, 9, 15)
    b.d(c.light, 12, 30, 2, 15)
    b.d(ink, 6, 42, 21, 4)
    b.d(c.mid, 7, 43, 19, 2)
    b.d(c.rim, 7, 43, 16, 1)
    casing(b, 0, 1, 33, 31, style)
    b.d(ink, 6, 6, 21, 21)
    b.ctx.clearRect(8, 8, 17, 17)
    b.d(c.light, 7, 26, 19, 1)
    for (const v of [12, 16, 20]) b.d(ink, 1, v, 3, 1)
  }),
)
const drum = shelf((...faces) =>
  sheet(17, 17 * (faces.length + 1), (b) => {
    for (const [n, name] of [...faces, faces[0]].entries()) {
      b.d('#ffcc87', 0, n * 17, 17, 17)
      b.d('#e7a56f', 0, n * 17 + 13, 17, 4)
      b.d('#fff3bb', 0, n * 17 + 2, 17, 6)
      b.d('#a45658', 0, n * 17, 17, 1)
      picture(b, name, 8, n * 17 + 8, '#3a2236', '#9f514b')
    }
  }),
)

const handleOf = (it) => R(Math.sin(it.at * Math.PI * 2) * 3)

const dialKind = {
  touchedBy: { key: true },
  start(it, w) {
    const { faces, right } = it
    if (it.keep && w.on(it.land, it.sets)) it.face = faces.indexOf(right)
    else it.face = Math.max(0, faces.indexOf((it.dial && w.on(it.land, it.dial)) || it.first))
    it.at = it.face
    announce(it, w)
  },
  prompt: (it, w) => (it.keep && it.sets && w.on(it.land, it.sets) ? null : prompts.turn),
  use(it, w) {
    it.face = (it.face + 1) % it.faces.length
    if (it.at > it.face) it.at -= it.faces.length
    announce(it, w)
    w.noise('ratchet', it.x, it.y - 30)
    return 'operate'
  },
  step(it, w, dt) {
    const before = it.at
    it.at = toward(it.at, it.face, dt * 5.5)
    if (before !== it.face && it.at === it.face) w.noise('clank', it.x, it.y - 30)
  },
  // The crank on her side; the axle goes through.
  grip: (it, h) => [it.x + (h.x < it.x ? -18 : 18), it.y - 23 + handleOf(it)],
  paint(it, b, w) {
    const { x, y, faces } = it
    const n = faces.length
    const from = R((((it.at % n) + n) % n) * 17)
    drum(...faces)(b.ctx, x - 8, y - 38 - from, from, from + 17)
    b.d('#452b3e', x - 8, y - 38, 17, 1)
    b.d('#9b4c40', x - 8, y - 22, 17, 1)
    dialFrame(it.style)(b.ctx, x - 16, y - 46)
    const v = y - 25 + handleOf(it)
    for (const u of [x - 21, x + 16]) {
      b.d(ink, u, v, 6, 5)
      b.d('#ff8a66', u + 1, v + 1, 4, 3)
      b.d(peach, u + 1, v + 1, 3, 1)
    }
    if (it.sets && w.on(it.land, it.sets)) pilot(b, x, y - 8, true)
  },
}

function announce(it, w) {
  const { land, faces, face, right } = it
  if (it.dial) w.set(land, it.dial, faces[face])
  if (it.sets) w.set(land, it.sets, faces[face] === right, it.keep)
}

/**
 * A drum with pictures behind a window; every E turns it to the next one. `pictures`
 * lists what it can show, and `picture()` paints the same drawings as clues elsewhere.
 *
 * - `name` a signal that carries the picture it shows now
 * - `faces` their names
 * - `right` the picture that turns `sets` on
 * - `sets` the signal; put several dials together with `all`
 * - `first` what it shows at the beginning
 * - `keep` locks once it is right
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function dial({
  name,
  faces = ['sun', 'moon', 'leaf', 'fish', 'key', 'bird'],
  right,
  sets,
  first,
  keep = false,
  style = 'brass',
  ...more
}) {
  const start = first ?? faces.find((face) => face !== right)
  return {
    kind: dialKind,
    dial: name,
    faces,
    right,
    sets,
    first: start,
    keep,
    style,
    w: 32,
    h: 46,
    ...more,
  }
}
