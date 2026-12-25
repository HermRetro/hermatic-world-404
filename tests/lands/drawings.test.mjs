import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import test, { after, before } from 'node:test'
import { brush } from '../../src/art/brush.js'
import * as drawings from '../../src/lands/books/drawings/index.js'
import * as books from '../../src/lands/books/texts.js'
import { sheets } from '../../src/lands/kit/text/paper.js'
import { sketch } from '../../src/lands/kit/text/sketch.js'
import { Sheet } from '../../tools/lands/sheet.mjs'

const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Sheet))
after(() => (globalThis.OffscreenCanvas = original))

// Every collection of papers with its drawings: the books of the world and the papers of each land.
const folder = new URL('../../src/lands/', import.meta.url)
const collections = Object.entries(drawings).map(([name, drawn]) => [name, books[name], drawn])
for (const land of readdirSync(folder)) {
  const file = new URL(land + '/drawings.js', folder)
  if (!existsSync(file)) continue
  const { papers } = await import(new URL(land + '/texts.js', folder).href)
  collections.push([land, papers, (await import(file.href)).default])
}
const each = collections.flatMap(([name, papers, drawn]) =>
  Object.entries(drawn).map(([key, leaf]) => [name + '/' + key, papers[key], leaf]),
)

const edge = 24
/** What a drawing leaves on a sheet with a wide edge round it. */
function paint({ art, tall, look = 'letter' }, wide) {
  const page = new Sheet(wide + 2 * edge, tall + 2 * edge)
  const b = brush(page.getContext())
  const { inks, rough, thick } = sheets[look]
  b.ctx.translate(edge, edge)
  art(sketch(b, inks, { rough, thick }), wide, tall)
  return page
}

function inked({ data, width, height }, tall) {
  let within = 0
  let outside = 0
  for (let y = 0, n = 3; y < height; y++)
    for (let x = 0; x < width; x++, n += 4) {
      if (!data[n]) continue
      if (x >= edge && x < width - edge && y >= edge && y < edge + tall) within++
      else outside++
    }
  return { within, outside }
}

test('Every paper that tells of a drawing has one, and no drawing is without words for it', () => {
  const missing = []
  for (const [name, papers, drawn] of collections)
    for (const [key, { shows }] of Object.entries(papers))
      if (!shows !== !drawn[key]) missing.push(name + '/' + key)
  assert.deepEqual(missing, [])
  assert.deepEqual(
    each.filter(([, paper]) => !paper).map(([name]) => name),
    [],
  )
})

test('A drawing stays on its paper, on a phone as well, and is the same every time', () => {
  const faults = []
  const seen = new Map()
  for (const [name, , leaf] of each) {
    if (!(leaf.tall >= 20 && leaf.tall <= 110)) faults.push(name + ' is ' + leaf.tall + ' high')
    for (const wide of [108, 146, 174]) {
      const page = paint(leaf, wide)
      const { within, outside } = inked(page, leaf.tall)
      if (outside) faults.push(`${name} leaves its paper, ${wide} wide, with ${outside} pixels`)
      if (within < 12) faults.push(`${name} is empty, ${wide} wide`)
      const print = Buffer.from(page.data).toString('base64')
      if (print !== Buffer.from(paint(leaf, wide).data).toString('base64'))
        faults.push(name + ' is different every time')
      if (seen.has(print)) faults.push(name + ' is the same as ' + seen.get(print))
      seen.set(print, name)
    }
  }
  assert.deepEqual(faults, [])
})
