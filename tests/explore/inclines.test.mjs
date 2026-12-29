import assert from 'node:assert/strict'
import { test } from 'node:test'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { brush } from '../../src/art/brush.js'
import { outcrop } from '../../src/explore/outcrops.js'
import { districts, roads } from '../../src/explore/routes.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { rate, returnToPath, saveWalk, step, wander } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'

function at(ground, x) {
  const { site, trail, id: foot } = ground
  let saved = JSON.stringify({ id: site.id, x: x - site.left, trail, foot })
  return wander({ getItem: () => saved, setItem: (_, value) => (saved = value) })
}

test('Every shelf and jump step has a lit edge across its full collision width, day and night', () => {
  for (const site of districts.values()) {
    const shelves = [...site.shelves, ...site.steps.flatMap((f) => f.steps)]
    for (const shelf of shelves) {
      assert.ok(site.path.geometry.includes(shelf))
      for (const night of [false, true]) {
        const p = palette(site, night)
        const y = Math.round(shelf.top)
        const row = new Map()
        const b = brush({
          fillRect(left, top, width, height) {
            if (top > y || top + height <= y) return
            for (let x = left; x < left + width; x++) row.set(x, this.fillStyle)
          },
        })
        outcrop(b, p, shelf, shelf.support ?? site.floor)
        for (let x = shelf.left; x <= shelf.right; x++) {
          const where = site.name + ' at ' + (x - site.left)
          assert.equal(y, Math.round(shelf.surface(x)), where)
          assert.ok([p.rim, p.light].includes(row.get(x)), where + ' has no lit footing')
        }
      }
    }
  }
})

test('Each approach leaves room for the whole traveller under a step and above it inside a gallery', () => {
  for (const site of districts.values()) {
    for (const { steps, gallery, deck } of site.steps) {
      for (const w of steps) {
        for (let x = w.left; x <= w.right; x++) {
          const label = (gallery ?? deck).trail + ' at ' + (x - site.left)
          assert.ok(w.support.surface(x) - w.top >= heroSize.height + 3, label)
          if (gallery) assert.ok(w.top - deck.surface(x) >= heroSize.height + 2, label)
        }
      }
    }
  }
})

test('Walking each road in both directions and jumping its walls never takes a side path', () => {
  for (const road of roads) {
    for (const east of [false, true]) {
      const start = east ? road.sites[0] : road.sites.at(-1)
      const g = at(start.floor, east ? road.left + 40 : road.right - 40)
      const end = east ? road.right - 40 : road.left + 40
      walkInputs(g, end, ({ hero, site, trail }) => {
        assert.equal(trail, '', site.name + ' at ' + (hero.x - site.left))
        assert.ok(!hero.ground?.trail)
      })
      assert.ok(Math.abs(g.hero.x - end) < 5)
    }
  }
})

test('Every raised path and every gallery can be walked end to end without switching routes', () => {
  for (const site of districts.values()) {
    for (const deck of site.walks) {
      const left = deck.left + 25
      const right = deck.right - 25
      const g = at(deck, left)
      for (const east of [true, false]) {
        const end = east ? right : left
        const input = { right: east, left: !east }
        for (let n = 0; n < (2 + (right - left) / 160) * rate && Math.abs(g.hero.x - end) > 2; n++) {
          step(g, input)
          assert.ok(g.hero.ground === deck, deck.trail + ' lost footing at ' + (g.hero.x - site.left))
          assert.equal(g.hero.y, deck.surface(g.hero.x))
        }
        assert.ok(Math.abs(g.hero.x - end) <= 2, deck.trail)
      }
    }
  }
})

test('The broken arch leaves a short hop below it and rewards a held jump from the ridge', () => {
  const site = districts.get('edge')
  const deck = site.walks.find((w) => w.trail === 'Last Viaduct')
  for (const x of [284, 294, 304]) {
    for (const hold of [0, 6, rate]) {
      const g = at(site.floor, site.left + 210)
      for (let n = 0; n < rate && g.hero.x < site.left + x; n++) step(g, { right: true })
      for (let n = 0; n < rate; n++) step(g, { right: true, jump: !n && hold > 0, held: n < hold })
      assert.ok(g.hero.x > deck.left)
      const goal = hold === rate ? deck : site.floor
      assert.ok(g.hero.ground === goal, 'Launch at ' + x + ' held for ' + hold + ' ticks')
      saveWalk(g)
      const again = wander(g.storage)
      assert.ok(again.hero.ground === goal)
      if (goal === deck) {
        step(again, { right: true, down: true, drop: true })
        for (let n = 0; n < rate; n++) step(again, { right: true, down: true })
        assert.ok(again.hero.ground === site.floor)
        returnToPath(again)
        assert.ok(again.hero.ground === site.floor)
      }
    }
  }
})

test('Both rims of Starfall Basin offer a high crossing or a walk through the crater', () => {
  const site = districts.get('basin')
  for (const [dir, launch] of [
    [1, 772],
    [-1, 1818],
  ]) {
    for (const offset of [-12, 0, 12]) {
      for (const hold of [0, 6, rate]) {
        const g = at(site.floor, site.left + launch + offset)
        for (let i = 0; i < rate; i++) {
          step(g, { right: dir > 0, left: dir < 0, jump: !i && hold > 0, held: i < hold })
        }
        assert.ok(g.hero.ground === (hold === rate ? site.walks[0] : site.floor))
      }
    }
  }
})
