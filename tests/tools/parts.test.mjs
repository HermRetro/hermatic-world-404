import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { kindOf, share, testFiles, testParts } from '../../tools/test-part.mjs'

test('Every test file is in exactly one part', () => {
  const files = readdirSync('tests', { recursive: true })
    .map((path) => 'tests/' + String(path).replaceAll('\\', '/'))
    .filter((path) => path.endsWith('.test.mjs'))
    .sort()
  assert.deepEqual(testFiles(), files)
  const shared = Object.values(testParts()).flatMap((part) => part.files)
  assert.deepEqual(shared.toSorted(), files)
})

test('Browsers, whole walks and the rest are told apart by what a file uses', () => {
  const walk = "import { explore } from '../../tools/lands/explore.mjs'"
  assert.equal(kindOf('tests/lands/mines-walks.test.mjs', walk), 'walks')
  assert.equal(kindOf('tests/lands/mines.test.mjs', ''), 'rooms')
  // The tests of the explorer itself are short.
  assert.equal(kindOf('tests/lands/explore.test.mjs', walk), 'rooms')
  assert.equal(kindOf('tests/page/new.test.mjs', "import { serve } from '../helpers/site.mjs'"), 'pages')
  // The tool that takes pictures opens a browser as well.
  const shot = "import { studio } from '../../tools/lands/shoot.mjs'"
  assert.equal(kindOf('tests/scene/new.test.mjs', shot), 'pages')
})

test('The heaviest files are dealt first, each to the part with the least to do', () => {
  const files = [1, 5, 4, 2].map((seconds) => ({ path: seconds + ' s', seconds }))
  assert.deepEqual(
    share(files, 2).map((part) => part.files),
    [
      ['5 s', '1 s'],
      ['4 s', '2 s'],
    ],
  )
})

test('Walks shared through a helper still run as walks', () => {
  for (const name of ['marsh-tools', 'sleeper', 'canopy-page', 'mines-ways-back', 'waterworks-ways'])
    assert.equal(kindOf('tests/lands/' + name + '.test.mjs'), 'walks', name)
})

test('A job can start as many long walks as it has workers, with the rest on the first free one', () => {
  const files = [3, 8, 2, 7, 6, 10].map((seconds) => ({ path: String(seconds), seconds }))
  assert.deepEqual(
    share(files, 2, 2).map(({ files }) => files),
    [
      ['10', '7', '2'],
      ['8', '6', '3'],
    ],
  )
})
