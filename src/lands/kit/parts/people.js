import { emit } from '../../../lighting/lights.js'
import { forecastAt } from '../../../nature/simulation.js'
import { onward, hush, arrived } from '../text/speech.js'
import { write } from '../text/write.js'
import { collect, register } from '../text/pages.js'
import { looks } from './folk/index.js'

// People have something to do and go on doing it while they talk. They look up
// when she comes, say a line or two, and notice more than they let on.
const near = 96
const lost = 130
const pace = 34
const memory = 25
const seedOf = (text) => [...text].reduce((n, char) => (n * 31 + char.charCodeAt(0)) % 9973, 7)
const list = (value) => (value === undefined ? [] : [value].flat())
const within = (hour, [from, to]) => (from <= to ? hour >= from && hour < to : hour >= from || hour < to)
const is = (load, name) => load.what === name || load.name === name

// What a beat may ask for, and how much it matters: what she carries or has just
// done, then what is so now, then the first meeting, then the hour.
const asks = {
  carrying: [
    6,
    (it, w, what) => !!w.carried && (what === true || list(what).some((n) => is(w.carried, n))),
  ],
  saw: [6, (it, w, what) => list(what).some((one) => w.time - (it.seen[one] ?? -99) < memory)],
  has: [5, (it, w, what) => w.found.has(it.id + '/has/' + what)],
  when: [5, (it, w, what) => w.meets(it, what)],
  found: [
    5,
    (it, w, what) =>
      list(what).every((one) => (one[0] === '!' ? !w.found.has(one.slice(1)) : w.found.has(one))),
  ],
  gear: [5, (it, w, what) => w.gear.has(what)],
  test: [5, (it, w, what) => !!what(w, it)],
  mood: [4, (it, w, what) => it.mood === what],
  quiet: [4, (it, w, what) => w.quiet >= 1 === what],
  dark: [4, (it, w, what) => w.dark > 0.5 === what],
  weather: [4, (it, w, what) => list(what).includes(it.weather)],
  first: [3, (it, w, what) => !w.found.has(it.id + '/met') === what],
  hour: [2, (it, w, what) => within(it.hour, what)],
  again: [1, (it, w, what) => it.talks >= what],
}
const does = new Set(['say', 'sets', 'keep', 'gives', 'feels', 'then', 'hail', 'once'])

function beatOf(beat, who) {
  const full = typeof beat === 'object' && !Array.isArray(beat) ? beat : { say: beat }
  const keys = Object.keys(full)
  const strange = keys.find((key) => !asks[key] && !does.has(key))
  if (strange) throw Error(who + ' does not know what "' + strange + '" means in a beat')
  if (full.gives?.leaves) register(full.gives)
  return { ...full, needs: keys.filter((key) => asks[key]) }
}

const fits = (it, w, beat) => beat.needs.every((key) => asks[key][1](it, w, beat[key]))
const weight = (beat) => Math.max(0, ...beat.needs.map((key) => asks[key][0]))

// Something said about what she did is new again when she does it again.
function fresh(it, beat) {
  const at = it.said.get(beat)
  if (at === undefined) return true
  if (beat.once || beat.gives || beat.hail) return false
  if (beat.saw) return list(beat.saw).some((one) => (it.seen[one] ?? -99) > at)
  return beat.carrying !== undefined && (it.seen.lift ?? -99) > at
}

/** What somebody would say next: the most fitting thing not said yet, or else the oldest. */
export function choose(it, w, only = (beat) => !beat.hail) {
  let best = null
  let old = null
  for (const [n, beat] of it.says.entries()) {
    if (!only(beat) || !fits(it, w, beat) || w.found.has(it.id + '/gave/' + n)) continue
    if (fresh(it, beat)) {
      if (!best || weight(beat) > weight(best)) best = beat
    } else if (!beat.once && !beat.gives && (!old || it.said.get(beat) < it.said.get(old))) old = beat
  }
  return best ?? old
}

function tell(it, w, beat) {
  const words = list(typeof beat.say === 'function' ? beat.say(w, it) : beat.say).map((part) => {
    if (typeof part === 'string') return part
    // `['name', 'text']` is the turn of somebody else in the same land.
    const [id, text] = Object.entries(part)[0]
    return { text, it: it.land.things.find((one) => one.name === id) ?? it }
  })
  it.telling = { beat, line: null }
  if (!words.length) return
  w.say(words, it)
  it.telling.line = w.line
}

function give(it, w, gift) {
  if (typeof gift === 'string') {
    w.gear.give(gift)
    w.event = 'gear'
  } else if (gift.leaves) {
    collect(w, gift)
    w.read(gift)
    w.event = 'read'
  } else {
    const way = Math.sign(w.hero.x - it.x) || it.dir
    w.add(it.land, { ...gift, x: it.x + way * 14, y: it.y - 16 })
    w.event = 'drop'
  }
  w.puff({ x: it.x, y: it.y - 20, count: 6, colors: ['#fff3bb', '#ffcc87'] })
}

// Said to the end. Whatever it was good for happens now.
function conclude(it, w) {
  const { beat } = it.telling
  it.telling = null
  it.talks++
  it.nod = 0.3
  it.said.set(beat, w.time)
  w.found.add(it.id + '/met')
  if (beat.feels !== undefined) it.mood = beat.feels
  if (beat.sets) w.set(it.land, beat.sets, true, beat.keep ?? true)
  if (beat.gives) {
    const n = it.says.indexOf(beat)
    w.found.add(it.id + (n < 0 ? '/gave/' + beat.name : '/gave/' + n))
    give(it, w, beat.gives)
  }
  beat.then?.(w, it)
}

const old = (it) => it.era === 'then'
const carrier = (it, w, x, y) => {
  for (const b of w.boxes)
    if (b.thing !== it && Math.round(b.top) === y && b.left <= x && b.right > x) return b.thing
  return null
}
const stands = (it, w, x, y) =>
  w.plane.filled(x, y, y + 1, old(it)) || w.plane.boards(x, y, old(it)) || !!carrier(it, w, x, y)
const open = (it, w, x, y) => !w.plane.filled(x, y - 30, y - 3, old(it))

// One pixel along the ground, up and down slopes. False where it ends.
function pad(it, w, way) {
  const x = Math.round(it.x) + way
  for (const rise of [0, -1, 1, -2, 2, -3, 3]) {
    const y = it.y + rise
    if (!stands(it, w, x, y) || (rise >= 0 && w.plane.filled(x, y - 1, y, old(it)))) continue
    if (!open(it, w, x + way * 5, y)) return false
    it.x = x
    it.y = y
    return true
  }
  return false
}

function balance(it, w, dt) {
  if (it.free) return
  const x = Math.round(it.x)
  it.under = carrier(it, w, x, it.y)
  if (it.under || stands(it, w, x, it.y)) {
    it.vy = 0
    return
  }
  it.vy = Math.min(420, (it.vy ?? 0) + 900 * dt)
  for (let n = Math.ceil(it.vy * dt); n > 0 && !stands(it, w, x, it.y); n--) it.y++
}

// Where somebody belongs just now, as a distance from the letter in the map.
function post(it, w) {
  const spot = it.at?.find((one) => one.when === undefined || w.meets(it, one.when))
  const [col, row] = spot?.to ?? [0, 0]
  const x = it.homeX + col * 16
  const stroll = it.strolls ? it.strolls[it.turn % it.strolls.length] * 16 : 0
  return { x: x + stroll, around: x, y: it.homeY + row * 16, face: spot?.face ?? it.face }
}

function goTo(it, w, dt) {
  const goal = post(it, w)
  const far = goal.x - it.x
  const { sits } = it.look
  // Nobody sees how people get from one floor to another, or how a stool is moved.
  const unseen = Math.abs(w.hero.x - it.x) > 800 || Math.abs(w.hero.y - it.y) > 400
  // A lift may have taken them somewhere else.
  const astray = !it.under && Math.abs(goal.y - it.y) >= 40
  if (!it.awake || (unseen && (astray || (sits && Math.abs(far) >= 1)))) {
    it.x = goal.around
    it.y = goal.y
    return arrive(it, goal)
  }
  if (Math.abs(far) < 1) return arrive(it, goal)
  if (sits || it.telling || it.stuck > w.time || Math.abs(goal.y - it.y) > 150)
    return (it.walking = false)
  it.walking = true
  it.dir = Math.sign(far)
  it.stride += pace * dt
  for (; it.stride >= 1; it.stride--)
    if (Math.abs(goal.x - it.x) >= 1 && !pad(it, w, it.dir)) {
      it.stuck = w.time + 4
      it.walking = false
      it.turn++
      return
    }
}

function arrive(it, goal) {
  if (it.walking) it.since = it.clock
  it.walking = false
  if (goal.face) it.dir = goal.face
  if (it.strolls && it.clock - it.since > 7 + ((it.seed + it.turn * 5) % 6)) {
    it.turn++
    it.since = it.clock
  }
}

// What she did where somebody could see it, by the names of events and calls.
function watch(it, w, h, gap) {
  if (gap > 330) return
  const now = w.time
  if (w.event) it.seen[w.event] = now
  if (h.swimming) it.seen.swim = now
  if (h.hold) it.seen.climb = now
  if (h.ride) it.seen.ride = now
  if (h.sit > 0.6) it.seen.sit = now
  else if (h.low) it.seen.crawl = now
  if (h.vy < -200 && !h.hold) it.seen.jump = now
  if (h.vy > 420) it.seen.fall = now
  if (h.looking) it.seen.look = now
}

function attend(it, w, dt, gap) {
  const h = w.hero
  const level = Math.abs(h.y - it.y) < 70
  const close = gap < near && level
  if (close && !it.close && w.time > it.greeted) {
    it.glance = 1.3
    const hail = !it.asleep && !w.line && choose(it, w, (beat) => beat.hail)
    if (hail && fresh(it, hail)) tell(it, w, hail)
  }
  if (close) it.greeted = w.time + 9
  it.close = close
  it.glance = Math.max(0, it.glance - dt)
  // A look in passing now and then while she stands about.
  if (close && !it.glance && (it.clock + it.seed) % 6 < dt) it.glance = 0.9
  it.nod = Math.max(0, it.nod - dt)
  const { telling } = it
  if (!telling) return
  if (!telling.line || telling.line.over) return conclude(it, w)
  if (gap < lost && Math.abs(h.y - it.y) < 170) return
  const read = !telling.line.rest.length && arrived(w, telling.line) === telling.line.text.length
  hush(w)
  if (read) conclude(it, w)
  else it.telling = null
}

// Nobody minds being overheard by somebody who sits still.
function mutter(it, w, gap) {
  if (!it.mutters || w.line || w.paper || gap > 230 || it.clock < it.next) return
  const quiet = w.quiet >= 1
  it.next = it.clock + (quiet ? 7 : 19) + ((it.seed + it.spoken * 3) % 7)
  if (!it.spoken && !quiet) return void it.spoken++
  const lines = it.mutters.filter((one) => fits(it, w, one))
  if (!lines.length) return
  const { say } = lines[it.spoken++ % lines.length]
  w.say(say, it, { murmur: true })
}

function weathered(it, w) {
  if (!w.sky || (w.ticks + it.seed) % 60) return
  const sky = forecastAt(w.sky, it.x)
  it.hour = sky.hour
  it.weather = sky.strength > 0.4 ? sky.weather : 'clear'
}

// What was handed over once stays handed over, and a gift left behind is there again.
function recall(it, w) {
  it.ready = true
  for (const name of Object.keys(it.wants)) {
    if (!w.found.has(it.id + '/has/' + name)) continue
    const mine = it.land.things.find((one) => !one.gone && one !== w.carried && is(one, name))
    if (mine) w.remove(mine)
  }
  const beats = [...it.says, ...Object.values(it.wants)]
  for (const [n, beat] of beats.entries()) {
    const key = it.id + '/gave/' + (beat.name ?? n)
    if (beat.gives?.kind && w.found.has(key))
      w.add(it.land, { ...beat.gives, x: it.x + 14, y: it.y - 4 })
  }
}

const wanted = (it, w, load) =>
  load && Object.keys(it.wants).find((name) => is(load, name) && !w.found.has(it.id + '/has/' + name))

function poseOf(it, w) {
  const h = w.hero
  const { look, clock, asleep } = it
  const speaks = w.line?.it === it
  const mouth =
    speaks && arrived(w, w.line) < w.line.text.length
      ? w.line.murmur
        ? 1
        : [1, 2, 0][Math.floor(clock * 8) % 3]
      : 0
  const blink = asleep || (clock + it.seed) % 3.7 < 0.13
  if (asleep) return { act: 'idle', n: 0, gaze: -1, blink }
  if (it.walking) return { act: 'walk', gaze: 0, step: Math.floor(clock * 6) % 4, blink, mouth }
  const seen = !!it.telling || it.glance > 0 || (speaks && !w.line.murmur) || !!it.heed
  const [x, y] = it.heed ?? [h?.x ?? 0, h?.y ?? 0]
  const turn = seen && (x - it.x) * it.dir < -4
  const lift = seen && y < it.y - 40 ? 1 : seen && y > it.y + 40 ? -1 : 0
  const gaze = it.nod > 0 ? -1 : lift
  const begging = it.close && h && wanted(it, w, w.carried)
  if (begging) return { act: 'ask', n: 0, gaze, turn, seen: true, blink, mouth }
  // A pause between two stretches of work, and one for a good look.
  const rest = !it.works || (clock + it.seed * 0.7) % 15 > 12.5 || it.glance > 1
  const speed = look.pace * (w.reduced ? 0.4 : 1) * (it.mood === 'cross' ? 1.6 : 1)
  const n = rest ? 0 : Math.floor(clock * speed) % look.steps
  return { act: rest ? 'idle' : 'work', n, gaze, turn, seen, blink, mouth }
}

const kind = {
  layer: 1,
  reach: 22,
  start(it, w) {
    it.seed = seedOf(it.id)
    it.dir = it.face
    it.mood = it.feels
    it.said = new Map()
    it.seen = {}
    Object.assign(it, { clock: 0, talks: 0, turn: 0, stride: 0, since: 0, next: 6, spoken: 0, vy: 0 })
    Object.assign(it, { glance: 0, nod: 0, greeted: -1, stuck: 0, woken: -1, last: -9, hour: 18 })
    Object.assign(it, { telling: null, heed: null, under: null, weather: 'clear' })
    it.close = it.walking = it.asleep = it.ready = false
    it.away = !w.meets(it)
  },
  step(it, w, dt) {
    it.away = !w.meets(it)
    if (it.away) return
    if (!it.ready) recall(it, w)
    // Awake since the last step, or found again after she was elsewhere.
    it.awake = w.ticks - it.last < 3
    it.last = w.ticks
    it.clock += dt
    const h = w.hero
    const gap = Math.max(0, Math.abs(h.x - it.x))
    weathered(it, w)
    it.asleep = !!it.sleeps && within(it.hour, it.sleeps) && w.time > it.woken
    if (it.heed && w.time > it.heed[2]) it.heed = null
    if (!it.asleep) goTo(it, w, dt)
    balance(it, w, dt)
    watch(it, w, h, gap)
    attend(it, w, dt, gap)
    if (!it.asleep && Math.abs(h.y - it.y) < 150) mutter(it, w, gap)
  },
  hear(it, w, { name, x, y, by }) {
    it.seen[name] = w.time
    if (it.away || by === it) return
    if (it.asleep) {
      if (/thud|crack|roar|bell|whistle|pop/.test(name)) it.woken = w.time + 14
      return
    }
    if (!it.telling) it.heed = [x, y, w.time + 1.6]
  },
  prompt: (it) => (it.away ? null : it.asleep ? 'Wake' : 'Talk'),
  // With full hands: something for them, or something worth a remark.
  wants(it, w, load) {
    if (it.away || it.asleep) return null
    if (it.telling) return 'Talk'
    if (wanted(it, w, load)) return 'Give'
    const beat = choose(it, w)
    return beat?.carrying !== undefined && fresh(it, beat) ? 'Talk' : null
  },
  use(it, w) {
    if (it.asleep) {
      it.woken = w.time + 20
      it.glance = 1.3
      return 'talk'
    }
    if (w.line && !w.line.murmur) {
      onward(w)
      return 'talk'
    }
    const name = wanted(it, w, w.carried)
    if (name) {
      w.remove(w.carried)
      w.found.add(it.id + '/has/' + name)
      tell(it, w, it.wants[name])
      return 'drop'
    }
    const beat = choose(it, w)
    if (beat) tell(it, w, beat)
    else it.nod = 0.4
    return 'talk'
  },
  light(it) {
    const { lamp } = it.look
    if (!lamp || it.away) return null
    return { x: it.x + lamp.x * it.dir, y: it.y + lamp.y, radius: lamp.radius, hot: lamp.hot }
  },
  paint(it, b, w, t) {
    if (it.away) return
    const { look, dir } = it
    const pose = poseOf(it, w)
    look.show(b.ctx, it.x, it.y, pose, dir)
    const { ctx } = b
    if (look.live && !it.asleep) {
      ctx.save()
      ctx.translate(Math.round(it.x), Math.round(it.y))
      if (dir < 0) ctx.scale(-1, 1)
      look.live(b, pose, t, w)
      ctx.restore()
    }
    const { lamp } = look
    if (lamp) emit(ctx, it.x + lamp.x * dir, it.y + lamp.y, lamp.radius, lamp.color, lamp.power)
    if (it.asleep)
      for (let i = 0; i < 3; i++) {
        const u = w.reduced ? (i + 0.5) / 3 : (t * 0.28 + i / 3) % 1
        const x = it.x + dir * (8 + u * 9)
        write(b, 'z', x, it.y - it.h - 2 - u * 15, {
          font: u > 0.5 ? 'plain' : 'small',
          color: '#a9a3c4',
        })
      }
  },
}

/**
 * Somebody. They stand where their letter is, do their work and talk when she presses E.
 *
 * - `id` for the save, `look` a name from `folk/index.js` (ferryman, station, postman, counter, beekeeper,
 *   netboy, vane, gauge, diver, clockmaker, mender, keeper) or a look of your own made with `folk()`
 * - `says` a list of beats. A beat is a text, a list of texts for one press after another (two at most
 *   feels right, `{ otherId: 'text' }` gives somebody else a turn), or `{ say, …conditions, …effects }`:
 *   - conditions: `first` (never met), `when` (a signal), `carrying` (true or the name of a load), `saw` (what
 *     she did near them in the last 25 s: any event or call such as 'splash' or 'throw', and swim, climb,
 *     ride, sit, crawl, jump, fall, look), `has` (what she gave them), `found` (a name in the save, '!' for
 *     not), `gear`, `mood`, `quiet`, `dark`, `weather` ('rain', 'fog' … or 'clear'), `hour: [22, 5]`,
 *     `again` (after so many talks), `test(w, it)`
 *   - effects, once it has been heard to the end: `sets` a signal (kept, unless `keep: false`), `gives` a
 *     thing, a paper or the name of a tool, `feels` a mood, `then(w, it)`
 *   - `hail` they say it themselves when she comes near, `once` never again
 *   The most fitting beat that was not said yet comes first; nothing is repeated before all was heard.
 * - `mutters` what they say to themselves, more often while she sits still; conditions work here too
 * - `wants` by the name of a load: `{ jam: 'Text' }` or `{ jam: { say, sets, gives … } }`. They hold a hand
 *   out when she brings it, and keep it
 * - `at` other places by signal, the first that holds: `[{ when: 'gate', to: [12, 0], face: -1 }]`, in squares
 *   from the letter. They walk there if they can, and are simply there once nobody looks
 * - `strolls` squares they go to and fro between, `[-5, 4]`
 * - `sleeps` hours, `[23, 6]`; noise or E wakes them
 * - `face` 1 or -1, `feels` the mood they begin with, `works` false to only stand there, `voice` a note
 * - `when` they are only there while it holds, `era: 'then'` only on the old page
 * @param {{ id: string, look: any, says?: any[], [more: string]: any }} options
 */
export function person({ id, look, says = [], mutters, wants = {}, face = 1, works = true, ...more }) {
  const drawn = typeof look === 'string' ? looks[look] : look
  if (!drawn) throw Error(id + ' has no look called ' + look)
  return {
    voice: drawn.voice,
    ...more,
    id,
    kind,
    look: drawn,
    face,
    works,
    w: 20,
    h: drawn.tall,
    says: says.map((beat) => beatOf(beat, id)),
    mutters: mutters?.map((beat) => beatOf(beat, id)),
    wants: Object.fromEntries(
      Object.entries(wants).map(([name, beat]) => [name, { ...beatOf(beat, id), name }]),
    ),
  }
}
