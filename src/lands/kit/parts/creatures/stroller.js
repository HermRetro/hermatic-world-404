import { mood, since, luck, beat } from './being.js'
import { animal, visit } from './manners.js'
import { stand, walkTo, face } from '../../steer.js'

// What the plain animals have in common: they stand about, stroll a little, run from noise and from running
// feet, and now and then do the one thing that is theirs. None of them has a body to bump into, so nobody
// is ever in the way.
//
// Every one of them takes these options besides those of all animals:
//   range   how far it strolls from home, 60 pixels to either side; 0 for one that stays
//   stays   about how long it stands before it thinks of something else, in seconds
//   calm    true for one that nothing frightens

const afloat = { kind: 'water' }

/**
 * An animal's kind that walks. Beside the hooks of an animal:
 *   pace, run      how fast it strolls and flees, in pixels a second
 *   acts           how long its own little act takes; `it.mood` is 'act' meanwhile
 *   begin, end     called before and after it
 *   leads(it, w, dt)   true while it has better things to do than stand and stroll
 *   shelter(it, w)     where it runs to when frightened, by itself away from her
 *   arrives(it, w)     called while it stands there and is still afraid
 *   swims          true for one that floats wherever there is water at its home
 */
export function stroller(name, hooks) {
  const {
    start,
    pace = 26,
    run = 90,
    acts = 2,
    begin,
    end,
    leads,
    shelter = away,
    arrives,
    swims,
    ...rest
  } = hooks
  const moods = {
    idle(it, w) {
      if (!beat(it, w) || since(it) < it.stays * (0.5 + luck(it))) return
      if (luck(it) < 0.45) {
        begin?.(it, w)
        return mood(it, 'act')
      }
      it.goal = it.homeX + (luck(it) * 2 - 1) * it.range
      if (Math.abs(it.goal - it.x) > 12) mood(it, 'stroll')
      else it.moodAt = it.clock
    },
    act(it, w) {
      if (since(it) < acts) return
      end?.(it, w)
      mood(it, 'idle')
    },
    stroll(it, w, dt) {
      if (go(it, w, it.goal, pace, dt)) mood(it, 'idle')
    },
    flee(it, w, dt) {
      if (!go(it, w, it.goal, run, dt)) return
      arrives?.(it, w)
      if (it.fear < 0.1) mood(it, 'idle')
    },
  }
  return animal(name, {
    ...rest,
    start(it, w) {
      it.pace = it.gait = 0
      it.goal = it.homeX
      it.afloat = false
      mood(it, 'idle')
      start?.(it, w)
    },
    step(it, w, dt) {
      it.pace = 0
      it.afloat = !!swims && float(it, w)
      if (!it.afloat && !stand(w, it, dt)) return
      if (it.fear > 0.6 && it.mood !== 'flee' && !it.calm) {
        it.goal = shelter(it, w)
        mood(it, 'flee')
      }
      const busy = it.mood !== 'flee' && (leads?.(it, w, dt) || (!it.afloat && visit(it, w, dt)))
      if (busy) mood(it, 'idle')
      else moods[it.mood](it, w, dt)
      it.gait += it.pace * dt
    },
  })
}

const away = (it, w) => it.homeX + (w.hero.x < it.x ? 1 : -1) * Math.max(it.range, 50)

/** Walks or paddles to a place. True once it is there, or as near as it can get. */
export function go(it, w, x, speed, dt) {
  it.pace = speed
  if (it.afloat ? paddle(it, w, x, speed * 0.6 * dt) : walkTo(w, it, x, speed, dt, 2, 18)) {
    it.pace = 0
    return true
  }
  if (it.afloat || !it.stopped) return false
  it.pace = 0
  return true
}

function float(it, w) {
  const level =
    w.levelAt(Math.round(it.x), Math.round(it.y) + 2) ??
    w.levelAt(Math.round(it.x), Math.round(it.y) - 6)
  if (level === null) return false
  it.y = level
  it.vx = it.vy = 0
  it.under = afloat
  return true
}

function paddle(it, w, x, far) {
  const way = Math.sign(x - it.x)
  if (Math.abs(x - it.x) <= far) return true
  face(it, x)
  const u = it.x + way * far
  const shore = Math.round(u + way * (it.w / 2 + 2))
  if (w.levelAt(shore, Math.round(it.y) + 6) === null || w.plane.filled(shore, it.y, it.y + 6))
    return true
  it.x = u
  return false
}

/** Which of `n` pictures of its gait is due, `long` pixels to a step. */
export const stepOf = (it, long, n = 2) => (it.pace ? Math.floor(it.gait / long) % n : 0)

/** What a small animal is like unless it says otherwise. */
export const plain = { w: 14, h: 12, range: 60, stays: 3, shy: 60 }
