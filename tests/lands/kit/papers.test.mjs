// Leaves of paper as they lie open in a view: how much stands on each, and what is printed on them.
import assert from 'node:assert/strict'
import test, { after, before } from 'node:test'
import { cutFor, drawing, sheets, spread, unfold } from '../../../src/lands/kit/text/paper.js'
import { sketch } from '../../../src/lands/kit/text/sketch.js'
import { Sheet } from '../../../tools/lands/sheet.mjs'

const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = /** @type {any} */ (Sheet)))
after(() => (globalThis.OffscreenCanvas = original))

const long = 'One more thing about the plank, before I forget it. '.repeat(60).trim()
const opened = (W, leaf, more = {}) => {
  const paper = unfold({ time: 0 }, { leaves: [leaf], ...more })
  cutFor(paper, W)
  return paper
}

test('Leaves of any length fit the view they are read in, and nothing is lost between them', () => {
  for (const look of Object.keys(sheets))
    for (const W of [142, 170, 640]) {
      const paper = opened(W, { title: 'Of planks', text: long, by: 'N.' }, { look })
      assert.ok(paper.leaves.length > 2)
      for (const leaf of paper.leaves) {
        const { w, h } = spread(leaf, look, W)
        assert.ok(w <= W && h <= 260, look + ' ' + w + ' x ' + h)
      }
      assert.ok(paper.leaves.map((leaf) => leaf.text).join(' ') === long)
      assert.equal(paper.leaves.at(-1).by, 'N.')
    }
})

test('What a narrow phone turns the page for stands on one leaf where there is room', () => {
  const leaf = {
    title: 'Tap',
    art() {},
    shows: 'A tap.',
    tall: 70,
    text: long.slice(0, 260).trim(),
    by: 'Nell',
  }
  assert.equal(opened(142, leaf).leaves.length, 2)
  assert.equal(opened(640, leaf).leaves.length, 1)
  // Line by line: the last leaf never has only one or two.
  for (let n = 12; n < 40; n++) {
    const { leaves } = opened(640, { text: Array(n).fill('Plank.').join('\n') })
    assert.ok(leaves.length === 1 || leaves.at(-1).text.split('\n').length > 2, n + ' lines')
  }
})

test('A phone that is turned shows what she was reading, and the same leaf when it is turned back', () => {
  const paper = opened(142, { text: long })
  const start = () =>
    paper.leaves.slice(0, paper.leaf).reduce((sum, { text }) => sum + text.length + 1, 0)
  for (let leaf = 0; leaf < paper.leaves.length; leaf++) {
    paper.leaf = leaf
    const at = start()
    cutFor(paper, 640)
    assert.ok(start() <= at && at < start() + paper.leaves[paper.leaf].text.length)
    cutFor(paper, 142)
    assert.equal(paper.leaf, leaf)
  }
})

test('A drawing in crayon has arrows and not dots, and a cup stands only where nothing is written', () => {
  const spots = []
  const b = { d: (_tone, x, y) => spots.push([x, y]), ctx: {} }
  sketch(b, ['ink', 'red', 'grey'], { rough: 1.2, thick: 2 }).arrow(0, 0, 30, 0)
  // Its two last strokes: whole, and each spot touches the one before.
  for (const stroke of [spots.slice(-14, -7), spots.slice(-7)]) {
    assert.ok(Math.abs(stroke[0][0] - 30) < 1 && stroke.at(-1)[0] < 25)
    for (const [i, [x, y]] of stroke.slice(1).entries())
      assert.ok(Math.hypot(x - stroke[i][0], y - stroke[i][1]) < 2.9)
  }
  const rings = (text) => {
    let dots = 0
    const { inks, under } = sheets.torn
    under({ d: () => dots++ }, 172, 132, inks[2], { text }, text.length > 60 ? 10 : 90)
    return dots
  }
  const short = Array.from({ length: 40 }, (_, n) => rings('x'.repeat(n + 1)))
  assert.ok(short.some((dots) => dots > 0) && short.includes(0))
  assert.equal(rings('x'.repeat(100)), 0)
})

test('Words on a postcard begin beside the stamp or below it, and it need not have one', () => {
  const inked = (leaf) => {
    const { leaves } = opened(570, leaf, { look: 'postcard' })
    const { image, w } = drawing(leaves[0], 'postcard', 570)
    const at = (x, y) => image.data.slice((y * w + x) * 4, (y * w + x) * 4 + 3).join()
    const seen = (color, [x0, y0, x1, y1]) => {
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (at(x, y) === color) return true
      return false
    }
    // The writing, the frame of the stamp and what the post office put over it.
    const corner = [w - 34, 0, w - 2, 27]
    return ['63,63,102', '138,74,94', '93,88,120'].map((color) => seen(color, corner))
  }
  assert.deepEqual(inked({ text: long }), [false, true, true])
  assert.deepEqual(inked({ text: long, stamp: 'fresh' }), [false, true, false])
  assert.deepEqual(inked({ text: long, stamp: false }), [true, false, false])
})

test('A paper opens at the leaf it is told, also where the ones before it take several', () => {
  const paper = unfold({ time: 0 }, { leaves: [long, 'Second.', 'Third.'], leaf: 1 })
  assert.equal(paper.leaves[paper.leaf].text, 'Second.')
  cutFor(paper, 142)
  assert.equal(paper.leaves[paper.leaf].text, 'Second.')
})
