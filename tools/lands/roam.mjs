// Plays a land with random keys, the way somebody does who has no idea what anything is for, and says what
// went wrong: errors, places where she got stuck, rooms that wind her back all the time or are slow.
//
//   node tools/lands/roam.mjs burrows          forty seconds of game time in every room
//        [--seconds 120] [--seed 7]            the same seed plays the same way again
//        [--rooms "0,0 1,2"]                   only these, by column and row
//        [--from=-3000,850]                    one long life from this place instead
//        [--gear handheld,cable]               what she has: handheld, cable, umbrella, and key, fork, lens,
//                                              ink, flag; or `all`
//        [--found a,b]                         what has been found or done already
//        [--bench name]                        tests/lands/benches/name.js
//
// The world goes on from room to room, so what she broke in one is still broken in the next. In the middle
// of every room the game is saved, thrown away and loaded again. Being stuck is only a hint: she may have
// been set down in a place that nobody can reach, and in a closed room the hint says so. The exit code is 1 if
// there were errors.
import { parseArgs } from 'node:util'
import { newGame, advance, step } from '../../src/game/index.js'
import { lands } from '../../src/stream/rules.js'
import { colOf, rowOf, leftOf, topOf, size, wide, tall } from '../../src/lands/kit/tiles.js'
import { sense } from '../../src/lands/kit/sense.js'
import { dice, whim } from './habits.mjs'
import { load, started } from './read.mjs'
import { foundOf, gearIn } from './gear.mjs'

const second = Math.round(1 / step)
// The computer may be busy with other things, so only its work for this counts.
const worked = () => {
  const { user, system } = process.cpuUsage()
  return (user + system) / 1000
}

/** A game with the land in it, from what a save knows. */
function begin(def, { x, y }, saved) {
  const g = newGame()
  g.started = true
  const w = lands().wake(g, saved)
  const land = w.lands.get(def.id) ?? w.raise(def)
  lands().visit(g, { land: land.id, x, y })
  // `foot` is the last firm ground she stood on. A game that is loaded goes on from there.
  return { g, w, h: g.hero, land, foot: { x, y } }
}

/** Where she can stand in a room, nearest to its middle. */
function standing({ plane }, land, room) {
  const spots = []
  for (let r = 3; r < tall; r++)
    for (let c = 0; c < wide; c++) {
      const [x, y] = [room.left + c * size + size / 2, room.top + r * size]
      const ground = plane.filled(x, y, y + 1) || plane.boards(x, y)
      const free = !plane.filled(x, y - 40, y - 1) && ![3, 16, 30].some((up) => plane.sharp(x, y - up))
      if (ground && free && plane.landAt(x, y - 8) === land) spots.push({ x, y })
    }
  const far = ({ x, y }) =>
    Math.hypot(x - room.left - (wide * size) / 2, y - room.top - (tall * size) / 2)
  return spots.sort((a, b) => far(a) - far(b))[0]
}

/** Whether there is rock all around the place where she is set down. Then maybe nobody can come there. */
function closed({ plane }, { left, top }, { x, y }) {
  const inside = (px, py) => px >= left && px < left + wide * size && py >= top && py < top + tall * size
  const spots = [[x, y - size / 2]]
  const seen = new Set([String(spots[0])])
  for (const [px, py] of spots) {
    if (!inside(px, py)) return false
    for (const [dx, dy] of [
      [-size, 0],
      [size, 0],
      [0, -size],
      [0, size],
    ]) {
      const next = [px + dx, py + dy]
      if (seen.has(String(next)) || plane.filled(next[0], next[1] - 1, next[1] + 1)) continue
      seen.add(String(next))
      spots.push(next)
    }
  }
  return true
}

function roomsOf(world, land) {
  const list = []
  for (let top = land.top, j = 0; top < land.bottom; top += tall * size, j++)
    for (let left = land.left, i = 0; left < land.right; left += wide * size, i++) {
      const at = standing(world, land, { left, top })
      if (at) list.push({ name: i + ',' + j, at, shut: closed(world, { left, top }, at) })
    }
  return list
}

// The stops of a ride go by the name of the ride.
const named = (it) => (it.ride ?? it).name

/** What must never happen, whatever she does. */
function wrong({ w, h, land }) {
  if (![h.x, h.y, h.vx, h.vy].every(Number.isFinite)) return 'she is nowhere: ' + [h.x, h.y, h.vx, h.vy]
  const lost = land.things.find((it) => !Number.isFinite(it.x) || !Number.isFinite(it.y))
  if (lost) return lost.name + ' is nowhere: ' + [lost.x, lost.y]
  const free = h.ride || w.rewinding || h.hold || h.climbing
  const [x, y] = [Math.round(h.x), Math.round(h.y)]
  // Turned over, the rest of her is below her feet.
  const [from, to] = sense(h) > 0 ? [y - 14, y - 8] : [y + 8, y + 14]
  if (!free && w.plane.filled(x, from, to, !!h.old)) return 'rock'
  return ''
}

// Where she is inside rock, on which page she stands there, and whose ground it is.
function buriedAt({ w, h }) {
  const [x, y] = [Math.round(h.x), Math.round(h.y)]
  const up = 11 * sense(h)
  return {
    at: [x, y],
    page: w.plane.pageAt(x, y - up, !!h.old),
    ground: w.plane.landAt(x, y - up, !!h.old)?.id ?? 'the old road',
  }
}

/**
 * @param {any} def a land
 * @param {{ seconds?: number, seed?: number, rooms?: string[], from?: number[], gear?: string[], found?: string[] }} options
 */
export function roam(def, { seconds = 40, seed = 1, rooms, from, gear = [], found = [] } = {}) {
  const roll = dice(seed)
  const first = { found: [...found, ...foundOf(gear)] }
  let now = begin(def, { x: def.at?.[0] ?? 0, y: def.at?.[1] ?? 0 }, first)
  const places = from
    ? [{ name: 'there', at: { x: from[0], y: from[1] }, shut: false }]
    : roomsOf(now.w, now.land).filter(({ name }) => !rooms || rooms.includes(name))
  const errors = new Map()
  const visited = new Set()
  const used = new Set()
  const report = []

  for (const { name, at, shut } of places) {
    lands().visit(now.g, { land: now.land.id, ...at })
    const life = { name, shut, wound: 0, stuck: null, rock: 0, buried: null, milliseconds: 0, steps: 0 }
    const last = []
    let way = 'right'
    let still = { x: at.x, y: at.y, since: 0 }
    let reloaded = false
    now.foot = at
    const begun = worked()
    while (life.steps < seconds * second) {
      if (roll.next() < 0.12) way = way === 'left' ? 'right' : 'left'
      const { w } = now
      const within = w.target(now.h)?.it
      const mood = { way, reaches: !!within, carried: !!w.carried, gear }
      let said = ''
      for (const { keys, ticks } of whim(roll, mood)) {
        last.push(keys.join('+') + ':' + ticks)
        if (last.length > 12) last.shift()
        said = perform(now, keys, ticks, life, { visited, used })
        // Something new in reach is more interesting than the rest of the habit.
        const next = w.target(now.h)?.it
        if (said || (next && next !== within)) break
      }
      if (said === 'rock') {
        life.rock++
        life.buried ??= buriedAt(now)
      } else if (said) {
        const known = errors.get(said) ?? { text: said, times: 0, room: name, keys: last.join(' ') }
        known.times++
        errors.set(said, known)
        now = begin(def, at, first)
        still = { ...at, since: life.steps }
        continue
      }
      const { h } = now
      if (Math.hypot(h.x - still.x, h.y - still.y) > 2 * size || h.ride || now.w.paper)
        still = { x: h.x, y: h.y, since: life.steps }
      else if (life.steps - still.since > 25 * second) life.stuck = [Math.round(h.x), Math.round(h.y)]
      if (!reloaded && life.steps > (seconds * second) / 2) {
        reloaded = true
        const saved = JSON.parse(JSON.stringify(lands().keep(now.w)))
        now = begin(def, now.foot, saved)
      }
    }
    life.milliseconds = (worked() - begun) / life.steps
    report.push(life)
  }
  const useful = [
    ...new Set(now.land.things.filter((it) => it.kind.use && (it.ride || !it.fresh)).map(named)),
  ]
  const never = useful.filter((name) => !used.has(name))
  return { land: now.land, lives: report, errors: [...errors.values()], visited, never, useful, seed }
}

/** Holds some keys until something new is in reach. Says what went wrong, or nothing. */
function perform(now, keys, steps, life, { visited, used }) {
  const { h, w } = now
  const before = w.target(h)?.it
  const on = (key) => keys.includes(key)
  const held = { left: on('left'), right: on('right'), up: on('up'), down: on('down') }
  if (before && on('use')) used.add(named(before))
  try {
    for (let i = 0; i < steps; i++) {
      const press = i === 0
      const winding = !!w.rewinding
      advance(now.g, {
        ...held,
        held: on('jump'),
        holdUse: on('use'),
        jump: press && on('jump'),
        use: press && on('use'),
        upTap: press && on('up'),
        drop: press && on('down'),
      })
      life.steps++
      if (!winding && w.rewinding) life.wound++
      if (i % 8) continue
      visited.add(colOf(h.x) + ',' + rowOf(h.y - 1))
      if (h.ground && !h.ground.land && !h.old && !h.ride) now.foot = { x: h.x, y: h.y - 1 }
      const near = w.target(h)?.it
      if (near && near !== before) break
    }
  } catch (error) {
    const lines = String(error.stack).split('\n').slice(0, 4)
    return lines
      .map((line) => line.trim().replace(/file:\/\/\S*?\/(src|tools|tests)\//, '$1/'))
      .join('\n    ')
  }
  return wrong(now)
}

/** The result in words. */
export function report({ land, lives, errors, visited, never, useful, seed }) {
  const lines = []
  const place = ([x, y]) =>
    'square ' + (colOf(x) - land.col0) + ',' + (rowOf(y - 1) - land.row0) + ' (x ' + x + ', y ' + y + ')'
  for (const { text, times, room, keys } of errors)
    lines.push('ERROR in room ' + room + ', ' + times + ' times: ' + text + '\n    keys: ' + keys)
  for (const { name, shut, wound, stuck, rock, buried, milliseconds } of lives) {
    if (rock > 2)
      lines.push(
        'room ' +
          name +
          ': she was inside rock ' +
          rock +
          ' times, first at ' +
          place(buried.at) +
          ', in the ground of ' +
          buried.ground +
          (buried.page ? ' on the page ' + buried.page : ''),
      )
    const why = shut ? ', but she was put into a closed room' : ''
    if (stuck)
      lines.push('room ' + name + ': did not get away from ' + place(stuck) + ' for 25 seconds' + why)
    if (wound > 12) lines.push('room ' + name + ': wound her back ' + wound + ' times')
    if (milliseconds > 0.6) lines.push('room ' + name + ': ' + milliseconds.toFixed(2) + ' ms a step')
  }
  if (never.length)
    lines.push(
      'never used ' +
        never.length +
        ' of ' +
        useful.length +
        ' things that answer E: ' +
        never.join(', '),
    )
  const usual = lives.map((one) => one.milliseconds).sort((a, b) => a - b)[lives.length >> 1] ?? 0
  lines.push(
    land.id +
      ': ' +
      lives.length +
      ' rooms, seed ' +
      seed +
      ', ' +
      visited.size +
      ' squares walked, ' +
      usual.toFixed(3) +
      ' ms a step, ' +
      errors.length +
      ' errors',
  )
  return lines
}

if (started(import.meta)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      seconds: { type: 'string', default: '40' },
      seed: { type: 'string', default: '1' },
      rooms: { type: 'string' },
      from: { type: 'string' },
      gear: { type: 'string', default: '' },
      found: { type: 'string', default: '' },
      bench: { type: 'string' },
    },
  })
  const list = (text) => text.split(',').filter(Boolean)
  const { def } = values.bench ? await load(values.bench, true) : await load(positionals[0])
  const result = roam(def, {
    seconds: Number(values.seconds),
    seed: Number(values.seed),
    rooms: values.rooms?.split(' ').filter(Boolean),
    from: values.from && list(values.from).map(Number),
    gear: gearIn(values.gear),
    found: list(values.found),
  })
  console.log(report(result).join('\n'))
  if (result.errors.length) process.exitCode = 1
}
