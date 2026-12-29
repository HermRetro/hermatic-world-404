import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { contact, rate, returnToPath, saveWalk, step, wander } from '../../src/explore/walk.js'
import { bucket, runner } from '../../src/explore/traversal.js'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'

function from(site, x, ground = site.floor) {
  let value = JSON.stringify({ id: site.id, x: x - site.left, foot: ground.id, trail: ground.trail })
  return wander({ getItem: () => value, setItem: (_, v) => (value = v) })
}
function run(g, n, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
function jump(g, input = {}) {
  step(g, { jump: true, held: true, ...input })
  for (let n = 0; n < rate * 2 && !g.hero.ground; n++) step(g, { held: true, ...input })
  assert.ok(g.hero.ground, g.site.name + ' did not land')
}

test('A drop releases one surface, saves its takeoff until landing and stops at solid ground', () => {
  const canopy = districts.get('canopy')
  const blank = districts.get('blank')
  const marsh = districts.get('marsh')
  const lake = districts.get('sunset-lake')
  const [lower, middle, top] = canopy.walks
  const [pier, hollow] = lake.walks
  const piling = lake.steps.find((f) => f.gallery === pier).steps[1]
  for (const [site, local, start, end] of [
    [canopy, 1117, top, middle],
    [canopy, 1117, middle, lower],
    [canopy, 1117, lower, canopy.floor],
    [blank, 445, blank.shelves[0], blank.floor],
    [marsh, 1523, marsh.steps[0].steps[0], marsh.floor],
    [marsh, 1003, marsh.obstacles[0].pieces[0], marsh.floor],
    [lake, 1160, lake.floor, piling],
    [lake, 1160, piling, pier],
    [lake, 1320, lake.floor, pier],
    [lake, 1320, pier, hollow],
  ]) {
    const x = site.left + local
    const g = from(site, x, start)
    const label = site.name + ' ' + start.id + ' at ' + local
    assert.ok(g.hero.ground === start, label)
    step(g, { drop: true, down: true })
    assert.ok(!g.trip && !g.hero.ground && g.hero.dropping, label)
    saveWalk(g)
    assert.ok(wander(g.storage).hero.ground === start, label)
    run(g, rate * 2, { down: true })
    assert.ok(g.hero.ground === end, label + ' reached ' + g.hero.ground?.id)
    assert.equal(g.hero.y, end.surface(x))
    assert.ok(g.checkpoint.ground === end, label + ' left the checkpoint above the landing')
    assert.ok(wander(g.storage).hero.ground === end, label)
    returnToPath(g)
    assert.ok(g.hero.ground === end, label + ' returned to the released surface')
  }
  for (const x of [698, 990, 1460]) {
    const g = from(lake, lake.left + x)
    const start = g.hero.ground
    step(g, { drop: true, down: true })
    run(g, rate, { down: true })
    assert.ok(g.hero.ground === start, 'Dropped through solid bank or timber at ' + x)
  }
})

test('Open waterfront decking drops to the nearest footing and a held key cannot skip a landing', () => {
  for (const site of districts.values()) {
    for (const pier of site.walks.filter((w) => w.bay)) {
      const ledges = site.steps.filter((f) => f.gallery === pier).flatMap((f) => f.steps)
      for (const [left, right] of pier.bay.bridges) {
        let drops = 0
        for (const fraction of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          const x = Math.floor(left + (right - left) * fraction)
          const g = from(site, x, pier.support)
          const label = pier.trail + ' at ' + (x - site.left)
          const start = g.hero.ground
          if (start.solid) {
            step(g, { down: true, drop: true })
            assert.ok(g.hero.ground === start, label + ' dropped through a wall')
            continue
          }
          assert.ok(start === pier.support, label)
          // A winch or chain takes priority over the free fall.
          if (contact(g)) continue
          const ledge = ledges.find((w) => x >= w.left && x <= w.right)
          for (const landing of ledge ? [ledge, pier] : [pier]) {
            step(g, { down: true, drop: true })
            run(g, rate * 2, { down: true })
            assert.ok(g.hero.ground === landing, label + ' missed ' + landing.id)
            assert.equal(g.hero.x, x, label)
          }
          drops++
        }
        assert.ok(drops > 0, pier.trail + ' has no free opening at ' + (left - site.left))
      }
    }
  }
})

test('A sideways drop from each gallery step stays between the abutments and reaches the lower walk', () => {
  for (const site of districts.values()) {
    for (const { gallery, steps } of site.steps) {
      if (!gallery) continue
      for (const ledge of steps) {
        for (const right of [false, true]) {
          const x = (ledge.left + ledge.right) / 2
          const g = from(site, x, ledge)
          const label = gallery.trail + ' at ' + (x - site.left)
          assert.ok(g.hero.ground === ledge, label)
          const move = { right, left: !right, down: true }
          for (let i = 0; i < rate * 2; i++) {
            step(g, { ...move, drop: !i })
            assert.ok(g.hero.x >= gallery.left + 12 && g.hero.x <= gallery.right - 12, label)
            if (g.hero.ground) break
          }
          const landing = g.hero.ground
          assert.ok(landing === gallery || (steps.includes(landing) && landing.top > ledge.top), label)
          assert.equal(g.trail, gallery.trail, label)
          assert.ok(wander(g.storage).hero.ground === landing, label)
        }
      }
    }
  }
})

test('Both entrances turn the walker over. Downward jumps clear the valley and return to the same ceiling after a reload', () => {
  const site = districts.get('underside')
  const { deck, left, right } = site.ceiling
  const ends = site.stops.filter((s) => s.to.ground === deck)
  assert.equal(ends.length, 2)
  for (const entry of ends) {
    const g = from(site, entry.x)
    step(g, { use: true })
    run(g, rate * 2)
    assert.ok(g.hero.ground === deck)
    assert.equal(contact(g), entry.to)
    const initial = g.hero.y
    step(g, { jump: true, held: true })
    run(g, 36, { held: true })
    assert.ok(g.hero.y > initial + 50)
    saveWalk(g)
    assert.ok(wander(g.storage).hero.ground === deck)
    returnToPath(g)
    assert.equal(contact(g), entry.to)
    const toward = entry === ends[0] ? { right: true } : { left: true }
    for (let j = 0; j < 9 * rate; j++) step(g, toward)
    assert.equal(contact(g), ends.find((s) => s !== entry).to)
    step(g, { drop: true })
    run(g, rate * 2)
    assert.ok(g.hero.ground === site.floor)
    assert.equal(g.trail, '')
  }
  for (let x = left; x <= right; x += 7) {
    for (const dir of [-1, 0, 1]) {
      const g = wander({
        getItem: () => JSON.stringify({ id: site.id, x: x - site.left, trail: deck.trail }),
      })
      for (let n = 0; n < rate * 2; n++) {
        step(g, { jump: !n, held: true, left: dir < 0, right: dir > 0 })
        const h = g.hero
        assert.ok(h.x >= left && h.x <= right)
        for (const w of site.path.geometry)
          if (h.x > w.left - heroSize.half && h.x < w.right + heroSize.half)
            assert.ok(
              h.y + heroSize.height + 2 < w.surface(h.x),
              'head against ' + w.id + ' at ' + (h.x - site.left),
            )
        if (h.ground) break
      }
      assert.ok(g.hero.ground === deck)
      assert.equal(g.hero.y, deck.surface(g.hero.x))
    }
  }
})

test('The haul lines clear the route, can reverse and can be left anywhere without stranding a save', () => {
  for (const site of districts.values()) {
    const line = site.cable
    if (!line) continue
    const { to } = line
    for (let x = line.x; x <= to.x; x++) {
      const y = line.height((x - line.x) / (to.x - line.x))
      for (const w of site.path.geometry)
        if (x >= w.left - 8 && x <= w.right + 8)
          assert.ok(w.surface(x) > y + 10, site.name + ' cable clips ' + w.id)
    }
    for (const exit of ['jump', 'drop', 'use']) {
      for (const ticks of [6, 45, 93, 137]) {
        const g = from(site, line.x)
        assert.equal(contact(g), line)
        step(g, { use: true })
        run(g, ticks)
        assert.ok(g.cable)
        saveWalk(g)
        assert.equal(contact(wander(g.storage)), line)
        step(g, { [exit]: true, held: true })
        assert.ok(!g.cable)
        if (exit === 'jump') assert.ok(g.hero.vy < 0)
        run(g, 2 * rate, { held: true })
        assert.ok(g.hero.ground, site.id + ' ' + exit + ' at ' + ticks)
        saveWalk(g)
        assert.ok(wander(g.storage).hero.ground === g.hero.ground)
      }
    }
    const g = from(site, line.x - 8)
    step(g, { upTap: true })
    run(g, rate / 2)
    step(g, { left: true })
    run(g, rate, { left: true })
    assert.ok(g.hero.x < line.x + 10)
    returnToPath(g)
    assert.ok(!g.cable)
    assert.ok(contact(g) === line, site.name + ' returned to the high post')
    step(g, { use: true })
    run(g, rate * 7)
    assert.ok(!g.cable)
    assert.equal(g.hero.x, to.x)
    assert.equal(g.hero.y, to.y)
    assert.ok(g.hero.ground === to.ground)
  }
})

test('An early drop from the paper glider leaves the launch clear until the wing returns', () => {
  const site = districts.get('unfinished')
  const line = site.cable
  const g = from(site, line.x)
  step(g, { use: true })
  run(g, 36)
  assert.ok(g.cable && g.hero.y < line.y)
  step(g, { drop: true })
  run(g, 40)
  assert.ok(g.hero.ground === line.ground)
  assert.equal(contact(g), null)
  step(g, { use: true })
  assert.ok(!g.cable)
  run(g, 60)
  assert.ok(contact(g) === line)
  step(g, { use: true })
  assert.ok(g.cable)
})

test('An empty cable handle rolls home along the same wire and lowers to hand height', () => {
  for (const site of districts.values()) {
    const line = site.cable
    if (!line) continue
    for (const reduced of [false, true]) {
      const g = from(site, line.x)
      g.reduced = reduced
      step(g, { use: true })
      run(g, rate)
      const prev = runner(g, line)
      assert.ok(prev.x > line.x + 40)
      step(g, { drop: true })
      const start = runner(g, line)
      if (!reduced) {
        assert.equal(start.x, prev.x)
        assert.equal(start.y, prev.y)
        run(g, Math.floor((g.reel.duration * rate) / 2))
        const { x, y } = runner(g, line)
        assert.ok(x < start.x && x > line.x)
        assert.ok(Math.abs(y - line.height((x - line.x) / (line.to.x - line.x))) < 0.01)
        run(g, rate * 2)
      }
      assert.deepEqual(runner(g, line), { x: line.x, y: line.y, dir: 1 })
    }
  }
})

test('A spring is ordinary terrain until a jump. Its arc reaches an upper branch or clears the root', () => {
  for (const site of districts.values()) {
    const s = site.spring
    if (!s) continue
    const walk = from(site, s.x - s.radius - 24, s.ground)
    for (let i = 0; i < rate / 2; i++) {
      step(walk, { right: true })
      assert.ok(walk.hero.ground === s.ground, site.id)
    }
    assert.ok(!walk.bounce)
    for (const offset of [-s.radius, -21, 0, 21, s.radius]) {
      const g = from(site, s.x + offset, s.ground)
      g.reduced = offset === 0
      jump(g, { held: offset > 0, right: site.id === 'root' })
      assert.ok(g.bounce?.pad === s, site.id)
      if (site.id === 'root') assert.ok(g.hero.x > site.obstacles[0].pieces[1].right)
      else if (s.kind === 'blowhole') assert.ok(g.hero.ground === site.floor, site.id)
      else
        assert.ok(
          g.hero.ground === (s.landing ?? site.walks[0]),
          site.id + ' landed on ' + g.hero.ground.id,
        )
    }
  }
})

test('Turning platforms carry landings, preserve footing on reload and provide a climb when motion is reduced', () => {
  for (const site of districts.values()) {
    const wheel = site.wheel
    if (!wheel) continue
    for (let i = 0; i < 180; i++) {
      const tray = bucket(wheel, i / 15, 0)
      for (const x of [tray.left, tray.x, tray.right]) {
        assert.ok(site.floor.surface(x) - tray.top >= heroSize.height + 12, site.name + ' low platform')
        assert.ok(
          tray.top - site.walks[0].surface(x) >= heroSize.height + 12,
          site.name + ' high platform',
        )
      }
    }
    for (const delay of [0, 47, 143, 269, 350]) {
      const g = from(site, wheel.x)
      run(g, delay)
      for (let n = 0; n < 6 && g.hero.ground === site.floor; n++) {
        jump(g)
        if (g.hero.ground === site.floor) run(g, 23)
      }
      assert.equal(g.hero.ground.id, 'bucket', site.name + ' boarding at ' + delay)
      const tray = g.hero.ground
      const offset = g.hero.x - tray.x
      for (let i = 0; i < rate * 6 && g.hero.y > wheel.y - wheel.r + 3; i++) {
        step(g, {})
        assert.equal(g.hero.ground.index, tray.index)
        assert.ok(Math.abs(g.hero.x - g.hero.ground.x - offset) < 0.01)
        assert.equal(g.hero.y, g.hero.ground.top)
      }
      saveWalk(g)
      const copy = wander(g.storage)
      assert.equal(copy.hero.y, g.hero.y)
      assert.equal(copy.hero.ground.index, tray.index)
      jump(copy)
      assert.equal(copy.hero.ground.trail, site.walks[0].trail)
      returnToPath(g)
      assert.equal(g.hero.ground.id, 'bucket')
      assert.equal(g.hero.y, g.hero.ground.top)
    }
    const still = from(site, wheel.x)
    still.reduced = true
    jump(still)
    const here = still.hero.y
    run(still, rate * 3)
    assert.equal(still.hero.y, here)
    for (const goal of [wheel.x + wheel.r, wheel.x]) {
      const right = goal > still.hero.x
      step(still, { jump: true, held: true })
      for (let n = 0; n < rate && !still.hero.ground; n++) {
        const go = Math.abs(goal - still.hero.x) > 4
        step(still, { held: true, left: go && !right, right: go && right })
      }
      assert.equal(still.hero.ground?.id, 'bucket')
    }
    jump(still)
    assert.equal(still.hero.ground.trail, site.walks[0].trail)
  }
})

test('Jumping from a turning tray saves its takeoff position. Switching motion settings keeps the rider on a level step', () => {
  for (const site of districts.values()) {
    const w = site.wheel
    if (!w) continue
    for (const t of [0.21, 0.76, 1.15, 2.83, 4.92, 53.8]) {
      const tray = bucket(w, t, 1)
      const g = from(site, w.x)
      g.rotation = t
      Object.assign(g.hero, { x: tray.x + 10, y: tray.top, lastFloor: tray.top, ground: tray })
      step(g, { jump: true, held: true })
      const departure = g.checkpoint
      run(g, 36, { held: true })
      saveWalk(g)
      const loaded = wander(g.storage)
      assert.equal(loaded.hero.ground.id, 'bucket')
      assert.equal(loaded.hero.x, departure.x)
      assert.equal(loaded.hero.y, departure.ground.top)
      loaded.reduced = true
      run(loaded, 2)
      assert.equal(loaded.rotation, 0)
      assert.ok(Math.abs(loaded.hero.x - loaded.hero.ground.x - 10) < 0.001)
      assert.equal(loaded.hero.y, loaded.hero.ground.top)
      returnToPath(loaded)
      assert.equal(loaded.hero.y, bucket(w, 0, loaded.hero.ground.index).top)
    }
  }
})
