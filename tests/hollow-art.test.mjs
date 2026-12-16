import { test } from 'node:test'
import assert from 'node:assert/strict'
import { brush, peach } from '../src/brush.js'
import { sanctuaries } from '../src/nature/secrets.js'
import { sanctuary, sanctuaryLife } from '../src/nature/sanctuary-art.js'
import { machinery } from '../src/hollow/details/works.js'
import { cistern } from '../src/hollow/details/reef.js'
import { lift, lamp, relic, rock } from '../src/regions/lantern-hollow.js'

// Record only live pixels. In particular, don't let the shared altar animation
// count as the room's own response to an unlock.
function frame(paint, include = () => true) {
  const calls = []
  paint(
    brush({
      fillRect(x, y, w, h) {
        assert.ok([x, y, w, h].every(Number.isInteger))
        if (include(x, y)) calls.push([this.fillStyle, x, y, w, h])
      },
    }),
  )
  return calls
}

test('Each sanctuary responds beyond its altar and freezes at the reduced-motion time', () => {
  for (const place of sanctuaries) {
    const device = place.devices[0]
    const g = { room: { place }, discoveries: new Set(), hero: { x: device.x, y: device.floor.y } }
    const away = (x, y) => Math.abs(x - device.x) > 32 || Math.abs(y - device.floor.y + 46) > 40
    const draw = (t) => frame((b) => sanctuaryLife(b, g, t), away)
    const resting = draw(0)
    g.discoveries.add(device.unlock)
    const lit = draw(0)
    assert.notDeepEqual(lit, resting, place.name)
    assert.notDeepEqual(draw(1.2), lit, place.name)
    assert.deepEqual(draw(0), lit, place.name)
    assert.deepEqual([...g.discoveries], [device.unlock])
  }
})

test('Sanctuary decks span the collision contours including the stair landings', () => {
  for (const place of sanctuaries) {
    const decks = place.floors.map((f) => new Set())
    sanctuary(
      brush({
        fillRect(x, y, w, h) {
          for (const [i, f] of place.floors.entries()) {
            if (y !== f.y || h < 1) continue
            for (let u = x; u < x + w; u++) decks[i].add(u)
          }
        },
      }),
      place,
    )
    for (const [i, f] of place.floors.entries()) {
      for (let x = f.left; x <= f.right; x++) assert.ok(decks[i].has(x), f.name + ' at ' + x)
    }
  }
})

test('The car tracks fractional lift travel and the boilers start with the lamp', () => {
  const state = { y: lift.top, target: lift.bottom }
  const g = { machines: { [lift.id]: state }, discoveries: new Set() }
  const below = (x, y, w, h) => y + h >= 408
  const draw = (t) => frame((b) => machinery(b, g, t, below))
  for (const y of [lift.top, 561.75, lift.bottom]) {
    state.y = y
    assert.ok(
      draw(0).some(
        ([c, x, v, w]) =>
          c === peach && x === lift.left && v === Math.round(y) && w === lift.right - lift.left,
      ),
    )
  }
  assert.deepEqual(draw(0), draw(1))
  g.discoveries.add(lamp.id)
  assert.notDeepEqual(draw(0), draw(1))
})

test('Taking the pearl removes it from the bed and lights the carved face', () => {
  const g = { hero: {}, discoveries: new Set() }
  const pearl = (x, y) => x >= relic.left && x <= relic.right && y >= relic.top
  const eyes = (x, y) => x > rock.left && x < rock.right && y > rock.top && y < rock.bottom
  const draw = (include) => frame((b) => cistern(b, g, 0), include)
  assert.ok(draw(pearl).length)
  assert.equal(draw(eyes).length, 0)
  g.discoveries.add(relic.id)
  assert.equal(draw(pearl).length, 0)
  assert.ok(draw(eyes).length)
})
