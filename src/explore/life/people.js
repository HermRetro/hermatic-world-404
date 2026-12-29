import { jobFor, route } from './rounds.js'
import { workerPosition } from '../towns/streets.js'
import { bat, sandpiper, newt, perch } from './habitats.js'
import { ash } from '../../lands/kit/parts/folk/ash.js'
import { beekeeper } from '../../lands/kit/parts/folk/beekeeper.js'
import { cal } from '../../lands/kit/parts/folk/cal.js'
import { clockmaker, mott } from '../../lands/kit/parts/folk/clockmaker.js'
import { fen } from '../../lands/kit/parts/folk/fen.js'
import { jobs } from '../../lands/kit/parts/folk/jobs.js'
import { atWork } from './handiwork.js'
import { local } from './travellers.js'
import { luz } from '../../lands/kit/parts/folk/luz.js'
import { mender } from '../../lands/kit/parts/folk/mender.js'
import { netboy } from '../../lands/kit/parts/folk/netboy.js'
import { ori } from '../../lands/kit/parts/folk/ori.js'
import { postman } from '../../lands/kit/parts/folk/postman.js'
import { sol } from '../../lands/kit/parts/folk/sol.js'
import { toma } from '../../lands/kit/parts/folk/toma.js'
import { una } from '../../lands/kit/parts/folk/una.js'
import { blink, reply } from './greetings.js'
import { stag } from '../../art/stag.js'
import { cat } from '../../lands/kit/parts/creatures/cat.js'
import { crab } from '../../lands/kit/parts/creatures/crab.js'
import { dog } from '../../lands/kit/parts/creatures/dog.js'
import { frog } from '../../lands/kit/parts/creatures/frog.js'
import { goat } from '../../lands/kit/parts/creatures/goat.js'
import { hare } from '../../lands/kit/parts/creatures/hare.js'
import { mouse } from '../../lands/kit/parts/creatures/mouse.js'
import { otter } from '../../lands/kit/parts/creatures/otter.js'
import { owl } from '../../lands/kit/parts/creatures/owl.js'
import { sheep } from '../../lands/kit/parts/creatures/sheep.js'
import { drawSnail } from '../../lands/kit/parts/creatures/snail.js'
import { squirrel } from '../../lands/kit/parts/creatures/squirrel.js'

import { done, roadPerson, giveRoom, visited } from './actions.js'
import { halo } from '../scenery/light.js'

import { behaviour } from './wildlife.js'
import { markings, smallHabits, gnat, paperMouse } from './markings.js'
export { population } from './wildlife.js'
const { round, floor, abs, sin, max } = Math
const folk = {
  ash,
  beekeeper,
  cal,
  clockmaker,
  fen,
  luz,
  mender,
  mott,
  netboy,
  ori,
  postman,
  sol,
  toma,
  una,
  unfinished: cal,
}
const work = {
  nets: 'sews',
  camp: 'drinks',
  books: 'reads',
  pump: 'hammers',
  loom: 'knits',
  tea: 'drinks',
  seeds: 'waters',
  tools: 'polishes',
  rubble: 'sweeps',
  lens: 'polishes',
  crystals: 'polishes',
  stage: 'reads',
  logs: 'sweeps',
}

function roadsidePose(g, scene, actor, person, t, close, known, talks) {
  const [at, kind, who] = scene
  if (talks)
    return reply(
      g,
      who === 'postman' || who === 'hiker'
        ? 'wave'
        : who === 'cal' || who === 'keeper'
          ? 'point'
          : 'ask',
    )
  const { walk, offset, away } = person
  const clock = t + at * 0.017
  const n = floor(clock * 4) % 8
  const blinkNow = blink(t, at)
  const watching = abs(g.hero.x - person.x) < 97 && abs(g.hero.y - person.y) < 65
  const hears = g.echo?.id === g.site.id && g.time - g.echo.at < 1.55 && abs(g.echo.x - person.x) < 164
  const seen = watching || hears
  const gaze = seen ? Math.sign(person.y - g.hero.y) * Number(abs(g.hero.y - person.y) > 20) : 0
  const step = walk ? floor(offset / 4) % 4 : undefined
  const mood = { n, seen, gaze, blink: blinkNow, step }
  if (walk) {
    const holds = { postman: 'parcel', ash: 'crate', luz: 'tray', mender: 'case' }[who]
    return { ...mood, act: holds ? 'carry' : 'walk', holds }
  }
  if (hears) return { ...mood, act: who === 'una' ? 'wave' : 'idle', gaze: 1 }
  if (close || g.activity?.at === person.station) {
    const wave = known && clock % 6 < 0.8
    return { ...mood, act: wave ? 'wave' : 'idle' }
  }
  if (g.night && !watching && ['camp', 'bench', 'tea'].includes(kind) && who !== 'keeper') {
    return { ...mood, act: 'doze', blink: true }
  }
  if (away || clock % 8 > 6.85) {
    return { ...mood, act: watching && known ? 'wave' : 'idle', gaze: seen ? gaze : 1 }
  }
  // Tools belong to the job, not the character. Leave their own
  // signature animation intact where they already have one.
  let job = work[kind]
  if (who === 'postman' || who === 'hiker' || who === 'keeper' || (kind === 'nets' && who === 'netboy'))
    job = undefined
  const working = atWork(actor, kind)
  if (working !== actor) return { ...mood, act: 'work', n: floor(clock * working.pace) % 8 }
  if (kind === 'bench') job = who === 'toma' ? 'drinks' : who === 'postman' ? 'reads' : undefined
  const pace = jobs[job]?.pace ?? actor.pace
  return { ...mood, act: 'work', seen: false, job, n: floor(clock * pace) % (job ? 8 : actor.steps) }
}

export function neighbour(b, g, s, scene, t) {
  const [at, kind, who] = scene
  if (!who) return
  const actor = local(who, s.id) ?? folk[who]
  const person = roadPerson(g, s, scene)
  const station = s.left + at
  const talks = g.speech?.at === station
  const x = person.x + giveRoom(g, station, person.x, 1)
  const y = round(s.floor.surface(x))
  const close = abs(g.hero.x - x) < 55 && abs(g.hero.y - y) < 46
  const pose = roadsidePose(g, scene, actor, person, t, close, g.finds.has(visited(s, at)), talks)
  const facing = person.walk
    ? person.dir
    : pose.seen
      ? Math.sign(g.hero.x - x) || person.dir
      : person.dir
  const { ctx } = b
  const seated = person.seated && x === person.x
  const height = ['amber', 'root', 'canopy', 'marsh', 'ember'].includes(s.id) ? 17 : 12
  const seat = seated ? height + round(y - s.floor.surface(station - 32)) : undefined
  ctx.save()
  if (who === 'unfinished' && !g.finds.has(done(s, at))) {
    // Even before the drawing is finished the head and hands stay solid.
    ctx.beginPath()
    ctx.rect(x - 35, y - 66, 70, 45)
    for (let j = 0; j < 5; j++) ctx.rect(x - 24, y - 21 + 4 * j, 48, 2)
    ctx.clip()
    ctx.translate(round(sin(t * 2) * 3), 0)
  }
  const drawing = pose.act === 'work' ? atWork(actor, kind) : actor
  const frame = { ...pose, seat }
  drawing.show(ctx, x, y, frame, facing)
  // Uncached details drift between the sprite's key frames.
  if (drawing.live) {
    ctx.translate(x, y)
    ctx.scale(facing, 1)
    drawing.live(b, frame, t, g)
  }
  ctx.restore()
  if (pose.act === 'doze' && !g.reduced) {
    const v = (t * 0.42 + at * 0.19) % 1
    b.disk('#ccd4ff8c', x + facing * (8 + sin(v * 4) * 4), y - 35 - v * 17, 1 + v * 2)
  }
}

const wildlife = {
  cat: cat(),
  dog: dog(),
  hare: hare(),
  squirrel: squirrel(),
  sheep: sheep(),
  otter: otter(),
  mouse: mouse(),
  crab: crab(),
  owl: owl(),
  goat: goat(),
}
const frogs = [frog(), frog({ size: 2 })]

function posture(kind, r) {
  if (kind === 'goat') {
    if (r.nap) return 'nap'
    if (r.moving) return 'walk'
    if (!r.alert && r.idle > 0.8 && r.idle < 3) return 'eat'
    return r.hearing ? 'full' : 'stand'
  }
  if (r.nap) return 'doze'
  if (kind === 'owl') return r.flight ? 'fly' : 'perch'
  if (r.moving) return 'stroll'
  if (kind === 'cat' && r.still > 1.9 && r.gap < 45) return 'lap'
  if (kind === 'dog' && r.idle < 0.52 && !r.feeding) return 'stand'
  if (kind === 'frog' && r.idle < 0.12) return 'land'
  if (r.alert && !r.feeding) return 'watch'
  return 'act'
}

function watchOwl(b, g, s, it, r, t) {
  const y = perch(b, s, it.x, it.y, g.night)
  const side = it.dir
  const u = r.flight
  it.x += round(28 * u * sin(2 * t + it.homeX))
  it.y = y - round(u * (46 + 9 * sin(3 * t)))
  it.dozing = !g.night && r.gap > 127 && !r.alert
  it.look = r.gap < 124 ? side : sin(t * 0.95)
  it.lookY = r.gap < 124 ? Math.sign(g.hero.y - y) : 0
}

function grazer(b, g, s, it, r, t) {
  if (s.id !== 'cloud') return
  const f = max(0, sin(t * 0.67 + it.homeX) - 0.38)
  if (!f) return
  it.y -= round(112 * f * f * 2)
  it.mood = 'drift'
  it.pace = 0
  for (let i = -2; i <= 2; i++) {
    const u = it.x + i * 6,
      v = it.y - 3 + sin(i + t) * 2
    b.disk('#fff8d5b0', u, v, 4 + f * 7, 3 + f * 6)
  }
}

export function animals(b, g, s, t, ox, W) {
  const world = {
    hero: g.hero,
    reduced: g.reduced,
    lit: (x, y) => {
      const ray = g.beam
      return ray &&
        ray.id === s.id &&
        g.time - ray.at < 0.72 &&
        abs(y - ray.y) < 22 &&
        (x - ray.x) * (x - ray.end) <= 0
        ? 1
        : g.night
          ? 0.1
          : 0.54
    },
  }
  for (const a of s.population) {
    const { home, kind, seed } = a
    if (home < ox - 132 || home > ox + W + 132) continue
    const road = (x) => round(a.ground.surface(x))
    let r = behaviour(g, s, a)
    // Let familiar animals turn toward a keeper at their own front step.
    // Use their current ground position, never move their paws to the caller.
    if (
      !r.moving &&
      !r.hearing &&
      a.ground === s.floor &&
      (kind === 'dog' || kind === 'cat' || kind === 'mouse')
    ) {
      for (const p of s.homes ?? []) {
        if (jobFor(g, p)?.pet !== home - p.x) continue
        const shift = route(g, p)?.shift
        if (!shift?.away) continue
        const side = Math.sign(p.x + shift.x - r.x)
        r = { ...r, dir: side || r.dir, alert: true, nap: false, still: 0 }
        break
      }
    }
    const { x, dir, gait, moving, pace, hearing, alert, nap, gap, idle } = r
    const clock = t + seed * 13
    const y = road(x)
    switch (kind) {
      case 'bat':
        bat(b, x, y, clock, r.flight)
        continue
      case 'sandpiper':
        sandpiper(b, x, y, clock, dir, gait, moving, alert || gap < 53)
        continue
      case 'newt':
        newt(
          b,
          x,
          y,
          clock,
          dir,
          gait,
          moving,
          hearing || s.id === 'rainwell' || world.lit(x, y - 9) === 1,
        )
        continue
      case 'snail':
        drawSnail(b, x, y - 8, { shy: r.flee, dir })
        smallHabits(b, s, a, r, y, clock)
        continue
      case 'deer':
        b.ctx.save()
        b.ctx.translate(x, y)
        b.ctx.scale(-dir, 1)
        stag(
          b,
          -15,
          0,
          clock,
          alert ? -10 : (x - g.hero.x) * dir,
          pace,
          s.id === 'basin',
          (u) => road(x - u * dir) - y,
        )
        b.ctx.restore()
        continue
      case 'mouse':
        if (['blank', 'seam', 'unfinished'].includes(s.id)) {
          paperMouse(b, x, y, clock, r)
          continue
        }
    }
    const body = kind === 'frog' ? frogs[a.variant % 2] : wildlife[kind]
    const it = {
      ...body,
      x,
      y,
      homeX: home,
      homeY: y,
      // Measure feet in sprite space so turning on a slope swaps uphill and downhill.
      groundAt: (u) => road(x + dir * u) - y,
      dir,
      pace,
      mood: posture(kind, r),
      dye: markings(s.id, a),
      clock,
      moodAt: clock - idle,
      dreams: nap,
      cones: r.step + (seed > 0.5 ? 1 : 0),
      awe: Number(alert),
      hushed: 0,
      hop: null,
      leapHeight: r.jump * 8,
      gait,
      gap,
      under: !r.jump,
      sunk: nap ? 5 : 0,
      butt: 0,
      pressed: 0,
      fear: Number(r.flee),
      puffed: hearing ? 1 : 0,
      breath: 0,
      collar: seed > 0.55 ? '#dc6653' : '#54babc',
      sits: r.still > 1,
      look: 0,
      lookY: 0,
      dozing: false,
    }
    if (kind === 'owl') watchOwl(b, g, s, it, r, clock)
    if (kind === 'sheep') grazer(b, g, s, it, r, clock)
    if (kind === 'frog') {
      it.y -= round(r.jump * 15)
      if (!g.reduced && !moving && !alert) gnat(b, it, idle)
      if (hearing) halo(b.ctx, x, it.y - 4, 18, '#e5ffac')
    }
    it.kind.paint(it, b, world, clock)
    smallHabits(b, s, a, r, it.y, clock)
  }
}

// Upstairs doors are real handoffs. The same traveller can be followed
// through one, and can only be addressed on the floor they are using.
export function residents(b, g, s, t, ox, W, p = null) {
  for (const r of s.locals ?? []) {
    if (r.start > ox + W + 100 || r.end < ox - 100) continue
    const pos = workerPosition(g, r)
    if ((pos.ground.house ?? null) !== p) continue
    const talking = g.speech?.speaker === r.key
    const dx = giveRoom(g, talking ? g.speech.at : pos.x, pos.x, -pos.dir)
    const x = Math.max(pos.ground.left + 10, Math.min(pos.ground.right - 10, pos.x + dx))
    const facing = pos.paused ? Math.sign(g.hero.x - x) || pos.dir : pos.dir
    const actor = local(r.who, s.id) ?? folk[r.who]
    const n = floor(t * 4) % 8
    const rest = g.night && p && !pos.paused
    const pose = talking
      ? reply(g, 'wave')
      : {
          act:
            pos.step != null
              ? r.holds
                ? 'carry'
                : 'walk'
              : rest
                ? 'doze'
                : pos.paused
                  ? 'idle'
                  : 'work',
          n,
          step: pos.step,
          holds: r.holds,
          blink: rest || blink(t, r.start),
          seen: pos.paused,
        }
    actor.show(b.ctx, round(x - (p?.x ?? 0)), round(pos.ground.surface(x) - (p?.y ?? 0)), pose, facing)
  }
}
