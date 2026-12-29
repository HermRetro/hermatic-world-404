import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { belonging } from '../look/belongings.js'
import { bucket } from '../parts/bucket.js'
import { doorbell } from '../parts/doorbell.js'
import { find } from '../parts/find.js'
import { open, passing } from '../parts/passing.js'
import { between, letters, ren } from '../ren.js'
import { people } from '../texts.js'

// There is a front door in the underside of Ren's shelf, and he has been standing on it for years. He looks to the
// left and to the right, knocks on his own helmet, and only then on the thought that it might be below him.
const land = { at: [1200, 2564] }
const says = people.ren
// Whoever rings and goes away has not rung.
const patience = 45

function answers(w, it) {
  const { state } = it.land
  if (w.on(it.land, 'door')) return
  const man = find(it, 'ren')
  const [rings, since] = [state.rings ?? 0, w.time - (it.last ?? -99)]
  // Each time he has to have thought about the last one.
  if (rings && since < 1) return
  it.last = w.time
  if (!rings) {
    state.rings = 1
    man.telling = null
    man.glance = 0
    it.looks = 0
    w.say(says.firstRing, man)
  } else if (rings === 1) {
    state.rings = 2
    it.knocks = 0
  } else if (Math.abs(man.x - it.rug) < 26) {
    const door = find(it, 'passing')
    door.stood = man.y
    // Unheard by anybody but her: the bolt.
    w.noise('clank', door.x, door.y)
    done(w, it, { x: door.x, y: door.y - 20, sets: 'door' })
    open(door, w)
    state.rings = 0
  }
}

// What he does about it, between one ring and the next.
const doubts = {
  always: true,
  step(it, w, dt) {
    const bell = (it.bell ??= find(it, 'doorbell'))
    const man = (it.man ??= find(it, 'ren'))
    const { state } = it.land
    if (!state.rings) return
    const ready = w.time - bell.last >= 1 && (state.rings === 1 || Math.abs(man.x - bell.rug) < 26)
    state.listens = ready ? state.rings : state.rings - 1
    if (w.time - bell.last > patience) return void (state.rings = 0)
    if (bell.looks !== undefined && (bell.looks += dt) < 3.2 && !man.walking)
      man.dir = Math.floor(bell.looks / 0.8) % 2 ? 1 : -1
    if (bell.knocks === undefined) return
    const before = bell.knocks
    bell.knocks += dt
    man.heed = [man.x, man.y - 200, w.time + 0.5]
    for (const beat of [0.5, 0.85])
      if (before < beat && bell.knocks >= beat) {
        w.call('knock', man.x, man.y - 34, man, 200)
        w.puff({ x: man.x + 9 * man.dir, y: man.y - 38, vy: -20, spread: 30, count: 3, life: 0.4 })
      }
    if (bell.knocks > 2) bell.knocks = undefined
  },
}

// His third bucket comes with him. A load is either there or not, so it is set down when he moves in.
const third = {
  id: 'bucket-ren-place',
  x: land.at[0] + 21.5 * 16,
  y: land.at[1] + 43 * 16,
  kind: {
    always: true,
    step(it, w) {
      if (it.brought || !w.on(it.land, 'door') || it.land.state.ren) return
      it.brought = w.add(it.land, { ...bucket({ id: 'bucket-ren' }), x: it.x, y: it.y })
    },
  },
}

export const door = [
  doorbell({ land, col: 27.7, row: 17, answers, rug: land.at[0] + 26.5 * 16 + 8 }),
  passing({
    land,
    col: 25,
    row: 14,
    pond: { col: 26, top: 30, middle: 32 },
    says: () => says.passing,
  }),
  { id: 'doubts', kind: doubts, x: land.at[0] + 26 * 16, y: land.at[1] + 14 * 16 },
  at(28, 13, ren),
  { ...between, x: land.at[0] + 27 * 16, y: land.at[1] + 32 * 16, layer: 5 },
  at(33, 13, letters.shelf),
  at(28, 42, letters.isle),

  // On the shelf, and later around the fire.
  at(30, 13, belonging('kettle', { when: '!door', dx: -2 })),
  at(35, 13, belonging('stool', { when: '!door' })),
  at(31, 13, belonging('plant', { when: '!door', dx: 14 })),
  at(26, 42, belonging('kettle', { when: 'door' })),
  at(27, 42, belonging('stool', { when: 'door', layer: -1 })),
  at(29, 42, belonging('plant', { when: 'door' })),
  third,
]
