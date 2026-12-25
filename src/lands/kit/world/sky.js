import {
  clearAir,
  dayOf,
  forecastAt,
  hourOf,
  moveClock,
  turnTo,
  worldState,
} from '../../../nature/simulation.js'
import { nameOf, seenHour } from '../../../nature/air.js'
import { dayLength, weatherTypes } from '../../../nature/climate.js'

const hourLong = dayLength / 24
// She has let the hours go by once and knows how.
const learned = 'known:hours'
/** By a fire an hour goes by in so many seconds, while she sits there and holds Up. */
const wound = 3
const four = 4 + 4 / 60
// How long the world holds its breath at four minutes past four.
const beat = 0.6
// With reduced motion only the light does, for a second.
const pause = 1

/**
 * The hour and the weather. Whoever wants to know asks `w.hour()` and `w.weather()`, which answer for the
 * place she is in. `w.sky` is for whoever has a hand in them.
 *
 * The weather is the first that has something to say: the place (`sky(w, land)` of its definition), the
 * order given last, the flag, nature. All of it is handed to nature, which paints, lights and wets the
 * world with it, so nobody ever sees another weather than the one in force.
 */
export function sky(w) {
  // A world without a game around it has a sky of its own that nobody moves.
  let nature = worldState()
  let order = null
  let last = null
  // For so many seconds she has let the hours go by.
  let waited = 0
  // While a land is asked for its sky, it hears of the sky everywhere else.
  let asking = false
  // For how much longer the clock stands still at four minutes past four, and in which night it did so last.
  let still = 0
  let night = null
  // When the rushing of the hours begins anew.
  let rushing = 0
  const here = () => (asking ? { ...nature, air: { ...nature.air, felt: new Map() } } : nature)
  const known = (kind) => (weatherTypes.includes(kind) ? kind : null)
  const byHand = () => {
    w.sky.hurried = nature.air.hurried = true
  }

  w.sky = {
    /** Whose hour and weather it is. */
    over(state) {
      nature = state
      order = last = night = null
      still = w.stopped = 0
    },
    /** The hour on every clock, also where a place shows another. */
    clock: () => hourOf(nature),
    /** How many midnights have passed since the first evening. */
    day: () => dayOf(nature),
    /** Turns the clock to an hour for good, the short way round. Call it again and again to let it run. */
    setHour(hour) {
      turnTo(nature, hour)
      byHand()
    },
    /** Orders a weather for some seconds, everywhere. Without a kind the order is over. */
    setWeather(kind, seconds = 180) {
      if (kind && !known(kind)) throw Error('There is no weather called ' + kind)
      order = kind ? { kind, left: seconds } : null
    },
    /** What was asked for and is in force outside the places with a sky of their own, or null. */
    asked: () => order?.kind ?? known(w.sky.flag()),
    /** The weather that stays until it is taken down. `index.js` knows where it hangs. */
    flag: () => null,
    /**
     * Everything about the sky over a place, for whoever needs amounts: `rain`, `snow`, `fog`, `gust` and
     * `night` from 0 to 1, `wind`, `wet`, `cover` and more, see `climate.js`.
     */
    at: (x = w.hero?.x ?? 0) => forecastAt(here(), x),
    /** The full hour a clock may strike in this very step, or null. Hours that fly past strike nothing. */
    struck: null,
    /** Whether hours fly past just now. */
    hurried: false,
    /** A cut to another place: no weather passes through another. */
    settle: () => {
      place()
      clearAir(nature)
    },
    step,
    /** Whether she is at a fire or a bed: at a thing that says so with `rests(it, w)`. */
    restful: (h) =>
      w.awake.some(
        (it) => it.kind.rests && w.here(it) && it.kind.rests(it, w) && w.touching(it, h, it.margin ?? 0),
      ),
    /** Whether she could let the hours go by here with Up and has never done it: then she is shown the key. */
    untold: (h) => h.sit > 0.4 && !w.found.has(learned) && w.sky.restful(h),
    /** She sits by a fire or on a bed and holds Up: the hours run until she lets go. */
    wait(h, input, dt) {
      if (!input.up || !(h.sit > 0.4) || !w.sky.restful(h)) return
      byHand()
      moveClock(nature, dt * (hourLong / wound - 1))
      waited += dt
      if (waited > 1) w.found.add(learned)
      if (w.time < rushing) return
      rushing = w.time + 1
      w.noise('hours', h.x, h.y)
    },
  }
  // So many seconds longer everything outside stands still.
  w.stopped = 0

  w.hour = () => seenHour(here().air, hourOf(nature))
  w.weather = () => nameOf(w.sky.at(), here().air)

  function place(indoors = false) {
    const { hero } = w
    const land = !indoors && hero ? w.landOf(hero.x, hero.y - 8) : null
    let own = null
    if (land?.def.sky) {
      asking = true
      own = land.def.sky(w, land)
      asking = false
    }
    nature.air.own = own ?? null
    nature.air.asked = w.sky.asked()
  }

  /** One step of the time outside, wherever she is. */
  function step(dt, indoors = false) {
    if (order && (order.left -= dt) <= 0) order = null
    place(indoors)
    w.stopped = Math.max(0, w.stopped - dt)
    if (still > 0) {
      still -= dt
      nature.offset -= dt
      if (still <= 0 && !indoors) for (const it of w.awake) if (w.sideOf(it)) it.kind.beat?.(it, w)
    }
    w.sky.struck = null
    const now = hourOf(nature)
    // Only what a clock can do by itself counts: neither a hand on it nor a jump.
    const ticked = last !== null && !w.sky.hurried && now !== last && (now - last + 24) % 24 < 0.01
    if (ticked && Math.floor(now) !== Math.floor(last)) w.sky.struck = Math.floor(now)
    if (ticked && last < four && now >= four && night !== dayOf(nature)) hold()
    last = now
    w.sky.hurried = nature.air.hurried = false
  }

  // Four minutes past four: everything stops for a beat, and each land may do one small thing.
  function hold() {
    night = dayOf(nature)
    still = w.reduced ? pause : beat
    w.stopped = w.reduced ? 0 : beat
    w.event = 'hour:404'
    if (w.hero) w.noise('silence', w.hero.x, w.hero.y)
    for (const land of w.lands.values()) land.def.beat?.(w, land)
  }
}
