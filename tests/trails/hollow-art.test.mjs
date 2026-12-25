import { test } from 'node:test'
import assert from 'node:assert/strict'
import { brush, ink, peach } from '../../src/art/brush.js'
import { sanctuaries } from '../../src/nature/secrets.js'
import { emblem } from '../../src/nature/emblems.js'
import { sanctuary, sanctuaryLife } from '../../src/nature/sanctuary-art.js'
import { machinery } from '../../src/trails/hollow/details/works.js'
import { cistern, reef } from '../../src/trails/hollow/details/reef.js'
import { underLake } from '../../src/trails/hollow/life.js'
import { roof } from '../../src/trails/hollow/stone.js'
import { basin, crates, lift, lamp, relic, rock } from '../../src/trails/regions/lantern-hollow.js'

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
    const g = {
      room: { place },
      region: 0,
      world: { zones: [{ hour: 15 }] },
      discoveries: new Set(),
      hero: { x: device.x, y: device.floor.y },
    }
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

test('The seven seals have distinct silhouettes even without their colours', () => {
  for (const lit of [false, true]) {
    const shapes = new Set()
    for (const { kind, color } of sanctuaries) {
      const mark = new Uint8Array(21 * 21)
      for (const [c, x, y, w, h] of frame((b) => emblem(b, kind, 10, 10, color, lit))) {
        assert.ok(x >= 0 && y >= 0 && x + w <= 21 && y + h <= 21, kind)
        for (let j = y; j < y + h; j++) mark.fill(Number(c !== ink), j * 21 + x, j * 21 + x + w)
      }
      assert.ok(mark.includes(1), kind)
      shapes.add(mark.join(''))
    }
    assert.equal(shapes.size, sanctuaries.length)
  }
})

test('The awakened sundial follows the sky even when the animation clock stands still', () => {
  const place = sanctuaries.find((p) => p.kind === 'dial')
  const g = { room: { place }, region: 0, world: { zones: [{}] }, discoveries: new Set() }
  function hand(hour) {
    g.world.zones[0].hour = hour
    const b = brush({ fillRect() {} })
    let direction
    b.line = (color, x, y, u, v) => {
      if (Math.hypot(u - x, v - y) > 40) direction = [Math.round(u - x), Math.round(v - y)]
    }
    sanctuaryLife(b, g, 0)
    return direction
  }
  assert.deepEqual(hand(0), hand(12))
  g.discoveries.add(place.devices[0].unlock)
  assert.equal(hand(6)[0], -51)
  assert.equal(hand(12)[1], -51)
  assert.equal(hand(18)[0], 51)
  assert.equal(hand(0)[1], 51)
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
    // The pagoda door has no outcrop around it.
    if (place.kind === 'tide') continue
    const { x } = place.doors[0]
    for (let u = x - 100; u <= x + 100; u++)
      assert.ok(decks[0].has(u), 'rock overhangs the deck at ' + u)
  }
})

test('Every brace beneath a sanctuary gallery reaches its boards', () => {
  for (const place of sanctuaries) {
    const high = place.floors[1]
    const b = brush({ fillRect() {} })
    const { line } = b
    let braces = 0
    b.line = (color, x, y, u, v, ...size) => {
      if (y === high.y + 42 && v === high.y + 8) {
        braces++
        assert.ok(u - 4 >= high.left && u + 4 <= high.right, place.name + ' brace at ' + u)
      }
      line(color, x, y, u, v, ...size)
    }
    sanctuary(b, place)
    if (['tide', 'spring', 'dial', 'prism', 'orbit'].includes(place.kind))
      assert.equal(braces, 8, place.name)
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

test('Both ends of the carved lintel stand on the pool floor, across the cells of the cave', () => {
  const cells = [
    [512, 768],
    [768, 1024],
  ]
  for (const x of [rock.left + 14, rock.right - 14]) {
    const rows = new Set()
    for (const [top, bottom] of cells) {
      const visible = (x, y, w, h) => y + h >= top && y <= bottom
      for (const [color, u, y, w, h] of frame((b) => reef(b, visible)))
        if (color.length === 7 && u <= x && u + w > x)
          for (let v = Math.max(y, top); v < Math.min(y + h, bottom); v++) rows.add(v)
    }
    for (let y = rock.bottom; y < basin.surface(x); y++) assert.ok(rows.has(y), 'gap at ' + x + ', ' + y)
  }
})

test('Every lantern hangs from the roof on its chain before the Lantern Works is lit', (t) => {
  const original = globalThis.OffscreenCanvas
  globalThis.OffscreenCanvas = class {
    getContext() {
      return { translate() {}, fillRect() {} }
    }
  }
  t.after(() => {
    if (original) globalThis.OffscreenCanvas = original
    else delete globalThis.OffscreenCanvas
  })
  const calls = []
  const ctx = {
    save() {},
    restore() {},
    translate() {},
    drawImage() {},
    fillRect(...args) {
      calls.push([this.fillStyle, ...args])
    },
  }
  const g = {
    machines: {
      [lift.id]: { y: lift.top, target: lift.bottom },
      ...Object.fromEntries(crates.map((c) => [c.id, c])),
    },
    discoveries: new Set(),
    world: { zones: [{}, {}] },
    hero: { x: 0, y: 0 },
    trail: '',
  }
  underLake()(ctx, g, 0, -700, 300, 1000, 240)
  const lanterns = calls.filter(([color, , , w, h]) => color === ink && w === 13 && h === 18)
  assert.ok(lanterns.length > 5)
  for (const [, x, y] of lanterns) {
    const middle = x + 6
    assert.ok(Math.abs(middle + 215) > 32, 'a lantern covers the gauge')
    for (let v = roof(middle); v < y; v++)
      assert.ok(
        calls.some(
          ([c, u, a, w, h]) => c === ink && u <= middle && u + w > middle && a <= v && a + h > v,
        ),
        'chain broken at ' + middle + ', ' + v,
      )
  }
})

test('The distant pagodas of the pool room rise out of its water', () => {
  const place = sanctuaries.find((p) => p.kind === 'tide')
  const calls = frame((b) => sanctuary(b, place))
  const surface = calls.findLast(([, x, y, w]) => x === -180 && w === 1040 && y > 0)[2]
  for (const x of [-37, 63, 529, 653]) {
    const bodies = calls.filter(([, u, , w]) => u === x - 23 && w === 47)
    assert.equal(Math.max(...bodies.map(([, , y, , h]) => y + h)), surface)
  }
})

test('Footings carry the deck of the spring out of its pool', () => {
  const place = sanctuaries.find((p) => p.kind === 'spring')
  const calls = frame((b) => sanctuary(b, place))
  const [{ y }, high] = place.floors
  const surface = calls.findLast(([, x, v, w]) => x === -180 && w === 1040 && v > 0)[2]
  const piers = calls.filter(
    ([color, , v, w, h]) => color === ink && v === high.y && w === 23 && h > 144,
  )
  assert.equal(piers.length, 2)
  for (const [, x] of piers)
    assert.ok(
      calls.some(
        ([, u, v, w, h]) =>
          w < 40 && u <= x && u + w >= x + 23 && v > y && v <= y + 16 && v + h > surface,
      ),
      'no footing below ' + x,
    )
})
