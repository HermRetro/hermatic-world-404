import { sound } from '../../kit/behind/stage.js'

// Somebody draws in the air behind the land, but only while she walks: when she stops the line stops as well and thinks.
// What is finished stays for a moment, shivers from head to tail and swims away.
const R = Math.round
const { sin, min, max, ceil } = Math
const tones = { line: '#9cc4ea', no: '#4f79b4', tip: '#fff3bb' }
const pace = 62
const [ponders, leaves, empty] = [2.5, 13, 5]

/** All dots of an idea in their order; those of a stroke that is taken back are `no`. */
function dotsOf(idea, scale) {
  const dots = []
  for (const { line, no = false } of idea)
    for (let i = 1; i < line.length; i++) {
      const [[x, y], [X, Y]] = [line[i - 1], line[i]].map((one) => one.map((n) => n * scale))
      const long = max(Math.abs(X - x), Math.abs(Y - y), 1)
      for (let n = 0; n < long; n++)
        dots.push({ x: x + ((X - x) * n) / long, y: y + ((Y - y) * n) / long, no })
    }
  return dots
}

/** `ideas` one after the other, `scale` how large, `way` where they go when they are done. */
export const pen = ({ ideas, scale = 2, way = 1, ...rest }) => {
  const all = ideas.map((one) => dotsOf(one, scale))
  return {
    ...rest,
    act: {
      name: 'pen',
      start(it) {
        it.which = 0
        // It was at it before she came.
        it.drawn = all[0].length * 0.3
        it.age = it.away = it.stood = 0
        it.beat = 0
      },
      // Nothing is drawn without motion: it is there, not quite finished, and stays so.
      hold(it) {
        it.drawn = all[it.which].length * 0.8
        it.away = 0
      },
      step(it, w, dt) {
        const dots = all[it.which]
        if (it.drawn < dots.length) {
          const walks = Math.abs(w.hero.vx) > 20 || Math.abs(w.hero.vy) > 20
          it.stood = walks ? 0 : it.stood + dt
          // Left alone for long it goes on a little by itself.
          if (it.near && (walks || it.stood % 6 > ponders + 2)) it.drawn += pace * dt
          const beat = Math.floor(it.drawn / 46)
          if (beat !== it.beat && it.near) sound(it, w, 'pencil', { volume: 0.35 })
          it.beat = beat
          return
        }
        if (!it.away) sound(it, w, 'line-twang', { volume: 0.5 })
        it.away += dt
        if (it.away < leaves + empty) return
        it.away = it.drawn = 0
        it.which = (it.which + 1) % all.length
      },
      paint(it, b, s) {
        const dots = all[it.which]
        const count = min(dots.length, ceil(it.drawn))
        const lives = max(0, it.away - 1.2)
        const gone = it.away / leaves
        if (gone >= 1) return
        const [x, y] = [it.x + way * 2.2 * lives ** 1.7, it.y - 1.1 * lives ** 1.6]
        const wave = min(5, lives * 3)
        // It pales by losing dots, not by fading.
        const thin = gone < 0.55 ? 0 : gone < 0.75 ? 3 : 2
        for (let i = 0; i < count; i++) {
          const dot = dots[i]
          if (thin && i % thin === 0) continue
          if (dot.no && (it.away > 0 || i % 4 === 0 || count > i + 90)) {
            if (it.away || i % 3) continue
          }
          const v = wave ? wave * sin(dot.x * 0.045 * way - it.away * 4.2) : 0
          b.d(dot.no ? tones.no : tones.line, R(x + dot.x), R(y + dot.y + v))
        }
        if (it.away || !count) return
        const tip = dots[count - 1]
        b.d(tones.tip, R(x + tip.x) - 1, R(y + tip.y) - 1, 3, 3)
        s.shine(R(x + tip.x), R(y + tip.y), 14, '#fff3bb', 0.5)
      },
    },
  }
}
