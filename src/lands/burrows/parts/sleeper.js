import { done } from '../../kit/parts/finds/done.js'
import { sneezeAll } from './root.js'
import { turnOver } from '../giant.js'

// After the cork has flown: she hums, it comes down the root to his ear, he listens for a breath, and turns.
const [hums, hears, sighs, turns] = [3.2, 5.2, 7.4, 9]

const lullaby = 'tune:lullaby'

const kind = {
  always: true,
  layer: 3,
  start(it) {
    it.t = 0
    it.did = 0
    it.asked = 0
  },
  // Whoever has the tune with her need not wait for the nurse.
  hear(it, w, { name, from }) {
    if (name !== lullaby || w.kept(it) || from === it || it.t > hears) return
    it.t = hears
    it.did = 2
  },
  step(it, w, dt) {
    if (w.kept(it) || !(it.t || w.on(it.land, 'sneeze'))) return
    it.t += dt
    const { x, y } = it
    const once = (n, at, what) => {
      if (it.did >= n || it.t < at) return
      it.did = n
      what()
    }
    once(1, hums, () => w.call(lullaby, it.ward.x, it.ward.y, it, 400))
    once(2, hears, () => w.call(lullaby, x, y - 22, it, 260))
    once(3, sighs, () => {
      w.noise('sigh', x, y - 30, { range: 900 })
      if (w.on(it.land, 'sneeze')) return
      // He yawns, and that has moved many a cork.
      sneezeAll(it.land, w)
      w.set(it.land, 'sneeze', true, true)
    })
    if (it.t < turns || w.time < it.asked) return
    // As long as she stands where his shoulder is going to be, he waits.
    if (!turnOver(it.land, w)) {
      it.asked = w.time + 3
      return w.say(it.says, { ...it, y: y - 30 })
    }
    w.call('rumble', x, y, it, 1200, { sound: 'thunder' })
    if (!w.reduced) w.shake = 0.6
    if (Math.hypot(w.hero.x - x, w.hero.y - y) < 900) w.say(it.says, { ...it, y: y - 30 })
    done(w, it)
  },
}

/**
 * Who lies under all this, once he has sneezed: listens for the humming, sighs, and turns to the wall. `ward`
 * is where the humming comes from.
 */
export const sleeper = ({ sets, says, ward, ...more }) => ({
  kind,
  id: 'sleeper',
  sets,
  says,
  ward,
  keen: 160,
  w: 60,
  h: 60,
  ...more,
})
