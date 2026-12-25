// Whether all of the world can be had from a new game, and what comes after what.
//
//   node tools/lands/tour.mjs                every land that is built
//   node tools/lands/tour.mjs marsh canopy   only these, and the old road
//        [--without gear:umbrella,item:key]  what she never picks up, to see what hangs on it
//        [--hands 3]                         so many lands are walked through at the same time
//        [--seconds 200]                     so long each walk may take at most
//
// She sets out on the old road with nothing in her hands and goes into every land that is open to her, as
// through.mjs does with one. What she finds, opens or is given there she has from then on. A land is gone through
// once more when there is something new that it asks for, until nothing new is left anywhere. What every round
// brought is the shape of the adventure. At the end stands what she never got in each land, with the reason.
//
// The old road itself is not walked. Its side trails lead round everything that lies across it, so all of it is open
// from the beginning. What takes more than coming by stands in tests/lands/ways/road.js.
import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { landNamed, lands as built } from '../../src/lands/places.js'
import { everything, foundOf, gears } from './gear.mjs'
import { explore } from './explore.mjs'
import { load, started } from './read.mjs'
import { cameTo, foreign, gains, savedAs, shortcomings, waysInto, waysOf } from './through.mjs'
import { namesOf, promisesOf } from './whole.mjs'
import { outside } from './world.mjs'

/**
 * One walk through a land with what she has by now. `doors` are the places where she comes in and `save` is what
 * she has by its names in a save; `places` are those from which a way leads on into another land.
 */
export function visit(loaded, { deeds = [] }, { doors, save, places, seconds }) {
  const { def } = loaded
  const own = 'on:' + def.id + '/'
  const [from, ...also] = doors
  const walked = explore(def, {
    from,
    also,
    gear: everything.filter((name) => save.includes(foundOf([name])[0])),
    found: save.filter((name) => !name.startsWith(own)),
    on: save.filter((name) => name.startsWith(own)).map((name) => name.slice(own.length)),
    deeds,
    seconds,
    partly: true,
  })
  const signals = [...walked.signals, ...walked.won]
  const rooms = walked.rooms.filter(({ all }) => all)
  return {
    gained: [...new Set([...gains(walked), ...signals.map((name) => nameIn(def.id, name))])],
    stood: places.filter(([, x, y]) => cameTo(walked, { x, y }, 2)),
    been: rooms.filter(({ been }) => been).length,
    rooms: rooms.length,
    wrong: shortcomings(loaded, walked, save),
    // A tool may help anywhere, a key only where there is a lock.
    asks: [
      ...new Set([...foundOf(gears), ...foreign(loaded, deeds), ...[...walked.needs.values()].flat()]),
    ],
  }
}
const nameIn = (id, name) => savedAs(/[:/]/.test(name) ? name : id + '/' + name)

/**
 * The whole way. `ways` has a list of all ways into each land, `{ from: [land, x, y], needs, x, y }`; `walk(id, on)`
 * answers like `visit`; `road` is what the old road has: `{ holds, deeds }`. The answer is `{ save, wrong, rounds }`,
 * where `wrong` has the shortcomings of each land.
 * @param {{ ways: Map<string, any[]>, walk: (id: string, on: any) => any, road?: { holds: string[], deeds: any[] },
 *   without?: string[], tell?: (text: string) => void }} world
 */
export async function tour({
  ways,
  walk,
  road = { holds: [], deeds: [] },
  without = [],
  tell = () => {},
}) {
  const save = new Set()
  const has = (name) => save.has(savedAs(name))
  const gain = (names) => {
    for (const name of names) if (!without.includes(name)) save.add(name)
  }
  // By land: what its last walk brought, and what it had to go by.
  const last = new Map()
  const doors = new Map([...ways.keys()].map((id) => [id, []]))
  const exits = [...ways.values()].flat().flatMap(({ from }) => (from ? [from] : []))

  // What follows from all this without another walk: a deed on the road, a square that goes home.
  function settle() {
    for (let size = -1; size !== save.size;) {
      size = save.size
      gain(road.holds)
      for (const { needs = [], gives } of road.deeds)
        if (needs.every(has)) gain(gives.map((name) => nameIn('road', name)))
      for (const name of [...save])
        if (name.startsWith('square:') && save.has('hole:' + name.slice(7)))
          gain(['home:' + name.slice(7)])
    }
  }
  const standsAt = ([id, x, y]) =>
    id === 'road' || last.get(id)?.stood.some((place) => place[1] === x && place[2] === y)
  function unlock() {
    for (const [id, list] of ways)
      for (const { from, needs = [], x, y } of list) {
        const known = doors.get(id).some((door) => door[0] === x && door[1] === y)
        if (!known && (!from || standsAt(from)) && needs.every(has)) doors.get(id).push([x, y])
      }
  }
  const groundsOf = (id) =>
    JSON.stringify([doors.get(id), (last.get(id)?.asks ?? []).filter((name) => save.has(name))])

  const rounds = []
  for (;;) {
    settle()
    unlock()
    const due = [...ways.keys()].filter(
      (id) => doors.get(id).length && last.get(id)?.grounds !== groundsOf(id),
    )
    if (!due.length) break
    const before = new Set(save)
    await Promise.all(
      due.map(async (id) => {
        const on = {
          doors: [...doors.get(id)],
          save: [...before],
          places: exits.filter(([from]) => from === id),
        }
        const one = await walk(id, on)
        last.set(id, one)
        // What it goes by is what it had, not what others have found meanwhile.
        one.grounds = JSON.stringify([on.doors, one.asks.filter((name) => before.has(name))])
        gain(one.gained)
      }),
    )
    settle()
    const fresh = [...save].filter((name) => !before.has(name))
    rounds.push({ lands: due, fresh })
    tell('round ' + rounds.length + ': ' + due.map((id) => walkedIn(id, last.get(id))).join(', '))
    tell('  she gets ' + inWords(fresh))
  }
  const wrong = new Map()
  for (const id of ways.keys())
    wrong.set(
      id,
      last.get(id)?.wrong ?? ['is never open to her: ' + ways.get(id).map(reasonOf).join('; ')],
    )
  return { save, wrong, rounds }
}
const walkedIn = (id, { been, rooms }) => id + ' ' + been + ' of ' + rooms + ' rooms'
const reasonOf = ({ name, from, needs = [] }) =>
  name + (from ? ' from ' + from[0] : '') + (needs.length ? ', which needs ' + needs.join(', ') : '')

/** Tools and things by name, everything else by its number. */
function inWords(names) {
  const kinds = new Map()
  for (const name of names) {
    const kind = /^(on|[\w ]+):/.exec(name)?.[1] ?? 'other'
    kinds.set(kind, [...(kinds.get(kind) ?? []), name])
  }
  const words = []
  for (const kind of ['gear', 'item', 'tape', 'sky']) words.push(...(kinds.get(kind) ?? []))
  for (const [kind, list] of kinds)
    if (!/^(gear|item|tape|sky)$/.test(kind))
      words.push(list.length + ' ' + (kind === 'on' ? 'signals' : kind))
  return words.join(', ') || 'nothing new'
}

/** What lies on the old road for everybody who comes by. */
function wayside() {
  const { things } = outside().lands.get('road')
  return things.filter((it) => it.when === undefined).flatMap(namesOf)
}

// Every walk is a process of its own, so many at the same time.
function crew(hands, seconds) {
  const line = []
  let busy = 0
  function next() {
    if (busy >= hands || !line.length) return
    busy++
    const { id, on, done, failed } = line.shift()
    const child = fork(fileURLToPath(import.meta.url), ['--walk'])
    child.once('message', done)
    child.once('exit', (code) => {
      busy--
      if (code) failed(Error('the walk through ' + id + ' came to nothing'))
      next()
    })
    child.send({ id, on: { ...on, seconds } })
  }
  return (id, on) =>
    new Promise((done, failed) => {
      line.push({ id, on, done, failed })
      next()
    })
}
function walkFor() {
  process.once('message', async ({ id, on }) => {
    process.send(visit(await load(id), await waysOf(id), on))
    process.disconnect()
  })
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      hands: { type: 'string', default: '3' },
      seconds: { type: 'string', default: '200' },
      walk: { type: 'boolean' },
      without: { type: 'string', default: '' },
    },
  })
  if (values.walk) return walkFor()
  const names = positionals.length ? positionals : built.map(({ id }) => id)
  const ways = new Map()
  for (const id of names) {
    const { left, top } = landNamed(id)
    ways.set(id, waysInto({ id, at: [left, top] }, (await waysOf(id)).enters))
  }
  const road = { holds: wayside(), deeds: (await waysOf('road')).deeds }
  const { save, wrong } = await tour({
    ways,
    walk: crew(Number(values.hands), Number(values.seconds)),
    road,
    without: values.without.split(',').filter(Boolean),
    tell: console.log,
  })
  const missing = promisesOf('road').filter(({ name, x }) => x === undefined && !save.has(name))
  if (missing.length)
    wrong.set('road', ['never gets these: ' + missing.map(({ name }) => name).join(', ')])
  const lines = [...wrong].flatMap(([id, list]) => list.map((text) => id + ' ' + text))
  console.log(lines.join('\n') || 'She gets everything.')
  if (lines.length) process.exitCode = 1
}

if (started(import.meta)) await main()
