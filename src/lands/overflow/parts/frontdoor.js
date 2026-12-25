import { prompts } from '../../words.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'

// A red front door without a house. It opens, it shuts, there is a mat before it, and once on every visit
// somebody knocks from the other side. There is no other side.
const R = Math.round
const ink = '#0e1530'
const [body, light, shade] = ['#9f514b', '#ff8a66', '#694459']
const [wide, tall] = [28, 50]
const swinging = 0.45
// So long after she has shut it.
const patience = 14

const kind = {
  layer: -1,
  reach: 18,
  start(it) {
    it.open = false
    it.turned = -9
    it.shut = null
    it.knocked = false
    it.drop ??= 0
  },
  prompt: (it) => (it.drop ? null : it.open ? prompts.close : prompts.open),
  use(it, w) {
    it.open = !it.open
    it.turned = w.time
    it.shut = it.open ? null : w.time
    w.noise(it.open ? 'hinge' : 'door', it.x, it.y - 24)
    return 'operate'
  },
  step(it, w) {
    if (it.knocked || it.shut === null || it.drop || w.time < it.shut + patience) return
    const near = Math.abs(w.hero.x - it.x) < 260 && Math.abs(w.hero.y - it.y) < 160
    if (!near) return
    it.knocked = true
    it.rattles = w.time
    w.call('knock', it.x, it.y - 26, it, 200)
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y - it.drop)]
    const age = (w.time - it.turned) / swinging
    const far = w.reduced || age > 1 ? 1 : Math.max(0, age)
    const open = it.open ? far : 1 - far
    const shake = w.time - (it.rattles ?? -9) < 0.5 && !w.reduced ? R(Math.sin(w.time * 60)) : 0
    if (!it.drop) mat(b, x, y)
    // The frame, and what one sees through it: a hall with a lamp on, and somebody's coat.
    d(ink, x - wide / 2 - 3, y - tall - 3, wide + 6, tall + 3)
    d('#e4d9c4', x - wide / 2 - 2, y - tall - 2, wide + 4, tall + 2)
    d('#a9a2c0', x + wide / 2 + 1, y - tall - 2, 1, tall + 2)
    d(ink, x - wide / 2, y - tall, wide, tall)
    if (open > 0.05) hall(b, x, y)
    const leaf = Math.max(4, R(wide * (1 - open * 0.84)))
    const left = x - wide / 2 + shake
    d(ink, left, y - tall, leaf + 1, tall)
    d(body, left, y - tall + 1, leaf, tall - 1)
    d(light, left, y - tall + 1, leaf, 1)
    d(light, left, y - tall + 1, 1, tall - 1)
    if (leaf > 12) {
      for (const v of [6, 28]) {
        d(shade, left + 4, y - tall + v, leaf - 8, 15)
        d(light, left + 4, y - tall + v + 14, leaf - 8, 1)
      }
      d('#ffcc87', left + leaf - 6, y - tall + 25, 3, 3)
      d('#fff3bb', left + leaf - 6, y - tall + 25, 1, 1)
      d('#ffcc87', left + (leaf >> 1) - 1, y - tall + 13, 3, 4)
    }
  },
}

function hall({ d }, x, y) {
  const [left, top] = [x - wide / 2, y - tall]
  d('#5b3f58', left, top, wide, tall)
  d('#6d4a60', left, top, wide, 30)
  d('#8a5c5f', left, y - 9, wide, 9)
  d('#c9a08a', left, y - 10, wide, 1)
  d('#ffcc87', left + 17, top + 7, 7, 5)
  d('#fff3bb', left + 18, top + 12, 5, 2)
  d(ink, left + 20, top, 1, 7)
  d('#4f7fd0', left + 11, top + 18, 7, 17)
  d('#7ea6e6', left + 11, top + 18, 1, 17)
  d('#ffcc87', left + 8, top + 16, 14, 1)
}

function mat(b, x, y) {
  b.d(ink, x - 17, y - 1, 34, 10)
  b.d('#c9a08a', x - 16, y, 32, 8)
  b.d('#ffcc87', x - 16, y, 32, 1)
  write(b, signs.heapDoormat, x, y + 2, { font: 'small', color: '#694459', align: 'center' })
}

/** Stands where it has come down. `drop` is how far above that it still is. */
export const frontDoor = (more = {}) => ({ kind, w: wide + 4, h: tall, ...more })
