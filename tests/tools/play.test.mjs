import assert from 'node:assert/strict'
import test, { after, before } from 'node:test'
import { open } from '../../tools/play/game.mjs'
import { tell } from '../../tools/play/play.mjs'

let game
before(async () => {
  game = await open({ found: ['gear:umbrella'], viewport: { width: 640, height: 360 } })
})
after(() => game?.close())

const size = (picture) => [picture.readUInt32BE(16), picture.readUInt32BE(20)]

test('Somebody plays from the missing page on, with nothing but keys', async () => {
  const first = await game.play()
  assert.deepEqual(size(first.picture), [640, 360])
  // The world is still being made. A key held down does not move her before it is done.
  let { where } = await game.play(':1200')
  const begun = where.x
  const walked = await game.play('right:240')
  assert.ok(walked.where.x > begun + 200, 'she ran')
  assert.equal(walked.area, 'Sunset Lake')
  ;({ where } = await game.play(':60'))
  const later = await game.play(':60')
  assert.equal(later.where.x, where.x, 'the keys were let go')
  assert.deepEqual([...first.problems, ...walked.problems, ...later.problems], [])
  assert.match(tell(later), /^at {6}the old road, 1 \(\d+,\d+\), 17:3\d, clear$/m)
})

test('Pictures taken on the way come on one sheet, and a page that is open is read out', async () => {
  const strip = await game.play('left:40', 10)
  assert.ok(size(strip.picture)[0] > 640)
  const map = await game.play('map')
  assert.match(map.open, /^WORLD MAP/)
  await game.click('Continue')
  assert.equal((await game.play(':10')).open, '')
})

test('What is kept opens the same game again', async () => {
  const save = await game.keep()
  assert.match(JSON.stringify(save), /gear:umbrella/)
  const again = await open({ save, viewport: { width: 640, height: 360 } })
  try {
    assert.deepEqual(await again.keep(), save)
  } finally {
    await again.close()
  }
})
