import assert from 'node:assert/strict'
import test from 'node:test'
import { oldPage, screen } from '../../../src/lands/kit/paint/oldpage.js'
import { look } from '../../helpers/look.js'
import { open } from '../../helpers/land.mjs'
import { slow } from '../../helpers/slow.mjs'

const at = [48000, 6404]
const rows = (sign) => Array.from({ length: 20 }, (_, r) => (r < 10 ? sign : '#').repeat(40)).join('\n')
const view = { x: at[0] + 100, y: at[1] + 130, w: screen.w, h: screen.h }

/** The handheld's window over a room half of which is open; which pieces of a country came to be seen there. */
function windowOver(sign) {
  const page = slow({ price: 0 })
  try {
    const asked = []
    const former = (b, one) => asked.push(one)
    const def = { id: 'then', at, look: { ...look, former }, rooms: [{ at: [0, 0], map: rows(sign) }] }
    const { w, land } = open(def, { x: at[0] + 140, y: at[1] + 160 })
    oldPage().paint(page.screen.getContext(), w, view, 1)
    const pieces = page.copies.filter((copy) => copy[0].width === screen.w && copy.length === 10)
    return { asked, pieces, land, w }
  } finally {
    page.end()
  }
}

test('Behind the open air of the old page lies the country a land has given it', () => {
  const { asked, pieces, land, w } = windowOver(':')
  assert.equal(asked.length, 1)
  const [one] = asked
  assert.ok(one.land === land && one.world === w)
  assert.deepEqual([one.x, one.y, one.w, one.h], [view.x, view.y, view.w, view.h])
  const covered = pieces.reduce((sum, [, , , wide, high]) => sum + wide * high, 0)
  assert.equal(covered, screen.w * (at[1] + 160 - view.y), 'all of the air and nothing of the ground')
})

test('Where there is a wall behind her there is no country', () => {
  assert.equal(windowOver('.').pieces.length, 0)
})
