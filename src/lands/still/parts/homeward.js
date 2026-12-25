import { big } from '../../kit/parts/squares/big.js'

// The mountain wants to go home, and can only go the way it came: from the top of the cave, while it is still
// in its hole or just under it. Then she sits down on it, and it takes her along.
const latest = 3

/** The ride home on `mountain`, which is that piece of the tower. */
export function homeward(mountain) {
  const ride = big({ art: 'still' })
  const { kind } = ride
  const ready = (it, w) => {
    const { land } = it
    return !it.trip && !it.done && land.kept.t <= latest && w.hero.ground?.name === mountain.id
  }
  const own = Object.assign(Object.create(kind), {
    start(it, w) {
      kind.start(it, w)
      it.rock = it.land.things.find((one) => one.name === mountain.id)
      it.rock.empty = it.done
    },
    step(it, w, dt) {
      const { rock } = it
      // Until it sets off it is wherever the tower's time has put it.
      if (!it.trip && !it.done) Object.assign(it, { x: rock.x, y: rock.y })
      kind.step(it, w, dt)
      rock.empty = !!it.trip || it.done
    },
    // The piece is what she stands on, also when it is only an empty square.
    box: () => null,
    mark: () => null,
    light: () => null,
    prompt: (it, w) => (ready(it, w) ? kind.prompt(it) : null),
    wants: (it, w) => own.prompt(it, w),
    paint(it, b, w, t) {
      if (it.trip) kind.paint(it, b, w, t)
    },
  })
  return { ...ride, kind: own }
}
