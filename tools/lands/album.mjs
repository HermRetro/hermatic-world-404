// Pictures of every room of a land, the way it looks in the game: one file for each room, and sheets with
// nine rooms on each to see them beside each other.
//
//   node tools/lands/album.mjs folder burrows
//        [--rooms "0,0 1,2"]     only these, by column and row
//        [--hours 12,19.4,23]    each room at each of these hours
//        [--weather ...] [--gear ...] [--found ...] [--on ...] [--kept ...] [--visits ...] [--change ...]
//        [--calm] [--bench ...]  how the land is, see start.mjs
//        [--after 2]             seconds the land has lived when its picture is taken
//        [--keys "right:12 left:12"]  held at the end of that time, for a land that looks different while she walks
//        [--size 390x844]        a phone
//
// She stands as near to the middle of the room as there is ground. Rooms that are all rock are left out, and
// so are the buttons over the picture. The files are named after the room and the hour: `2,1.png`,
// `2,1 at 23.png`.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { benchId } from './read.mjs'
import { studio } from './shoot.mjs'
import { list, options, startOf } from './start.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    ...options,
    rooms: { type: 'string' },
    hours: { type: 'string', default: '19.4' },
    after: { type: 'string', default: '2' },
    keys: { type: 'string', default: '' },
    size: { type: 'string', default: '1280x720' },
  },
})
const [folder, land = values.bench && (await benchId(values.bench))] = positionals
if (!folder || !land) throw Error('node tools/lands/album.mjs <folder> <land>')

const [width, height] = values.size.split('x').map(Number)
const hours = list(values.hours).map(Number)
const wanted = values.rooms?.split(' ').filter(Boolean)
const start = startOf(values, land)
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
      await desk.press(values.keys)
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
