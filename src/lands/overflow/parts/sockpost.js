import { paperOf } from '../../kit/text/pages.js'
import { letterFor } from '../../kit/parts/folk/letters.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'

// The letter to the Arrow. Nobody could give it to an arrow, so it goes into the sock. The mouse reads it from
// left to right, then the other way, bites it into strips and darns the hole with them. One strip can be read
// before it is used.
const R = Math.round
const shown = 9
const reads = 2.4

/** What is written on the strip: the end of the letter. */
function strip() {
  const { text } = paperOf('letter:arrow') ?? {}
  return text ? '...' + text.slice(text.indexOf('was the last one')) : ''
}

const parcel = letterFor({
  who: 'arrow',
  by: null,
  stays: 'none',
  asks: signs.sock,
  reads: reads,
  then: (w, it) => (it.torn = w.time),
})

const kind = {
  ...parcel.kind,
  layer: 7,
  reach: 24,
  step(it, w, dt) {
    const sock = it.land.things.find((one) => one.what === 'sock')
    if (sock) it.x = sock.x
    parcel.kind.step(it, w)
    if (!it.torn || it.bitten || w.time < it.torn + reads) return
    it.bitten = true
    w.call('nibble', it.x, it.y - 40, it, 110)
    w.noise('tear', it.x, it.y - 40)
  },
  paint(it, b, w, t) {
    parcel.kind.paint(it, b, w, t)
    const age = w.time - (it.torn ?? -99)
    if (age > shown) return
    const [x, y] = [R(it.x), R(it.y) - 104]
    if (age < reads) {
      // The whole of it, held up by somebody very small.
      const way = age < reads / 2 ? age / reads : 1 - age / reads
      b.d('#0e1530', x - 13, y + 16, 26, 17)
      b.d('#fff3d6', x - 12, y + 17, 24, 15)
      for (const v of [20, 24, 28]) b.d('#a9808a', x - 10, y + v, v === 28 ? 12 : 20, 1)
      b.d('#9f514b', x - 10 + R(36 * way), y + 22, 2, 2)
      return
    }
    const words = (it.words ??= strip())
    const long = 200
    b.d('#0e1530', x - long / 2 - 1, y - 1, long + 2, 24)
    b.d('#fff3d6', x - long / 2, y, long, 22)
    // Bitten off, not cut.
    for (let n = 0; n < long; n += 5) {
      b.d('#0e1530', x - long / 2 + n, y, 2, 1 + (n % 3))
      b.d('#0e1530', x - long / 2 + n + 2, y + 21 - (n % 2), 2, 2)
    }
    write(b, words, x, y + 5, { font: 'small', color: '#3a3656', align: 'center', width: long - 12 })
  },
}

/** Its square is the foot of the cabinet; it goes to wherever the sock lies. */
export const sockPost = (more = {}) => ({ ...parcel, ...more, kind, w: 30, h: 90 })
