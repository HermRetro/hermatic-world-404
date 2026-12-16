import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTales } from '../src/frontier/story.js'
import { routes } from '../src/frontier/routes.js'

const ids = routes.map(({ id }) => id)
const fresh = { met: false, gathered: false, restored: false, friendly: false }

function use(tales, id, kind, event = kind) {
  const label = tales.label(id, kind)
  assert.ok(label.trim() && label.length <= 12, `${id} ${kind} label: ${label}`)
  const result = tales.act(id, kind)
  assert.equal(result.event, event, `${id} ${kind}`)
  assert.ok(result.notice.trim() && result.notice.length <= 40, `${id} ${kind}: ${result.notice}`)
  return result.notice
}

function reload(tales) {
  const snapshot = tales.save()
  const copy = createTales(JSON.parse(JSON.stringify(snapshot)))
  assert.deepEqual(copy.save(), snapshot)
  return copy
}

test('Each signal can be the first, with no introductions or other errands', () => {
  const materials = new Set()
  for (const id of ids) {
    let tales = createTales()
    assert.deepEqual(tales.state(id), fresh)
    const locked = use(tales, id, 'repair', 'locked')
    assert.match(locked, /left/)
    assert.deepEqual(tales.state(id), fresh)
    use(tales, id, 'gather')
    const packed = tales.save()
    const [item] = Object.keys(packed.items)
    materials.add(item)
    assert.deepEqual(packed.items, { [item]: 1 })
    assert.ok(locked.includes(item))
    use(tales, id, 'gather', 'locked')
    assert.deepEqual(tales.save(), packed)
    tales = reload(tales)
    use(tales, id, 'repair')
    const lit = tales.save()
    assert.deepEqual(lit.items, {})
    assert.deepEqual(tales.state(id), { ...fresh, gathered: true, restored: true })
    use(tales, id, 'gather', 'locked')
    use(tales, id, 'repair', 'locked')
    assert.deepEqual(tales.save(), lit)
    for (const other of ids) if (other !== id) assert.deepEqual(tales.state(other), fresh)
  }
  assert.equal(materials.size, 12)
})

test('Residents respond to progress and companions can be befriended at any stage', () => {
  for (const id of ids) {
    for (const stage of [0, 1, 2]) {
      const tales = createTales()
      const lines = new Set()
      for (let i = 0; i < 3; i++) {
        if (i === 1) use(tales, id, 'gather')
        if (i === 2) use(tales, id, 'repair')
        if (stage === i) {
          const before = tales.state(id)
          const first = use(tales, id, 'friend')
          assert.notEqual(use(tales, id, 'friend'), first)
          assert.deepEqual(tales.state(id), { ...before, friendly: true })
        }
        lines.add(use(tales, id, 'talk'))
        if (i === 0) lines.add(use(tales, id, 'talk'))
      }
      assert.equal(lines.size, 4)
      assert.deepEqual(reload(tales).state(id), {
        met: true,
        gathered: true,
        restored: true,
        friendly: true,
      })
    }
  }
})

test('The astronomer calls Pip home only after all twelve repairs, even when the basin was first', () => {
  for (const order of [ids, ids.toReversed()]) {
    let tales = createTales()
    for (const id of order) use(tales, id, 'gather')
    for (const [index, id] of order.entries()) {
      assert.equal(tales.label('basin', 'talk'), 'Talk')
      if (tales.state('basin').restored) assert.ok(use(tales, 'basin', 'talk').includes(`${index}/12`))
      const notice = use(tales, id, 'repair')
      if (index === 11) assert.match(notice, /Basin/)
    }
    tales = reload(tales)
    const before = tales.save()
    assert.equal(tales.label('basin', 'talk'), 'Call Pip')
    assert.deepEqual(tales.save(), before)
    assert.match(use(tales, 'basin', 'talk'), /Pip.*home/)
    tales = reload(tales)
    assert.equal(tales.label('basin', 'talk'), 'Talk')
    for (const id of ids) use(tales, id, 'talk')
    assert.match(use(tales, 'basin', 'talk'), /Pip says thanks/)
  }
})

test('Malformed or foreign progress leaves the campfire save untouched and the story playable', () => {
  const tales = createTales()
  use(tales, 'amber', 'gather')
  const saved = tales.save()
  const damaged = [
    null,
    'oops',
    [],
    { coins: ['lake'], restored: true },
    { ...saved, story: 'elsewhere' },
    { ...saved, revision: 77 },
    { ...saved, restored: ['amber'] },
    { ...saved, flags: ['home'] },
    { ...saved, items: { sail: 2 } },
    { ...saved, conversation: { id: 'basin', node: 'end' } },
  ]
  for (const bad of damaged) {
    const camp = { coins: ['lake'], tales: bad }
    const original = structuredClone(camp)
    const next = createTales(camp.tales)
    assert.deepEqual(next.save(), createTales().save())
    use(next, 'amber', 'gather')
    use(next, 'amber', 'repair')
    assert.deepEqual(camp, original)
  }
  saved.items.sail = 0
  assert.equal(tales.state('amber').gathered, true)
})
