// Pictures of every place where one land goes over into another, each from both sides.
//
//   node tools/lands/borders.mjs folder [land …] [--hours 12,23] [--size 390x844] [--calm] [--single]
//
// Named lands show only their own borders. She stands where she stands when she crosses. Nine of them lie on one
// sheet, `sheet 1.png` and so on; with `--single` each is a picture of its own in full size.
import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { places } from '../../src/lands/places.js'
import { passages, rides } from './agreed.mjs'
import { studio } from './shoot.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    hours: { type: 'string', default: '19.4' },
    size: { type: 'string', default: '1280x720' },
    calm: { type: 'boolean' },
    single: { type: 'boolean' },
  },
})
const [folder, ...only] = positionals
const built = (id) => places.some((one) => one.id === id && one.built)

/** Both sides of every way through, and both ends of every ride. */
function spots() {
  const list = []
  const add = (name, lands, land, at, look = null) => {
    if (built(land) && (!only.length || lands.some((id) => only.includes(id))))
      list.push({ name: name + ' in ' + land, land, at, look })
  }
  for (const { lands, x, floor, y, from, to } of passages)
    for (const [n, id] of lands.entries()) {
      const middle = (from + to) / 2
      if (x !== undefined) add(lands.join('-'), lands, id, [x + (n ? 40 : -40), floor], [x, floor - 70])
      else add(lands.join('-'), lands, id, [middle, n ? y + 60 : y - 20], [middle, y])
    }
  for (const { name, ends } of rides)
    for (const [id, x, y] of ends) add(name, [ends[0][0], ends[1][0]], id, [x, y])
  return list
}

const [width, height] = values.size.split('x').map(Number)
const desk = await studio({ bare: true, calm: values.calm, viewport: { width, height } })
const shots = []
try {
  for (const hour of values.hours.split(',').map(Number))
    for (const { name, land, at, look } of spots()) {
      await desk.open({ land, x: at[0], y: at[1], hour })
      await desk.run([], 90)
      if (look) await desk.look(look[0], look[1])
      shots.push({ name: name + ' ' + hour, png: await desk.picture() })
    }
  if (values.single)
    for (const [n, { name, png }] of shots.entries())
      writeFileSync(`${folder}/${n + 1} ${name}.png`, png)
  else
    for (let n = 0; n * 9 < shots.length; n++) {
      const part = shots.slice(n * 9, n * 9 + 9)
      const names = part.map(({ name }) => name)
      const board = await desk.board(part.map(({ png }) => png), 3, names) // prettier-ignore
      writeFileSync(`${folder}/sheet ${n + 1}.png`, board)
    }
  console.log(shots.length + ' pictures')
} finally {
  if (desk.problems.length) console.error([...new Set(desk.problems)].slice(0, 12).join('\n'))
  await desk.close()
}
