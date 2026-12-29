import { test } from 'node:test'
import assert from 'node:assert/strict'
import { slow } from '../helpers/slow.mjs'
import { brush } from '../../src/art/brush.js'
import { tint } from '../../src/lands/kit/paint/raster.js'
import { ascents, districts, width } from '../../src/explore/routes.js'
import { blend, palette } from '../../src/explore/scenery/palettes.js'
import { trees } from '../../src/explore/supports.js'
import { windpine } from '../../src/explore/scenery/pinewood.js'
import { vertical } from '../../src/explore/scenery/vertical.js'
import { projection, scenery } from '../../src/explore/scenery/index.js'
import { span } from '../../src/explore/scenery/landforms.js'
import { nearbyLandscape, speed } from '../../src/explore/scenery/near/index.js'
import { strip } from '../../src/explore/scenery/near/strip.js'
import { follower, gaze } from '../../src/explore/tracking.js'
import { rate, step, wander } from '../../src/explore/walk.js'

test('Camera damping follows a run, a reversal and a stop at the same pace across refresh rates', () => {
  for (const response of [10.8, 34]) {
    function motion(hz) {
      const axis = follower(response)
      axis.follow(0, 0, true)
      const path = []
      for (let i = 1; i <= 3 * hz; i++) {
        if (i === hz + 1) axis.translate(1900)
        const offset = i > hz ? 1900 : 0
        const target = Math.max(0, 1 - Math.abs(1 - i / hz)) * 196
        const value = axis.follow(target + offset, 1 / hz) - offset
        assert.ok(value >= -1e-7 && value <= 196)
        if (i % (hz / 30) === 0) path.push(value)
      }
      assert.ok(path.at(-1) < 0.01)
      return path
    }
    const baseline = motion(30)
    for (const hz of [60, 120]) {
      motion(hz).forEach((value, i) => assert.ok(Math.abs(value - baseline[i]) < 1e-7))
    }
  }
})

test('A level jump holds the horizon. A drop looks down only as far as the next piling', () => {
  const at = (x) => wander({ getItem: () => JSON.stringify({ id: 'sunset-lake', x }) })
  const jump = at(698)
  const floor = jump.hero.y
  for (let i = 0; i < rate; i++) {
    step(jump, { jump: !i, held: true })
    assert.ok(Math.abs(gaze(jump) - floor) < 0.01)
  }
  const fall = at(1160)
  const piling = fall.site.steps.find((f) => f.gallery?.bay).steps[1]
  const landing = piling.surface(fall.hero.x)
  const camera = follower(10.8)
  let previous = camera.follow(gaze(fall), 0, true)
  for (let i = 0; i < rate * 2; i++) {
    step(fall, { drop: !i, down: true })
    const aim = gaze(fall)
    assert.ok(aim <= landing + 1e-7)
    const current = camera.follow(aim, 1 / rate)
    assert.ok(current >= previous - 1e-7 && current - previous < 4)
    assert.ok(fall.hero.y - current < 80)
    previous = current
  }
  assert.ok(fall.hero.ground === piling)
  assert.ok(Math.abs(previous - landing) < 0.01)
})

test('Running through an open footbridge keeps the landing in view even at 30 Hz', () => {
  // A running drop can clear every intermediate landing. The camera has to
  // follow the traveller down to the lower deck in the same movement.
  for (const [id, x, trail] of [
    ['overflow', 301],
    ['rainwell', 663, 'Basalt Pools'],
    ['coast', 1314],
  ]) {
    const g = wander({ getItem: () => JSON.stringify({ id, x, trail }) })
    const camera = follower(10.8)
    camera.follow(gaze(g), 0, true)
    const start = g.hero.y
    for (let frame = 0; frame < 70; frame++) {
      for (let i = 0; i < rate / 30; i++)
        step(g, {
          right: frame <= 6 || !g.hero.ground,
          drop: frame === 6 && i === 0,
          down: frame >= 6,
        })
      const y = camera.follow(gaze(g), 1 / 30)
      assert.ok(g.hero.y - y < 80, id + ' fell below the view')
    }
    assert.ok(g.hero.y - start > 330, id)
    assert.ok(g.hero.ground?.bay, id + ' missed the lower deck')
  }
})

test('The climbing trunk continues through the crown to solid ground', () => {
  const route = ascents.find((r) => r.kind === 'vineway')
  const { bottom: stop } = route
  const x = stop.x,
    deck = Math.round(stop.y),
    soil = Math.round(stop.site.floor.surface(x))
  const p = palette(stop.site, false)
  // Collect the actual strokes on the vertical centreline. A lower tree
  // alongside the climb cannot hide a break at the deck in this check.
  const rows = new Set()
  const b = brush({
    fillRect(u, v, w, h) {
      if (u > x || u + w <= x) return
      for (let y = v; y < v + h; y++) rows.add(y)
    },
  })
  trees(b, p, stop.site)
  for (let y = deck; y <= soil; y++) assert.ok(rows.has(y), 'No trunk at ' + y)
  const above = new Set()
  windpine(
    {
      d(_, u, v, w) {
        if (u <= 0 && u + w > 0) above.add(v)
      },
    },
    () => p,
    route,
  )
  assert.ok(above.has(route.height - 1))
})

test('The bark and the lookout meet every Windpine foothold, including the forks on the trunk', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen, copies } = rig
  screen.width = 640
  screen.height = 320
  const draw = vertical()
  const r = ascents.find((r) => r.kind === 'vineway')
  const { bottom, top, cap, lookout } = r
  for (const night of [false, true]) {
    copies.length = 0
    draw(
      screen.getContext('2d'),
      bottom.site.path,
      bottom.x - 320,
      lookout.resting.top - 190,
      640,
      night,
      4,
      r,
    )
    // Check the finished tree, after the trunk, collar and twigs have all
    // been composited. An individual limb can be correct and still hidden.
    const [tree, left, y] = copies.find(([image]) => image.height === r.height + 20)
    for (const shelf of [...r.ledges, lookout]) {
      const level = (shelf === lookout ? lookout.resting : shelf).top - cap.top
      const u = (Math.round(level / 12) * 12) / r.height
      const rim = ['rim', 'light'].map((key) =>
        tint(blend(palette(top.site, night)[key], palette(bottom.site, night)[key], u)),
      )
      for (let x = shelf.left; x <= shelf.right; x++) {
        const row = Math.round(shelf.surface(x) - cap.top) - y
        const i = row * tree.width + x - bottom.x - left
        assert.ok(rim.includes(tree.pixels[i]), 'Obscured lip at ' + x + ', ' + row)
        for (let j = 1; j <= 3; j++)
          assert.ok(tree.pixels[i + j * tree.width], 'Gap below ' + x + ', ' + row)
      }
    }
  }
})

test('The background follows the eye in depth order on either side of every climb', () => {
  function ordered(nearer, farther) {
    const travel = ['far', 'vault', 'roof', 'middle', 'near'].map((k) => nearer[k] - farther[k])
    assert.ok(travel[0] > 0 && travel.at(-1) < 1)
    for (let i = 1; i < travel.length; i++) assert.ok(travel[i] > travel[i - 1])
  }
  for (const r of ascents) {
    for (let i = 0; i < r.height; i += 13) {
      ordered(projection(r.bottom.y, i + 1), projection(r.bottom.y, i))
      ordered(projection(r.top.y, -i), projection(r.top.y, -i - 1))
    }
  }
  for (let y = -720; y < 510; y++) {
    const a = projection(y),
      b = projection(y + 1)
    assert.ok(a.far > b.far && a.far - b.far < a.middle - b.middle)
    assert.ok(a.middle - b.middle < a.near - b.near && a.near - b.near < 1)
  }
})

test('The five views of Sunset Lake share one moving waterline through each crossing', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen, copies } = rig
  screen.width = 640
  screen.height = 320
  const paint = scenery(screen.width, screen.height)
  const lake = districts.get('sunset-lake')
  assert.equal(lake.right - lake.left, 5 * width)
  for (const seam of [
    lake.left + width,
    lake.left + 2 * width,
    lake.left + 3 * width,
    lake.right - width,
  ])
    for (const dx of [-3, 0, 3]) {
      copies.length = 0
      paint(screen.getContext('2d'), lake.path, seam + dx, 0, 2, false)
      const centre = Math.round(screen.width / 2 - (dx * span) / width)
      const panels = copies.filter((c) => c[0].width === span && c.length === 10)
      assert.deepEqual(
        panels.map((c) => c[5] - c[1]),
        [centre - span, centre],
      )
      assert.equal(panels[0][6] - panels[0][2], panels[1][6] - panels[1][2])
      assert.equal(panels[0][3] + panels[1][3], screen.width)
      // The whole lake is mirrored as one image across the meeting point.
      const reflection = copies.filter((c) => c[3] === screen.width && c[6] > 0)
      assert.equal(reflection.length, 1)
    }
})

test('The skyline stays level on each carriage roof while the ground drops away below', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen, copies } = rig
  screen.width = 640
  screen.height = 320
  const paint = scenery(screen.width, screen.height)
  const s = districts.get('sleeper')
  for (const walk of s.walks) {
    const heights = new Set()
    for (const u of [0, 0.25, 0.75, 1, 0.75, 0.25, 0]) {
      const x = walk.left + u * (walk.right - walk.left)
      copies.length = 0
      paint(screen.getContext('2d'), s.path, x, walk.surface(x), 2, false)
      // Exclude adjacent districts entering at the edges.
      const left = Math.round(320 - (((x - s.left) % width) * span) / width)
      const layer = copies.find((c) => c[0].width === span && c[5] - c[1] === left)
      assert.ok(layer)
      heights.add(layer[6] - layer[2])
    }
    assert.equal(heights.size, 1, walk.trail)
  }
})

test('The shaft walls keep the same cuts as the camera scrolls by one pixel', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen } = rig
  screen.width = 640
  screen.height = 320
  const draw = vertical()
  for (const r of ascents.filter((r) => ['haul', 'taproot'].includes(r.kind))) {
    function walls(offset) {
      screen.calls.length = 0
      draw(screen.getContext('2d'), r.top.site.path, r.top.x - 320, r.top.y + offset, 640, false, 2, r)
      // The mock records strokes in shaft coordinates, before translation.
      return screen.calls.filter((s) => {
        const [kind, , y, , h] = s.split(',')
        return kind === 'fillRect' && +h === 2 && +y >= 210 && +y < 500
      })
    }
    const first = walls(201)
    assert.ok(first.length > 100)
    assert.deepEqual(walls(202), first)
  }
})

test('Neighbouring shaft mouths stay visible without rebuilding their platforms', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen } = rig
  const lower = ascents.find((r) => r.kind === 'haul').top
  const upper = ascents.find((r) => r.kind === 'prism').bottom
  assert.equal(lower.site.path, upper.site.path)
  screen.width = Math.abs(upper.x - lower.x) + 310
  screen.height = 320
  const draw = vertical()
  const from = Math.min(lower.x, upper.x) - 155
  const y = Math.min(lower.y, upper.y) - 119
  function frames(dx, active) {
    screen.drawn.length = 0
    draw(screen.getContext('2d'), lower.site.path, from + dx, y, screen.width, false, 2, active)
    return screen.drawn.filter((image) => image.height > screen.height)
  }
  const before = frames(0, null)
  for (const stop of [upper, lower])
    assert.ok(
      before.some((image) => image.height >= stop.climb.height && image.height < stop.climb.height + 48),
      stop.climb.name + ' platform sheet missing',
    )
  for (const active of [upper.climb, null, lower.climb]) {
    const after = frames(1, active)
    assert.equal(after.length, before.length)
    for (const image of before) assert.ok(after.includes(image), 'shaft rebuilt when taking a step')
  }
})

test('Each climb moves at rest and reacts briefly to a landing on its own ledge', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen } = rig
  screen.width = 640
  screen.height = 320
  const draw = vertical()
  for (const r of ascents) {
    const shelf = r.ledges[Math.floor(r.ledges.length / 2)]
    const site = r.bottom.site
    const x = (shelf.left + shelf.right) / 2
    const y = shelf.top
    const hit = { site, x, y, at: 1.84 }
    function frame(time, landing = null) {
      screen.calls.length = 0
      draw(screen.getContext('2d'), site.path, x - 320, y - 160, 640, false, time, r, landing)
      return screen.calls.join('|')
    }
    const still = frame(2)
    assert.ok(frame(3.7) !== still, r.name + ' has no moving scenery')
    assert.ok(frame(2, hit) !== still, r.name + ' did not react to landing')
    assert.ok(frame(2, { ...hit, site: r.top.site }) === still, r.name + ' reacted to another road')
    assert.ok(frame(2, { ...hit, x: shelf.right + 42 }) === still, r.name + ' reacted beyond its ledge')
    assert.ok(frame(2, { ...hit, at: 1 }) === still, r.name + ' kept the landing effect')
  }
})

test('Looking between two roads keeps both sets of scenery available', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen } = rig
  screen.width = 640
  screen.height = 320
  const paint = scenery(screen.width, screen.height)
  const make = t.mock.method(document, 'createElement')
  for (const ascent of ascents) {
    const { top, height } = ascent
    function frame(x) {
      const trip = { ascent, altitude: height - 400, distance: 0.9, inset: 48, driftX: x }
      paint(screen.getContext('2d'), top.site.path, top.x + x, top.y + 400, 1, false, false, trip)
    }
    for (let j = 0; j < 24; j++) frame(j % 2)
    const ready = make.mock.callCount()
    for (let j = 0; j < 4; j++) frame(j % 2)
    assert.equal(make.mock.callCount(), ready, ascent.name + ' rebuilt a painting')
  }
})

test('Every district has its own moving near scenery and a repeatable still exposure', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen, copies } = rig
  screen.width = Math.round(width * speed) + 120
  screen.height = 1640
  assert.ok(speed > 0 && speed < 1)
  for (const site of districts.values()) {
    const paint = nearbyLandscape(palette(site, false), site)
    function frame(time) {
      copies.length = screen.calls.length = screen.drawn.length = 0
      paint(screen.getContext('2d'), 60, 900, time)
      assert.ok(copies.length, site.name + ' has no close scenery')
      return screen.calls.join('|') + '|' + copies.map((c) => c.at(-1)).join()
    }
    const still = frame(0)
    const motion = frame(1.7)
    assert.ok(still !== motion, site.name + ' is static')
    assert.ok(frame(0) === still, site.name + ' drifted with the clock stopped')
  }
})

test('The extensions animate independently and every lookout changes its own scenery', (t) => {
  const rig = slow()
  t.after(() => rig.end())
  const { screen, copies } = rig
  screen.width = Math.round(width * speed) + 120
  screen.height = 1640
  for (const site of districts.values()) {
    const r = site.reach
    if (!r) continue
    // Isolate this section so activity spilling over from the original
    // district cannot count towards the new landscape's animation.
    const paint = strip(site, palette(site, false), (add, p) =>
      r.paint((x, ...args) => add(r.left + x, ...args), p),
    )
    function frame(time, found = false) {
      copies.length = screen.calls.length = screen.drawn.length = 0
      // The mock canvas records save/restore without applying the stack.
      const ctx = screen.getContext('2d')
      ctx.globalAlpha = 1
      paint(ctx, 60 - r.left * speed, 900, time, found, 4)
      return screen.calls.join('|') + '|' + copies.map((c) => c.at(-1)).join()
    }
    const still = frame(0)
    assert.ok(frame(1.7) !== still, r.name + ' is static')
    assert.ok(frame(0) === still, r.name + ' moved while paused')
    if (r.discovery) assert.ok(frame(2.4, true) !== frame(2.4), r.name + ' has no response to discovery')
  }
})
