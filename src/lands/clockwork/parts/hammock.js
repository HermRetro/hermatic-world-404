import { still } from '../../kit/paint/decor.js'

// Between the two weights of the great clock somebody has slung a hammock. It carries her, sinks a little when she
// lands in it, and swings as long as she sits.
const R = Math.round
const ink = '#17101c'
const half = 26

const stand = still(76, 92, ({ d, line }) => {
  for (const [x, way] of [[6, 1], [67, -1]]) {
    d(ink, x - 1, 6, 5, 86)
    d('#9f514b', x, 6, 3, 86)
    d('#ed965b', x, 6, 1, 86)
    line(ink, x + 1, 78, x + 1 + way * 9, 90, 3)
    d('#605878', x - 1, 10, 5, 3)
  }
}) // prettier-ignore

const kind = {
  layer: 0,
  grip: 1,
  steps: 'grass',
  start(it) {
    it.sag = it.speed = it.push = 0
  },
  box(it) {
    const y = R(it.y) - 16 + R(it.sag)
    return { left: it.x - half + 6, right: it.x + half - 6, top: y, bottom: y + 5, ledge: true }
  },
  step(it, w, dt) {
    const on = w.hero.ground === it
    if (on && !it.on) {
      it.speed += 40
      w.noise('rope', it.x, it.y - 16)
    }
    it.on = on
    it.speed += ((on ? 4 : 0) - it.sag) * 90 * dt - it.speed * 5 * dt
    it.sag += it.speed * dt
    if (on && w.hero.sit > 0.6 && w.ticks % 240 === 0) w.noise('creak', it.x, it.y, { volume: 0.3 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // It hangs three squares over the floor on which its posts stand.
    stand(b.ctx, x, y + 48)
    const lazy = it.on && w.hero.sit > 0.6 && !w.reduced ? R(1.5 * Math.sin(w.time * Math.PI)) : 0
    const deep = it.sag + 14
    for (let u = -half; u <= half; u++) {
      const v = R(y - 30 + deep * (1 - (u / half) ** 2)) + lazy
      b.d(ink, x + u, v - 1, 1, 7)
      b.d(Math.floor((u + half) / 5) % 2 ? '#2f6d63' : '#f2e3c4', x + u, v, 1, 5)
      b.d('#fff3bb', x + u, v, 1, 1)
      if (u % 6 === 0) b.d('#c57351', x + u, v + 6, 1, 3)
    }
    b.line(ink, x - 31, y - 34, x - half, y - 30 + lazy, 2)
    b.line(ink, x + 31, y - 34, x + half, y - 30 + lazy, 2)
    // A pillow with the print of a round hat.
    b.d(ink, x + 13, y - 27 + lazy, 11, 7)
    b.d('#cfd6e0', x + 14, y - 26 + lazy, 9, 5)
    b.d('#8fb0d8', x + 14, y - 23 + lazy, 9, 1)
  },
}

export const hammock = (options) => ({ kind, w: 70, h: 40, free: true, ...options })
