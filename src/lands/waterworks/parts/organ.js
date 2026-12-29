import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { brass } from '../pieces/metal.js'
import { puffs, right, verses } from '../verses.js'

// The bellows of the organ, its four pipes of glass and its four stops. The case behind them is a picture
// (pieces/nave.js). She treads the bellows once, and each room has its say.
const R = Math.round
const pipes = [-18, -8, 2, 12]
const stops = [-17, -11, 9, 15]
const lamps = [-15, -5, 5, 15]
// Seconds: the bellows, one pipe after the other, one puff after the other, the answer.
const breath = 0.6
const each = 1.15
const puff = 0.3
const verdict = breath + 4 * each + 0.2
const whole = verdict + 3.4

const reached = (it, w) => verses.findIndex((_, n) => !w.on(it.land, 'verse-' + (n + 1)))
const mouth = (it, i) => [it.x + pipes[i] + 3, it.y - 67]

function sound(it, w, i, note) {
  const [x, y] = mouth(it, i)
  w.play(it, note, { name: 'organ-pipe', sound: 'organ', aside: pipes[i] + 3, up: 74, range: 420 })
  const white = ['#d8f4ff', '#a5f3ee', '#7fd0cf']
  w.puff({ x, y, vy: -46 - note * 14, spread: 7, wide: 2, count: 7, life: 1.3, gravity: -14, drag: 1.2, size: 3, colors: white }) // prettier-ignore
}

function cough(it, w, i) {
  const [x, y] = mouth(it, i)
  w.noise('cough', x, y, { soft: true })
  w.puff({ x, y, vy: -14, spread: 14, wide: 3, count: 5, life: 0.8, gravity: 70, size: 2, colors: ['#76607a', '#555073'] }) // prettier-ignore
}

function hiccup(it, w, i) {
  const [x, y] = mouth(it, i)
  w.call('hiccup', x, y, it, 200)
  w.puff({ x, y, vy: -20, count: 2, life: 0.6, size: 2, colors: ['#ffcc87'] })
}

function answer(it, w) {
  const { round, land } = it
  const hits = round.right.filter(Boolean).length
  round.hits = hits
  it.heard=round.right
  if (hits < 4) return void w.noise('clack', it.x, it.y - 30, { soft: true })
  w.set(land, 'verse-' + (round.verse + 1), true, true)
  it.out[round.verse] = w.time
  w.call('clank', it.x + stops[round.verse], it.y - 31, it, 200)
  for (const n of [0, 2, 4]) w.noise('organ', it.x, it.y - 60, { note: n, duration: 2.2 })
  if (round.verse < 3) {
    w.event ??= 'operate'
    return
  }
  done(w, it, { y: it.y - 60 })
  it.sung = w.time
}

const kind = {
  touchedBy:{
    umbrella:true,
    fork(it,w) {
      // Resonance picks out which pipes still agree with the last attempt.
      if(!it.heard) return 'locked'
      it.listen=w.time+4
      return 'operate'
    },
  },
  layer: -4,
  reach: 8,
  mark: (it, w) => (w.kept(it) ? null : 'left'),
  start(it, w) {
    it.round = null
    it.sung = it.heard = null
    it.listen = -1
    it.tread = -9
    // When each stop was pulled out while she was here.
    it.out = verses.map(() => null)
  },
  prompt: (it) => (it.round ? null : 'Tread'),
  use(it, w) {
    it.listen = -1
    it.tread = w.time
    w.noise('great-breath', it.x, it.y - 20)
    // While water runs there is not enough wind for a note.
    if (it.land.state.moving || it.land.state.crossing) {
      w.noise('steam', it.x, it.y - 40, { soft: true })
      return 'locked'
    }
    const verse = reached(it, w)
    const blown = puffs(it.land.kept, verse)
    it.round = { at: w.time, verse, blown, right: right(blown, verse), given: [0, 0, 0, 0], hits: null }
    return 'operate'
  },
  step(it, w) {
    if (it.sung && w.time - it.sung > 2) {
      it.sung = null
      w.call('tune:tide', it.x, it.y - 60, it, 1400)
    }
    const { round } = it
    if (!round) return
    const age = w.time - round.at
    for (let i = 0; i < 4; i++) {
      const since = age - breath - i * each
      const wanted = round.blown[i]
      if (since < 0) break
      if (!wanted && !round.given[i]) {
        round.given[i] = 1
        cough(it, w, i)
      }
      const short = round.verse === 3 && i === 3 && it.land.kept.newt !== 't' && it.land.kept.t > 0
      const n = round.given[i]
      if (wanted && n < wanted && since >= n * puff) {
        round.given[i]++
        sound(it, w, i, wanted)
      } else if (short && n === wanted && since >= n * puff + 0.2) {
        round.given[i]++
        hiccup(it, w, i)
      }
    }
    if (round.hits === null && age > verdict) {
      if (round.verse < 0) round.hits = 0
      else answer(it, w)
    }
    if (age > whole) it.round = null
  },
  paint(it, b, w) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    const { round } = it
    const age = round ? w.time - round.at : 0
    // How high each pipe is full of light while it sounds.
    for (const [i, u] of pipes.entries()) {
      const since = age - breath - i * each
      const level = round && since > 0 && since < 3.4 ? round.blown[i] : 0
      const high = R(level * 7.5 * Math.min(1, since * 4))
      if (high > 0) {
        d('#7fd0cf', x + u + 1, y - 42 - high, 4, high)
        d('#d8f4ff', x + u + 1, y - 42 - high, 4, 2)
        d('#ffcc87', x + u, y - 44, 6, 2)
        emit(b.ctx, x + u + 3, y - 48, 30, '#7fd0cf', 0.5)
      }
    }
    // Four little lamps on the cornice say how many of them were right, not which.
    for (const [i, u] of lamps.entries()) {
      const on = w.kept(it) || (it.heard && w.time<it.listen ? it.heard[i] : round?.hits > i)
      d(ink, x + u - 3, y - 83, 6, 7)
      d(brass.dark, x + u - 2, y - 78, 4, 2)
      d(on ? '#fff3bb' : '#23646f', x + u - 2, y - 82, 4, 4)
      if (on) emit(b.ctx, x + u, y - 80, 26, '#ffcc87', 0.7)
    }
    // A stop for each verse. What has been sung stays out.
    for (const [i, u] of stops.entries()) {
      const at = it.out[i] ?? (w.on(it.land, 'verse-' + (i + 1)) ? -9 : null)
      const out = at === null ? 0 : w.reduced ? 1 : Math.min(1, (w.time - at) * 5)
      disk(ink, x + u, y - 31, 3)
      if (out > 0) {
        d(ink, x + u - 2, y - 31, 5, 3 + 7 * out)
        d('#cfeadb', x + u - 1, y - 31, 3, 2 + 7 * out)
        disk(ink, x + u, y - 28 + 8 * out, 4)
        disk('#ffcc87', x + u, y - 28 + 8 * out, 3)
        d('#fff3bb', x + u - 1, y - 30 + 8 * out, 2, 1)
      } else disk(brass.light, x + u, y - 31, 2)
    }
    // The treadle goes down under her foot and comes up again.
    const down = Math.max(0, 1 - (w.time - it.tread) / 0.8)
    d(ink, x - 14, y - 7 + R(3 * down), 28, 4)
    d(brass.rim, x - 13, y - 6 + R(3 * down), 26, 1)
    d(brass.light, x - 13, y - 5 + R(3 * down), 26, 1)
  },
}

/** Its square is on the loft under the middle of the case. Each verse stays as `verse-1` to `verse-4`. */
export const bellows = (more = {}) => ({ kind, w: 20, h: 100, reach: 8, ...more })
