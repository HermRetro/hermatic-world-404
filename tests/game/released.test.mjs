// Saves as the released game 0.0.5 wrote them. Whoever comes back with one finds everything as it was.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { percent } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { lands } from '../../src/stream/rules.js'
import { start } from '../../src/trails/atlas.js'

const key = 'hermretro.world404.camp.v2'
// `told` is what 0.0.5 itself read out of `save`.
const saves = JSON.parse(readFileSync(new URL('./saves/0.0.5.json', import.meta.url), 'utf8'))

const store = (save) => {
  const all = new Map([[key, JSON.stringify(save)]])
  return {
    getItem: (name) => all.get(name) ?? null,
    setItem: (name, value) => void all.set(name, value),
    removeItem: (name) => void all.delete(name),
    data: () => JSON.parse(all.get(key)),
  }
}
const sorted = (value) =>
  Array.isArray(value) && typeof value[0] === 'string' ? value.toSorted() : value

for (const [name, { told, save }] of Object.entries(saves))
  test('A save of 0.0.5 opens with everything in it: ' + name, () => {
    const storage = store(save)
    const same = (g) => {
      assert.equal(g.hero.ground, start)
      const { coins, fires, carts, seen, errands, discoveries } = g
      for (const [what, found] of Object.entries({ coins, fires, carts, seen, errands, discoveries }))
        assert.equal(found.size, told[what], what)
      assert.equal(percent(g), told.percent)
      assert.equal(g.secret, told.secret)
    }
    const g = loadProgress(storage)
    same(g)
    // Reading alone changes nothing. Once she has been in a land and saved, all of the old is still there.
    assert.deepEqual(storage.data(), save)
    lands().wake(g, g.country)
    assert.ok(saveProgress(g, storage))
    const now = storage.data()
    for (const [what, value] of Object.entries(save))
      assert.deepEqual(sorted(now[what]), sorted(value), what)
    same(loadProgress(storage))
  })
