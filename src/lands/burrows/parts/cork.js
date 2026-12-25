import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

const draw = ({ d }, w, h) => {
  d(ink, 0, 1, w, h - 2)
  d(ink, 1, 0, w - 2, h)
  d('#a65d4a', 1, 1, w - 2, h - 2)
  d('#d08a5c', 1, 1, w - 3, h - 5)
  d('#ffcc87', 2, 1, w - 5, 1)
  for (const [u, v] of [[4, 4], [9, 6], [12, 3], [6, 8]]) d('#7b4442', u, v, 2, 1) // prettier-ignore
}

/** The cork of the ear root as it flies. Afterwards it lies about, and she may have it. */
const cork = (more) =>
  load({ name: 'cork', w: 16, h: 11, weight: 0.4, floats: true, paint: draw, ...more })

const kind = {
  start(it, w) {
    it.out = w.meets(it)
  },
  step(it, w) {
    if (it.out || !w.meets(it)) return
    it.out = true
    const one = w.add(it.land, { ...cork({ id: 'cork' }), x: it.x, y: it.y - 14 })
    Object.assign(one, { vx: 330, vy: -150, loose: 1 })
    w.call('pop', it.x, it.y - 14, it, 300)
    w.puff({ x: it.x, y: it.y - 14, vx: 120, spread: 70, count: 16, life: 0.8, colors: ['#d08a5c', '#fff3bb', '#c9d7e8'] }) // prettier-ignore
    const who = it.land.things.find((one) => one.name === it.who)
    if (who) w.say(it.says, who)
  },
}

/** Lets the cork fly out of a mouth as soon as a signal is on, and `who` sits beside it says something. */
export const flying = ({ when, who, says, ...more }) => ({
  kind,
  when,
  who,
  says,
  w: 16,
  h: 28,
  ...more,
})
