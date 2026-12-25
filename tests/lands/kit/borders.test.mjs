import assert from 'node:assert/strict'
import test from 'node:test'
import { neighbours, bordersOf, second } from '../../../src/lands/kit/paint/borders.js'
import { painted } from '../../../src/lands/kit/paint/cells.js'
import { cell, sitting } from '../../../src/lands/kit/paint/ground.js'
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
