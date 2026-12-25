import { once } from '../../kit/behind/marks.js'
import { thing } from '../look/things.js'

// Small things on their way down, for as long as anybody can think. They turn while they fall, each at its own
// pace, and all of them take notice of two things: of somebody on the cushion of shelf a, and of the ring of
// lamps when it has gone round once.
const R = Math.round
const turns = 24
const mod = (a, b) => ((a % b) + b) % b
// They come round again after so many pixels, always out of sight.
const [across, down] = [1280, 780]
// With reduced motion they hang still and are somewhere else after so many seconds.
const pause = 20

const drawn = new Map()
/** One of the things in one of its positions, painted when somebody first sees it so. */
function posed(name, size, tones, n) {
  const key = [name, size, tones[0], n].join()
  let pose = drawn.get(key)
  if (!pose) {
    const room = Math.ceil(size * 1.6)
    pose = once(room, room, (b) =>
      thing(b, name, { x: room / 2, y: room / 2, size, turn: n / turns, tones }),
    )
    drawn.set(key, pose)
  }
  return pose()
}

/** How fast things fall now: 1 as always, 0 while they stand in the air. */
export function paceOf(land, w) {
  const h = w.hero
  const [c, r] = [(h.x - land.left) / 16, (h.y - land.top) / 16]
  const seated = h.sit > 1 && c > 80 && c < 94 && r > 15 && r < 18
  return w.time < (land.state.held ?? 0) ? 0 : seated ? 0.22 : 1
}

/**
 * `things` are `[name, how large, how many pixels a second, turns a minute]`; `tones` the colours they take
 * turns with. They belong to no place: they come down wherever the sky is open.
 */
export function drift({ things, tones, ...rest }) {
  return {
    act: {
      name: 'drift',
      start: (it) => (it.fallen = it.pace = 0),
      hold(it, w) {
        it.fallen = Math.floor(w.time / pause) * 7
      },
      step(it, w, dt) {
        const goal = paceOf(it.land, w)
        // They stop at once and set off slowly.
        it.pace = goal < it.pace ? goal : Math.min(goal, it.pace + dt * 0.8)
        it.fallen += it.pace * dt
      },
      paint(it, { ctx }, s) {
        for (const [n, [name, size, pace, spin]] of things.entries()) {
          const x = s.left - 80 + mod(n * across * 0.382 + 90 - s.left, across)
          const y = s.top - 100 + mod(n * down * 0.618 + it.fallen * pace - s.top, down)
          if (x > s.right + 60 || y > s.bottom + 60) continue
          const turn = mod(R(turns * (n * 0.37 + (it.fallen * spin) / 60)), turns)
          const image = posed(name, size, tones[n % tones.length], turn)
          ctx.drawImage(image, R(x - image.width / 2), R(y - image.height / 2))
        }
      },
    },
    ...rest,
  }
}
