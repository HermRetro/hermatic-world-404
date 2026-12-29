import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { prompt, rate, saveWalk, step, wander } from '../../src/explore/walk.js'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'

export function staged(data) {
  let raw = JSON.stringify(data)
  return wander({
    getItem: () => raw,
    setItem: (_, value) => {
      raw = value
    },
  })
}

// Stage only the road outside the building. Every hop and the return
// trip use world coordinates and the same inputs as the keyboard player.
export function route(id, east = false) {
  const hall = [...districts.values()].flatMap((s) => s.buildings).find((b) => b.id === id)
  const { site, floors, left, right } = hall
  let g = staged({ id: site.id, x: (east ? right + 80 : left - 80) - site.left, trail: floors[0].trail })
  const go = (x) => walkInputs(g, left + x)
  function jump(from, index, to) {
    go(from)
    jumpInputs(g, { deck: floors[index], from: g.hero.ground, end: left + to }, true)
    assert.ok(g.hero.ground === floors[index])
  }
  function climb(...ids) {
    for (const index of ids) {
      const target = floors[index],
        h = g.hero.ground
      const dir = target.left > h.left ? 1 : -1
      jump(
        (dir > 0 ? h.right - 14 : h.left + 14) - left,
        index,
        (dir > 0 ? target.left + 18 : target.right - 18) - left,
      )
    }
  }
  function use(x, label) {
    go(x)
    assert.equal(prompt(g)?.name, label)
    const before = g.hero.x
    step(g, { use: true })
    assert.equal(g.hero.x, before)
    assert.equal(g.warp, 0)
  }
  function drop(index = 0) {
    step(g, { drop: true, down: true })
    for (let i = 0; i < rate * 2 && !g.hero.ground; i++) step(g, { down: true })
    assert.ok(g.hero.ground === floors[index], id + ' missed ' + index + ' on ' + g.hero.ground?.id)
  }
  function reload() {
    const { x, y, ground } = g.hero
    saveWalk(g)
    g = wander(g.storage)
    assert.ok(g.hero.ground === ground)
    assert.equal(g.hero.x, x)
    assert.equal(g.hero.y, y)
    return g
  }
  return {
    go,
    jump,
    climb,
    drop,
    use,
    reload,
    hall,
    get g() {
      return g
    },
  }
}
