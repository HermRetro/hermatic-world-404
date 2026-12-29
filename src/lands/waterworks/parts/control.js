import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { brass, drum, flange, green, iron, lying } from '../pieces/metal.js'
import { chain } from '../../kit/parts/rides/art.js'
import { gesture, houseOf, work } from './house.js'

// Four of the five things that move a mark. Each goes round once if there is something to give and room for
// it, and otherwise a quarter of the way, knocks, and comes back.
const R = Math.round
const links = { light: brass.rim, face: brass.light, dark: brass.body, deep: brass.dark }
const frames = 12

/** A handwheel seen from the front, at `n` twelfths of the way from one spoke to the next. */
function wheel(r, spokes, tones = brass) {
  const size = 2 * r + 6
  return Array.from({ length: frames }, (_, n) =>
    still(size, size, ({ d, disk, line }) => {
      const c = size / 2
      const thick = r > 14 ? 5 : 4
      for (let v = -r; v <= r; v++) {
        const out = R(Math.sqrt(r * r - v * v))
        const inner = r - thick
        const into = Math.abs(v) < inner ? R(Math.sqrt(inner * inner - v * v)) : 0
        for (const side of [-1, 1]) {
          const x = side < 0 ? c - out : c + into
          d(ink, x - 1, c + v - 1, out - into + 2, 3)
        }
      }
      for (let v = -r; v <= r; v++) {
        const out = R(Math.sqrt(r * r - v * v))
        const inner = r - thick
        const into = Math.abs(v) < inner ? R(Math.sqrt(inner * inner - v * v)) : 0
        for (const side of [-1, 1]) {
          const x = side < 0 ? c - out : c + into
          d(v < -r * 0.3 ? tones.light : tones.body, x, c + v, out - into)
          if (v < 0) d(tones.rim, x, c + v, 1)
        }
      }
      const turn = ((n / frames) * 2 * Math.PI) / spokes
      for (let i = 0; i < spokes; i++) {
        const a = turn + (i * 2 * Math.PI) / spokes
        const [x, y] = [Math.cos(a) * (r - 3), Math.sin(a) * (r - 3)]
        line(ink, c - 2, c - 2, c + x - 2, c + y - 2, 5)
        line(tones.light, c - 1, c - 1, c + x - 1, c + y - 1, 3)
      }
      // One spoke has a handle, so that a quarter of a turn is seen.
      const [x, y] = [Math.cos(turn) * (r - 2), Math.sin(turn) * (r - 2)]
      disk(ink, c, c, 5)
      disk(tones.rim, c, c, 4)
      disk(tones.dark, c, c, 2)
      disk(ink, c + x, c + y, 3)
    }),
  )
}

const looks = {
  // On a stand at the edge of the opening, with a rod that goes down to its gate.
  sluice: {
    w: 40,
    h: 50,
    hub: 32,
    r: 17,
    word: 'Turn',
    rim: wheel(17, 5),
    voice: 'gears',
    paint(b, x, y) {
      drum(b, x - 4, y - 30, 9, 30, iron)
      b.d(ink, x - 12, y - 5, 25, 5)
      b.d(brass.body, x - 11, y - 4, 23, 4)
      b.d(brass.rim, x - 11, y - 4, 23, 1)
    },
  },
  // A crank for a long screw that goes down through the floor.
  screw: {
    w: 36,
    h: 56,
    hub: 40,
    r: 13,
    word: 'Turn',
    rim: wheel(13, 4),
    voice: 'ratchet',
    paint(b, x, y, it) {
      drum(b, x - 8, y - 30, 17, 30, green)
      b.d('#0a1a26', x - 5, y - 26, 11, 24)
      // The thread behind the glass climbs while it is turned.
      const at = R((it.turned ?? 0) * 14) % 8
      for (let v = -8; v < 26; v += 8) {
        const n = v + 8 - at
        if (n < 1 || n > 21) continue
        b.line('#ed965b', x - 5, y - 26 + n + 3, x + 5, y - 26 + n, 2)
      }
      flange(b, x - 12, y - 33, 25, brass, 6)
      flange(b, x - 12, y - 6, 25, brass, 6)
    },
  },
  // As large as a cartwheel, on a pipe that comes down from the roof.
  tap: {
    w: 60,
    h: 72,
    hub: 46,
    r: 25,
    word: 'Turn',
    rim: wheel(25, 6, green),
    voice: 'wheels',
    paint(b, x, y) {
      drum(b, x - 9, y - 62, 19, 62, iron)
      flange(b, x - 14, y - 8, 29, brass, 8)
      flange(b, x - 14, y - 72, 29, brass, 8)
      lying(b, x - 22, y - 22, 16, 11, iron)
      b.d(ink, x - 28, y - 23, 10, 17)
      b.d(iron.body, x - 27, y - 22, 8, 15)
      b.d(iron.rim, x - 27, y - 22, 1, 15)
    },
  },
}

const spun = {
  touchedBy: { key:true, bobbin:true },
  layer: -1,
  reach: 16,
  always: true,
  start(it) {
    it.at = -9
    it.how = null
    it.turned = 0
  },
  prompt: (it) => it.look.word,
  use(it, w) {
    it.how = work(w, it.land, it.moves)
    it.at = w.time
    if (it.how === 'turns') w.noise(it.look.voice, it.x, it.y - it.look.hub)
    else if (it.how === 'refuses') w.noise('creak', it.x, it.y - it.look.hub)
    else w.noise('clack', it.x, it.y - it.look.hub, { soft: true })
    it.knocked = false
    return it.how === 'turns' ? 'operate' : 'locked'
  },
  step(it, w) {
    const { busy } = houseOf(it.land)
    const age = w.time - it.at
    if (it.how === 'refuses' && age > 0.3 && !it.knocked) {
      it.knocked = true
      w.call('knock', it.x, it.y - it.look.hub, it, 180)
    }
    // It also turns when somebody works its little brother on the Table.
    if (busy?.control === it.moves && busy.flows === null) it.turned = (w.time - busy.at) / gesture
    else if (it.how === 'refuses' && age < 0.7)
      it.turned = age < 0.3 ? (age / 0.3) * 0.25 : 0.25 * Math.max(0, 1 - (age - 0.3) / 0.25)
    else if (it.how === 'waits' && age < 0.25) it.turned = 0.02 * Math.sin(age * 50)
    else it.turned = 0
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    it.look.paint(b, x, y, it)
    const { rim, hub } = it.look
    const turns = it.turned * it.spokes * frames
    const n = ((R(turns) % frames) + frames) % frames
    rim[n](b.ctx, x, y - hub + it.look.r + 3)
  },
}
const spokes = { sluice: 5, screw: 4, tap: 6 }

/** A wheel that moves a mark: `sluice`, `screw` or `tap`. */
export const control = (name, more = {}) => ({
  kind: spun,
  id: name,
  moves: name,
  look: looks[name],
  spokes: spokes[name],
  w: looks[name].w,
  h: looks[name].h,
  ...more,
})

// The plug of the pool hangs on a chain over a brass arm, and she pulls at the other end of it.
const pulled = {
  ...spun,
  prompt: () => 'Pull',
  use(it, w) {
    it.how = work(w, it.land, it.moves)
    it.at = w.time
    it.knocked = false
    w.noise('chain', it.x, it.y - 30)
    return it.how === 'turns' ? 'operate' : 'locked'
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    const drawn = R(18 * Math.sin(Math.min(1, it.turned) * Math.PI))
    const [left, right] = [x - it.reaches, x + 6]
    b.d(ink, x - 4, y - 52, 9, 52)
    b.d(brass.body, x - 3, y - 51, 7, 51)
    b.d(brass.rim, x - 3, y - 51, 1, 51)
    b.d(brass.dark, x + 2, y - 51, 2, 51)
    b.d(ink, x - 10, y - 6, 21, 6)
    b.d(brass.body, x - 9, y - 5, 19, 5)
    b.d(brass.rim, x - 9, y - 5, 19, 1)
    // The arm reaches out over the water.
    b.d(ink, left - 4, y - 56, right - left + 9, 7)
    b.d(brass.light, left - 3, y - 55, right - left + 7, 5)
    b.d(brass.rim, left - 3, y - 55, right - left + 7, 1)
    b.line(ink, x - 3, y - 36, x - 20, y - 50, 4)
    b.line(brass.body, x - 3, y - 35, x - 20, y - 49, 2)
    for (const u of [left, right]) {
      b.disk(ink, u, y - 52, 6)
      b.disk(brass.rim, u, y - 52, 4)
      b.disk(brass.dark, u, y - 52, 2)
    }
    chain(b, right + 4, y - 50, y - 24 + drawn, 0, links)
    b.disk(ink, right + 4, y - 19 + drawn, 6)
    b.disk('#c57351', right + 4, y - 19 + drawn, 5)
    b.disk('#10273a', right + 4, y - 19 + drawn, 2)
    const low = y + it.deep - drawn
    chain(b, left - 4, y - 50, low - 8, 0, links)
    b.d(ink, left - 13, low - 9, 19, 10)
    b.d('#a45658', left - 12, low - 8, 17, 8)
    b.d('#e79a7c', left - 12, low - 8, 17, 2)
    b.d('#6d3945', left - 12, low - 2, 17, 2)
  },
}

/**
 * The chain with the plug of the pool. `reaches` px out over the water, `deep` px down to its bottom.
 * @param {any} [options]
 */
export const plugChain = ({ reaches = 40, deep = 128, ...more } = {}) => ({
  kind: pulled,
  // The plug in the Crypt is the larger one.
  id: 'pool-plug',
  moves: 'plug',
  look: { hub: 40 },
  w: 30,
  h: 56,
  reaches,
  deep,
  ...more,
})
