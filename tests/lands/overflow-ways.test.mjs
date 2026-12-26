import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { stand } from '../../tools/lands/walker.mjs'

// Where she gets to, found out by explore.mjs. Every search takes a minute or more, so there are
// few of them. Squares are above their floor.
const guarded = {
  'the hanging step': [78, 25, 'the Arrow, or the address'],
  'the Site Map': [30, 25, 'the address'],
  // The house takes up the whole of it, so this is its roof.
  'the shelf of the Window': [155, 23, 'the Arrow, or the umbrella'],
  'the ledge of the second field': [196, 30, 'a word'],
  'the bar beside the hillside': [233, 55, 'a word'],
  'the Reading Room': [203, 40, 'the hillside'],
  "Nobody's Room": [33, 75, 'the counter at nought'],
}
const openly = {
  'the Heap': [98, 53],
  'shelf a': [85, 16],
  'shelf b': [115, 12],
  'the dip': [120, 57],
  'the pocket under the hundred': [77, 56],
  'the cliff top': [45, 35],
  'the Margin': [20, 35],
  'the counter': [75, 66],
  'the cellar': [55, 75],
  'the ledge beside the sea': [106, 61],
  'the sea': [98, 70],
  'the high ledge': [155, 35],
  'the hall of the boxes': [165, 55],
  'the second fire': [197, 55],
  'the foot of the hillside': [209, 55],
  // Whoever rides the piece of lake comes past the end of its rope.
  'the First Six': [130, 13],
}
const from = ([col, row]) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * (row + 1) - 2]
const where = ({ x, y }) => (x - def.at[0]) / 16 + ',' + (y - def.at[1]) / 16
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1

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

const button = [104, 54]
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

for (const gear of [[], ['cable', 'handheld'], ['umbrella', 'cable', 'handheld']]) {
  test(`With ${gear.join(', ') || 'nothing'} she can walk back from the shelf grate`, () => {
    backFromShelf(gear)
  })

  playtest(
    `With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`,
    () => {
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
    },
  )
}

/** Every place that ways already found lead to from one square. */
function onward({ nodes, links, land }, [col, row]) {
  const i = row * land.sheet.cols + col
  const list = nodes.filter((node) => node.i === i).map((node) => node.n)
  const seen = new Set(list)
  for (const n of list)
    for (const next of links[n])
      if (!seen.has(next)) {
        seen.add(next)
        list.push(next)
      }
  return new Set(list.map((n) => nodes[n].i))
}

const nobody = "Nobody's Room"

playtest('From every place that a puzzle or a ride leads to there is a way down to the button', () => {
  // The roof of the house is no ground to begin on.
  const others = Object.entries(guarded).filter(([name]) => name !== nobody && !name.includes('Window'))
  const also = others.map(([, square]) => from(square))
  // The door of the Site Map stays open once it is.
  const result = explore(def, { from: from(button), also, on: ['map'], seconds: 250 })
  assert.ok(!result.ranOut)
  assert.equal(result.blocked.length, 0)
  for (const [name, square] of others) {
    const ways = onward(result, square)
    for (const goal of [button, openly['the counter']])
      assert.ok(ways.has(goal[1] * result.land.sheet.cols + goal[0]), name)
  }
})

playtest("Out of Nobody's Room she gets to the button and to the counter", () => {
  const result = explore(def, { from: from(guarded[nobody]), on: ['nobody'] })
  assert.ok(been(result, button) && been(result, openly['the counter']))
})
