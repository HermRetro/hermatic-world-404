import assert from 'node:assert/strict'
import test, { after, before } from 'node:test'
import { brush } from '../../src/art/brush.js'
import '../../src/lands/books/index.js'
import { board, boardSize, card, front, order } from '../../src/lands/books/postcards/index.js'
import { evening } from '../../src/lands/books/postcards/evening.js'
import { hole } from '../../src/lands/books/postcards/street.js'
import { postcards } from '../../src/lands/books/texts.js'
import { paperOf } from '../../src/lands/kit/text/pages.js'
import { drawing, told, unfold } from '../../src/lands/kit/text/paper.js'
import { Sheet } from '../../tools/lands/sheet.mjs'

const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = /** @type {any} */ (Sheet)))
after(() => (globalThis.OffscreenCanvas = original))

const painted = (w, h, paint) => {
  const sheet = new Sheet(w, h)
  paint(brush(sheet.getContext(), 1))
  return sheet
}
const faceOf = (who, more) => painted(card.w, card.h, (b) => front(b, who, more))
const at = ({ data, width }, x, y) => data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4).join()
/** The smallest box round everything that differs between two pictures of the same size. */
function between(a, b) {
  const [xs, ys] = [[], []]
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++)
      if (at(a, x, y) !== at(b, x, y)) {
        xs.push(x)
        ys.push(y)
      }
  if (!xs.length) return null
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  return { x: left, y: top, w: Math.max(...xs) - left + 1, h: Math.max(...ys) - top + 1 }
}
const within = (box, { x, y, w, h }) =>
  box.x >= x && box.y >= y && box.x + box.w <= x + w && box.y + box.h <= y + h

const place = (who) => [order.indexOf(who) % 4, order.indexOf(who) >> 2]
const cut = { ...hole, x: hole.x % card.w, y: hole.y % card.h }

test('Sixteen cards stand where their words say, and every one is painted to its edges', () => {
  assert.deepEqual([...order, 'pim'].sort(), Object.keys(postcards).sort())
  const positions = [
    ['top left', 'Next to Ash', 'Next along the top', 'top right'],
    ['Below Ash', 'Beside Luz', 'right of Nell', 'right end of the street'],
    ['Below Luz', 'Beside Toma', 'right of Fen', 'right end of the bench'],
    ['bottom left', 'right of Ren', 'Beside the boat', 'bottom right'],
  ]
  for (const who of order) {
    const [col, row] = place(who)
    assert.ok(postcards[who].front.includes(positions[row][col]), who)
    const { data } = faceOf(who)
    for (let n = 3; n < data.length; n += 4) assert.equal(data[n], 255, who)
  }
  assert.throws(() => front(brush(new Sheet(1, 1).getContext(), 1), 'nobody'), /nobody/)
})

test('Laid side by side they are one evening, and no seam shows', () => {
  const all = painted(4 * card.w, 4 * card.h, (b) => {
    for (const who of order) {
      const [col, row] = place(who)
      b.ctx.drawImage(faceOf(who), col * card.w, row * card.h)
    }
  })
  assert.ok(within(between(all, evening().image), hole), 'only the window is cut out')
  // Two columns that meet at a seam differ no more than two that meet anywhere else near by.
  const breaks = (n, across) => {
    let count = 0
    for (let v = 0; v < (across ? all.height : all.width); v++)
      if (across ? at(all, n, v) !== at(all, n - 1, v) : at(all, v, n) !== at(all, v, n - 1)) count++
    return count
  }
  for (const across of [true, false])
    for (const i of [1, 2, 3]) {
      const seam = i * (across ? card.w : card.h)
      const near = [-9, -7, -5, -3, 3, 5, 7, 9].map((k) => breaks(seam + k, across))
      assert.ok(breaks(seam, across) <= 1.3 * Math.max(...near), 'seam ' + seam)
    }
})

test('Una has counted right: forty-one windows are lit, and all of them can be seen', () => {
  const { image, lit } = evening()
  assert.equal(lit.length, 41)
  for (const [x, y] of lit) {
    const [r, g, b] = at(image, Math.floor(x), Math.floor(y)).split(',').map(Number)
    assert.ok(r > 235 && g > 130 && b < 200, `no light at ${x}, ${y}`)
  }
})

test("The window of Number 4 is open until Pim's letter has been read, and nothing else changes then", () => {
  assert.ok(within(cut, { x: 0, y: 0, w: card.w, h: card.h }))
  assert.deepEqual(between(faceOf('nell'), faceOf('nell', { pim: true })), cut)
  for (const who of order.filter((one) => one !== 'nell'))
    assert.equal(between(faceOf(who), faceOf(who, { pim: true })), null, who)

  const open = (...found) =>
    unfold(/** @type {any} */ ({ time: 0, found: new Set(found) }), paperOf('card:nell'))
  const [before, after] = [open(), open('sent:pim')]
  assert.equal(before.leaves.length, 2)
  assert.doesNotMatch(told(before), /headphones/)
  assert.match(told(after), /headphones/)
  const [a, b] = [before, after].map(({ leaves }) => drawing(leaves[0], 'postcard', 570).image)
  const box = between(a, b)
  assert.deepEqual([box.w, box.h], [hole.w, hole.h])
})

test('Every card is a paper with a picture and one sentence, as large on both sides in every view', () => {
  for (const who of order) {
    const paper = unfold(/** @type {any} */ ({ time: 0, found: new Set() }), paperOf('card:' + who))
    assert.equal(paper.look, 'postcard')
    assert.equal(paper.leaves.length, 2, who)
    const [face, back] = paper.leaves
    assert.equal(back.text, postcards[who].text)
    for (const W of [171, 570]) {
      const sides = [face, back].map((leaf) => drawing(leaf, 'postcard', W))
      assert.deepEqual([sides[0].w, sides[0].h], [sides[1].w, sides[1].h])
      assert.ok(sides[0].w <= W - 8)
      // The words end above the lower edge.
      const { image, w, h } = sides[1]
      for (let x = 2; x < w - 2; x++) assert.equal(at(image, x, h - 3), at(image, 2, h - 3), who)
    }
  }
})

test("Pim's board shows exactly what has come", () => {
  const [X, Y] = [5, 3]
  const shown = (...has) =>
    painted(boardSize.w + 10, boardSize.h + 6, (b) => board(b, X, Y, (who) => has.includes(who)))
  const empty = shown()
  const boxes = order.map((who) => {
    const box = between(empty, shown(who))
    assert.ok(box, who)
    assert.ok(within(box, { x: X + 3, y: Y + 3, w: boardSize.w - 6, h: boardSize.h - 6 }), who)
    const [col, row] = place(who)
    assert.equal(Math.floor((box.x - X - 4) / 26), col, who)
    assert.equal(Math.floor((box.y - Y - 4) / 21), row, who)
    return box
  })
  assert.equal(
    new Set(boxes.map(({ x, y }) => (x % 26) + ' ' + (y % 21))).size > 3,
    true,
    'none hangs straight',
  )
  // Pim's own fits into the window and needs Nell's card round it.
  assert.equal(between(empty, shown('pim')), null)
  const { w, h } = between(shown('nell'), shown('nell', 'pim'))
  assert.deepEqual([w, h], [3, 4])
  const leaf = between(shown(...order), shown(...order, 'leaf'))
  assert.ok(within(leaf, { x: X + 3, y: Y + 3, w: 28, h: 22 }), 'at the first card')
})
