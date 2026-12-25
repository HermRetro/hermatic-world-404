import { onward, hush, arrived } from '../../text/speech.js'
import { collect } from '../../text/pages.js'
import { choose, fits, fresh, is, wordsOf } from './beats.js'

// Talking, muttering and handing things over. Nobody stops working for it, and nothing here ever holds her.
const near = 96
const lost = 130

// `{ name: 'text' }` is the turn of somebody else in the same land.
const turnsOf = (it, words) =>
  words.map((part) => {
    if (typeof part === 'string') return part
    const [id, text] = Object.entries(part)[0]
    return { text, it: it.land.things.find((one) => one.name === id) ?? it }
  })

export function tell(it, w, beat) {
  const words = turnsOf(it, wordsOf(it, w, beat))
  it.telling = { beat, line: null }
  if (!words.length) return
  w.say(words, it)
  it.telling.line = w.line
}

/** Hands her something: the name of a tool or of a thing of the world, a paper, or a thing to carry. */
export function give(it, w, gift) {
  if (typeof gift === 'string') {
    if (gift.includes(':')) w.found.add(gift)
    else w.gear.give(gift)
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
  it.latest = beat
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

/** What she did where somebody could see it, by the names of events and calls. */
export function watch(it, w, h, gap) {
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

export function attend(it, w, dt, gap) {
  const h = w.hero
  const level = Math.abs(h.y - it.y) < 70
  const close = gap < near && level && w.here(it)
  if (close && !it.close && w.time > it.greeted) {
    it.glance = 1.3
    const hail = !it.sleeping && !w.line && !it.paper && choose(it, w, (beat) => beat.hail)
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

// Two who talk to each other: both have to be there, awake, and near enough to be heard.
function chat(it, w) {
  const { chats } = it
  for (let n = 0; n < chats.length; n++) {
    const words = turnsOf(it, chats[(it.chatted + n) % chats.length])
    const here = (one) =>
      !one.away && !one.sleeping && !one.telling && !one.paper && Math.abs(one.x - it.x) < 220
    if (!words.every((turn) => typeof turn === 'string' || here(turn.it))) continue
    it.chatted += n + 1
    w.say(words, it, { murmur: true })
    return true
  }
  return false
}

/** Nobody minds being overheard by somebody who sits still. */
export function mutter(it, w, gap) {
  if (!(it.mutters || it.chats) || w.line || w.paper || gap > 230 || it.clock < it.next) return
  // Whoever is only there on the old page is heard on the old page.
  if (!w.here(it)) return
  const quiet = w.quiet >= 1
  it.next = it.clock + (quiet ? 7 : 19) + ((it.seed + it.spoken * 3) % 7)
  if (!it.spoken && !quiet) return void it.spoken++
  if (it.chats && quiet && it.spoken % 2 === 0 && chat(it, w)) return void it.spoken++
  const lines = (it.mutters ?? []).filter((one) => fits(it, w, one))
  const line = lines[it.murmured % lines.length]
  // The only thing somebody mutters is worth a longer silence.
  if (!line || (line === it.muttered && it.clock < it.again)) return void it.spoken++
  it.murmured++
  it.spoken++
  it.muttered = line
  it.again = it.clock + 40
  w.say(turnsOf(it, wordsOf(it, w, line)), it, { murmur: true })
}

/** What was handed over once stays handed over, and a gift left behind is there again. */
export function recall(it, w) {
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
  // A name nobody has written down is found when the land is entered, not when somebody opens their mouth.
  for (const beat of [...beats, ...(it.mutters ?? []), ...it.thanks])
    if (beat.line !== undefined) wordsOf(it, w, beat)
}

export const wanted = (it, w, load) =>
  load && Object.keys(it.wants).find((name) => is(load, name) && !w.found.has(it.id + '/has/' + name))

/** E while somebody speaks: on with it. Held down, everything goes by quickly. */
export function hurry(it, w, held, dt) {
  it.holding = held && it.telling?.line === w.line && w.line ? it.holding + dt : 0
  if (it.holding < 0.5) return
  it.holding -= 0.12
  onward(w)
}

/** She presses E beside somebody who is awake. */
export function talk(it, w) {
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
}
