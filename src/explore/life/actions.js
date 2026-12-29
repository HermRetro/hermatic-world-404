import { invitation } from '../living/supper.js'
import { exchange } from '../living/fishing.js'
import { clutch, sack, batch, gristOffer, flourReady } from './grist.js'
import { beginRounds, jobFor } from './rounds.js'
import { replies } from '../towns/keepers.js'
import { workerPosition, streetOffer } from '../towns/streets.js'
import { keeperAt, screenAction, panelKey, unsealed } from './household.js'
import { chambers } from './buried.js'
import { encounters, secrets, neighbours, afterWork } from './voices.js'
import { neighbourhoods } from './neighbours.js'
import { roomKey } from './places.js'
import { remember } from '../adventure/tools.js'
import { fair } from '../adventure/grounds.js'

const { abs, cos, PI } = Math
const trades = {
  fishtrap: [
    'Weave a float',
    'Reed silk holds a pocket of air.',
    'There’s a float drying behind the reeds.',
  ],
  chimney: [
    'Brew pine tea',
    'The snow packs itself around the flue.',
    'Take a cup. It tastes of the tree line.',
  ],
  negative: [
    'Splice the reel',
    'Somebody cut the moon out of this print.',
    'The old backstage curtain just twitched.',
  ],
  terrarium: [
    'Pollinate the glass',
    'None of the bees can see these flowers.',
    'The next seed will grow its own light.',
  ],
  kiln: [
    'Bake a loaf',
    'The flour comes from the mill. When it runs.',
    'The mouse knows where we keep the flour.',
  ],
  lodge: ['Warm up', 'The cat has claimed the upstairs bed.', 'Stay as long as you like.'],
  pond: [
    'Mend the net',
    'The lake used to have a fair. Listen below the brass hatch.',
    'One red boat still takes letters.',
  ],
  archive: [
    'Trace the road',
    'Ring the big bell. Watch what the wind does.',
    'From the steeple, shine your glass west.',
  ],
  bazaar: ['Trade spores', 'Those little lamps are alive.', 'The oldest jars are behind the silk.'],
  well: [
    'Prime the pump',
    'Hear that? Two bells under the lake.',
    'Strike them both with a single ring.',
  ],
  loft: [
    'Wind a mouse',
    'He lost his tick. Still has his tock.',
    'He ran behind the grandfather clock.',
  ],
  mycelium: [
    'Water the shoots',
    'The smallest one dreams of being a forest.',
    'Listen. The roots are loosening.',
  ],
  stacks: ['Bind the book', 'Someone took the last page.', 'Did you hear a shelf move upstairs?'],
  steam: [
    'Take a dip',
    'The hot spring rises through three floors.',
    'The pressure’s down. Try the sluice.',
  ],
  sorting: [
    'Sort the mail',
    'Try the sorting office below the mill.',
    'The red boat on the wheel takes one card.',
  ],
  rubber: [
    'Finish the drawing',
    'I drew a door. It led to my other pocket.',
    'Look in the folded margin on the left.',
  ],
  gantry: ['Punch a ticket', 'This train is due yesterday.', 'Keep the ticket. It might be early.'],
  tower: [
    'Turn the lens',
    'The sea packed up and left. I kept the light.',
    'There. Now it can find the way home.',
  ],
  keel: ['Open the hold', 'A ship is just a house with ideas.', 'The compass keeps pointing down.'],
  garden: ['Spin the comb', 'The bees work nights in the winter.', 'A spoonful will last all summer.'],
  organ: ['Tune the pipes', 'The bell hears you even here.', 'Watch the pipes breathe.'],
}
export function tradeAt(p) {
  return trades[p.plan]
}
const labels = {
  fish: 'Cast line',
  skip: 'Skip stone',
  rest: 'Sit by fire',
  nap: 'Take a rest',
  haul: 'Ride ore cart',
  hoist: 'Winch cargo',
  draw: 'Lend a line',
  letter: 'Collect letter',
  mend: 'Make repairs',
  feed: 'Scatter crumbs',
  mill: 'Engage mill',
  sketch: 'Draw the view',
  portrait: 'Pose for photo',
  read: 'Turn a page',
  show: 'Raise curtain',
  plant: 'Plant seeds',
  tune: 'Tune dial',
  light: 'Turn mirror',
  look: 'Look through',
  echo: 'Sound horn',
}
const remarks = {
  hiker: ['I know a shortcut. I just forgot which mountain.', 'You again! So the shortcut worked.'],
  postman: ['I have a letter for a light that never sleeps.', 'Any news from the lighthouse?'],
  cal: ['This bit was a mile shorter yesterday.', 'I put us on the map. In pencil.'],
  ash: ['Keep the bark. It makes a good roof.', 'A squirrel has moved into my toolbox.'],
  netboy: ['Wait until the float goes under.', 'The big ones bite twice.'],
  mender: ['Something rattles in there.', 'Quiet at last.'],
  una: ['The book flaps when it wants to be read.', 'I lost my place again.'],
  keeper: ['I can see the harbour on a clear day.', 'One light can lead a whole fleet home.'],
  beekeeper: ['Every bee has a different route home.', 'They know you now.'],
  unfinished: ['Could you hold still? I need a shadow.', 'I found my other half.'],
}
export const rounds = [
  ['sunset-lake', 'letter', 'coast', 'The Last Lighthouse'],
  ['coast', 'reply', 'clockwork', 'Mott’s Repair Shop'],
  ['clockwork', 'spring', 'harbour', 'Airmail Exchange'],
  ['harbour', 'parcel', 'sunset-lake', 'Last Light Bakery'],
]
export const rewards = [
  'ore',
  'catch',
  'postmark',
  'nightpost',
  'firefly',
  'jackpot',
  'sluices',
  'signal',
  'flight',
  ...rounds.map((r) => r[1]),
]
export const visited = (site, x) => 'guest-' + site.id + '-' + x
export const done = (site, x) => 'work-' + site.id + '-' + x
export const stopAt = (site) => neighbourhoods[site.id]?.[0] ?? []
// Distance to the second stop, walking speed and time to look around.
const roundsOnFoot = {
  hiker: [32, 21, 3],
  postman: [38, 39, 1.7],
  ash: [26, 18, 2.4],
  keeper: [28, 16, 4],
  mender: [24, 24, 1.9],
  luz: [33, 28, 2.2],
}
export function roadPerson(g, s, scene) {
  const [u, kind, who] = scene
  const x = s.left + u
  const paused =
    g.reduced ||
    g.speech?.at === x ||
    (abs(g.hero.x - x) < 53 && abs(g.hero.y - s.floor.surface(x)) < 45)
  const trip = !scene[3] && kind !== 'bench' && roundsOnFoot[who]
  let offset = 0,
    away = false,
    walk = false,
    dir = -1
  if (trip && !g.reduced) {
    const [distance, speed, stop] = trip
    const travel = distance / speed
    const wait = 4.8 + (u % 5)
    const cycle = wait + 2 * travel + stop
    const elapsed = g.time - (g.waiting?.[visited(s, u)] ?? 0)
    const time = ((elapsed + u * 0.13) % cycle) - wait
    if (time > 0) {
      dir = time < travel + stop ? 1 : -1
      away = time >= travel && time < travel + stop
      walk = !paused && !away
      offset = Math.round(speed * Math.min(time, travel, 2 * travel + stop - time))
    }
  }
  const seated =
    (kind === 'bench' || kind === 'tea') && abs(s.floor.surface(x - 32) - s.floor.surface(x - 13)) < 6
  const position =
    x + offset + (seated ? -13 : scene[3] === 'haul' ? -36 : scene[3] && kind !== 'bench' ? 27 : 0)
  return {
    x: position,
    y: s.floor.surface(position),
    walk,
    offset,
    away,
    station: x,
    seated,
    dir: paused ? Math.sign(g.hero.x - position) || -1 : dir,
  }
}
export const isBiting = (g) =>
  g.activity?.kind === 'fish' && g.time >= g.activity.bite && g.time <= g.activity.bite + 1.15
export function offer(g) {
  const h = g.hero
  if (g.activity?.kind === 'haul') return { name: 'Step off', kind: 'dismount' }
  if (!h.ground || g.climb || g.cable || g.trip || g.reading || g.doorTime > 0) return
  const points = g.site.journey?.points ?? g.site.journey?.device
  if (points && h.ground === points.ground && abs(h.x - points.x) < 32 && !g.finds.has(points.key))
    return { kind: 'points', key: points.key, name: points.label ?? 'Throw the switch' }
  const p = g.room?.place
  if (p?.town) {
    if (g.room.flight) return
    const at = p.x + keeperAt(g, p).x
    if (h.ground === p.floors[0] && abs(h.x - at) < 29)
      return {
        kind: 'local',
        name: 'Talk',
        at,
        key: 'met-' + p.id,
        text: replies[p.plan][Number(g.finds.has(p.gate))],
      }
    return streetOffer(g)
  }
  if (p) {
    if (g.room.flight) return
    if (g.room.lower) {
      const cave = g.room.lower
      if (h.ground === cave.altar && !g.finds.has(cave.mark))
        return { name: 'Recover the stamp', kind: 'seal', cave }
      return
    }
    const pos = h.x - p.x
    if (h.ground === p.floors[0]) {
      if (abs(pos - p.station) < 33) {
        const letter = rounds.findIndex(
          (r, i) =>
            r[3] === p.name && g.finds.has(r[1]) && !g.finds.has(rounds[i + 1]?.[1] ?? 'nightpost'),
        )
        if (letter >= 0) return { name: 'Deliver letter', kind: 'deliver', letter, p }
        const bake = p.plan === 'kiln' && flourReady(g)
        return { name: bake ? 'Bake for the quay' : tradeAt(p)[0], kind: 'help', p }
      }
      const keeper = keeperAt(g, p)
      if (!keeper.outside && abs(pos - keeper.x) < 26) return { name: 'Talk', kind: 'talk', p }
    }
    if (
      h.ground === p.findFloor &&
      unsealed(g, p) &&
      abs(pos - p.findX) < 23 &&
      !g.finds.has(roomKey(p))
    )
      return { name: p.prize, kind: 'take', p }
    return screenAction(g, p)
  }
  const site = g.site
  const way = site.hidden
  if (
    way &&
    h.ground === way.goal &&
    !g.finds.has(way.mark) &&
    abs(h.x - (way.goal.left + way.goal.right) / 2) < 33
  )
    return { kind: 'relic', name: way.prize, way }
  if (h.ground.id === 'conduit' && g.trail === fair && abs(h.x - 3325) < 26 && g.finds.has('sluices'))
    return { kind: 'toss', name: g.activity?.kind === 'toss' ? 'Throw ring' : 'Ring toss' }
  if (!g.finds.has('flight') && h.ground.id === 'post-deck' && abs(h.x - 6260) < 31)
    return { kind: 'flight', name: 'Release mail' }
  const flour = gristOffer(g)
  if (flour) return flour
  const local = streetOffer(g)
  if (local) return local
  if (h.ground !== site.floor) return
  for (const home of site.homes ?? []) {
    if (abs(h.x - home.x) > 245 || !jobFor(g, home)) continue
    const shift = keeperAt(g, home)
    const at = home.x + shift.x
    if (shift.outside && abs(shift.x) > 49 && abs(h.x - at) < 25 && abs(h.x - home.x) > 35)
      return {
        kind: 'round',
        name: 'Talk',
        p: home,
        at,
        text:
          home.plan === 'kiln' && (g.finds.has('silver-run') || g.finds.has('wick-fire'))
            ? invitation(g)
            : shift.job.says,
      }
  }
  for (const scene of stopAt(site)) {
    const [at, object, person, use] = scene
    if (!person || abs(site.left + at - h.x) > 72) continue
    const actor = roadPerson(g, site, scene)
    if (abs(actor.x - h.x) > 32 && abs(site.left + at - h.x) > 24) continue
    const work = done(site, at)
    const kind =
      (use === 'letter' && g.finds.has('letter')) ||
      (g.finds.has(work) && ['mend', 'mill', 'plant', 'draw', 'hoist'].includes(use))
        ? 'talk'
        : (use ?? 'talk')
    const name = kind === 'fish' && g.activity?.kind === 'fish' ? 'Reel in' : (labels[kind] ?? 'Talk')
    return {
      kind,
      person,
      object,
      at: site.left + at,
      work,
      name,
      seen: visited(site, at),
      facing: Math.sign(h.x - actor.x) || h.dir,
    }
  }
}

function say(g, text, at = g.hero.x) {
  const duration = Math.max(3.6, 1 + text.split(' ').length / 2.8)
  g.speech = { at, text, began: g.time, visitor: g.hero.x, floor: g.hero.y, until: g.time + duration }
}
// Keep hands visible during a conversation or a shared task. Measure
// from the visitor's starting point so turning cannot flip the pose.
export function giveRoom(g, at, x, side) {
  const activity = !g.room && g.activity?.kind !== 'haul' ? g.activity : null
  if (!activity && g.greeting?.at === at && g.greeting.x === x) return Math.round(g.greeting.dx)
  const line = g.speech?.at === at ? g.speech : activity
  if (line?.at !== at) return 0
  const gap = x - (line.visitor ?? line.x)
  const away = line.kind === 'feed' ? -line.dir : side
  const target = Math.max(0, 29 - Math.abs(gap)) * (Math.sign(gap) || away)
  const phase = g.reduced
    ? 1
    : Math.max(0, Math.min(1, (g.time - line.began) * 4, (line.until - g.time) * 4))
  return Math.round(target * phase * phase * (3 - 2 * phase))
}

function start(g, kind, at, duration) {
  g.hero.vx = 0
  g.activity = {
    kind,
    at,
    began: g.time,
    until: g.time + duration,
    x: g.hero.x,
    y: g.hero.y,
    dir: g.hero.dir,
  }
}

export function act(g, choice) {
  const { p, kind, at, person, work, seen, letter } = choice
  const prior = g.finds.has(seen)
  g.speech = null
  if (seen) remember(g, seen)
  if (kind === 'round') {
    remember(g, 'met-' + p.id)
    say(g, choice.text, at)
    g.speech.speaker = p.id
    return 'talk'
  }
  if (kind === 'grist') {
    if (!g.finds.has(clutch)) {
      say(g, 'Still. The drive cart is west of here.', at)
      return 'metal'
    }
    remember(g, sack)
    say(g, 'A sack for Last Light Bakery, west by the pines.', at)
    return 'chime'
  }
  if (kind === 'points') {
    remember(g, choice.key)
    return 'metal'
  }
  if (kind === 'local' || kind === 'record' || kind === 'restore') {
    remember(g, choice.key)
    say(g, choice.text, kind === 'local' ? at : g.hero.x)
    if (kind === 'local') g.speech.speaker = choice.key
    return kind === 'local' ? 'talk' : 'chime'
  }
  if (kind === 'relic') {
    remember(g, choice.way.mark)
    say(g, choice.way.name)
    return 'chime'
  }
  if (kind === 'haul') {
    start(g, 'haul', at, g.reduced ? 0.3 : 4)
    g.hero.vx = 0
    return 'metal'
  }
  if (kind === 'seal') {
    remember(g, choice.cave.mark)
    say(g, choice.cave.name)
    return 'chime'
  }
  if (kind === 'talk') {
    if (p) {
      const before = remember(g, 'met-' + p.id)
      say(
        g,
        !before && p.cave && !g.finds.has(p.cave.open)
          ? secrets[p.cave.home.trade]
          : before
            ? tradeAt(p)[1]
            : (exchange(g, p) ??
              (p.plan === 'kiln' && g.finds.has(batch) ? invitation(g) : tradeAt(p)[2])),
        p.x + keeperAt(g, p).x,
      )
      g.speech.speaker = p.id
    } else {
      const line = neighbours[g.site.id]?.[person] ??
        encounters[g.site.id] ??
        remarks[person] ?? ['Just in time for a break.', 'Pull up a chair.']
      say(
        g,
        person === 'postman' && g.finds.has('nightpost')
          ? 'A letter all the way home. Thank you.'
          : work === clutch && g.finds.has(batch)
            ? 'The heel was still warm. Thanks for the walk.'
            : work === clutch && !flourReady(g)
              ? 'See the first hopper? A flour sack is waiting.'
              : g.finds.has(work) && afterWork[g.site.id]
                ? afterWork[g.site.id]
                : line[Number(prior)],
        at,
      )
    }
    return 'talk'
  }
  if (kind === 'letter' || kind === 'deliver') {
    const n = kind === 'letter' ? 0 : letter + 1
    const next = rounds[n]
    remember(g, next?.[1] ?? 'nightpost')
    say(g, next ? 'To ' + next[3] + ', please.' : 'It came home! The night post is running again.', at)
    return 'mail'
  }
  if (kind === 'help') {
    const first = remember(g, 'open-' + p.id)
    const bake = p.plan === 'kiln' && flourReady(g)
    if (bake) remember(g, batch)
    if (first || bake) beginRounds(g, p)
    start(g, p.trade, p.x + p.station, 3.5)
    const message = bake
      ? 'A whole batch! I’ll take it to the post.'
      : (exchange(g, p) ?? (first ? tradeAt(p)[2] : 'Good to have you back.'))
    say(g, message, p.x + p.station)
    return 'model'
  }
  if (kind === 'uncover') {
    remember(g, panelKey(p))
    return 'chime'
  }
  if (kind === 'take') {
    remember(g, roomKey(p))
    say(g, p.prize)
    return 'prism'
  }
  if (kind === 'fish' || kind === 'skip') g.hero.dir = 1
  if (kind === 'fish') {
    if (g.activity?.kind === 'fish') {
      const hit = isBiting(g)
      if (hit) remember(g, 'catch')
      say(
        g,
        hit ? (g.night ? 'You caught a star!' : 'A silver minnow!') : 'Too soon. Wait for the float.',
        at,
      )
      start(g, hit ? 'caught' : 'miss', at, 2.6)
      return hit ? 'chime' : 'splash'
    }
    start(g, kind, at, 6)
    g.activity.bite = g.time + 1.7 + Math.abs(cos(g.time)) * 1.6
    return 'splash'
  }
  if (kind === 'toss') {
    if (g.activity?.kind === 'toss') {
      const score = Math.abs(tossPosition(g)) < 13
      if (score) remember(g, 'jackpot')
      say(g, score ? 'Bullseye!' : 'Watch the moving pin.')
      start(g, score ? 'win' : 'miss', 3325, 1.8)
      return score ? 'chime' : 'metal'
    }
    start(g, kind, 3325, 18)
    return 'mail'
  }
  if (kind === 'flight') {
    remember(g, 'flight')
    say(g, 'Every letter found a pair of wings.')
    return 'mail'
  }
  if (kind === 'nap' || kind === 'rest') g.night = !g.night
  if (kind === 'read') say(g, 'The library keeps a room between two pages.', at)
  if (kind === 'plant' || kind === 'feed' || kind === 'show' || kind === 'echo') remember(g, 'firefly')
  if (work === g.site.hidden?.key && work) {
    if (g.site.id === 'still' && !g.finds.has(work)) {
      remember(g, work + '-waiting')
      say(g, 'A little glass might develop the film.', at)
    } else if (g.site.id === 'blank' && !chambers.every((c) => g.finds.has(c.mark))) {
      say(g, 'One page for every lost stamp. Ten in all.', at)
    } else remember(g, work)
  } else if (work) remember(g, work)
  if (kind === 'mill') say(g, 'Hear that? The mill east of here is grinding again.', at)
  start(g, kind, at, kind === 'look' ? 6 : 4)
  if (kind === 'feed') g.activity.dir = choice.facing
  return ['echo', 'tune', 'light'].includes(kind) ? 'chime' : kind === 'skip' ? 'splash' : 'model'
}
export function tossPosition(g) {
  const t = g.time - (g.activity?.began ?? 0)
  return g.reduced ? [-34, 0, 34, 0][Math.floor(t * 1.3) % 4] : Math.round(40 * cos(t * PI * 0.72))
}
// A passer-by keeps walking. If the visitor stops on the same plank,
// a standing neighbour steps aside and waits there through the reply.
// The patrol clock and the position used for interaction stay put.
function greet(g, dt, nearby) {
  const h = g.hero
  if (!nearby && !g.greeting) return
  if (nearby && (g.greeting?.at !== nearby.at || g.greeting.x !== nearby.x)) {
    const { at, x } = nearby
    let side = Math.sign(x - h.x) || h.dir
    if (x + side * 29 < h.ground.left + 11 || x + side * 29 > h.ground.right - 11) side = -side
    g.greeting = { at, x, side, dx: 0 }
  }
  const state = g.greeting
  if (!nearby && g.speech?.at === state.at) return
  let target = 0
  if (nearby) {
    const { x, side } = state
    const separation = (x - h.x) * side
    const clearance = side === 1 ? h.ground.right - x : x - h.ground.left
    target = side * Math.max(0, Math.min(29 - separation, clearance - 11, 34))
  }
  const stride = g.reduced ? 68 : dt * 132
  state.dx += Math.max(-stride, Math.min(stride, target - state.dx))
  if (!nearby && !state.dx) g.greeting = null
}

export function tickLife(g, input, dt) {
  const visitor = g.hero
  const standing = visitor.ground && !g.activity && !g.trip && !g.climb && abs(visitor.vx) < 15
  let nearby
  if (!g.reduced) g.waiting ??= {}
  for (const r of g.site.locals ?? []) {
    const worker = workerPosition(g, r)
    if (standing && worker.ground === visitor.ground && abs(worker.x - visitor.x) < 32)
      nearby = { at: worker.x, x: worker.x }
    if (g.reduced) continue
    // Extend a stop after dark without changing stride or jumping
    // to a different point on the route when the sky changes.
    const pause = worker.paused ? 1 : g.night && worker.resting ? 0.55 : 0
    if (pause) g.waiting[r.key] = (g.waiting[r.key] ?? 0) + dt * pause
  }
  for (const home of g.site.homes ?? []) {
    if (!jobFor(g, home)) continue
    const shift = keeperAt(g, home)
    const x = home.x + shift.x
    const met =
      standing &&
      visitor.ground === (shift.outside ? home.site.floor : home.floors[0]) &&
      abs(visitor.x - x) < 25 &&
      (shift.outside || abs(visitor.x - home.x - home.station) >= 33) &&
      (!shift.job || (abs(shift.x) > 49 && abs(visitor.x - home.x) > 35))
    if (met || g.speech?.speaker === home.id) {
      g.waiting[home.id] = (g.waiting[home.id] ?? 0) + dt
      nearby = { at: x, x }
    }
  }
  if (standing && g.room?.place.floors[0] === visitor.ground && !jobFor(g, g.room.place)) {
    const p = g.room.place
    const x = p.x + keeperAt(g, p).x
    if (abs(x - visitor.x) < 29) nearby = { at: x, x }
  }
  if (!g.room) {
    for (const scene of stopAt(g.site)) {
      if (!scene[2]) continue
      const x = g.site.left + scene[0]
      if (
        g.speech?.at === x ||
        (abs(g.hero.x - x) < 53 && abs(g.hero.y - g.site.floor.surface(x)) < 45)
      ) {
        if (standing && visitor.ground === g.site.floor) {
          const person = roadPerson(g, g.site, scene)
          if (!person.seated && abs(person.x - visitor.x) < 32) nearby = { at: x, x: person.x }
        }
        if (g.reduced || scene[3]) continue
        const key = visited(g.site, scene[0])
        g.waiting[key] = (g.waiting[key] ?? 0) + dt
      }
    }
  }
  greet(g, dt, nearby)
  const a = g.activity
  if (
    g.speech &&
    (g.time > g.speech.until || abs(g.hero.x - g.speech.at) > 145 || abs(g.hero.y - g.speech.floor) > 71)
  )
    g.speech = null
  if (!a) return false
  if (a.kind === 'haul' && !input.jump && !input.drop) {
    const u = Math.min(1, (g.time - a.began) / (a.until - a.began))
    const h = g.hero
    h.x = a.x + (a.at + 179 - a.x) * u * u * (3 - 2 * u)
    h.y = h.lastFloor = g.site.floor.surface(h.x)
    if (u === 1) {
      g.activity = null
      remember(g, 'ore')
    }
    return true
  }
  if (
    g.time > a.until ||
    abs(g.hero.x - a.x) > 32 ||
    input.jump ||
    input.drop ||
    input.left ||
    input.right
  ) {
    if (a.kind === 'fish' && g.time > a.until) say(g, 'It got away.')
    g.activity = null
  }
  return false
}
