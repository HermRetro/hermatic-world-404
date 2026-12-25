import { beatOf, choose, wordsOf } from '../../kit/parts/folk/beats.js'
import { colAt, rowAt } from '../parts/spot.js'
import { silent } from '../parts/gentlemen.js'
import { murmurs, people as words, talks } from '../texts.js'

// What the three gentlemen say to her and to each other. Always between two songs: never over a note, never while
// somebody puts an order together, and not a word while the water is away.
const { small, middle, big } = words
const pause = { aside: 11, talk: 34, poked: 3.4 }
const memory = 25

const saw = (name) => (w, it) => w.time - (it.seen[name] ?? -99) < memory
const beats = {
  small: [
    { first: true, test: saw('beside'), say: small.first },
    { test: saw('poke'), saw: 'poke', say: small.poke },
    { test: (w, it) => it.voice.glow > 0, once: true, say: small.firefly },
    { weather: ['rain', 'storm'], test: saw('beside'), say: small.rain },
    { test: (w, it) => it.hall.guests > w.time, once: true, say: small.tide },
    { first: false, test: saw('beside'), weight: 2, say: small.again },
    ...small.later.map((say) => ({ again: 2, test: saw('beside'), weight: 1, say })),
  ],
  middle: [
    { first: true, test: saw('beside'), say: middle.first },
    { saw: 'poke', say: middle.poke },
    { test: (w, it) => w.time - it.hall.doubted < 8, once: true, say: middle.doubtful },
    { weather: 'fog', say: middle.fog, once: true },
    { when: ['fair', '!low'], once: true, say: middle.fair },
    { first: false, test: saw('beside'), weight: 2, say: middle.again },
    ...middle.later.map((say) => ({ again: 2, test: saw('beside'), weight: 1, say })),
  ],
  big: [
    { saw: 'thrown', once: true, say: big.bounce },
    { first: true, test: saw('beside'), say: big.first },
    { saw: 'poke', say: big.poke },
    { weather: ['rain', 'storm'], once: true, say: big.rain },
    { test: (w, it) => w.time - it.hall.lifted < 14, once: true, say: big.clear },
    { first: false, test: saw('beside'), weight: 2, say: big.again },
    ...big.later.map((say) => ({ again: 2, test: saw('beside'), weight: 1, say })),
  ],
}

// What they talk about among themselves, and when. Each once in a visit.
const wet = (w) => ['rain', 'storm'].includes(w.weather())
/** @type {[string, (w: any, it: any) => boolean][]} */
const topics = [
  ['places', (w, it) => !it.land.kept.concert],
  ['light', (w, it) => it.speakers.small.voice.glow > 0],
  ['guests', (w, it) => it.guests > w.time],
  ['fog', (w) => w.weather() === 'fog'],
  ['rain', wet],
]

function speakerOf(it, name) {
  const voice = it.land.things.find((one) => one.name === name)
  const says = beats[name].map(({ weight, ...beat }) => ({ ...beatOf(beat, name), weight }))
  const own = { id: 'marsh/' + name, land: it.land, hall: it, voice, says, thanks: [], seen: {} }
  return { ...own, said: new Map(), latest: null, talks: 0, weather: 'clear', spot: null, beside: false }
}

const kind = {
  start(it) {
    Object.assign(it, { next: 0, talk: 0, told: new Set(), guests: -9, doubted: -99, lifted: -99 })
    Object.assign(it, { speaking: null, was: 'clear' })
    it.speakers = null
  },
  hear(it, w, { name, note, by }) {
    if (name === 'tune:tide') it.guests = w.time + 30
    // That was the one in the audience: no order at all.
    if (name === 'croak' && note === undefined) it.doubted = w.time
    if (name !== 'croak' || note === undefined) return
    const one = it.speakers && Object.values(it.speakers).find(({ voice }) => voice === by)
    if (one) one.seen.poke = w.time
  },
  step(it, w) {
    it.choir ??= it.land.things.find((one) => one.name === 'choir')
    it.speakers ??= Object.fromEntries(Object.keys(beats).map((name) => [name, speakerOf(it, name)]))
    const h = w.hero
    const col = colAt(it.land, h.x)
    const inHall = col > 292 && col < 326 && rowAt(it.land, h.y) > 19 && rowAt(it.land, h.y) < 33
    const weather = w.weather()
    if (it.was === 'fog' && weather !== 'fog') it.lifted = w.time
    it.was = weather
    for (const one of Object.values(it.speakers)) notices(one, w, h, weather)
    if (it.speaking && (w.line !== it.speaking.line || it.speaking.line.over)) concluded(it, w)
    if (w.line || w.paper || w.hero.old || w.ticks % 15) return
    if (silent(it, w) || busy(it, w)) return
    if (inHall) return void (aside(it, w) || amongThem(it, w))
    // From above one hears them through the roots.
    if (col > 288 && col < 300 && rowAt(it.land, h.y) <= 19 && h.sit > 1) overhear(it, w, murmurs.choir)
  },
}

function notices(one, w, h, weather) {
  const { voice } = one
  one.weather = weather === 'storm' ? 'rain' : weather
  const beside = !!h.ground && Math.abs(h.x - voice.x) < 34 && Math.abs(h.y - voice.y) < 20
  // Coming back after a while counts as coming.
  if (beside && !one.beside) one.seen.beside = w.time
  one.beside = beside
  if (voice.size === 3 && h.flung && h.vy < -400 && Math.abs(h.x - voice.x) < 40)
    one.seen.thrown = w.time
}

/** While they sing or are about to, while an order is put together, and for a breath after a note. */
function busy(it, w) {
  const { score, row, next } = it.choir
  if (score.length || row.length) return true
  if (['rain', 'storm', 'fog'].includes(w.weather()) && next - w.time < 4) return true
  return Object.values(it.speakers).some((one) => w.time - (one.seen.poke ?? -99) < pause.poked)
}

function aside(it, w) {
  if (w.time < it.next) return false
  for (const one of Object.values(it.speakers)) {
    const beat = choose(one, w)
    // What was said before is said again only to somebody who has just come.
    if (!beat || (one.said.has(beat) && !(one.beside && one.greeted !== one.seen.beside))) continue
    one.greeted = one.seen.beside
    w.say(wordsOf(one, w, beat), one.voice)
    it.speaking = { line: w.line, one, beat }
    it.next = w.time + pause.aside
    return true
  }
  return false
}

function concluded(it, w) {
  const { one, beat } = it.speaking
  it.speaking = null
  one.said.set(beat, w.time)
  one.latest = beat
  one.talks++
  w.found.add(one.id + '/met')
}

function amongThem(it, w) {
  if (w.time < it.talk || w.hero.vx) return
  const topic = topics.find(([name, fits]) => !it.told.has(name) && fits(w, it))
  if (!topic) return
  it.told.add(topic[0])
  it.talk = w.time + pause.talk
  const turns = talks[topic[0]].map(([who, text]) => ({ text, it: it.speakers[who].voice }))
  w.say(turns, turns[0].it, { murmur: true })
}

function overhear(it, w, lines) {
  if (w.time < it.talk) return
  it.talk = w.time + pause.talk * 2
  const { middle, big } = it.speakers
  w.say(
    lines.map((text, n) => ({ text, it: [middle, big][n % 2].voice })),
    middle.voice,
    { murmur: true },
  )
}

export const choirTalk = {
  id: 'choir-talk',
  kind,
  square: [306, 27],
  free: true,
  keen: 260,
  w: 16,
  h: 16,
}
