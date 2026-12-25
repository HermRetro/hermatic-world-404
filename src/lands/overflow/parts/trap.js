import { size } from '../../kit/tiles.js'
import { hatch } from '../../kit/parts/gates/hatch.js'

const flaps = hatch()
// So long nobody has been near it when it falls shut again.
const patient = 1.6

const about = (it, h) => Math.abs(h.x - it.x) < it.w / 2 + 20 && h.y > it.y - 70 && h.y < it.y + 120

function open(it, w) {
  it.alone = 0
  w.set(it.land, it.sets, true)
}

/**
 * A trapdoor anybody can open: with a hand from above and from below, or with the head on the way up the rope.
 * It lies on a way she has to walk, so it falls shut behind her.
 * @param {{ sets: string, id?: string, wide?: number, style?: string }} options
 */
export const trap = ({ sets, ...more }) => ({
  ...hatch({ ...more, when: sets }),
  sets,
  kind: {
    ...flaps.kind,
    reach: 22,
    prompt: (it, w) => (w.meets(it) ? null : 'Open'),
    use(it, w) {
      open(it, w)
      return 'operate'
    },
    step(it, w, dt) {
      flaps.kind.step(it, w, dt)
      const h = w.hero
      if (!w.meets(it)) {
        if (h.vy < 0 && h.hold && Math.abs(h.x - it.x) < size && h.y > it.y && h.y < it.y + 40)
          open(it, w)
        return
      }
      it.alone = about(it, h) ? 0 : (it.alone ?? 0) + dt
      if (it.alone > patient) w.set(it.land, it.sets, false)
    },
  },
})
