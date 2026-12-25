import assert from 'node:assert/strict'
import test from 'node:test'
import bench from '../lands/benches/water.js'
import { studio } from '../../tools/lands/shoot.mjs'

/** How many pixels away from her differ between now and a quarter of a second later. */
const stirred = (page) =>
  page.evaluate(() => {
    const scene = document.querySelector('#game')
    const look = () => {
      const copy = new OffscreenCanvas(scene.width, scene.height)
      copy.getContext('2d').drawImage(scene, 0, 0)
      return new Uint32Array(
        copy.getContext('2d').getImageData(0, 0, scene.width, scene.height).data.buffer,
      )
    }
    const before = look()
    window.studio.run([], 30, true)
    const after = look()
    let count = 0
    for (let i = 0; i < before.length; i++)
      if (before[i] !== after[i] && Math.abs((i % scene.width) - scene.width / 2) > scene.width / 6)
        count++
    return count
  })

test('At the held beat of 4:04 all that moves in the picture stands still with the world', async (t) => {
  const desk = await studio({ bench: 'water', viewport: { width: 960, height: 540 } })
  t.after(() => desk.close())
  const night = { land: 'water', hour: 4.03, weather: 'clear' }
  await desk.open({ ...night, x: bench.at[0] + 200, y: bench.at[1] + 200 })
  const { x, y } = (await desk.rooms('water')).find(({ at }) => at.join() === '2,3')
  await desk.open({ ...night, x, y })
  await desk.look(x, y - 40)
  await desk.run([], 240)
  assert.ok((await stirred(desk.page)) > 0, 'something moves')
  const held = await desk.page.evaluate(() => {
    for (let n = 0; n < 300 && !window.studio.world().stopped; n++) window.studio.run([], 2, true)
    window.studio.run([], 4, true)
    return window.studio.world().stopped
  })
  assert.ok(held > 0.3, 'it is four minutes past four')
  assert.equal(await stirred(desk.page), 0, 'nothing does')
})
