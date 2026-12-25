import assert from 'node:assert/strict'
import test from 'node:test'
import { neighbours, bordersOf, second, seeming } from '../../../src/lands/kit/paint/borders.js'
import { painted } from '../../../src/lands/kit/paint/cells.js'
import { cell, sitting } from '../../../src/lands/kit/paint/ground.js'
import { hems } from '../../../src/lands/kit/paint/hems.js'
import { begin } from '../../../src/lands/kit/paint/patience.js'
import { share } from '../../../src/lands/kit/paint/skies.js'
import { colOf, rowOf, solid } from '../../../src/lands/kit/tiles.js'
import { open } from '../../helpers/land.mjs'
import { slow } from '../../helpers/slow.mjs'

const [x0, y0] = [51200, 6148]
const line = x0 + 640
// A corridor with rock above and below that goes through both lands.
const map = Array.from({ length: 20 }, (_, r) => (r > 5 && r < 14 ? '.' : '#').repeat(40)).join('\n')
const tones = {
  left: { rock: 0xff000011, wall: 0xff000022 },
  right: { rock: 0xff000033, wall: 0xff000044 },
}
const def = (id, x, more = {}) => ({
  id,
  at: [x, y0],
  rooms: [{ at: [0, 0], map }],
  look: {
    materials: { 1: { soft: false, tone: () => tones[id].rock } },
    back: { tone: () => tones[id].wall },
    passes: [],
  },
  ...more,
})
const finished = (land, x, y = y0) => {
  const job = sitting(land, x, y)
  for (;;) {
    const { done, value } = job.next()
    if (done) return value.pixels
  }
}

/** Two lands side by side, on a page that only remembers pixels. */
function pair(visit, manners = {}, more = {}) {
  const page = slow({ price: 0 })
  try {
    const { w, land: left } = open(def('left', x0, more), { x: line - 100, y: y0 + 14 * 16 })
    const right = w.raise(def('right', line, more))
    neighbours()(w.lands.values(), manners)
    return visit({ w, left, right, page })
  } finally {
    page.end()
  }
}

test('A land without neighbours is painted as it was before anybody asked for them', () => {
  const page = slow({ price: 0 })
  try {
    const { w, land } = open(def('left', x0), { x: x0 + 100, y: y0 + 14 * 16 })
    const before = finished(land, x0 + 512)
    neighbours()(w.lands.values())
    assert.equal(bordersOf(land).length, 0)
    assert.equal(Buffer.compare(Buffer.from(before.buffer), Buffer.from(finished(land, x0 + 512).buffer)), 0) // prettier-ignore
  } finally {
    page.end()
  }
})

test('Rock stays rock and air stays air: a border only changes what they look like', () => {
  pair(({ w, left, right }) => {
    const seen = new Set()
    for (const [land, x] of [
      [left, x0 + 512],
      [right, line - 128],
    ]) {
      const pixels = finished(land, x)
      for (let v = 0; v < cell; v++)
        for (let u = 0; u < cell; u++) {
          const wx = x + u
          if (wx < land.left || wx >= land.right) continue
          const rock = (w.plane.bitsAt(colOf(wx), rowOf(y0 + v)) & solid) > 0
          const tone = pixels[v * cell + u]
          const [one, other] = rock ? ['rock', 'wall'] : ['wall', 'rock']
          assert.ok(tone === tones.left[one] || tone === tones.right[one], `${other} at ${wx},${y0 + v}`)
          if (Math.abs(wx - line) < 44) seen.add(land.id + tone)
          else assert.equal(tone, tones[land.id][one], 'far from the line nothing is different')
        }
    }
    assert.equal(seen.size, 8, 'both reach into both')
  })
})

test('The wall of a room goes on into open air next to it, and rock does not', () => {
  const page = slow({ price: 0 })
  try {
    const { w, land: left } = open(def('left', x0), { x: line - 100, y: y0 + 14 * 16 })
    const outside = map
      .replaceAll('.', ':')
      .replace(/^([^\n]*\n){8}/, (rows) => rows.replaceAll('#', ':'))
    const right = w.raise(def('right', line, { rooms: [{ at: [0, 0], map: outside }] }))
    neighbours()(w.lands.values())
    assert.equal(bordersOf(left).length, 1)
    const pixels = finished(right, line - 128)
    const row = (y) => new Set(pixels.subarray(y * cell + 128, (y + 1) * cell))
    const all = (from, to) =>
      new Set(Array.from({ length: to - from }, (_, n) => [...row(from + n)]).flat())
    assert.deepEqual([...all(0, 96)], [0], 'beside rock the air stays empty')
    assert.deepEqual(all(96, 128), new Set([0, tones.left.wall]))
  } finally {
    page.end()
  }
})

test('Both lands answer the same about a place, and their skies too', () => {
  pair(({ left, right }) => {
    const [border] = bordersOf(left)
    assert.ok(border === bordersOf(right)[0])
    for (let y = y0; y < y0 + 320; y += 7) {
      assert.equal(second(border, line - border.wide, y), false)
      assert.equal(second(border, line + border.wide, y), true)
      assert.equal(share(border, line - border.sky, y), 0)
      assert.equal(share(border, line + border.sky, y), 1)
    }
    // Where the line ends, nobody reaches over: a third land may lie there.
    assert.equal(second(border, line - 1, y0), false)
    assert.equal(second(border, line, y0), true)
  })
})

test('A piece of rock that goes up to another land goes over into it, and one that says nothing does not', () => {
  const page = slow({ price: 0 })
  try {
    const piece = { at: [0, -10], size: [40, 10] }
    for (const joins of [undefined, 'left']) {
      const { w, land } = open(def('left', x0), { x: x0 + 100, y: y0 + 14 * 16 })
      const below = def('right', x0)
      below.at = [x0, y0 + 480]
      below.look = { ...below.look, fringe: [{ ...piece, joins }] }
      const under = w.raise(below)
      neighbours()([land, under])
      assert.equal(bordersOf(land).length, joins ? 1 : 0)
      if (!joins) continue
      const [border] = bordersOf(land)
      assert.deepEqual([border.line, border.sky], [y0 + 320, 0])
      const like = new Set()
      for (let x = x0 + 60; x < x0 + 580; x += 3)
        for (const y of [y0 + 310, y0 + 330])
          like.add((y < border.line) + ' ' + seeming(y < border.line ? land : under, x, y).id)
      assert.equal(like.size, 4, 'both reach into both')
      const pixels = finished(under, x0 + 256, y0 + 256)
      assert.ok(pixels.includes(tones.left.rock) && pixels.includes(tones.right.rock))
    }
  } finally {
    page.end()
  }
})

test('A sheet that is torn off has one edge from top to bottom', () => {
  pair(
    ({ left }) => {
      const [border] = bordersOf(left)
      for (let y = y0; y < y0 + 320; y++) {
        let turns = 0
        for (let x = line - 30; x < line + 30; x++)
          if (second(border, x, y) !== second(border, x + 1, y)) turns++
        assert.equal(turns, 1)
        assert.equal(share(border, line + 3, y), second(border, line + 3, y) ? 1 : 0)
      }
    },
    { 'left right': { torn: 3, wide: 26 } },
  )
})

test('What changes on the other side is painted on this side too, and who leaves is forgotten', () => {
  pair(({ w, left, right, page }) => {
    const cells = painted()
    const picture = () => {
      begin()
      page.copies.length = 0
      cells.show(page.screen.getContext(), left, [{ name: 'now', rects: [[line - 128, y0, 128, 256]] }])
      cells.tidy()
      return page.copies[0][0]
    }
    const first = picture()
    assert.ok(picture() === first, 'nothing is painted twice')
    w.plane.write(right, right.sheet, [0, 8], ['##', '##'])
    assert.ok(picture() !== first)
    const last = picture()
    neighbours()([left])
    const alone = picture()
    assert.ok(alone !== last)
    assert.ok(alone.pixels.every((tone) => tone === 0 || Object.values(tones.left).includes(tone)))
  })
})

test('What hangs under a land hangs only where there is rock above it and open air below', () => {
  const page = slow({ price: 0 })
  try {
    const ground = Array.from({ length: 20 }, () => '#'.repeat(40)).join('\n')
    // A shaft in the middle of the upper land, and a wall below its right half.
    const above = Array.from({ length: 20 }, () => '#'.repeat(18) + '....' + '#'.repeat(18)).join('\n')
    const below = Array.from({ length: 20 }, () => ':'.repeat(30) + '#'.repeat(10)).join('\n')
    const one = def('left', x0, { rooms: [{ at: [0, 0], map: above }] })
    const { w, land } = open(one, { x: x0 + 100, y: y0 + 100 })
    const under = def('right', x0 - 640, { rooms: [{ at: [0, 0], map: ground.replaceAll('#', ':') }, { at: [1, 0], map: below }] }) // prettier-ignore
    under.at = [x0 - 640, y0 + 320]
    w.raise(under)
    neighbours()(w.lands.values(), { 'left right': { hem: 'crowns', tones: ['#111111', '#222222', '#333333', '#444444'] } }) // prettier-ignore
    const drawn = new Map()
    const ctx = { drawImage: (image, x) => drawn.set(x, image) }
    hems()(ctx, w, [land], { ox: x0 - 200, oy: y0 + 200, W: 1000, H: 360 })
    const covered = (x) => {
      const left = Math.floor(x / 256) * 256
      const pixels = drawn.get(left)?.pixels
      return pixels ? pixels.some((tone, i) => tone !== 0 && i % 256 === x - left) : false
    }
    assert.ok(covered(x0 + 150))
    for (let x = x0 - 40; x < x0; x++) assert.equal(covered(x), false, 'past the end of the wood')
    for (let x = x0 + 18 * 16; x < x0 + 22 * 16; x++) assert.equal(covered(x), false, 'in the shaft')
    // Up to the wall there is no gap, and only a few leaves reach over its edge.
    for (let x = x0 + 26 * 16; x < x0 + 30 * 16; x++) assert.ok(covered(x), 'beside the wall')
    for (let x = x0 + 31 * 16; x < x0 + 640; x++) assert.equal(covered(x), false, 'before the wall')
  } finally {
    page.end()
  }
})
