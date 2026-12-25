import { arrived } from '../../text/speech.js'
import { jobs } from './jobs.js'
import { handling, owed } from './letters.js'
import { wanted } from './talk.js'

// What somebody looks like just now: what they do, where they look, and whether they speak.
const beds = new Set(['lie', 'doze'])
export const inBed = (it) => beds.has(it.spot?.act ?? (it.walking ? null : it.act))

// Everything they put on, for good or while a signal is on.
function outfit(it, w) {
  const on = Object.keys(it.wears).filter((name) => w.meets(it, it.wears[name]))
  for (const one of it.post) if (one.wears && w.kept(one)) on.push(one.wears)
  return on.length ? on.join(' ') : undefined
}

// Which of so many drawings it is. Whoever lives by a clock of their own moves by it, also backwards.
function drawing(it, w, pace, count) {
  const { route } = it
  const now = route?.strict ? route.read(w, it.land, it) * route.second : it.clock
  return ((Math.floor(now * pace) % count) + count) % count
}

// The drawing of somebody's work, and none during a pause.
function stroke(it, w, job, count) {
  const pace = jobs[job]?.pace ?? it.look.pace
  if (it.route?.strict) return drawing(it, w, pace, count)
  // A pause between two stretches of work, and one for a good look.
  const rest = !it.works || (it.clock + it.seed * 0.7) % 15 > 12.5 || it.glance > 1
  if (rest) return null
  return drawing(it, w, pace * (w.reduced ? 0.4 : 1) * (it.mood === 'cross' ? 1.6 : 1), count)
}

// How high they sit: as told, or on a chair with a name as long as that is there.
function seatOf(it, w) {
  const { on = it.on, seat = it.seat } = it.spot ?? {}
  if (on === undefined) return seat
  const box = w.boxes.find((b) => b.thing.name === on && b.left - 6 < it.x && b.right + 6 > it.x)
  return box && box.top < it.y ? it.y - Math.round(box.top) : undefined
}

// Hands first: whoever takes or reads something does nothing else.
function receiving(it, seat) {
  const now = handling(it.paper)
  if (it.sleeping) return { act: 'lie', n: 0, blink: true }
  if (now === 'takes') return { act: 'ask', n: 0, seat }
  if (now === 'puts') return { act: 'idle', n: 0, gaze: -1, seat }
  const n = now === 'opens' ? Math.min(7, Math.floor((it.paper.t - 0.5) * 8)) : 1
  return { act: 'work', job: it.look.parts ? now : undefined, holds: 'letter', n, gaze: -1, seat }
}

function busyWith(it, w, seat) {
  const spot = it.spot ?? {}
  const wish = spot.act ?? it.act
  // Without a chair one stands.
  const act = wish === 'doze' && seat === undefined ? 'sit' : wish
  const job = spot.job ?? it.job
  if (act && act !== 'work' && act !== 'sit' && !(job && beds.has(act)))
    return {
      act,
      seat,
      up: spot.up ?? it.up,
      holds: spot.holds ?? it.holds,
      n: drawing(it, w, 3, 4),
    }
  const n = act === 'sit' && !job ? null : stroke(it, w, job, job ? 8 : it.look.steps)
  const holds = spot.holds ?? it.holds
  return { act: n === null ? 'idle' : 'work', job, holds, n: n ?? 0, seat }
}

function eyes(it, w) {
  const h = w.hero
  const { clock } = it
  const speaks = w.line?.it === it
  const talks = speaks && arrived(w, w.line) < w.line.text.length
  const mouth = talks ? (w.line.murmur ? 1 : [1, 2, 0][Math.floor(clock * 8) % 3]) : 0
  const seen = !!it.telling || it.glance > 0 || (speaks && !w.line.murmur) || !!it.heed
  const [x, y] = it.heed ?? [h?.x ?? 0, h?.y ?? 0]
  const turn = seen && (x - it.x) * it.dir < -4
  const lift = seen && y < it.y - 40 ? 1 : seen && y > it.y + 40 ? -1 : 0
  const blink = (clock + it.seed) % 3.7 < 0.13
  return { gaze: it.nod > 0 ? -1 : lift, turn, seen, blink, mouth }
}

export function poseOf(it, w) {
  const spot = it.spot ?? {}
  const lies = (spot.act ?? it.act) === 'lie'
  const seat = seatOf(it, w)
  const wears = outfit(it, w)
  const home = Math.abs(it.x - it.homeX) < 4
  const all = { wears, home }
  if (it.sleeping) {
    if (inBed(it))
      return { act: spot.act ?? it.act, seat, n: drawing(it, w, 0.7, 2), gaze: -1, blink: true, ...all }
    return { act: it.paper ? 'ask' : 'idle', n: 0, gaze: -1, blink: true, seat, ...all }
  }
  const look = eyes(it, w)
  if (it.paper) return { ...look, turn: false, ...receiving(it, seat ?? (lies ? 0 : undefined)), ...all }
  // Set down on arriving.
  const holds = spot.at === undefined ? spot.carries : undefined
  if (it.climbing)
    return { ...look, gaze: 0, turn: false, act: 'climb', step: Math.floor(it.y / 7) & 1, ...all }
  if (it.walking) {
    const step = (it.route ? Math.floor(it.trip.along / 7) : Math.floor(it.clock * 6)) & 3
    return {
      ...look,
      gaze: 0,
      turn: false,
      seen: false,
      act: holds ? 'carry' : 'walk',
      holds,
      step,
      ...all,
    }
  }
  const begging = it.close && w.hero && (wanted(it, w, w.carried) || owed(it, w))
  if (begging)
    return { ...look, act: 'ask', n: 0, seen: true, seat: seat ?? (lies ? 0 : undefined), ...all }
  if (holds) return { ...look, act: 'carry', holds, ...all }
  return { ...look, ...busyWith(it, w, seat), ...all }
}

/** Work that can be heard, once for every stroke. */
export function sounds(it, w) {
  const spot = it.spot ?? {}
  const job =
    jobs[spot.job ?? it.job ?? (typeof it.look.parts?.work === 'string' ? it.look.parts.work : '')]
  if (!job?.sound || it.sleeping || it.walking || it.paper) return
  const { act, n } = busyWith(it, w)
  const [name, at] = job.sound
  if (act === 'work' && n === at && it.struck !== n) w.noise(name, it.x, it.y - 12, { soft: true })
  it.struck = n
}
