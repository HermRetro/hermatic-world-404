import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream } from '../../../../art/brush.js'
import { rising } from '../../paint/handset.js'
import { callOf, colorOf, lengthOf, tuneOf } from '../../tunes.js'
import { box } from './ears/box.js'
import { cone } from './ears/cone.js'
import { door } from './ears/door.js'
import { face } from './ears/face.js'
import { flower } from './ears/flower.js'
import { horn } from './ears/horn.js'
import { shell } from './ears/shell.js'
import { renamed } from '../../renamed.js'

const R = Math.round

// Things that hear a tune and things that make one. They all go by what is
// called out with w.call, so a tune from her console, a gramophone, an echo or
// a clever bird is the same to them.

const forms = { flower, face, box, door, horn, shell, cone }

/**
 * Something that opens to a tune: a flower, a stone face, a music box or a door
 * with an ear. Touching it makes it hum the first two notes of what it waits for.
 * After that it leaves E to her console for a few seconds, so she can answer on the spot.
 *
 * listener({ tune: 'tide', sets: 'gate' })
 * listener({ tune: 'bell', look: 'door', keep: false, seconds: 6 })
 *
 * - `tune`  the name of a tune, or any other sound that is called out, such as `bell`
 * - `look`  `flower`, `face`, `box` or `door`, which is the only solid one; `horn`, `shell` and `cone`
 *           turn to her while her headphones play, and nod in the bar
 * - `sets`  the signal that goes on once it is open
 * - `faces` 1 or -1, the way those three look while nobody is there
 * - `keep`  open for good (needs an `id` in the room); otherwise it shuts after so many `seconds`
 */
export function listener({
  tune,
  sets = null,
  keep = true,
  look = 'flower',
  seconds = 8,
  faces = 1,
  ...rest
}) {
  renamed('listener', rest, { form: 'look', stay: 'seconds' })
  const { w, h, says } = forms[look]
  return {
    kind: listening,
    call: callOf(tune),
    sets,
    lasts: keep,
    look,
    seconds,
    faces,
    says,
    w,
    h,
    ...rest,
  }
}

// Whether she or a crate stands where the door comes down.
const blocked = (it, w) => {
  const { hero } = w
  const inside = (o, half) =>
    Math.abs(o.x - it.x) < it.w / 2 + half && o.y > it.y - it.h && o.y - it.h < it.y
  return inside(hero, 9) || w.awake.some((o) => o !== it && o.kind.box && inside(o, o.w / 2))
}

const patience = 5
const earshot = 170

// Some hear what plays in her headphones: they turn to her, slowly, and nod on every second beat.
function attend(it, w, dt) {
  const { hero } = w
  const plays = hero && w.quiet < 0.3 && !hero.old && Math.hypot(hero.x - it.x, hero.y - it.y) < earshot
  const goal = plays ? Math.sign(hero.x - it.x) || it.way : it.heed > 0 ? it.gaze : it.way
  it.way += clamp(goal - it.way, -dt * 4, dt * 4)
  it.nod = plays && !w.reduced && (w.bar * 2) % 1 < 0.3 ? 1 : 0
}

const listening = {
  // An ear will sing its question back to a struck fork across a gap.
  // It still waits for the full answer from a tape, a bird or a player.
  touchedBy: { fork:true },
  runsOn: true,
  layer: -1,
  reach: 12,
  start(it, w) {
    const open = it.lasts && w.kept(it)
    it.open = open ? 1 : 0
    it.goal = it.open
    it.no = it.heed = it.left = it.nod = 0
    it.gaze = 0
    it.way = it.faces
    it.sung = -9
    if (open && it.sets) w.set(it.land, it.sets, true)
  },
  // Once it has hummed it waits for an answer, so the next E is for the console.
  prompt: (it, w) => (it.goal || w.time - it.sung < patience ? null : it.says),
  use(it, w) {
    it.sung = w.time
    it.heed = 1
    w.noise(it.call, it.x, it.y - it.h, { notes: 2, soft: true })
    return 'operate'
  },
  hear(it, w, { name, x, by }) {
    if (by === it) return
    it.gaze = Math.sign(x - it.x)
    it.heed = 1.2
    if (name !== it.call) {
      // A wrong tune is still a tune. Other noises it does not even answer.
      if (tuneOf(name) && !it.goal) it.no = 0.6
      return
    }
    it.left = it.seconds
    if (it.goal) return
    it.goal = 1
    it.pace = 1 / Math.max(0.6, lengthOf(name))
  },
  step(it, w, dt) {
    attend(it, w, dt)
    it.no = Math.max(0, it.no - dt)
    it.heed = Math.max(0, it.heed - dt)
    if (it.goal > it.open) {
      it.open = Math.min(1, it.open + it.pace * dt)
      if (it.open < 1) return
      if (it.sets) w.set(it.land, it.sets, true)
      if (it.lasts) w.keep(it)
      w.noise('opened', it.x, it.y - it.h / 2)
      const colors = [colorOf(it.call), cream]
      w.puff({ x: it.x, y: it.y - it.h + 6, wide: 9, count: 9, gravity: 14, life: 1.1, colors })
    } else if (it.goal && !it.lasts) {
      it.left -= dt
      if (it.left > 0) return
      it.goal = 0
      if (it.sets) w.set(it.land, it.sets, false)
    } else if (it.open > it.goal && !(it.look === 'door' && blocked(it, w)))
      it.open = Math.max(0, it.open - dt * 1.4)
  },
  box(it) {
    if (it.look !== 'door' || it.open > 0.94) return null
    const bottom = it.y - R((it.h - 3) * it.open)
    return { left: it.x - 10, right: it.x + 10, top: it.y - it.h - 8, bottom }
  },
  light: (it) => (it.open > 0.4 ? { x: it.x, y: it.y - it.h + 6, radius: 44 * it.open } : null),
  paint: (it, b, w, t) => forms[it.look].paint(it, b, w, t),
  near(it, b, w) {
    if (w.time - it.sung < 2) rising(b, it.call, it.x, it.y - it.h, w.time - it.sung, w.reduced, 2)
  },
}
