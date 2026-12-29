import { mood, since, luck, beat, pleases, kin, nearest } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, redraw } from './art.js'
import { stand, walkTo, flee, face, wayTo, clamber } from '../../steer.js'
import { small, grab, drop } from './mouths.js'

const run = [
  '.........KKK....',
  '........KRRgK...',
  '...KKKKKKRRgKK..',
  '..KssssgggKggsK.',
  '.KssggggggggKwsK',
  '.KsggggggggggssR',
  '.KVgggggVgggssK.',
  '..KVVKVVVVKVKK..',
  '..KRRK...KRRK...',
]
const reach = redraw(run, 7, '..KRKVVVVKRK....', '...KK....KK.....')
const sit = [
  '......KKKK......',
  '.....KsRRgKKK...',
  '.....KgRRKgsK...',
  '.....KKgggKKwK..',
  '....KsgggggssRK.',
  '...KssgggggsK...',
  '...KsgggggwwRK..',
  '...KsggggwwwRK..',
  '...KVgggVwwwK...',
  '....KRRKKRRK....',
]
const nibble = redraw(sit, 5, '...KssgggwwRK...', '...KsgggwwRRK...', '...KsgggVwwwK...')
const crouch = [
  '................',
  '........KKKK....',
  '...KKKKKRRggKK..',
  '..KssgggRRgKgsK.',
  '.KsggggggggggssR',
  '.KVgggggggggssK.',
  '..KRRKVVVVKRRK..',
]
// Two for running, sitting, washing or eating, and ducking.
export const mousePoses = [run, reach, sit, nibble, crouch].map((rows) => pose(rows, { foot: 8 }))
const shut = pose(redraw(sit, 3, '.....KKggggggK..'), { foot: 8 })

const kind = animal('mouse', {
  layer: 2,
  start(it) {
    it.goal = it.homeX
    mood(it, 'out')
  },
  hear(it, w, { name, x, y }) {
    if (!pleases(it, name)) return
    // It comes to a tune, or as near as its paws can bring it.
    it.goal = x
    it.goalY = y
    it.fear = 0
    mood(it, 'heed')
  },
  // Bigger than itself, and carried like an ant does.
  seat: (it, load) => [Math.round(it.x) + it.dir, Math.round(it.y) - (load.h > 9 ? 5 : 3)],
  hum: () => 'mouse',
  step(it, w, dt) {
    if (!stand(w, it, dt)) return
    if (beat(it, w)) look(it, w)
    if (it.fear > 0.7 && it.mood !== 'hide') {
      if (it.mood !== 'flee') w.noise('mouse', it.x, it.y)
      mood(it, 'flee')
    }
    moods[it.mood](it, w, dt)
  },
  paint(it, b, w, t) {
    const d = sided(b, it.x, it.y, it.dir)
    const running = it.pace > 0
    const rump = running || it.fear > 0.2 ? -8 : -4
    // The tail says how it feels: trailing, curled or straight up with fright.
    for (let i = 0; i < 10; i++) {
      const wag = w.reduced ? 0 : Math.sin(i * 0.6 - t * (running ? 14 : 2)) * i * 0.22
      const v = it.fear > 0.3 ? -4 - i * 0.7 : -3 + wag
      d('#11172f', rump - i, v, 1, 2)
      d(i > 7 ? '#bf7161' : '#e08a80', rump - i, v)
    }
    if (it.fear > 0.2 && !running) return mousePoses[4](b, it.x, it.y, it.dir, it.dye)
    if (running) return mousePoses[Math.floor(it.clock * 14) % 2](b, it.x, it.y, it.dir, it.dye)
    const busy = !w.reduced && Math.sin(t * 2 + it.homeX) > 0.2 && Math.floor(t * 9) % 2
    const draw = blinks(it, t) ? shut : mousePoses[busy ? 3 : 2]
    draw(b, it.x, it.y, it.dir, it.dye)
    if (draw === shut) d('#11172f', 2, -6, 2)
  },
})

const nestOf = (it) => it.homeX + (it.nest ?? 0)

// What it notices: a cat, something small to carry, her sitting still.
function look(it, w) {
  const cat = kin(it, w, 'cat', 90)
  if (cat && !cat.dozing) {
    it.fear = 1
    it.threat = cat.x
  } else it.threat = w.hero.x
  if (it.mood !== 'out' || it.fear > 0.2) return
  const find = it.gathers !== false && !it.has && nearest(it, w, 90, (other) => small(w, other))
  if (find && find !== it.gift && Math.abs(find.y - it.y) < 20) {
    it.find = find
    return mood(it, 'fetch')
  }
  if (w.quiet === 1 && it.gap < 150 && Math.abs(w.hero.y - it.y) < 24) mood(it, 'come')
}

const moods = {
  // Three hops this way, a look round, three hops that way.
  out(it, w, dt) {
    it.pace = 0
    if (since(it) < it.wait) return
    if (wayTo(it, it.goal, 4)) {
      it.pace = 60
      const there = walkTo(w, it, it.goal, 60, dt, 4)
      if (!there && !it.stopped) return
    }
    it.pace = 0
    it.wait = 0.8 + luck(it) * 2.4
    it.goal = it.homeX + (luck(it) - 0.5) * 2 * (it.range ?? 70)
    it.moodAt = it.clock
  },
  flee(it, w, dt) {
    it.pace = 150
    const nest = nestOf(it)
    // Home if the way is free, otherwise anywhere but here.
    const free =
      (nest - it.x) * (it.threat - it.x) < 0 || Math.abs(nest - it.x) < Math.abs(it.threat - it.x)
    if (free ? walkTo(w, it, nest, 150, dt, 3, 60) : flee(w, it, it.threat, 150, dt, 60))
      mood(it, 'hide')
    else if (it.stopped && !clamber(w, it, it.dir)) mood(it, 'hide')
  },
  hide(it, w) {
    it.pace = 0
    face(it, w.hero.x)
    if (it.has && Math.abs(it.x - nestOf(it)) < 8) drop(w, it)
    if (since(it) > (it.stays ?? 4) && it.fear === 0) mood(it, 'out')
  },
  heed(it, w, dt) {
    it.pace = 90
    const there = walkTo(w, it, it.goal, 90, dt, 10, 60)
    if (!there && !(it.stopped && !clamber(w, it, it.dir))) return
    it.pace = 0
    if (since(it) > 5) mood(it, 'out')
  },
  come(it, w, dt) {
    it.pace = 34
    if (w.quiet < 1) {
      it.goal = it.homeX
      return mood(it, 'out')
    }
    if (walkTo(w, it, w.hero.x, 34, dt, 15) || it.stopped) it.pace = 0
  },
  fetch(it, w, dt) {
    it.pace = 80
    const { find } = it
    if (!find || !small(w, find)) return mood(it, 'out')
    if (!walkTo(w, it, find.x, 80, dt, 6) && !(it.stopped && !clamber(w, it, it.dir))) return
    if (Math.abs(find.x - it.x) < 12) {
      grab(w, it, find)
      it.gift = find
      mood(it, 'bring')
    } else mood(it, 'out')
  },
  bring(it, w, dt) {
    it.pace = 70
    if (!walkTo(w, it, nestOf(it), 70, dt) && !(it.stopped && !clamber(w, it, it.dir))) return
    drop(w, it)
    mood(it, 'out')
  },
}

/**
 * A mouse. It scurries about its home, runs through gaps one square high and jumps up one square.
 * Frightened by running feet, noise or a cat it bolts to its nest; it comes to a tune, and to her when
 * she sits still. Small things left lying are carried to the nest. It weighs enough for a light plate.
 * `nest`: how far to the side its nest lies, in pixels. `stays`: seconds it hides there.
 * `gathers: false` if it should leave things alone. `range`, `tune`, `dye`, `when` as for every animal.
 */
export const mouse = (options = {}) => ({
  kind,
  w: 10,
  h: 8,
  weight: 0.25,
  wait: 0,
  range: 70,
  ...options,
})
