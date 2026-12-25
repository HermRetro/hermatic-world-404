import { emit } from '../../../lighting/lights.js'
import { hush } from '../text/speech.js'
import { write } from '../text/write.js'
import { inBed, poseOf, sounds } from './folk/attitude.js'
import { apartFrom, beatOf, choose, fresh, owing } from './folk/beats.js'
import { weathered, within } from './folk/hours.js'
import { looks } from './folk/index.js'
import { handle, inHand, owed, receive, sortPost } from './folk/letters.js'
import { follow, routeOf, setOut } from './folk/route.js'
import { balance, goTo } from './folk/stroll.js'
import { attend, hurry, mutter, recall, rehearse, talk, wanted, watch } from './folk/talk.js'
import { prompts } from '../../words.js'

export { letterFor, keepsakeFor } from './folk/letters.js'
export { bagOf, handOver } from './folk/bag.js'

// People have something to do and go on doing it while they talk. They look up
// when she comes, say a line or two, and notice more than they let on.
const seedOf = (text) => [...text].reduce((n, char) => (n * 31 + char.charCodeAt(0)) % 9973, 7)

// Days, letters and thanks lead to other things, and printing somebody should not print them all.
function apart(it, links) {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
}

function begin(it, w) {
  it.seed = seedOf(it.id)
  it.dir = it.face
  it.mood = it.feels
  it.said = new Map()
  it.seen = {}
  apart(it, { plans: new Map(), trip: setOut(), post: [], thanks: [], paper: null, latest: null })
  Object.assign(it, { clock: 0, talks: 0, turn: 0, since: 0, next: 6, spoken: 0, vy: 0 })
  Object.assign(it, { glance: 0, nod: 0, greeted: -1, stuck: 0, woken: -1, last: -9, hour: 18 })
  Object.assign(it, { murmured: 0, chatted: 0, again: 0, holding: 0, struck: 0 })
  Object.assign(it, { telling: null, heed: null, under: null, weather: 'clear' })
  Object.assign(it, { spot: null, muttered: null })
  it.close = it.walking = it.climbing = it.sleeping = it.ready = it.busy = false
  it.away = !w.meets(it)
  recall(it, w)
}

// Where they are and whether they are there at all.
function wander(it, w, dt) {
  const h = w.hero
  const unseen = Math.abs(h.x - it.x) > 800 || Math.abs(h.y - it.y) > 400
  it.busy = !!it.telling || !!it.paper
  if (it.route) return follow(it, w, dt, unseen)
  if (!it.sleeping || inBed(it)) goTo(it, w, dt, unseen)
  balance(it, w, dt)
  return true
}

const kind = {
  layer: 1,
  reach: 22,
  // Whatever is two squares high they get through, tall as they are, and nothing she leaves lying stops them.
  stoops: 30,
  sidesteps: true,
  start: begin,
  step(it, w, dt) {
    it.away = !w.meets(it)
    if (it.away) return
    const far = Math.abs(w.hero.x - it.x) > 900 || Math.abs(w.hero.y - it.y) > 620
    // Awake since the last step, or found again after she was elsewhere.
    it.awake = !far && w.ticks - it.last < 3
    if (!far) it.last = w.ticks
    // Whatever was being handed over when she left is still in her bag.
    if (!it.awake) it.paper = null
    if (!it.ready) {
      sortPost(it)
      rehearse(it, w)
    }
    it.clock += dt
    weathered(it, w)
    it.away = !wander(it, w, dt)
    if (far) return
    if (it.away) return void (it.paper = null)
    const tired = inBed(it) || (!!it.sleeps && within(it.hour, it.sleeps))
    it.sleeping = tired && w.time > it.woken
    if (it.heed && w.time > it.heed[2]) it.heed = null
    const h = w.hero
    const gap = Math.abs(h.x - it.x)
    watch(it, w, h, gap)
    attend(it, w, dt, gap)
    handle(it, w, dt)
    if (gap < 260) sounds(it, w)
    if (!it.sleeping && !it.paper && Math.abs(h.y - it.y) < 150) mutter(it, w, gap)
  },
  // What they were saying goes with their page. Whatever hangs on it is still owed, and they begin again.
  leave(it, w) {
    if (w.line?.it === it || (it.telling && it.telling.line === w.line)) hush(w)
    Object.assign(it, { telling: null, paper: null, close: false, greeted: -1 })
  },
  push: (it, w, h, input, dt) => hurry(it, w, input.holdUse, dt),
  hear(it, w, { name, x, y, by }) {
    it.seen[name] = w.time
    if (it.away || by === it) return
    if (it.sleeping) {
      if (/thud|crack|roar|bell|whistle|pop/.test(name)) it.woken = w.time + 14
      return
    }
    if (!it.telling) it.heed = [x, y, w.time + 1.6]
  },
  prompt(it, w) {
    if (it.away || it.paper) return null
    if (owed(it, w) && !it.telling) return prompts.give
    return it.sleeping ? prompts.wake : prompts.talk
  },
  // With full hands: something for them, or something worth a remark.
  wants(it, w, load) {
    if (it.away || it.paper) return null
    if (it.telling) return prompts.talk
    if (owed(it, w)) return prompts.give
    if (it.sleeping) return null
    if (wanted(it, w, load)) return prompts.give
    if (owing(it, w)) return prompts.talk
    const beat = choose(it, w)
    return beat?.carrying !== undefined && fresh(it, beat) ? prompts.talk : null
  },
  use(it, w) {
    const parcel = !it.telling && owed(it, w)
    if (parcel) {
      receive(it, w, parcel)
      return 'talk'
    }
    if (it.sleeping) {
      it.woken = w.time + 20
      it.glance = 1.3
      return 'talk'
    }
    return talk(it, w)
  },
  light(it) {
    const { lamp } = it.look
    if (!lamp || it.away) return null
    return { x: it.x + lamp.x * it.dir, y: it.y + lamp.y, radius: lamp.radius, hot: lamp.hot }
  },
  paint(it, b, w, t) {
    const { look, dir } = it
    const { ctx } = b
    if (look.stays && w.meets(it)) {
      ctx.save()
      ctx.translate(it.homeX, it.homeY)
      look.stays(b)
      ctx.restore()
    }
    if (it.away) return
    const pose = poseOf(it, w)
    look.show(ctx, it.x, it.y, pose, dir)
    if (look.live && !it.sleeping) {
      ctx.save()
      ctx.translate(Math.round(it.x), Math.round(it.y))
      if (dir < 0) ctx.scale(-1, 1)
      look.live(b, pose, t, w)
      ctx.restore()
    }
    const { lamp } = look
    if (lamp) emit(ctx, it.x + lamp.x * dir, it.y + lamp.y, lamp.radius, lamp.color, lamp.power)
    inHand(it, b, w)
    if (it.sleeping) snores(it, b, w, t, pose.act === 'lie')
  },
}

// Whoever is on the way has to be known about also where nobody is: they may be coming here.
const traveller = { ...kind, always: true }

// Small letters rise from wherever the head is.
function snores(it, b, w, t, lies) {
  const [from, high] = lies ? [-16, 16] : [8, it.h + 2]
  for (let i = 0; i < 3; i++) {
    const u = w.reduced ? (i + 0.5) / 3 : (t * 0.28 + i / 3) % 1
    write(b, 'z', it.x + it.dir * (from + u * 9), it.y - high - u * 15, {
      font: u > 0.5 ? 'plain' : 'small',
      color: '#a9a3c4',
    })
  }
}

/**
 * Somebody. They stand where their letter is, do their work and talk when she presses E.
 *
 * - `id` for the save, `look` a name from `folk/index.js` or a look of your own made with `folk()`
 * - `says` a list of beats. A beat is a text, a list of texts for one press after another (two at most
 *   feels right, `{ otherId: 'text' }` gives somebody else a turn), or `{ say, …conditions, …effects }`:
 *   - `line: 'name'` instead of `say` takes the text from `lines`, or from the `texts` of the land
 *   - conditions: `first` (never met), `when` (a signal), `carrying` (true or the name of a load), `saw` (what
 *     she did near them in the last 25 s: any event or call such as 'splash' or 'throw', and swim, climb,
 *     ride, sit, crawl, jump, fall, look), `has` (what she gave them), `found` (a name in the save, '!' for
 *     not), `gear`, `mood`, `quiet`, `dark`, `weather` ('rain', 'fog' … or 'clear'), `hour: [22, 5]`,
 *     `stop` (the `name` of where they are), `again` (after so many talks), `test(w, it)`
 *   - effects, once it has been heard to the end: `sets` a signal (kept, unless `keep: false`), `gives` a
 *     thing, a paper, the name of a tool or a name with a colon, `feels` a mood, `then(w, it)`
 *   - `hail` they say it themselves when she comes near, `once` never again
 *   The most fitting beat that was not said yet comes first; nothing is repeated before all was heard, and
 *   never twice in a row.
 * - `mutters` what they say to themselves, more often while she sits still; conditions work here too
 * - `chats` talks with somebody else, overheard when she sits near: `[[{ ada: 'Rain.' }, { bram: 'No.' }]]`
 * - `wants` by the name of a load: `{ jam: 'Text' }` or `{ jam: { say, sets, gives … } }`. They hold a hand
 *   out when she brings it, and keep it. Letters and keepsakes: see `letterFor` and `keepsakeFor`
 * - what they do: `act` 'work', 'sit', 'lie', 'doze', 'wave', 'point' (`up` from -1 to 1), 'carry' (`holds`
 *   what), `job` a name from `folk/jobs.js`, `seat` how many pixels they sit over the ground or `on`
 *   the id of a chair, without which they stand, `holds` what they read or carry
 * - `at` other places by signal or hour, the first that holds: `[{ when: 'gate', hour: [22, 6], to: [12, 0],
 *   face: -1 }]`, in squares from the letter, with everything of what they do. They walk there if they can,
 *   and are simply there once nobody looks
 * - `strolls` squares they go to and fro between, `[-5, 4]`
 * - `route` a whole day instead of `at`: a list of stops by the hour, or `{ clock, stops, … }`
 *   - a stop is `{ at: 8, to: [col, row] }`: when they set out for it and where it is, with everything of
 *     what they do, `face`, `name`, `when`, `carries` on the way there and `gone`, not to be seen while there
 *   - `by` the way there, where it is more than walking on: `[[4, 0], { straight: [4, -6] },
 *     { lift: 'id' }]`; `straight` is a ladder, a rope or stairs of boards, a lift is taken to its other end
 *   - `clock` 'hour', 'visit' or `(w, land, it) => number`; `every` how much of it a round takes, `second`
 *     how many seconds one of it lasts; `strict` they are always exactly where the clock says, also backwards
 *   - `pace` in pixels a second, `excuse` what they say when she stands in the way, `waits` they never go
 *     round her, `passes(thing)` true for what shuts the way for everybody else: they know a way past it
 * - `sleeps` hours, `[23, 6]`; noise or E wakes them. Whoever lies or dozes at a stop sleeps there
 * - `wears` by signal, for looks that can: `{ cap: 'given-cap' }`
 * - `face` 1 or -1, `feels` the mood they begin with, `works` false to only stand there, `voice` a note
 * - `when` they are only there while it holds, `era: 'then'` only on the old page
 * @param {{ id: string, look: any, says?: any[], [more: string]: any }} options
 */
export function person({ id, look, says = [], mutters, wants = {}, route, wears = {}, ...more }) {
  const drawn = typeof look === 'string' ? looks[look] : look
  if (!drawn) throw Error(id + ' has no look called ' + look)
  const beats = says.map((beat) => beatOf(beat, id))
  const answers = Object.entries(wants).map(([name, beat]) => [
    name,
    { ...beatOf(beat, id), wanted: name },
  ])
  apartFrom([...beats, ...answers.map(([, beat]) => beat)], id)
  return {
    voice: drawn.voice,
    face: 1,
    works: true,
    ...more,
    id,
    kind: route ? traveller : kind,
    look: drawn,
    wears,
    route: route && routeOf(id, route),
    w: 16,
    h: drawn.tall,
    says: beats,
    mutters: mutters?.map((beat) => beatOf(beat, id)),
    wants: Object.fromEntries(answers),
  }
}
