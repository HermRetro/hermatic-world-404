import { ink } from '../../../art/brush.js'
import { channelOf, sweep } from '../channels.js'
import { beats, word } from './glass.js'

// The set in First Snow feeds four tracks of a buried receiver. A station
// registers when the last scan line reaches it. The whole drum then plays
// the same intervals as the glass, once. Changing stations replays it.
const kind = {
  layer: -4,
  start(it) {
    it.heard = new Set()
    it.last = null
    it.began = -Infinity
    it.next = beats.length
  },
  step(it, w) {
    const { state } = it.land
    const near = Math.abs(w.hero.x - it.x) < 136 && Math.abs(w.hero.y - it.y) < 125
    if (w.hero.old || !near) {
      it.next = beats.length
      return
    }
    const n = channelOf(state)
    if (w.time - state.turned >= sweep && it.last !== n) {
      it.last = n
      if (n <= 4) it.heard.add(n)
      if (it.heard.size === 4) {
        state.decoded = true
        it.began = w.time + 0.42
        it.next = 0
      }
    }
    if (it.next < beats.length && w.time >= it.began + beats[it.next].when) {
      w.noise('knock-back', it.x, it.y - 18, { volume: 0.48 })
      it.next++
    }
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [it.x, it.y - 28]
    d(ink, x - 5, y - 68, 10, 60)
    for (const dx of [-3, 2]) d('#8993b7', x + dx, y - 68, 2, 60)
    d(ink, x - 44, y - 14, 88, 35)
    d('#605878', x - 42, y - 12, 84, 31)
    d(ink, x - 39, y - 10, 78, 19)
    for (let i = 0; i < 4; i++) {
      const u = x - 26 + 15 * i
      d(ink, u, y + 12, 8, 4)
      if (it.heard.has(i + 1)) d('#fff3bb', u + 1, y + 13, 6, 2)
    }
    if (!it.land.state.decoded) return
    for (const [n, { group, i, when }] of beats.entries()) {
      const u = x - 26 + 26 * group + 8 * (i - (word[group] - 1) / 2)
      const passed = w.time - it.began - when
      const lit = it.next > n && passed < 0.33
      disk(lit ? '#fff3bb' : '#b9c6ec', u, y - 1, 3)
      if (!lit) disk(ink, u, y - 1, 2)
    }
  },
}

export const grains = (options) => ({ kind, w: 88, h: 96, dx: 8, free: true, era: 'now', ...options })
