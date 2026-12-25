import { at } from '../../kit/place.js'
import { xOf, yOf } from '../squares.js'
import { murmurs, talks } from '../texts.js'

// What is called across the Street from one end to the other, and what comes through a floor or a door. Each is heard
// once in a visit, by whoever is near one of those who speak.
const near = 300
const gap = 32
const settles = 1.6
const mouth = (col, floor, h = 34) => ({ x: xOf(col) + 8, y: yOf(floor), h })

// Behind windows and on ladders. Hob and Ash are wherever they are.
const places = {
  inn: mouth(90, 32),
  west: mouth(39, 29),
  shutter: mouth(134, 22, 16),
  cloth: mouth(147, 36),
  foot: mouth(156, 36),
  top: mouth(156, 31),
  loft: mouth(98, 28),
  plates: mouth(90, 32),
}
const day = (from, to) => (w) => w.hour() >= from && w.hour() < to
const on = (name) => (w, it) => w.meets(it, name)
const mended = (w) => w.found.has('home:canopy-1')

/** @type {{ words: any[], when: ((w: any, it: any) => boolean)[], then?: boolean, by?: string }[]} */
const calls = [
  { words: talks.shirts, when: [on('!draught-low'), on('!bees')] },
  { words: talks.washing, when: [on('draught-low'), on('!bees')] },
  { words: talks.mornings, when: [on('bees'), day(5, 11)] },
  { words: talks.landing, when: [on('flown'), day(16, 23)] },
  { words: talks.bottles, when: [mended, day(5, 11)] },
  { words: talks.picnic, when: [mended, day(11, 15)] },
  { words: talks.spoons, when: [on('homes')] },
  { words: murmurs.soup, by: 'loft', when: [day(11, 20)] },
  { words: murmurs.plates, by: 'plates', when: [on('homes')] },
  { words: talks.goodDay, then: true, when: [] },
  { words: talks.wardrobe, then: true, when: [] },
  { words: talks.mrPell, then: true, when: [] },
]
const turns = calls.map(({ words, by, ...call }) => ({
  ...call,
  lines: words.map((one) => (by ? [by, one] : one)),
}))

function speaker(it, name) {
  if (places[name]) return places[name]
  const one = it.land.things.find((thing) => thing.id === it.land.id + '/' + name)
  return one.sleeping || one.telling || one.paper || one.spot?.name === 'inn' ? null : one
}
const hears = (h, { x, y }) => Math.abs(h.x - x) < near && Math.abs(h.y - y) < 130

function heard(it, w, call) {
  if (!!call.then !== !!w.hero.old || !call.when.every((one) => one(w, it))) return null
  const who = [...new Set(call.lines.map(([name]) => name))].map((name) => [name, speaker(it, name)])
  if (!who.every(([, one]) => one) || !who.some(([, one]) => hears(w.hero, one))) return null
  const by = Object.fromEntries(who)
  return call.lines.map(([name, text]) => ({ text, it: by[name] }))
}

const kind = {
  always: true,
  start(it) {
    it.said = new Set()
    it.next = 0
    it.calm = 0
  },
  step(it, w, dt) {
    const h = w.hero
    // Nobody calls into a jump, a talk or a letter.
    it.calm = !w.line && !w.paper && h.ground && Math.abs(h.vx) < 150 ? it.calm + dt : 0
    if (it.calm < settles || w.time < it.next || w.ticks % 20) return
    const call = turns.find((one) => !it.said.has(one) && heard(it, w, one))
    if (!call) return
    w.say(heard(it, w, call), null, { murmur: true })
    it.said.add(call)
    it.next = w.time + gap
  },
}

export const callers = at(100, 35, { kind, id: 'calls', free: true, w: 16, h: 16 })
