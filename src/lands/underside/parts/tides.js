import { cream } from '../../../art/brush.js'

// The night water follows the moon as any sea does. A shell that hears the right tune calls it up for a while, and
// a moon that has been raised holds it up; when that goes down again the water takes its time.
const [rising, sinking] = [4, 8]
/** From here on the moon is high enough. */
const high = 0.8

const kind = {
  always: true,
  start(it, w) {
    it.of = it.land.things.find((one) => one.name === it.water)
    it.left = 0
    it.up = (it.land.state.hoist ?? 0) > high
    if (it.up) w.set(it.land, it.sets, true)
  },
  step(it, w, dt) {
    const pulled = (it.land.state.hoist ?? 0) > high
    if (pulled || w.meets(it)) it.left = pulled ? it.after : 0.1
    else it.left = Math.max(0, it.left - dt)
    const up = it.left > 0
    if (up !== it.up) {
      it.up = up
      it.of.pace = up ? rising : sinking
      w.set(it.land, it.sets, up)
      w.noise('water', w.hero.x, it.of.level, { volume: 0.8 })
    }
    // The passengers on the further shore see exactly the same water.
    const low = it.of.goal + (it.of.goal < it.land.top + 50 * 16 ? 80 : 0)
    it.land.state.high = Math.max(0, Math.min(1, (low - it.of.level) / 80))
    rush(it, w)
  },
  paint() {},
}

// While it is on its way it breaks into small crests along the whole shore.
function rush(it, w) {
  const { of } = it
  if (of.part >= 1 || w.reduced || w.ticks % 16) return
  const lane = ((w.ticks / 16) * 137) % 560
  w.puff({
    x: w.hero.x - 280 + lane,
    y: of.level,
    vy: it.up ? -26 : -8,
    spread: 14,
    wide: 8,
    count: 2,
    life: 0.6,
    gravity: 80,
    colors: ['#9fd8d8', '#5f9fb4', cream],
  })
}

/** Raises `water` while its `when` holds or the moon is up, and `after` seconds longer than the moon. */
export const tides = ({ water, sets, x, y, after = 14, ...more }) => ({
  ...more,
  id: 'tides',
  kind,
  water,
  sets,
  after,
  x,
  y,
})
