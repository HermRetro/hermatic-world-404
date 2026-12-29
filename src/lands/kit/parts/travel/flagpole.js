import { ink, plum, violet, peach, cream } from '../../../../art/brush.js'
import { brass, iron } from '../rides/art.js'
import { attend, entry, send } from './car.js'
import { ferryBalloon } from './ferry-balloon.js'
import { opened } from './stops.js'
import { prompts } from '../../../words.js'

const R = Math.round
const [wide, tall] = [28, 18]
const hoist = 1.5
const looking = 0.9

const has = (w) => w.found.has('item:flag')

// SHE: half ink, half cream, a disc of the other tone in each corner and a bar between them. `up` is
// how much of its cloth has been unfolded, `wild` how hard it blows.
function flag(b, x, y, way, w, still) {
  for (let i = 0; i < wide; i++) {
    const wave = still ? 0 : R(1.6 * Math.sin(w.time * 5 - i * 0.32) * (i / wide))
    const u = x + way * (i + 1)
    const [own, other] = i < wide / 2 ? ['#262b4d', cream] : [cream, '#262b4d']
    b.d(ink, u, y - 1 + wave, 1, tall + 2)
    b.d(own, u, y + wave, 1, tall)
    b.d(i < wide / 2 ? violet : '#fffbe6', u, y + wave, 1, 1)
    const d = Math.min(Math.abs(i - 5), Math.abs(i - 22))
    if (d <= 3) b.d(other, u, y + 5 - (d > 2 ? 1 : 3) + wave + 1, 1, d > 2 ? 3 : 7)
    else if (i > 5 && i < 22) b.d(other, u, y + 5 + wave, 1, 2)
  }
  b.d(ink, x + way * (wide + 1), y, 1, tall)
}

const kind = {
  touchedBy: { flag: true },
  net: 'balloon',
  mark: () => 'stop',
  layer: -2,
  reach: 12,
  start(it) {
    it.car = null
    it.known = false
    // How far the flag is up, and since when it flies.
    it.raised = 0
    it.flown = null
    it.wild = 0
  },
  prompt(it, w) {
    if (it.car || it.flown !== null || !has(w)) return null
    return opened(w, entry(it, w)) ? prompts.raiseFlag : null
  },
  wants: (it, w) => kind.prompt(it, w),
  use(it, w) {
    it.flown = 0
    w.noise('rope', it.x, it.y - 20)
    return 'operate'
  },
  step(it, w, dt) {
    attend(it, w)
    it.wild = Math.max(0, it.wild - dt)
    const wants = it.flown !== null
    it.raised = Math.max(0, Math.min(1, it.raised + (wants ? 1 : -1.6) * (dt / hoist)))
    if (!wants) return tap(it, w)
    const before = it.flown
    it.flown += dt
    if (before < hoist && it.flown >= hoist) {
      it.wild = 1
      w.call('flap', it.x, it.y - it.h, it, 200)
    }
    // Up there somebody has to see it first.
    if (!it.car && before < hoist + looking && it.flown >= hoist + looking) send(ferryBalloon, it, w)
    // She takes her flag back as soon as the basket is hers, or once it has gone without her.
    if (it.flown > hoist + looking + 1 && (!it.car || it.car.trip || it.car.mode === 'leaves')) {
      it.flown = null
      w.noise('cloth', it.x, it.y - 20)
    }
  },
  paint(it, b, w) {
    const x = R(it.x)
    const y = R(it.y)
    const top = y - it.h
    // Stones around its foot, brass on its head.
    b.d(ink, x - 7, y - 6, 15, 9)
    b.d(plum, x - 6, y - 5, 13, 7)
    b.d(violet, x - 6, y - 5, 6, 3)
    b.d(peach, x - 6, y - 5, 12, 1)
    b.d(ink, x - 2, top, 5, it.h - 4)
    b.d('#c9b9a8', x - 1, top, 3, it.h - 5)
    b.d(cream, x - 1, top, 1, it.h - 5)
    b.d('#8d7f8f', x + 1, top, 1, it.h - 5)
    b.disk(ink, x, top - 3, 4)
    b.disk(brass.face, x, top - 3, 3)
    b.d(cream, x - 2, top - 5, 2, 1)
    // A cleat for the line, and the slack line itself, which knocks against the pole in the wind.
    const way = it.side ?? 1
    const swing = w.reduced ? 1 : R(1.5 + 1.5 * Math.sin(w.time * 2.3 + it.x))
    const line = (from, to, tone) => {
      for (let v = from; v < to; v++) {
        const u = (v - top) / it.h
        b.d(tone, x - way * R(3 + (it.raised ? 0 : swing) * 4 * u * (1 - u)), v, 1, 1)
      }
    }
    line(top + 2, y - 22, '#d48a59')
    b.d(ink, x - way * 3 - 2, y - 24, 5, 4)
    b.d(iron.light, x - way * 3 - 1, y - 23, 3, 1)
    if (it.raised <= 0) return
    const v = y - 24 - (it.h - 28) * it.raised
    flag(b, x, R(v), way, w, w.reduced)
  },
}

// Now and then the line knocks against the pole. That is how one hears that something is missing here.
function tap(it, w) {
  if (w.ticks % 420 || Math.abs(w.hero.x - it.x) > 300) return
  w.noise('tick', it.x, it.y - it.h / 2)
}

/**
 * A bare flagpole. With `item:flag` she raises her flag on it, and Cal's balloon comes down for her.
 *
 * - `stop` its name in the list of stops (net `balloon`)
 * - `set` where the basket comes down, `[squares right, squares down]` of the foot of the pole
 * - `rope` the balloon stays above and lets only its basket down, for shafts
 * - `up` how high the cloud hangs over the basket, in pixels
 * - `tall` its height in squares, `side` 1 or -1, where the flag blows to
 * - `sets` a signal of its own land that is on for good once she has come here by balloon
 */
export const flagpole = ({ stop, set = [3, 0], tall: high = 5, ...more }) => ({
  kind,
  stop,
  set,
  w: 12,
  h: high * 16,
  ...more,
})
