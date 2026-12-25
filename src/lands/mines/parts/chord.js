import { act } from '../../kit/stance.js'
import { voices } from './voices.js'

// The best echo in the land. Whatever is said on this shelf goes over to the heart, and the heart, which has
// four facets and three voices, says it again with all of them.
const [wait, apart, range] = [2.4, 0.14, 480]
const said = ({ name }) => name === 'shout' || name === 'bell' || name.startsWith('tune:')

const kind = {
  start(it) {
    it.due = []
  },
  prompt: () => 'Shout',
  use(it, w, h) {
    act(h, 'tilt')
    w.call('shout', h.x, h.y - 28, h, range, { sound: 'voice', pitch: 1.4 })
    return 'operate'
  },
  hear(it, w, call) {
    if (it.due.length || !said(call) || Math.hypot(call.x - it.x, call.y - it.y) > 90) return
    it.due = Object.keys(voices).map((voice, n) => ({ voice, at: w.time + wait + n * apart }))
  },
  step(it, w) {
    while (it.due[0] && w.time >= it.due[0].at) {
      const { voice } = it.due.shift()
      const { note, pitch } = voices[voice]
      w.call('echo', it.from.x, it.from.y, it, range, { voice, note, pitch, sound: 'crystal' })
      const colors = { low: '#b48be0', middle: '#7fdbe6', high: '#f3bcd6' }[voice]
      w.puff({
        ...it.from,
        wide: 30,
        tall: 30,
        count: 8,
        spread: 40,
        life: 1.2,
        glow: true,
        colors: [colors],
      })
    }
  },
}

/** `from` where the answer comes from, in the world. */
export const chord = (options) => ({ kind, w: 70, h: 30, free: true, ...options })
