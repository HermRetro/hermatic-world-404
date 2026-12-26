import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { stand } from '../../tools/lands/walker.mjs'
import { guarded, openly, from, been, button } from '../helpers/overflow-places.mjs'

const where = ({ x, y }) => (x - def.at[0]) / 16 + ',' + (y - def.at[1]) / 16

// What only a thought opens, see the lines in ways/overflow.js, and what hangs higher than a hand reaches. The
// fall takes nobody up.
const missed = [
  ...['fall', 'round-window'],
  ...['second-field', 'ledge-cord'],
  ...['rule', 'track', 'bar', 'arrow-up', 'hill-crate', 'loose-board', 'overflow-5', 'word-moon'],
  ...['address', 'key-back', 'key-enter', 'step-cord', 'map-door', 'site-map'],
  ...['hole-overflow-1', 'vista', 'word-nobody', 'nobody-chair', 'nobodys-hat'],
  // What answers up there.
  ...['door-pull', 'step-bell', 'question', 'armchair', 'moon', 'window-knock'],
  ...['hill-snail', 'kettle', 'swing', 'bench-hat', 'pump-handle', 'dinghy-lodger'],
]

// From the button and the shelves in the shaft the umbrella carries her that far.
const flown = ['the hanging step', 'the shelf of the Window']

// The search can lose the way off the grate when the button continues up without her.
// Ride to that very spot and walk back to the starting square with the same gear.
function backFromShelf(gear) {
  const [x, y] = from(button)
  const { h, run, thing } = open('overflow', { x, y, gear })
  const post = thing('top')
  run('', 20)
  run('use')
  assert.ok(run('', 900, () => post.s > post.halts[0].s - 60))
  run('jump')
  run('', 60)
  assert.ok(h.ground === thing('shelf-grate'))
  const landing = where(h)
  const [heap] = from(openly['the Heap'])
  assert.ok(run('left', 300, () => h.x < heap + 10))
  assert.ok(run('', 300, () => h.ground))
  assert.ok(!h.rewound)
  assert.deepEqual(
    [Math.floor((h.x - def.at[0]) / 16), Math.floor((h.y - def.at[1] - 1) / 16)],
    openly['the Heap'],
  )
  return landing
}

for (const gear of [[], ['cable', 'handheld'], ['umbrella', 'cable', 'handheld']])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(openly['the Heap']), gear, seconds: 420 })
    assert.ok(!result.ranOut)
    for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
    for (const [name, square] of Object.entries(guarded))
      assert.equal(been(result, square), gear.includes('umbrella') && flown.includes(name), name)
    const names = result.missed.map((it) => it.name).filter((name) => !name.startsWith('at/'))
    assert.deepEqual(
      names.filter((name) => !missed.includes(name)),
      [],
    )
    // Beside the rope of the First Six the search notes places it passed and tried nothing from. That one is
    // played with keys, see "8: whoever is carried past the rope".
    const lost = result.lost.filter((node) => result.links[node.n].size)
    const landing = backFromShelf(gear)
    for (const node of lost) {
      assert.ok(!node.old && !node.turned && node.kind === stand)
      assert.equal(where(node), landing)
    }
  })
