import { cream, ink, peach } from '../../../../art/brush.js'
import { addressee, aloud, called } from '../../text/gained.js'
import { paperOf, wantBooks } from '../../text/pages.js'
import { beatOf } from './beats.js'
import { stays } from './stays.js'
import { give, giveAgain } from './gifts.js'
import { tell } from './talk.js'
import { described, prompts } from '../../../words.js'

// Letters and keepsakes: she has it, they hold out a hand, it is opened, read and put away in a place where
// it can be seen ever after. Until it lies there it is still in her bag, so nothing goes missing halfway.
const takes = 0.5
const opens = 0.9
const puts = 0.5
const near = 56

// Somebody may have had it already in another land, so what counts is the name and not this place.
const waits = (it, w) =>
  w.on(it.land, it.needs) && !w.on(it.land, it.gives) && !w.kept(it) && w.meets(it)

/** What she has with her for somebody, if anything. */
export const owed = (it, w) => (it.paper ? null : (it.post.find((one) => waits(one, w)) ?? null))

// Said once it lies there, and new until it was heard.
const thanksFor = (parcel) => ({
  ...parcel.says,
  weight: 7,
  needs: [...parcel.says.needs, 'test'],
  test: (w) => w.kept(parcel) && !w.found.has(parcel.id + '/heard'),
  then: (w, it) => {
    w.found.add(parcel.id + '/heard')
    parcel.says.then?.(w, it)
  },
})

/** Who gets what can be known once the whole land is there. */
export function sortPost(it) {
  it.post = it.land.things.filter((one) => one.kind === place && one.by?.includes(it.name))
  it.thanks = it.post.filter((one) => one.says).map(thanksFor)
}

/** She hands it over. Somebody asleep takes it asleep and leaves it for the morning. */
export function receive(it, w, parcel) {
  it.paper = { parcel, t: 0, asleep: it.sleeping, brief: it.sleeping || !parcel.paper }
  w.noise(parcel.paper ? 'paper' : 'cloth', it.x, it.y - 20)
}

/** What somebody does with it just now: 'takes', 'opens', 'reads' or 'puts'. */
export function handling({ parcel, t, brief }) {
  if (t < takes) return 'takes'
  if (brief) return 'puts'
  if (t < takes + opens) return 'opens'
  return t < takes + opens + parcel.reads ? 'reads' : 'puts'
}

function handed({ paper, needs, by }) {
  if (paper) return described.letterGiven(addressee(needs.slice('letter:'.length)))
  return described.thingGiven(called(needs), by && addressee(by[0]))
}

// The game is saved with an event. Should this step have one already, the place itself brings it next.
function finish(it, w, parcel) {
  w.keep(parcel)
  w.set(it.land, parcel.gives, true, true)
  parcel.unsaved = true
  aloud(w, handed(parcel))
  w.noise('found', it.x, it.y - 20)
  const [x, y] = [parcel.x, parcel.y - parcel.up]
  w.puff({ x, y, count: 8, vy: -26, gravity: 30, colors: [cream, peach] })
  if (parcel.reward) give(it, w, parcel.reward)
  parcel.then?.(w, it)
}

/** One step of receiving something. */
export function handle(it, w, dt) {
  const { paper } = it
  if (!paper) return
  const { parcel, brief, asleep } = paper
  const before = handling(paper)
  paper.t += dt
  const now = handling(paper)
  if (now !== before && now !== 'puts') w.noise(now === 'opens' ? 'envelope' : 'paper', it.x, it.y - 20)
  if (paper.t < takes + puts + (brief ? 0 : opens + parcel.reads)) return
  it.paper = null
  finish(it, w, parcel)
  const close = Math.abs(w.hero.x - it.x) < 130 && Math.abs(w.hero.y - it.y) < 100
  if (w.line || w.paper || !close) return
  if (!asleep) {
    const thanks = it.thanks[it.post.filter((one) => one.says).indexOf(parcel)]
    if (thanks) tell(it, w, thanks)
  } else if (parcel.mumbles) w.say(parcel.mumbles, it, { murmur: true })
}

function envelope(b, x, y, seed) {
  b.d(ink, x - 5, y - 7, 11, 8)
  b.d(cream, x - 4, y - 6, 9, 6)
  b.d('#c5b6b1', x - 4, y - 1, 9)
  b.d('#c5b6b1', x - 3, y - 4, 4)
  b.d('#c5b6b1', x - 3, y - 2, 3)
  // Everybody has a stamp of their own.
  b.d(['#d9655a', '#4a9392', '#efa855', '#a285be'][seed % 4], x + 2, y - 6, 3, 3)
  b.d(['#603449', '#fff5d9', '#30546a'][seed % 3], x + 3, y - 5)
}
const stampOf = (text) => [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0)

/** What she holds out when she stands before the one it is for. */
export function inHand(it, b, w) {
  const h = w.hero
  if (!h || w.carried || h.hold || h.ride) return
  const parcel = owed(it, w)
  if (!parcel || Math.abs(h.x - it.x) > near || Math.abs(h.y - it.y) > 40) return
  const x = Math.round(h.x) + (Math.sign(it.x - h.x) || 1) * 12
  const y = Math.round(h.y) - (h.low ? 9 : 15)
  if (parcel.paper) envelope(b, x, y, stampOf(parcel.needs))
  else parcel.shows?.(b, x, y + 3)
}

// Things she got for it lie where whoever took it lives, or here if nobody did.
function rewardAgain(it, w) {
  const who = it.land.things.filter((one) => it.by?.includes(one.name))
  giveAgain(who[0] ?? it, w, it.reward)
  const thanked = it.says?.gives && who.find((one) => w.found.has(one.id + '/gave/' + it.says.gift))
  if (thanked) giveAgain(thanked, w, it.says.gives)
}

// The place where it ends up. Whatever lies there open can be read by her as well.
const place = {
  layer: -1,
  reach: 16,
  start(it, w) {
    it.unsaved = false
    if (w.kept(it)) rewardAgain(it, w)
  },
  step(it, w) {
    if (it.open && w.kept(it) && !paperOf(it.needs)) wantBooks(w)
    if (!it.unsaved || w.event) return
    it.unsaved = false
    w.event = 'found'
  },
  // Where nobody takes it there is a sock, a slot or a drawer.
  prompt(it, w) {
    if (it.open && w.kept(it)) return paperOf(it.needs) ? prompts.read : null
    return !it.by && waits(it, w) ? it.asks : null
  },
  wants: (it, w) => place.prompt(it, w),
  use(it, w) {
    if (w.kept(it)) {
      w.read(paperOf(it.needs))
      return 'read'
    }
    w.noise('paper', it.x, it.y - it.up)
    finish(it, w, it)
    it.unsaved = false
    return 'found'
  },
  paint(it, b, w, t) {
    if (w.kept(it)) it.stays(b, Math.round(it.x), Math.round(it.y) - it.up, w, t)
  },
}

function parcelOf({ id, by, stays: look, says, ...more }) {
  const draw = typeof look === 'function' ? look : stays[look]
  if (!draw) throw Error(id + ' cannot stay as "' + look + '"')
  return {
    kind: place,
    id,
    by: by && [by].flat(),
    stays: draw,
    says: says === undefined ? undefined : beatOf(says, id),
    reads: 2,
    up: 0,
    w: 16,
    h: 24,
    ...more,
  }
}

/**
 * The letter for somebody, and the place where it stays once it was read: put it into the map there. With
 * `letter:<who>` in her bag they hold out a hand; afterwards `sent:<who>` is so in the whole world.
 *
 * - `who` whose letter it is, as in `sent:<who>`
 * - `by` who takes it, by the id of a `person` in this land: usually the same name, a list when either of two
 *   may, `null` when nobody is there and E on the place itself posts it (`asks`, the word for that)
 * - `stays` how it lies there: 'pinned', 'folded', 'open', 'framed', 'plane', 'boat', 'none' or
 *   `(b, x, y, w, t) => …`; `up` how many pixels over the ground. She can read it there, unless it is put
 *   away, flies or floats; `open` says otherwise
 * - `says` a beat for afterwards, told at once and still new later if she had gone; `mumbles` what is mumbled
 * - `reward` the name of a tool, a name with a colon, a paper or a thing; `then(w, person)`
 * - `wears` what it puts on them, `reads` seconds, `when` a signal before which it is not asked for
 * @param {any} options
 */
export function letterFor({ who, by = who, stays = 'pinned', asks = prompts.post, ...more }) {
  return parcelOf({
    open: !['none', 'plane', 'boat'].includes(stays),
    id: 'letter-' + who,
    by,
    stays,
    asks,
    needs: 'letter:' + who,
    gives: 'sent:' + who,
    paper: true,
    ...more,
  })
}

/**
 * Something she found that belongs to somebody. The same hands as for a letter, without the reading. She
 * keeps `item:<item>` in her book; that they have it is the kept signal `sets`, `given-<item>` of this land.
 *
 * - `who` the id of the person, `item` its name; `stays`, `says`, `reward`, `then`, `wears`, `when` as above
 * - `shows(b, x, y)` what she holds out
 * @param {any} options
 */
export function keepsakeFor({ who, item, sets = 'given-' + item, stays: look = 'none', ...more }) {
  return parcelOf({
    id: 'keepsake-' + item,
    by: who,
    stays: look,
    asks: prompts.give,
    needs: 'item:' + item,
    gives: sets,
    paper: false,
    ...more,
  })
}
