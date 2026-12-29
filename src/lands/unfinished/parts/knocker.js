import { ring } from '../../kit/ring.js'

// A door that is only drawn. She knocks and nothing is to be heard, for it is paper. A moment later somebody knocks back
// from the other side, just as politely and just as quietly.
const pale = '#a9cdf0'
const beats = [0, 0.32]
const answers = 1.3

const kind = {
  reach: 6,
  touchedBy: { fork: true },
  start: (it) => (it.at = -9),
  first: () => -20,
  prompt: (it, w) => (w.time - it.at < answers + 1 ? null : 'Knock'),
  wants: () => null,
  use(it, w) {
    it.at = w.time
    it.told = 0
    return 'operate'
  },
  step(it, w) {
    if (it.at < 0 || it.told >= 4) return
    const n = it.told
    if (w.time - it.at < beats[n % 2] + (n > 1 ? answers : 0)) return
    it.told++
    const mine = n < 2
    ring(w, it.land, it.x + (mine ? -3 : 4), it.y - (mine ? 22 : 24), {
      from: 1,
      to: mine ? 7 : 9,
      lasts: 0.7,
      color: mine ? '#dfeeff' : pale,
    })
  },
}
export const knocker = (options = {}) => ({ kind, w: 14, h: 30, ...options })
