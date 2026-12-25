import { cream } from '../../../../art/brush.js'
import { rising } from '../../paint/handset.js'
import { callOf, notesOf, tuneOf } from '../../tunes.js'
import { choirs } from './choirs.js'
import { renamed } from '../../renamed.js'

// Things that answer a tune by its notes: glasses, pipes, lamps, or whatever else
// a land puts there and lets call. What was sung is shown as a row of small marks,
// high notes high, and after a full round so many of them light up as were right.
const settling = 0.8
const showing = 4

/** How many notes stand where they belong. */
export const rightIn = (song, sung) => song.filter((note, i) => note === sung[i]).length

/**
 * What a round was worth: `{ name, right }`. `name` is the song it was, or null. `right` is how many
 * notes were in their place, or null as long as the round is shorter or longer than any song.
 * @param {Record<string, number[]>} songs
 * @param {number[]} sung
 */
export function judge(songs, sung) {
  let right = null
  for (const [name, song] of Object.entries(songs)) {
    if (song.length !== sung.length) continue
    const now = rightIn(song, sung)
    if (now === song.length) return { name, right: now }
    right = Math.max(right ?? 0, now)
  }
  return { name: null, right }
}

/**
 * A choir she plays by hand, one voice after the other.
 *
 * sings({ id: 'glasses', order: [0, 2, 4, 1], songs: { door: [0, 1, 2, 4] } })
 * sings({ id: 'pond', order: [], to: 'croak', songs: { rain: [4, 4, 0], fog: [0, 2, 4] }, seconds: 180 })
 *
 * - `order`  the note of each voice from left to right, 0 the lowest of five. E sounds the nearest one.
 *            Leave it empty for voices that stand elsewhere and call by themselves
 * - `to`     the name of such a call; its `note` counts. It hears as far as `ears`, 700 pixels
 * - `songs`  a signal for each song, and the notes that make it go on
 * - `look`   `glasses`, `pipes` or `lamps`
 * - `gap`    pixels from one voice to the next
 * - `pause`  so many seconds without a note, and it answers what was sung; a full round is answered at once
 * - `keep`   a song that was right stays for good; `seconds` lets it end again after so many
 * - `does`   `(name, it, w)` is told each time, with null for what was no song
 */
export function sings({
  order,
  songs,
  to = null,
  look = 'glasses',
  gap = choirs[look].gap,
  pause = 3,
  keep = false,
  seconds = null,
  ears = 700,
  does = null,
  ...rest
}) {
  renamed('sings', rest, { form: 'look', stay: 'seconds' })
  const longest = Math.max(...Object.values(songs).map((song) => song.length))
  const w = Math.max(16, order.length * gap)
  const h = order.length ? choirs[look].h : 16
  return {
    kind: singing,
    order,
    songs,
    to: to && callOf(to),
    look,
    gap,
    pause,
    lasts: keep,
    seconds,
    does,
    longest,
    w,
    h,
    keen: ears,
    ...rest,
  }
}

const placeOf = (it, i) => (i - (it.order.length - 1) / 2) * it.gap
const nearest = (it, x) => {
  const i = Math.round((x - it.x) / it.gap + (it.order.length - 1) / 2)
  return Math.max(0, Math.min(it.order.length - 1, i))
}

function sung(it, w, note) {
  // A new round begins with an empty row.
  if (it.told) it.row = []
  it.told = null
  it.row.push(note)
  if (it.row.length > it.longest) it.row.shift()
  it.last = w.time
}

function answer(it, w) {
  const { name, right } = judge(it.songs, it.row)
  it.told = { name, right, at: w.time }
  if (name) {
    for (const other of Object.keys(it.songs)) if (it.seconds) w.set(it.land, other, other === name)
    w.set(it.land, name, true, it.lasts)
    it.until = it.seconds ? w.time + it.seconds : Infinity
    it.on = name
  }
  w.noise(name ? 'opened' : 'doubt', it.x, it.y - it.h)
  it.does?.(name, it, w)
}

const singing = {
  runsOn: true,
  layer: -1,
  reach: 10,
  start(it) {
    Object.assign(it, { row: [], told: null, last: 0, struck: it.order.map(() => -9), on: null })
    it.until = Infinity
    it.heard = null
  },
  prompt: (it) => (it.order.length ? choirs[it.look].says : null),
  use(it, w) {
    const i = nearest(it, w.hero.x)
    it.struck[i] = w.time
    const aside = placeOf(it, i)
    w.play(it, it.order[i], { name: 'sung', sound: choirs[it.look].sound, aside, over: 34 })
    sung(it, w, it.order[i])
    return 'operate'
  },
  hear(it, w, { name, note, by }) {
    if (by === it) return
    // A tune lights the voices it would need, but nobody has sung them.
    if (tuneOf(name)) it.heard = { name, at: w.time }
    else if (name === it.to && note !== undefined) sung(it, w, note)
  },
  step(it, w) {
    if (it.row.length && !it.told) {
      const waits = it.row.length === it.longest ? settling : it.pause
      if (w.time - it.last > waits) answer(it, w)
    } else if (it.told && w.time - it.told.at > showing) {
      it.row = []
      it.told = null
    }
    if (it.on && w.time > it.until) {
      w.set(it.land, it.on, false)
      it.on = null
    }
  },
  light: (it, w) => {
    const i = it.struck.findIndex((at) => w.time - at < 0.5)
    return i < 0 ? null : { x: it.x + placeOf(it, i), y: it.y - it.h + 6, radius: 30 }
  },
  paint(it, b, w) {
    const { heard } = it
    const now =
      heard &&
      notesOf(heard.name).find((one) => {
        const age = w.time - heard.at - one.at
        return age >= 0 && age < one.long
      })
    it.order.forEach((note, i) => {
      const age = w.time - it.struck[i]
      const lit = age < 0.5 || now?.degree === note
      const up = lit && !w.reduced ? 2 : 0
      choirs[it.look].paint(b, Math.round(it.x + placeOf(it, i)), Math.round(it.y), note, { lit, up })
    })
  },
  near(it, b, w) {
    if (it.row.length) pips(it, b, w)
    if (it.heard && w.time - it.heard.at < 1)
      rising(b, it.heard.name, it.x, it.y - it.h, w.time - it.heard.at, w.reduced)
  },
}

const step = 9
// Under the feet of the choir, where nothing else is drawn: one mark for each note, and under a full
// round one light for each that was right.
function pips(it, b, w) {
  const { d } = b
  const { row, told } = it
  const x = Math.round(it.x - ((row.length - 1) * step) / 2)
  const y = Math.round(it.y) + 24
  const shake =
    told && !told.name && !w.reduced && w.time - told.at < 0.4 ? Math.round(Math.sin(w.time * 40)) : 0
  row.forEach((note, i) => {
    const v = y - note * 3
    d('#11172f', x + i * step - 3 + shake, v - 2, 6, 5)
    d(told?.name ? '#ffcc87' : cream, x + i * step - 2 + shake, v - 1, 4, 3)
  })
  if (told?.right === null || !told) return
  for (let i = 0; i < row.length; i++) {
    d('#11172f', x + i * step - 2, y + 5, 4, 4)
    d(i < told.right ? '#ffcc87' : '#555073', x + i * step - 1, y + 6, 2, 2)
  }
}
