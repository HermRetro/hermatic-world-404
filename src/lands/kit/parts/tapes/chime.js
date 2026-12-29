import { ink, peach, cream } from '../../../../art/brush.js'
import { renamed } from '../../renamed.js'
import { prompts } from '../../../words.js'

const R = Math.round

// A bell on its own post with a roof over it.
function post(b, x, y, swing) {
  const { d, disk } = b
  d(ink, x - 13, y - 44, 4, 44)
  d('#8d5f6b', x - 12, y - 43, 1, 43)
  d(ink, x - 16, y - 3, 10, 3)
  d(ink, x - 14, y - 46, 26, 4)
  d('#9f514b', x - 13, y - 45, 24, 2)
  d(peach, x - 13, y - 45, 24, 1)
  const u = x + 2 + swing
  d(ink, x + 1, y - 42, 2, 5)
  for (let i = 0; i < 13; i++) {
    const half = R(3 + 5 * (i / 12) ** 2)
    d(ink, u - half - 1, y - 38 + i, 2 * half + 2)
    d('#c98446', u - half, y - 38 + i, 2 * half)
    d('#ffcc87', u - half, y - 38 + i, Math.max(1, half - 1))
  }
  d(ink, u - 9, y - 25, 18, 1)
  disk(ink, u - swing * 2, y - 23, 2, 2)
}

// A flat disc in a frame, for the large ones.
function gong(b, x, y, swing) {
  const { d, disk } = b
  for (const side of [-1, 1]) {
    d(ink, x + side * 19 - 2, y - 44, 4, 44)
    d('#7c4050', x + side * 19 - 1, y - 43, 1, 43)
    d(ink, x + side * 19 - 5, y - 3, 10, 3)
  }
  d(ink, x - 22, y - 47, 44, 5)
  d('#9f514b', x - 21, y - 46, 42, 3)
  d(peach, x - 21, y - 46, 42, 1)
  for (const side of [-1, 1]) d('#c5b6b1', x + side * 7 + swing, y - 42, 1, 7)
  disk(ink, x + swing, y - 23, 14)
  disk('#a5643c', x + swing, y - 23, 13)
  disk('#c98446', x + swing - 1, y - 24, 11)
  disk('#a5643c', x + swing, y - 23, 5)
  disk('#ffcc87', x + swing - 1, y - 24, 3)
}

// A bent steel rod on a cord, small and clear.
function triangle(b, x, y, swing) {
  const { d, line } = b
  d(ink, x - 11, y - 34, 3, 34)
  d(ink, x - 14, y - 2, 9, 2)
  d(ink, x - 11, y - 36, 16, 3)
  d('#8d5f6b', x - 10, y - 35, 14, 1)
  const u = x + 2 + swing
  d('#c5b6b1', x + 2, y - 33, 1, 4)
  for (const [color, w] of [
    [ink, 3],
    ['#c5b6b1', 1],
  ]) {
    line(color, u, y - 29, u - 8, y - 15, w)
    line(color, u, y - 29, u + 8, y - 15, w)
    line(color, u - 8, y - 15, u + 5, y - 15, w)
  }
  d(cream, u, y - 29, 1, 2)
}

const forms = {
  bell: { w: 26, h: 44, up: 32, paint: post, sound: 'bell' },
  gong: { w: 44, h: 46, up: 24, paint: gong, sound: 'gong' },
  triangle: { w: 24, h: 36, up: 20, paint: triangle, sound: 'triangle' },
}

/**
 * A bell to strike, by hand or with whatever she throws at it. All of them call out `bell`.
 *
 * chime({ note: 2 })
 * chime({ look: 'gong', range: 700, sets: 'called', seconds: 6 })
 *
 * - `look`   `bell`, `gong` or `triangle`
 * - `note`   0 the lowest of five; it shows at that height
 * - `range`  how far it is heard, 260 unless there is a reason
 * - `sets`   a signal that is on for so many `seconds` after each stroke
 * - `heed`   what else rings it by itself: names of calls, such as `['bell']` for one that answers others
 */
export function chime({
  look = 'bell',
  note = 0,
  range = 260,
  sets = null,
  seconds = 2,
  heed = [],
  ...rest
} = {}) {
  renamed('chime', rest, { form: 'look', stay: 'seconds' })
  const { w, h } = forms[look]
  return { kind: ringing, look, note, range, sets, seconds, heed, w, h, ...rest }
}

const deaf = 0.6

function strike(it, w, after = null) {
  if (w.time - it.rang < deaf) return
  it.rang = w.time
  const { up, sound } = forms[it.look]
  // The marks stand over the letter that says how to ring it.
  w.play(it, it.note, { sound, up, over: it.h - up + 34, range: it.range, after })
  if (it.sets) w.set(it.land, it.sets, true)
}

const ringing = {
  touchedBy: { bobbin: true, key: true, fork: true },
  runsOn: true,
  layer: -1,
  reach: 8,
  start(it) {
    it.rang = -9
  },
  prompt: () => prompts.ring,
  use(it, w) {
    strike(it, w)
    return 'operate'
  },
  hear(it, w, call) {
    if (it.heed.includes(call.name)) strike(it, w, call)
  },
  step(it, w) {
    if (it.sets && w.time - it.rang > it.seconds && w.on(it.land, it.sets))
      w.set(it.land, it.sets, false)
    if (it.absent) return
    const top = it.y - it.h
    for (const o of w.awake)
      if (o.kind.box && o !== w.carried && Math.hypot(o.vx ?? 0, o.vy ?? 0) > 90)
        if (Math.abs(o.x - it.x) < (o.w + it.w) / 2 - 4 && o.y > top && o.y - o.h < it.y - 10)
          strike(it, w)
  },
  paint(it, b, w) {
    const age = w.time - it.rang
    const swing = w.reduced || age > 1.4 ? 0 : R(3 * Math.sin(age * 15) * (1 - age / 1.4))
    forms[it.look].paint(b, R(it.x), R(it.y), swing)
  },
}
