import { alongOf, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { dashes, great } from './hearing.js'

// Very deep in the dark somebody else strikes a stone: long, short, long. After her third visit it is an
// answer: she strikes a great stone, and three seconds later there is the same voice.
const knocks = [0, 0.7, 1.1, 1.8]
const [pace, far, waits] = [58, 128, 3]
const shades = {
  low: ['#8f62b8', '#41306e'],
  middle: ['#4fb8c9', '#1f5368'],
  high: ['#d88fb8', '#6d3f73'],
}
const pitches = { low: 0, middle: 2, high: 4 }

export const note = ({ answers = false, ...options }) => ({
  act: {
    name: 'note',
    passes: true,
    fade: 0.4,
    lasts: 7,
    start: (it) => (it.voice = 'middle'),
    begin(it, w) {
      it.struck = 0
      it.first = answers ? waits : 0.2
      const heard = answers ? great(w, w.time - 3) : 'middle'
      if (heard) it.voice = heard
      else it.over = true
      // Beside her, and never twice in the same place.
      const n = Math.floor(w.time)
      const side = speck(n, 1, 9) < 0.5 ? -1 : 1
      it.x = alongOf(it, w) * it.layer.rate + side * (70 + 90 * speck(n, 2, 9))
      it.y = (w.hero.y - 44) * it.layer.rate - 20 - 60 * speck(n, 3, 9)
    },
    hold(it, w) {
      strike(it, w)
    },
    step(it, w) {
      strike(it, w)
      if (it.age > it.first + 1.8 + far / pace) it.over = true
    },
    paint(it, b, s) {
      const [light, dim] = shades[it.voice]
      const { d } = b
      const { reduced } = s.w
      const past = it.age - it.first
      if (past < 0) return
      for (const [n, after] of knocks.entries()) {
        const radius = reduced ? (n < 3 ? 30 + 34 * n : 0) : (past - after) * pace
        if (radius <= 2 || radius > far) continue
        dashes(b, radius < far * 0.55 ? light : dim, it.x, it.y, radius, 10, 2, 0.9)
      }
      d(light, it.x - 1, it.y - 1, 3, 3)
      if (past < 2.4) s.shine(it.x, it.y, 26, light, 0.7)
    },
  },
  ...options,
})

function strike(it, w) {
  if (it.over || it.struck >= knocks.length || it.age < it.first + knocks[it.struck]) return
  it.struck++
  sound(it, w, 'crystal', { volume: 0.7, note: pitches[it.voice] })
}
