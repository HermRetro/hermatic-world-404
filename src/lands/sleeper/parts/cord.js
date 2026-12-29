import { cream, ink } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'
import { cord } from '../../kit/parts/switches/cord.js'
import { rope } from '../../kit/parts/movers/machinery.js'
import { mention, sizeOfText } from '../../kit/parts/notes/shared.js'
import { go, lineOf, standing, stop } from '../line.js'
import { ask } from './wanting.js'

// The red cord. The first pull stops the whole country, the next one, on whichever cord, lets it go on.
const size = 16
const base = cord({ sets: 'x' }).kind
const R = Math.round

function pulled(it, w) {
  const { land } = it
  if (lineOf(land).rest !== null) go(land)
  else
    stop(land, {
      id: it.name,
      col: Math.floor((it.x - land.left) / size),
      carriage: it.carriage,
      at: w.time,
    })
}

const kind = {
  ...base,
  touchedBy: {
    ...base.touchedBy,
    // Once stopped, the conductor can ask the carriages if this is
    // really Little Wanting without letting the brake go.
    flag(it,w) {
      ask(it.land)
      w.noise('bell',it.x,it.y)
    }
  },
  acceptsTool:(it,w,tool)=>tool!=='flag'||(standing(it.land) && !it.land.state.outing && !w.on(it.land,'arrival')),
  reach: 20,
  // Whatever else hangs or stands about there, the hand goes to the cord.
  first: (it, w) => Math.abs(w.hero.x-it.x) <= 17 ? 23 : 1,
  step(it, w, dt) {
    base.step(it, w, dt)
    if (it.plate) mention(it, w, it.plate.text)
    // The cord of the kit switches a signal over; here every pull is one of its own.
    if (!w.on(it.land, it.sets)) return
    w.set(it.land, it.sets, false)
    pulled(it, w)
  },
  paint(it, b, w) {
    const { x, roof, y, plate } = it
    const { d } = b
    if (plate) {
      const [u, v] = [R(it.homeX + plate.at[0] - plate.w / 2), it.rest + plate.at[1]]
      d(ink, u - 1, v - 1, plate.w + 2, plate.h + 2)
      d('#e8dcc0', u, v, plate.w, plate.h)
      d('#fff6dc', u, v, plate.w, 1)
      d('#a93a3c', u + 1, v + plate.h - 2, plate.w - 2, 1)
      write(b, plate.text, u + 4, v + 3, { font: 'small', color: '#8c2430' })
    }
    const aside = w.reduced ? 0 : it.sway
    d(ink, x - 7, roof - 3, 15, 8)
    d('#9b4c40', x - 6, roof - 2, 13, 6)
    d('#ffcc87', x - 6, roof - 2, 11, 1)
    const parts = 6
    for (let n = 0; n < parts; n++) {
      const [from, to] = [n, n + 1].map((k) => roof + 4 + ((y - roof - 14) * k) / parts)
      const u = x + aside * (n / parts) ** 2
      rope(b, R(u), from, to, 7)
      d('#cf3d42', R(u) - 1, from, 3, to - from + 1)
      d('#ff8a72', R(u) - 1, from, 1, to - from + 1)
    }
    // A handle in red enamel, big enough for a fist.
    const u = R(x + aside)
    d(ink, u - 6, y - 12, 13, 11)
    d('#a92f3a', u - 5, y - 11, 11, 9)
    d('#e2574e', u - 5, y - 11, 11, 3)
    d(ink, u - 3, y - 7, 7, 3)
    d(cream, u - 4, y - 11, 5, 1)
  },
}

/**
 * Its square is the one under the ceiling, `long` squares over its end; that end may be three squares over the
 * floor. `carriage` is the carriage it hangs in, counted from the tail, `text` what the plate beside it says and
 * `plate` how far the middle of that is from the end of the cord.
 */
export function redCord({ carriage, text = null, plate = [0, 7], ...more }) {
  const measured = text && sizeOfText(text, 'small', 120)
  return {
    ...cord({ sets: 'pull-' + carriage, ...more }),
    kind,
    id: 'cord-' + carriage,
    era: 'now',
    carriage,
    plate: text && { text, at: plate, w: measured.w + 8, h: measured.h + 6 },
  }
}
