import { ink, red, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { write } from '../../kit/text/write.js'
import { prints, signs } from '../texts.js'
import { at } from './watch.js'

// 28. The letterbox above the steps takes whatever fits through a letterbox, and a few things that do not. What it
// has swallowed is remembered by its kind: the post office of the city below lays the same on its shelf.
const box = still(26, 40, (b) => {
  const { d } = b
  d(ink, 8, 26, 10, 14)
  d('#4a2f3f', 9, 26, 8, 14)
  d('#8a5262', 9, 26, 2, 14)
  d(ink, 3, 38, 20, 2)
  d(ink, 1, 6, 24, 22)
  d(ink, 3, 3, 20, 4)
  d(ink, 6, 1, 14, 3)
  d('#8c3f4c', 2, 7, 22, 20)
  d(red, 2, 7, 19, 18)
  d('#c8655f', 2, 7, 3, 18)
  d('#c8655f', 5, 4, 14, 2)
  d('#d98a72', 7, 2, 11, 1)
  d(red, 4, 5, 18, 2)
  d('#8c3f4c', 2, 25, 22, 2)
})
const swallow = {
  layer: 1,
  reach: 12,
  sign: { x: 0, y: -46 },
  start: (it) => (it.at = -9),
  prompt: (it, w) => (w.carried && !w.carried.kind.square ? prints.post : null),
  // Otherwise her hands would only set it down.
  first: () => 30,
  use(it, w, h) {
    const load = w.carried
    if (!load || load.kind.square) return
    const list = it.land.kept.posted
    const name = load.what ?? load.name
    if (!list.includes(name)) it.land.kept.posted = [...list, name].slice(-8)
    w.carried = null
    h.carry = false
    // It is somewhere else now. Where it came from there is another one before long.
    load.x = load.homeX
    load.y = load.homeY
    w.begin(load)
    it.at = w.time
    w.noise('gate', it.x, it.y - 20, { soft: true })
    w.noise('great-breath', it.x, it.y - 20, { soft: true })
    done(w, it, { y: it.y - 24 })
    return 'operate'
  },
  paint(it, b, w) {
    const { d } = b
    const age = w.time - it.at
    const gulps = age < 0.5
    const x = Math.round(it.x)
    const y = Math.round(it.y) + (gulps && !w.reduced ? (Math.floor(age * 12) % 2 ? 1 : 0) : 0)
    box(b.ctx, x, y)
    const mouth = gulps ? 8 : 3
    d(ink, x - 8, y - 28, 16, mouth + 2)
    d('#1b1836', x - 7, y - 27, 14, mouth)
    d(peach, x - 8, y - 29, 16)
    // An enamel plate on the post beside it.
    const u = x + 34
    d(ink, u - 1, y - 36, 3, 36)
    d('#8a5262', u, y - 36, 1, 36)
    d(ink, u - 27, y - 46, 55, 29)
    d('#e9dcbf', u - 26, y - 45, 53, 27)
    d(cream, u - 26, y - 45, 53)
    d(red, u - 26, y - 19, 53)
    write(b, signs.letterbox.replaceAll(' ', '\n'), u, y - 42, {
      font: 'small',
      align: 'center',
      color: '#3a2f45',
    })
  },
}
export const postFinds = [{ kind: swallow, id: 'post', x: 800, y: at(800), w: 24, h: 40 }]
