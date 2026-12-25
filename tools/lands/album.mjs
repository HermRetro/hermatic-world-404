// Pictures of every room of a land, the way it looks in the game: one file for each room, and sheets with
// nine rooms on each to see them beside each other.
//
//   node tools/lands/album.mjs folder burrows
//        [--rooms "0,0 1,2"]     only these, by column and row
//        [--hours 12,19.4,23]    each room at each of these hours
//        [--weather rain]        in this weather
//        [--gear ...] [--found ...] [--on ...] [--kept ...] [--change ...]   as in shoot.mjs
//        [--after 2]             seconds the land has lived when its picture is taken
//        [--keys "right:12 left:12"]  held at the end of that time, for a land that looks different while she walks
//        [--size 390x844]        a phone
//        [--calm]                reduced motion
//        [--bench name]
//
// She stands as near to the middle of the room as there is ground. Rooms that are all rock are left out, and
// so are the buttons over the picture. The files are named after the room and the hour: `2,1.png`,
// `2,1 at 23.png`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { gearIn } from './gear.mjs'
import { benchId } from './read.mjs'
import { keysOf, studio } from './shoot.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    rooms: { type: 'string' },
    hours: { type: 'string', default: '19.4' },
    weather: { type: 'string', default: 'auto' },
    gear: { type: 'string', default: '' },
    found: { type: 'string', default: '' },
    on: { type: 'string', default: '' },
    kept: { type: 'string', default: '{}' },
    change: { type: 'string' },
    after: { type: 'string', default: '2' },
    keys: { type: 'string', default: '' },
    size: { type: 'string', default: '1280x720' },
    calm: { type: 'boolean' },
    bench: { type: 'string', default: '' },
  },
})
const [folder, land = values.bench && (await benchId(values.bench))] = positionals
if (!folder || !land) throw Error('node tools/lands/album.mjs <folder> <land>')

const list = (text) => text.split(',').filter(Boolean)
const [width, height] = values.size.split('x').map(Number)
const hours = list(values.hours).map(Number)
const wanted = values.rooms?.split(' ').filter(Boolean)
const start = {
  land,
  weather: values.weather,
  gear: gearIn(values.gear),
  found: list(values.found),
  on: list(values.on),
  kept: JSON.parse(values.kept),
  change: values.change && JSON.parse(values.change),
}
const phone = width < height
const across = phone ? 6 : 3
const perSheet = phone ? 12 : 9

mkdirSync(folder, { recursive: true })
const { bench, calm } = values
const desk = await studio({ viewport: { width, height }, bench, calm, bare: true })
try {
  await desk.open({ ...start, x: 0, y: 0, hour: hours[0] })
  const rooms = (await desk.rooms(land)).filter(({ at }) => !wanted || wanted.includes(String(at)))
  const shots = []
  for (const room of rooms)
    for (const hour of hours) {
      await desk.open({ ...start, x: room.x, y: room.y, hour })
      await desk.run([], Math.round(Number(values.after) * 120))
      for (const { keys, ticks } of keysOf(values.keys)) await desk.run(keys, ticks)
      await desk.look((room.left + room.right) / 2, (room.top + room.bottom) / 2)
      const name = room.at + (hours.length > 1 ? ' at ' + hour : '')
      const png = await desk.picture()
      writeFileSync(join(folder, name + '.png'), png)
      shots.push({ name, png })
    }
  for (let n = 0; n * perSheet < shots.length; n++) {
    const part = shots.slice(n * perSheet, (n + 1) * perSheet)
    const sheet = await desk.board(
      part.map(({ png }) => png),
      across,
      part.map(({ name }) => name),
    )
    writeFileSync(join(folder, 'sheet ' + (n + 1) + '.png'), sheet)
  }
  console.log(shots.length + ' pictures of ' + rooms.length + ' rooms in ' + folder)
} finally {
  if (desk.problems.length) console.error(desk.problems.join('\n'))
  await desk.close()
}
