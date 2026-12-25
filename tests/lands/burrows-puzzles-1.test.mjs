import assert from 'node:assert/strict'
import test from 'node:test'
import burrows from '../../src/lands/burrows/index.js'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { loaf } from '../../src/lands/kit/parts/loads/loaf.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { sneezeAll } from '../../src/lands/burrows/parts/root.js'
import { open } from '../helpers/land.mjs'

const x = (col) => burrows.at[0] + 16 * col + 8
const y = (floor) => burrows.at[1] + 16 * floor
const at = (col, floor, more = {}) => open('burrows', { x: x(col), y: y(floor) - 2, ...more })
const col = (h) => (h.x - burrows.at[0]) / 16
const row = (h) => (h.y - burrows.at[1]) / 16
/** Something to carry, set down in a square over a floor. */
const put = ({ w, land }, spec, c, floor) => w.add(land, { ...spec, x: x(c), y: y(floor) })
const near = (it, c, r, far = 3) => Math.abs(col(it) - c) < far && Math.abs(row(it) - r) < 1.1

test('What lies at a small mouth comes out at its other end, both ways', () => {
  // Its name, where something is put, where it lies in the end, and where she stands and looks on.
  const ways = [
    ['toast-root', [124, 10], [142, 15], [139, 15]],
    ['short-root', [72, 10], [43, 15], [49, 15]],
    ['short-root', [45, 15], [71, 10], [75, 10]],
    ['pale-root', [77, 10], [37, 15], [31, 15]],
    ['pale-root', [36, 15], [76, 10], [73, 10]],
    ['boot-root', [37, 30], [43, 38], [47, 38]],
    ['cellar-root', [133, 56], [112, 56], [109, 56]],
    ['cellar-root', [113, 56], [134, 56], [137, 56]],
    ['slow-root', [121, 72], [125, 72], [129, 72]],
  ]
  for (const [name, from, to, stands] of ways) {
    const game = at(...stands)
    game.run('', 5)
    const root = game.thing(name)
    const one = put(game, stone(), ...from)
    game.run('', 30)
    assert.ok(one.gone && root.inside.load === one, name + ' takes it')
    const back = game.run('', 900, () => !one.gone)
    assert.ok(back, name + ' gives it back')
    game.run('', 120)
    assert.ok(near(one, ...to), name + ': ' + col(one) + ',' + row(one))
  }
})

test('One at a time, and a crate with a mouth full waits its turn', () => {
  const game = at(135, 56)
  const first = put(game, loaf(), 133, 56)
  game.run('', 20)
  const second = put(game, crate(), 133, 56)
  game.run('', 20)
  assert.ok(first.gone && !second.gone)
  game.run('', 200)
  assert.ok(second.gone)
  game.run('', 300)
  assert.ok(!first.gone && !second.gone)
})

test('A sneeze throws out what is in a root', () => {
  const game = at(133, 56)
  const one = put(game, loaf(), 133, 56)
  game.run('', 20)
  assert.ok(one.gone)
  sneezeAll(game.land, game.w)
  assert.ok(!one.gone)
})
