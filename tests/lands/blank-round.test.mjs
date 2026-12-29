import assert from 'node:assert/strict'
import test from 'node:test'
import { keep } from '../../src/lands/index.js'
import def from '../../src/lands/blank/index.js'
import { frames } from '../../src/lands/blank/look/frames.js'
import { across, down } from '../../src/lands/blank/look/places.js'
import { level } from '../../src/lands/blank/parts/line/strokes.js'
import { field } from '../helpers/field.mjs'

// No prepared net, picture, unlocks or wardrobe visit. The long walk is
// deliberately continuous, including the trip down to the desk and back.
test('She draws a round with ink from the planks and walks it behind the paper', () => {
  const scene = field(def, 173, 40, { found: ['item:ink'], hour: 22 })
  const { w, land, h, cast, run, walk, has, thing } = scene
  const { line, desk, round, cloak } = land.state
  const at = () => [(h.x - def.at[0]) / 16, (h.y - def.at[1]) / 16].join(',')
  const go = (keys, col) => {
    const way = keys.startsWith('right') ? 1 : -1
    assert.ok(
      run(keys, 1600, () => way * (h.x - across(col)) > -2),
      keys + ' to ' + col + ' at ' + at(),
    )
    if (cloak.on) assert.ok(cloak.steady && !round.ember, 'lost the light at ' + at())
  }
  const ink = (aim = '') => {
    assert.ok(cast('ink', aim)?.hit, 'no ink at ' + at())
    assert.equal(w.event, 'operate', at())
  }
  // The Stamp. A line on either side of the seat, and one dot
  // of ink for the place where the chair itself held her up.
  go('left', 155)
  walk('left:20 left+jump:54 :55')
  go('left', 147.6)
  walk(':20 jump:36 :68')
  assert.equal(h.ground, thing('chair'))
  go('right+up', 169.6)
  run('', 30)
  go('left', 135)
  run('', 30)
  go('right', 146.45)
  run('', 20)
  assert.ok(!line.has(147, 36, level))
  ink()
  assert.ok(line.has(52, 36, level))
  run('', 20)

  // The bottom branch. Bend down and follow the low windows level.
  go('right', 168)
  run('', 24)
  go('left', 165.55)
  run('', 18)
  ink('down')
  go('left+down', 149.2)
  run('', 5)
  go('left', 148.45)
  run('', 14)
  ink()
  go('left', 126)
  run('', 10)
  go('right+down', 159)
  run('', 12)
  assert.equal(h.y, down(53))
  go('left', 129)
  run('', 20)
  go('right+up', 165)
  run('', 20)
  go('left', 135)
  run('', 20)

  // The two rising strokes, to the Marsh and through the Harbour.
  go('left', 100.6)
  run('', 30)
  go('right', 117)
  run('', 28)
  go('left', 110.6)
  run('', 20)
  ink('up')
  go('left+up', 100.3)
  run('', 30)
  go('right', 115)
  run('', 32)
  go('right', 125.5)
  run('', 30)
  ink('up')
  go('right+up', 141)
  run('', 10)
  go('right', 146)
  run('', 15)
  assert.equal(h.y, down(18))

  // Carry the wire the whole way across, then turn up
  // toward the high window. The pen stops at the Picture.
  go('right', 169.65)
  run('', 18)
  go('left+up', 134)
  go('left', 101)
  run('', 20)
  go('right', 155)
  run('', 15)
  go('left', 142.55)
  run('', 18)
  ink('up')
  go('left', 134)
  walk(':23 left:30 :150')
  assert.equal(h.y, down(18))
  assert.equal(line.at(133, 10), 0)
  go('left', 112)
  walk(':45 jump+down:9 :170 jump+down:10 :378')
  go('right', 118)
  walk(':41 use :80')
  assert.ok(desk.open)
  walk('down:57 :10 use+left:235 :16 jump :700')
  assert.ok(!desk.open)
  assert.equal(desk.v, 8)
  assert.equal(
    land.state.shown.reduce((a, b) => a + b, 0),
    28,
  )

  // From the barrel to the Cat's slope. The leaf now holds even on the back.
  go('right', 123.85)
  walk(':18 jump:42 :90')
  go('right', 128)
  go('right+up', 160)
  go('right', 168)
  run('', 32)
  go('left+up', 156)
  go('left', 101)
  go('right', 158)
  run('', 12)
  go('left+up', 134)
  go('left', 101)
  run('', 36)
  assert.equal(h.y, down(10))
  go('right', 156)
  run('', 16)
  go('left', 119)
  walk(':20 jump+down:8 :150')
  go('left', 96)
  walk(':10 use :24')
  assert.ok(cloak.on)
  assert.equal(round.seen.size, 0)

  go('left', 87)
  go('right+up', 98)
  go('left', 84)
  go('left+up', 63)
  go('left', 46)
  go('left', 32)
  go('right+up', 68)
  go('right', 98)
  assert.ok(round.seen.has('deadair'))
  go('left', 46)
  go('right', 96)
  go('left', 54)
  go('right+down', 70)
  go('right', 81)
  go('left', 60)
  go('left', 31)
  assert.ok(has('crossed'))
  assert.equal(round.seen.size, 14)
  run('', 10)
  go('right', 34.65)
  go('right+down', 47)
  go('right', 73)
  go('left', 41)
  assert.deepEqual(round.seen, new Set(frames.map((f) => f.name)))
  assert.ok(!has('round'))
  go('right', 54)
  go('left+up', 43)
  go('left', 28)
  run('', 30)
  assert.ok(has('round'))
  go('left', 24.5)
  assert.ok(run('down', 3200, () => has('came')))
  const saved = JSON.parse(JSON.stringify(keep(w)))
  const again = field(def, 25, 36, { found: saved.found, kept: saved.kept.blank })
  assert.ok(again.has('came') && again.has('round'))
  assert.equal(again.land.state.line.text(), line.text())
  assert.deepEqual(again.land.state.shown, land.state.shown)
})
