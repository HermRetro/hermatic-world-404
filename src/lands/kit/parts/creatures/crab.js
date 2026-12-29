import { mood, since, luck, beat, nearest } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, redraw, sided, limb } from './art.js'
import { ink, cream } from '../../../../art/brush.js'
import { bring, heave, stand, walkTo, footing } from '../../steer.js'
import { jar } from '../loads/jar.js'
import { drop, grab, loose } from './mouths.js'
import { prompts } from '../../../words.js'

// Out of its house it is all pink and rather embarrassed.
const colors = { q: '#f0a493', Q: '#d77d73', u: '#ffd2bb' }
const naked = pose(
  [
    '...KKKK.....KKKK..',
    '..KquuqKKKKKqqqQK.',
    '..KqqqKoooooKQqKK.',
    '...KKKoYYooooKKK..',
    '....KoYoooooorK...',
    '....KooooooorrK...',
    '....KroooorrrBK...',
    '.....KKKKKKKKK....',
  ],
  { foot: 9, colors },
)
const frontRows = [
  '..KKKKKKKKKKKKKK..',
  '.KoYYYoooooooooK..',
  'KoYooooooooooorrK.',
  'KoooorooooorooorK.',
  '.KrrorrrrrrrrrrK..',
  '..KKKKKKKKKKKKK...',
]
const front = pose(frontRows, { foot: 9 })
const flat = pose(redraw(frontRows, 1, '.KrrrrrrrrrrrrrK..'), { foot: 9 })

/** What she would want back is never locked in: only its own house a crab holds tight. */
const clung = (load) => load.land.state.holders?.get(load)?.kind === kind
const housed = (spec) => ({
  ...spec,
  kind: { ...spec.kind, prompt: (it, w) => (clung(it) ? null : spec.kind.prompt(it, w)) },
})

// How high it carries its house.
const legs = 5

const kind = animal('crab', {
  layer: 3,
  start(it, w) {
    it.goal = it.homeX
    it.pace = 0
    it.wait = 1
    it.shutFor = 0
    it.up = legs
    it.patience = 0
    // It comes with a house of its own, which is a thing like any other.
    if (it.wears && !it.land.things.includes(it.own))
      it.own = w.add(it.land, { ...housed(it.wears), x: it.x, y: it.y })
    if (it.own) grab(w, it, it.own)
    mood(it, 'mill')
  },
  seat: (it) => [Math.round(it.x), Math.round(it.y) - it.up - (it.lift ?? 0)],
  box: (it) =>
    it.has && {
      left: Math.round(it.x) - 9,
      right: Math.round(it.x) + 9,
      top: Math.round(it.y) - tallOf(it),
      bottom: Math.round(it.y),
      ledge: true,
    },
  hum: () => 'crab',
  prompt: (it) => (it.has && it.mood !== 'shut' ? prompts.knock : null),
  use(it, w) {
    w.call('knock', it.x, it.y - 10, it, 150)
    shut(it, 4)
    return 'operate'
  },
  hear(it, w, { name, x }) {
    if (!name.startsWith('tune:') || it.mood === 'shut') return
    it.goal = x
    it.wait = 0
  },
  step(it, w, dt) {
    if (!it.under) {
      bring(w, it, () => stand(w, it, dt))
      return
    }
    it.under = footing(w, it)
    it.pace = 0
    it.weight = 0.4 + (it.has?.weight ?? 0)
    ride(it, w)
    rise(it, w)
    if (it.fear > 0.5 && it.has && it.mood !== 'move') shut(it, 2)
    moods[it.mood](it, w, dt)
    // The house rocks as it walks.
    it.lift = it.pace && !w.reduced && Math.floor(it.clock * 7) % 2 ? 1 : 0
  },
  paint(it, b, w, t) {
    const { x, y } = it
    if (closed(it)) {
      // Nothing but claws in the doorway.
      const d = sided(b, x, y, it.dir)
      const wide = (it.has?.w ?? 12) / 2
      d(ink, wide - 2, -5, 5, 5)
      d('#e17c50', wide - 1, -4, 3, 3)
      d('#ffcc87', wide - 1, -4, 2, 1)
      return
    }
    const d = sided(b, x, y, 1)
    const step = it.pace && !w.reduced ? Math.floor(it.clock * 12) % 2 : 0
    for (const side of [-1, 1])
      for (let n = 0; n < 3; n++) {
        const u = side * (6 + n * 2)
        const up = (n + step + (side > 0 ? 1 : 0)) % 2 && it.pace ? 1 : 0
        limb(d, '#a45658', u, -4, u + side * 2, -2 - up, 1, 1)
      }
    if (it.has) {
      ;(it.fear > 0.2 ? flat : front)(b, x, y - 1, 1, it.dye)
      claws(it, d, w, t)
    } else {
      naked(b, x, y - 1, 1, it.dye)
      if (it.dye?.q) {
        d(it.dye.q, -4, -5, 9, 3)
        d(it.dye.Q, -3, -3, 7)
        d(it.dye.u, -3, -5, 3)
        d(ink, -1, -4, 3)
      }
      eyes(it, d, w, t, -3, -12)
    }
  },
  near(it, b, w, t) {
    if (!it.has || closed(it)) return
    eyes(it, sided(b, it.x, it.y, 1), w, t, it.has.w / 2 - 3, -13)
  },
})

const tallOf = (it) => (it.has?.h ?? 8) + it.up

// The house goes down on it and up again, with everybody on its roof.
function rise(it, w) {
  const way = Math.sign((it.mood === 'shut' ? 0 : legs) - it.up)
  if (way && w.ticks % 2 === 0 && heave(w, it, way)) it.up += way
}
const closed = (it) => it.mood === 'shut' && !it.up
const roomIn = (load) => load.w * load.h

function claws(it, d, w, t) {
  for (const side of [-1, 1]) {
    const snap = !w.reduced && Math.sin(t * 2.4 + side + it.homeX) > 0.6 ? 1 : 0
    const u = side > 0 ? 10 : -15
    const v = -6 - snap - (it.mood === 'covet' ? 3 : 0)
    d(ink, u, v, 6, 6)
    d('#e17c50', u + 1, v + 1, 4, 4)
    d('#ffcc87', u + 1, v + 1, 3, 1)
    d(ink, side > 0 ? u + 3 : u + 2, v, 1, 3)
  }
}

// On stalks, and always turned to whoever is nearest.
function eyes(it, d, w, t, u, v) {
  const shy = it.fear > 0.2 ? 2 : 0
  const look = w.hero.x < it.x ? 0 : 1
  for (const n of [0, 5]) {
    d(ink, u + n, v + shy, 3, 6 - shy)
    d(it.dye?.q ?? '#e17c50', u + n + 1, v + 3, 1, 3)
    d(blinks(it, t) ? (it.dye?.q ?? '#e17c50') : cream, u + n, v + shy, 3, 2)
    if (!blinks(it, t)) d(ink, u + n + look, v + shy, 2, 2)
  }
}

function shut(it, seconds) {
  if (it.mood !== 'shut') mood(it, 'shut')
  it.shutFor = seconds
  it.moodAt = it.clock
}

// Whoever steps on its roof is a stone at first. A stone that keeps still is taken along.
function ride(it, w) {
  const h = w.hero
  if (h.ground !== it) {
    it.patience = 0
    return
  }
  if (Math.abs(h.vx) > 20) {
    it.patience = 0
    shut(it, 1.2)
  } else it.patience++
  if (it.patience === 150) {
    mood(it, 'mill')
    it.wait = 0
  }
}

/** A house it would rather live in: larger than its own, light enough, and empty. */
function better(it, w) {
  const now = it.has ? roomIn(it.has) * 1.12 : 0
  let best = null
  nearest(it, w, it.keen, (other) => {
    if (!loose(w, other) || other === it.has || other.weight > 1 || other.w > 18) return false
    if (Math.abs(other.y - it.y) > 40 || roomIn(other) <= now) return false
    if (it.likes && !it.likes.includes(other.what)) return false
    if (!best || roomIn(other) > roomIn(best)) best = other
    return false
  })
  return best
}

const moods = {
  mill(it, w, dt) {
    if (beat(it, w)) {
      it.dream = better(it, w)
      if (it.dream) {
        w.noise('crab', it.x, it.y)
        return mood(it, 'covet')
      }
    }
    if (since(it) < it.wait) return
    it.pace = 24
    if (!bring(w, it, () => walkTo(w, it, it.goal, 24, dt, 3, 18)) && !it.stopped) return
    it.pace = 0
    it.wait = 1 + luck(it) * 3
    it.goal = it.homeX + (luck(it) - 0.5) * 2 * it.range
    it.moodAt = it.clock
  },
  shut(it) {
    if (since(it) > it.shutFor && it.fear < 0.1) mood(it, 'mill')
  },
  covet(it, w, dt) {
    const { dream } = it
    if (!dream || !loose(w, dream)) return mood(it, 'mill')
    it.pace = 42
    const there = bring(w, it, () => walkTo(w, it, dream.x, 42, dt, 15, 18))
    if (there !== true && !it.stopped) return
    if (Math.abs(dream.x - it.x) > 26) {
      it.keen = 0
      return mood(it, 'mill')
    }
    it.pace = 0
    drop(w, it, dream.x > it.x ? -4 : 4)
    w.noise('pop', it.x, it.y - 6)
    mood(it, 'move')
  },
  // One second in the open air, pretending that this is quite usual.
  move(it, w, dt) {
    const { dream } = it
    if (since(it) < 0.9) return
    if (!dream || !loose(w, dream)) return mood(it, 'mill')
    it.pace = 60
    if (
      bring(w, it, () => walkTo(w, it, dream.x, 60, dt, 2, 18)) !== true &&
      !it.stopped &&
      since(it) < 3
    )
      return
    grab(w, it, dream)
    it.dream = null
    w.noise('settle', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 6, count: 6 })
    mood(it, 'mill')
  },
}

/**
 * A hermit crab that lives in a lost thing. `wears` is any load, a jar if you say nothing, `null` for a crab
 * in search of a house. Its house works on its back: a lantern shines, a weight counts. It holds it tight,
 * but moves into any larger empty load within `keen` pixels (only those named in `likes`, if given) and leaves
 * the old one lying: so to get what it wears, bring it something bigger. Several of them move up in a
 * row. E knocks, and it shuts; its roof is a step, and it carries whoever stands on it quietly.
 */
export const crab = ({ wears = jar(), ...options } = {}) => ({
  kind,
  wears,
  w: 16,
  h: 13,
  weight: 0.4,
  keen: 160,
  range: 50,
  shy: 54,
  reach: 10,
  ...options,
})
