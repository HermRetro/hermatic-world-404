import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openVoyage } from '../helpers/voyage.mjs'

// One fresh voyage in road order. Digits identify stations from left to right.
const voyage = [
  ['Forgotten Coast', 'wick', 'Light lamp', 'Set sail', 'Haul net'],
  ['Drowned City', 'pearl', 'Set pearl', 'Ring bell', '20102'],
  ['Far Shore', 'bell', 'Hang bell', 'Pump water', '001112'],
  ['Amberfield Valley', 'sail', 'Mend mill', 'Turn sails', '011122'],
  ['Emberwood', 'resin', 'Seal roof', 'Swing'],
  ['Underroot', 'spores', 'Sow spores', 'Feed roots', '011222'],
  ['Great Railway', 'cog', 'Fit cog', 'Drive', 'Whistle'],
  ['Frostveil', 'flint', 'Fire beacon', 'Slide ice', '00011'],
  ['Cloudreach', 'rope', 'Tie off', 'Glide'],
  ['Glass Desert', 'prism', 'Fit prism', 'Aim prism', '221000'],
  ['Silent City', 'spring', 'Wind clock', 'Turn hands', '001222'],
  ['Starfall Basin', 'lens', 'Aim scope', 'Slide stars', '000122'],
]

test('The shipped voyage gates all twelve signals on playable constellations and remembers Pip', async (t) => {
  const { page, tick, seek, use, enter, progress, region, notice, prompt } = await openVoyage(t)

  async function visit(label, key) {
    await seek(label, key)
    await use(label)
  }

  async function stations(label, path) {
    // Approach from the locked shortcut, east of all three stations.
    let current = 3
    async function press(index, touch = true) {
      while (current !== index) {
        const right = index > current
        await seek(label, right ? 'd' : 'a')
        current += right ? 1 : -1
      }
      await use(label, touch)
    }
    if (label === 'Ring bell') {
      await press(2)
      await press(1)
      assert.match(await notice(), /Echo fades/)
      // The next bell of the original sequence must now be rejected, too.
      await press(0, false)
      assert.match(await notice(), /Echo fades/)
    }
    if (label === 'Slide ice') {
      await press(2)
      assert.match(await notice(), /Empty cradle/)
    }
    for (let i = 0; i < path.length; i++) {
      await press(Number(path[i]), i % 2 === 0)
      assert.equal((await notice()) === 'Constellation found', i === path.length - 1, label + ' ' + i)
      if (label === 'Pump water' && i === 2) {
        await enter(true)
        assert.equal(await region(), 'Far Shore')
        await progress(2)
        current = -1
      }
    }
  }

  async function fireflies(ride) {
    await visit(ride, 'a')
    await page.keyboard.down('d')
    if (ride === 'Swing') {
      // Pump right through the first swarm, then reverse near the apex.
      await tick(800)
      assert.equal(await notice(), 'Firefly 1/2')
      await page.keyboard.up('d')
      await page.keyboard.down('a')
    }
    for (let i = 0; i < 30 && (await notice()) !== 'Constellation found'; i++) await tick(100)
    await page.keyboard.up(ride === 'Swing' ? 'a' : 'd')
    assert.equal(await notice(), 'Constellation found')
    await use('Dismount', false)
    await tick(900)
  }

  await enter()
  for (const [i, [name, material, repair, label, path]] of voyage.entries()) {
    assert.equal(await region(), name)
    const crossing = label === 'Set sail' || label === 'Drive'
    if (name === 'Far Shore') {
      await visit('Need bell')
      assert.match(await notice(), /bell/i)
      await visit('Take bell', 'a')
    } else await visit('Take ' + material)
    if (crossing) {
      await visit(label)
      await visit(path)
      assert.match(await notice(), /1\/3/)
      await visit('Dismount')
    }

    // Have the material, but no star. Try both the repair and its shortcut.
    await seek('Inspect')
    const previous = await notice()
    await use('Inspect')
    assert.notEqual(await notice(), previous, name)
    assert.equal(await prompt(), 'Inspect', name)
    await visit('Inspect')
    assert.match(await notice(), /Light the local signal first/)
    assert.equal(await region(), name)
    await progress(i)

    if (crossing) {
      // Resume from the west with one marker already collected.
      await enter(true)
      assert.equal(await region(), name)
      await visit(label)
      await visit(path)
      assert.match(await notice(), /2\/3/)
      await visit(path)
      assert.equal(await notice(), 'Constellation found')
      await visit('Dismount')
    } else if (!path) await fireflies(label)
    else await stations(label, path)

    await progress(i, i + 1)
    await seek(repair)
    await use(repair, false)
    assert.equal((await notice()).includes('Pip'), i === voyage.length - 1, name)
    assert.equal(await prompt(), '', name)
    await progress(i + 1)
    await seek('Signal')
    if (i + 1 < voyage.length) {
      await visit(voyage[i + 1][0].split(' ').at(-1))
      await tick(900)
    }
  }
  await enter(true)
  assert.equal(await region(), 'Starfall Basin')
  await progress(12)
  await visit('Signal')
  await tick(900)
  assert.equal(await region(), 'Underroot')
  await progress(12)
  await visit('Sunset Lake', 'a')
  await tick(900)
  assert.equal(await region(), 'Sunset Lake')
  assert.equal(await prompt(), 'Voyage')
})
