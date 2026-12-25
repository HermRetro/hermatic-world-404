import assert from 'node:assert/strict'
import test from 'node:test'
import { landView } from '../../../src/lands/scene.js'
import { backdrop } from '../../../src/lands/kit/behind/index.js'
import { patience } from '../../../src/lands/kit/paint/patience.js'
import { at as place } from '../../../src/lands/kit/place.js'
import { look } from '../../helpers/look.js'
import { open } from '../../helpers/land.mjs'
import { slow } from '../../helpers/slow.mjs'

patience.sight = Infinity
const at = [48000, 6404]
const map = Array.from({ length: 20 }, (_, r) => (r > 2 && r < 16 ? '.' : '#').repeat(40)).join('\n')
const view = { ox: at[0], oy: at[1], W: 640, H: 320 }

/** Paints what stands before her in a room, and tells what came straight onto the picture and what by a sheet. */
function before(kind, { dark = 0.9, look: more = {} } = {}) {
  const page = slow({ price: 0 })
  try {
    const mark = (b) => b.d('#ffffff', at[0] + 100, at[1] + 100, 8, 8)
    const it = { w: 20, h: 20, kind: { ...kind, near: (_, b) => mark(b) } }
    const things = [place(12, 9, it)]
    const def = { id: 'dim', at, dark, look: { ...look, ...more }, rooms: [{ at: [0, 0], map }], things }
    const { g, run } = open(def, { x: at[0] + 60, y: at[1] + 250 })
    run('', 240)
    const lands = landView()
    Object.assign(page.screen, { width: 640, height: 320 })
    lands.paint(page.screen.getContext(), g, view, 1)
    page.copies.length = page.screen.calls.length = 0
    lands.front(page.screen.getContext(), g, view, 1)
    const isMark = (call) => call === `fillRect,${at[0] + 100},${at[1] + 100},8,8`
    const sheets = page.copies.map(([image]) => image).filter(({ calls }) => calls.some(isMark))
    return {
      straight: page.screen.calls.filter(isMark).length,
      sheets,
      // The night is a sheet that is copied onto the other one.
      nights: sheets.map(({ calls }) => calls.filter((call) => call.startsWith('drawImage')).length),
    }
  } finally {
    page.end()
  }
}

test('A near side that says so lies in the dark, any other is as bright as before', () => {
  const dim = before({ shaded: true })
  assert.equal(dim.straight, 0)
  assert.deepEqual(dim.nights, [1])
  const sign = before({})
  assert.equal(sign.straight, 1)
  assert.equal(sign.sheets.length, 0)
  const day = before({ shaded: true }, { dark: 0 })
  assert.equal(day.straight, 1, 'by day there is no need for a sheet')
  assert.equal(before({ shaded: () => false }).straight, 1)
})

test('It is as blue or brown there as the dark of the land', () => {
  const night = (more) => before({ shaded: true }, { look: more }).sheets[0].drawn.at(-1)
  assert.equal(night({}).getContext().fillStyle, '#060917')
  assert.equal(night({ dark: '#1a2350' }).getContext().fillStyle, '#1a2350')
})

test('What a land draws before her can go through the dark, and whoever passes there does', () => {
  const mark = (ctx) => ctx.fillRect(at[0] + 100, at[1] + 100, 8, 8)
  const front = (ctx, { shade }) => shade(mark)
  assert.deepEqual(before({ shaded: () => false }, { look: { front } }).nights, [1])
  const act = { name: 'bough', paint() {} }
  const behind = backdrop({ layers: [], front: [{ act, x: at[0] + 300, y: at[1] + 100 }] })
  const land = {
    id: 'x',
    state: {},
    left: at[0],
    top: at[1],
    right: at[0] + 640,
    bottom: at[1] + 320,
    rooms: [],
  }
  land.state.behind = { close: [{ shown: 0 }] }
  const calls = []
  const scene = {
    ...view,
    land,
    w: { time: 1, reduced: true, hero: {} },
    t: 0,
    shade: (paint) => calls.push(paint),
  }
  behind.front(null, scene)
  assert.equal(calls.length, 0, 'an empty front costs no sheet')
  land.state.behind.close[0].shown = 1
  behind.front(null, scene)
  assert.equal(calls.length, 1)
})
