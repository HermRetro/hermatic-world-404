import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { rate, saveWalk, step, wander } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'

function start(id, x, trail = '') {
  let save = JSON.stringify({ id, x, trail })
  const g = wander({ getItem: () => save, setItem: (_, v) => (save = v) })
  assert.ok(g.site === districts.get(id) && g.trail === trail, id + ' ' + trail)
  return g
}

function leap(g, direction, trail, hold = 50) {
  for (let i = 0; i < rate * 2; i++) {
    step(g, { left: direction < 0, right: direction > 0, held: i < hold, jump: i === 0 })
    if (g.hero.ground) break
  }
  assert.ok(g.hero.ground, g.site.name)
  assert.equal(g.trail, trail, g.site.name)
  saveWalk(g)
  assert.ok(wander(g.storage).hero.ground === g.hero.ground, g.site.name)
}

test('The upper film strip and coach roofs can be crossed and retraced across every break', () => {
  const film = start('frames', 846, 'Opening Reel')
  leap(film, 1, 'Projection Bridge')
  walkInputs(film, film.site.left + 971)
  leap(film, -1, 'Opening Reel')

  const train = start('sleeper', 212)
  leap(train, 1, 'Night Coach')
  for (const [x, dir, trail] of [
    [519, 1, 'Carriage Roofs'],
    [1048, 1, 'Mail Coach'],
    [1167, -1, 'Carriage Roofs'],
    [633, -1, 'Night Coach'],
    [331, -1, ''],
  ]) {
    walkInputs(train, train.site.left + x)
    leap(train, dir, trail)
  }
  assert.ok(train.hero.ground === train.site.floor)
})

test('Short jumps leave the traveller below the high sky routes with a way back to the takeoff', () => {
  for (const [id, x, trail] of [
    ['sleeper', 211, 'Night Coach'],
    ['rail', 521, 'Signal Box'],
    ['frost', 177, 'Ice Shelf'],
  ]) {
    const g = start(id, x)
    const from = g.hero.x
    leap(g, 1, '', 6)
    walkInputs(g, from)
    leap(g, 1, trail)
  }
})
