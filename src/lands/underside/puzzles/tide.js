import { at } from '../../kit/place.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { square } from '../../kit/parts/squares/square.js'
import { tides } from '../parts/tides.js'

// High water. A cave in the stack stands four squares over the night water, and she reaches two. The water comes to
// whoever asks it with its own tune, and to whoever has raised the moon.
const cave = {
  left: 1200 + 131 * 16,
  right: 1200 + 138 * 16,
  top: 2564 + 44 * 16,
  bottom: 2564 + 49 * 16,
}
const inCave = ({ hero: h }) =>
  h.x > cave.left && h.x < cave.right && h.y > cave.top && h.y < cave.bottom

// Once the shell is singing, a fork can take up the last note. It
// buys a swimmer another crossing. At low water it just asks the question.
function sustain(it, w) {
  if (!it.goal) return it.kind.use(it, w)
  if (it.open < 1 || it.echo) return 'locked'
  it.echo = true
  it.left += 7
  it.land.state.echo = w.time + 2
  w.call('chime', it.x, it.y - it.h, it, 240)
  return 'operate'
}

const shell = listener({
  id: 'shell',
  tune: 'tide',
  look: 'shell',
  sets: 'called',
  keep: false,
  seconds: 14,
  touchedBy: { fork: sustain },
})

const ear = {
  ...shell.kind,
  acceptsTool: (it, w) => it.goal ? it.open === 1 && !it.echo : !!shell.kind.prompt(it, w),
  step(it, w, dt) {
    shell.kind.step(it, w, dt)
    if (!it.goal) it.echo = false
  },
}

export const tide = [
  at(124, 50, { ...shell, kind: ear }),
  tides({ water: 'night', when: 'called', sets: 'tide', x: 1200 + 124 * 16, y: 2564 + 50 * 16 }),
  // From the rock outside it hears her sit, and does not come: she has to come to it.
  at(135, 47, square({ art: 'underside-2', trust: (w) => inCave(w), roam: 20 })),
]
