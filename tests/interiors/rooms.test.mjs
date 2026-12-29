import assert from 'node:assert/strict'
import test from 'node:test'
import { byKey, floorAt, nearest, start, summit } from '../../src/trails/atlas.js'
import { action, advance, newGame, respawn } from '../../src/game/index.js'
import { lakeLife } from '../../src/trails/scenery/lake-life.js'
import { entrances, places, combination } from '../../src/interiors/places.js'
import { roomName, sights, sightsOf, spacing } from '../../src/interiors/visit.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'

test('The lookout flag turns gold when the runaway square comes home', () => {
  const g = newGame()
  const draw = lakeLife([], [], [])
  const colors = new Set()
  const ctx = {
    fillRect(x) {
      if (x > 2400 && x < 2440) colors.add(this.fillStyle)
    },
    save() {},
    restore() {},
    translate() {},
    drawImage() {},
  }
  g.wild = { found: new Set(['square:gold']) }
  draw(ctx, g, 1, 2200, 230)
  assert.ok(colors.has('#d95f63'))
  colors.clear()
  g.wild.found.add('home:gold')
  draw(ctx, g, 1, 2200, 230)
  assert.ok(colors.has('#ffcd61'))
})

function run(g, frames, input = {}) {
  for (let i = 0; i < frames; i++) advance(g, input)
}
function walk(g, x) {
  const input = g.hero.x < x ? { right: true } : { left: true }
  for (let i = 0; i < 1200 && Math.abs(g.hero.x - x) > 4; i++) advance(g, input)
  run(g, 8)
  assert.ok(Math.abs(g.hero.x - x) <= 4, 'Cannot walk to ' + x)
}
function use(g, label, input = { use: true }) {
  assert.equal(action(g), label)
  const event = advance(g, input)
  if (event === 'climb') {
    assert.ok(g.hero.climbing)
    run(g, 120)
    assert.equal(g.hero.ground, g.room.floor)
    assert.ok(g.discoveries.has(g.room.floor.id))
  }
  return event
}
function visit(id) {
  const g = newGame()
  const gate = entrances.find((p) => p.place.id === id)
  const x = gate.outside
  Object.assign(g.hero, { x, y: floorAt(x), ground: nearest(x) })
  assert.equal(use(g, 'Enter'), id)
  return g
}
test('Every interior can be left by its entry, without awarding outdoor discoveries or moving camp', () => {
  for (const place of places) {
    const g = visit(place.id)
    const gate = place.doors[0]
    const seen = new Set(g.seen)
    advance(g, { jump: true })
    assert.equal(action(g), null)
    run(g, 130)
    walk(g, gate.floor.left)
    walk(g, gate.floor.right)
    walk(g, gate.x)
    assert.equal(use(g, 'Leave'), 'leave')
    assert.equal(g.hero.x, gate.outside)
    assert.equal(g.hero.y, floorAt(gate.outside))
    assert.equal(g.room, null)
    assert.equal(g.checkpoint, start)
    assert.deepEqual(g.seen, seen)
    assert.ok(g.discoveries.has(gate.floor.id))
    assert.equal(g.carts.size, 0)
  }
})
test('Cabin attic, bookcase and cellar are connected and persist only on reaching camp', () => {
  const g = visit('cabin')
  walk(g, 436)
  use(g, 'Climb', { upTap: true })
  assert.equal(g.room.floor.id, 'attic')
  use(g, 'Down', { drop: true })
  walk(g, 86)
  advance(g, { drop: true })
  assert.equal(g.room.floor.id, 'cabin')
  use(g, 'Pull')
  use(g, 'Down')
  assert.equal(g.room.floor.id, 'cellar')
  use(g, 'Climb')
  walk(g, 204)
  use(g, 'Leave')
  let saved = null
  const storage = {
    getItem: () => saved,
    setItem: (_, value) => {
      saved = value
    },
  }
  assert.equal(loadProgress(storage).discoveries.size, 0)
  let result
  for (let i = 0; i < 140 && result !== 'camp'; i++) result = advance(g, { right: true })
  assert.equal(result, 'camp')
  saveProgress(g, storage)
  const restored = loadProgress(storage)
  assert.deepEqual(restored.discoveries, g.discoveries)
  assert.equal(restored.hero.ground, start)
  assert.equal(restored.room, null)
  walk(restored, -100)
  use(restored, 'Enter')
  walk(restored, 86)
  assert.equal(action(restored), 'Down')
})
test('The cat has a separate place for looking, and the book slides on a thread from the desk', () => {
  const g = visit('cabin')
  assert.equal(action(g),'Leave')
  walk(g,252)
  use(g,'Look')
  assert.equal(g.room.scope.look,'picture')
  use(g,'Back')
  walk(g,161)
  assert.equal(advance(g,{tool:true}),'unlock')
  assert.ok(g.discoveries.has('bookcase'))
  assert.ok(g.room, 'No cast leaves a room')
})

test('The twin crystals build a return ladder when both decks have answered', () => {
  const g = visit('caverns')
  const sound = () => { advance(g, { jump:true }); run(g,100) }
  walk(g,155)
  sound()
  sound()
  assert.equal(action(g),null)
  walk(g,514)
  use(g,'Down')
  walk(g,110)
  sound()
  assert.ok(g.wild.found.has('road/echo-step'))
  walk(g,155)
  use(g,'Climb')
  assert.equal(g.room.floor.id,'lake')
  walk(g,68)
  use(g,'Leave')
  use(g,'Enter')
  walk(g,155)
  use(g,'Down')
  assert.equal(g.room.floor.id,'deep')
})

test('The millrace opens from inside and the second door works in reverse', () => {
  const g = visit('mill')
  walk(g, 105)
  assert.equal(action(g), null)
  walk(g, 288)
  use(g, 'Climb')
  walk(g, 135)
  assert.equal(use(g, 'Pull'),'turn')
  assert.ok(!g.discoveries.has('millrace'))
  walk(g, 292)
  walk(g, 135)
  assert.equal(use(g, 'Pull'),'unlock')
  walk(g, 350)
  use(g, 'Down')
  walk(g, 105)
  use(g, 'Down')
  walk(g, 600)
  use(g, 'Leave')
  assert.equal(g.hero.x, 2585)
  use(g, 'Enter')
  assert.equal(g.room.floor.id, 'tunnel')
  walk(g, 185)
  use(g, 'Climb')
  assert.equal(g.room.floor.id, 'mill')
})
test('The pine hollows join the camp and treehouse, and Echo Lake returns to the original gate', () => {
  const g = visit('pines')
  walk(g, 388)
  use(g, 'Climb')
  walk(g, 504)
  assert.equal(use(g, 'Light'),'turn')
  walk(g,312)
  run(g,135)
  walk(g,504)
  use(g, 'Light')
  assert.ok(g.discoveries.has('beacon'))
  walk(g, 388)
  use(g, 'Down')
  walk(g, 598)
  use(g, 'Leave')
  assert.equal(g.hero.x, -1100)
  const c = visit('caverns')
  walk(c, 514)
  use(c, 'Down')
  walk(c, 54)
  assert.equal(c.room.floor.id, 'deep')
  walk(c, 434)
  use(c, 'Climb')
  walk(c, 68)
  use(c, 'Leave')
  assert.equal(c.hero.x, 5060)
})
test('Echo Lake opens onto Crystal Deep and either door leads back to its own trail', () => {
  const g = visit('caverns')
  walk(g, 514)
  use(g, 'Down')
  walk(g, 72)
  use(g, 'Leave')
  const mouth = byKey.get('crystal-deep:4')
  assert.deepEqual([g.trail, g.hero.x, g.hero.y], [mouth.trail, mouth.x, mouth.y])
  assert.equal(g.hero.ground, mouth)
  use(g, 'Enter')
  assert.equal(g.room.floor.id, 'deep')
  walk(g, 434)
  use(g, 'Climb')
  walk(g, 68)
  use(g, 'Leave')
  assert.deepEqual([g.trail, g.hero.x, g.hero.y], ['', 5060, floorAt(5060)])
})
test('The Sun Vault stays sealed from Mirror Grotto until the pendulum is raised', () => {
  const g = newGame()
  const mouth = byKey.get('mirror-grotto:5')
  g.trail = mouth.trail
  Object.assign(g.hero, { x: mouth.x, y: mouth.y, ground: mouth })
  assert.equal(action(g), null)
  g.discoveries = new Set(['dials', 'weight'])
  assert.equal(use(g, 'Enter'), 'ruins')
  assert.equal(g.room.floor.id, 'vault')
  walk(g, 197)
  use(g, 'Climb')
  walk(g, 368)
  use(g, 'Climb')
  walk(g, 79)
  use(g, 'Leave')
  assert.deepEqual([g.trail, g.hero.x], ['', 3410])
})
test('Each ruin mechanism reveals reversible stairs, with no way to descend while locked', () => {
  const g = visit('ruins')
  walk(g, 460)
  assert.equal(action(g), null)
  for (const p of g.room.place.devices.filter((p) => p.dial !== undefined)) {
    walk(g, p.x)
    for (let i = 0; i < 3 && g.dials[p.dial] !== combination[p.dial]; i++) use(g, 'Turn')
  }
  assert.deepEqual(g.dials, combination)
  walk(g, 460)
  use(g, 'Down')
  assert.ok(Math.abs(g.hero.x - 368) < 0.01)
  walk(g, 105)
  assert.equal(action(g), null)
  walk(g, 254)
  assert.equal(use(g,'Pull'),'turn')
  walk(g,181)
  run(g,110)
  walk(g,254)
  assert.equal(use(g,'Pull'),'unlock')
  walk(g, 105)
  use(g, 'Down')
  assert.equal(g.room.floor.id, 'vault')
  use(g, 'Climb')
  walk(g, 368)
  use(g, 'Climb')
  assert.ok(Math.abs(g.hero.x - 460) < 0.01)
})
test('The three cartridges show a farther shore, with or without the restored dome', () => {
  const g = visit('observatory')
  walk(g, 325)
  use(g, 'Climb')
  walk(g, 190)
  g.restored = true
  for (const dome of [false, true]) {
    if (dome) g.wild.found.add('on:road/home-unfinished')
    use(g, 'Look')
    assert.equal(sightsOf(g).length, sights.length + (dome ? 10 : 3))
    assert.equal(roomName(g.room), 'The Marsh')
    run(g, 2, { right: true })
    run(g, 120)
    assert.equal(roomName(g.room), 'The Harbour')
    run(g, 200, { right: true })
    run(g, 120)
    assert.equal(roomName(g.room), 'Dead Air')
    assert.equal(g.room.scope.x, (sightsOf(g).length - 1) * spacing)
    use(g, 'Back')
  }
})
test('Looking through the telescope never moves the hero or restores the summit', () => {
  const g = visit('observatory')
  walk(g, 325)
  use(g, 'Climb')
  walk(g, 190)
  use(g, 'Look')
  const x = g.hero.x
  run(g, 6, { right: true })
  run(g, 110)
  assert.equal(g.room.scope.x, spacing)
  run(g, 900, { right: true })
  assert.equal(g.room.scope.x, (sights.length - 1) * spacing)
  run(g, 900, { left: true })
  assert.equal(g.room.scope.x, 0)
  assert.equal(g.hero.x, x)
  use(g, 'Back')
  assert.equal(action(g), 'Look')
  assert.ok(!g.restored)
  use(g, 'Look')
  respawn(g)
  assert.equal(g.room, null)
  assert.equal(g.hero.ground, start)
  assert.equal(action(g), null)
  assert.ok(!g.seen.has(summit.id))
})
