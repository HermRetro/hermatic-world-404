import { hatch } from '../../kit/parts/gates/hatch.js'

const flaps = hatch()

/**
 * A trapdoor anybody can open, from above and from below. Then it stays open.
 * @param {{ sets: string, id?: string, wide?: number, style?: string }} options
 */
export const trap = ({ sets, ...more }) => ({
  ...hatch({ ...more, when: sets }),
  sets,
  kind: {
    ...flaps.kind,
    returns: false,
    reach: 22,
    prompt: (it, w) => (w.meets(it) ? null : 'Open'),
    use(it, w) {
      w.set(it.land, it.sets, true, true)
      return 'operate'
    },
  },
})
