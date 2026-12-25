import assert from 'node:assert/strict'
import { test } from 'node:test'
import { launch } from '../../tools/browser.mjs'
import { build } from 'vite'

test('Room views and thresholds at native pixel resolution', async (t) => {
  const [result] = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      lib: { entry: 'tests/helpers/room-scene.mjs', name: 'art', formats: ['iife'] },
    },
  })
  const browser = await launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.addScriptTag({ content: result.output[0].code })

  await t.test('Revealing a sanctuary moves no rock outside its opening', async () => {
    const changed = await page.evaluate(() => {
      const { thresholds, buildExterior } = art
      const result = {}
      for (const gate of thresholds) {
        const kind = gate.place.kind
        if (kind === 'tide') continue
        const pixels = (active) => {
          const { image, left, top } = buildExterior(gate, active)
          const data = image.getContext('2d').getImageData(0, 0, image.width, image.height).data
          return { data: new Uint32Array(data.buffer), left, top, width: image.width }
        }
        const { data, left, top, width } = pixels(false)
        const open = pixels(true).data
        let count = 0
        for (let i = 0; i < open.length; i++) {
          if (open[i] === data[i]) continue
          const x = left + (i % width) - gate.outside
          const y = top + Math.floor(i / width) - Math.round(gate.altitude)
          if (Math.abs(x) > 36 || y < -55 || y > 1 || !data[i])
            throw Error(kind + ' shifted at ' + [x, y])
          count++
        }
        result[kind] = count
      }
      return result
    })
    assert.equal(Object.keys(changed).length, 6)
    for (const [kind, count] of Object.entries(changed)) assert.ok(count > 950, kind)
  })

  await t.test('Rain stays behind the glass, sash bars and instruments', async () => {
    const changes = await page.evaluate(() => {
      const { places, paintInterior, worldState } = art
      const layout = { W: 680, H: 500, night: false }
      const canvas = new OffscreenCanvas(layout.W, layout.H)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const result = {}
      for (const place of places) {
        const room = { place, floor: place.floors[0], outside: place.doors[0].outside, scope: null }
        const g = {
          room,
          discoveries: new Set(['bookcase', 'millrace']),
          region: 1,
          hero: {},
          dials: [0, 0, 0],
        }
        function draw(weather) {
          g.world = worldState({ weather })
          ctx.clearRect(0, 0, layout.W, layout.H)
          paintInterior(ctx, { x: 0, y: -320 }, g, layout, 0)
          return new Uint32Array(ctx.getImageData(0, 0, layout.W, layout.H).data.buffer)
        }
        const clear = draw('clear'),
          wet = draw('rain'),
          frozen = draw('rain')
        let count = 0
        for (let i = 0; i < wet.length; i++) {
          if (wet[i] !== frozen[i]) throw Error(place.id + ' moved at frozen time')
          if (clear[i] === wet[i]) continue
          const x = i % layout.W,
            y = Math.floor(i / layout.W) - 320
          if (
            y >= 0 ||
            (place.id === 'cabin' && x === 144) ||
            (place.id === 'observatory' && x === 241 && y === -200)
          )
            throw Error(place.id + ' rain leaked at ' + [x, y])
          count++
        }
        result[place.id] = count
      }
      return result
    })
    assert.equal(changes.caverns, 0)
    for (const id of ['cabin', 'mill', 'pines', 'ruins', 'observatory']) assert.ok(changes[id] > 300, id)
  })

  await t.test(
    'Moonstep Pool answers even before the lands arrive, and only when revealed',
    async () => {
      const counts = await page.evaluate(() => {
        const { thresholds, worldState, trailDoors } = art
        const { outside: x, altitude: y, place } = thresholds.find((s) => s.place.kind === 'tide')
        const ctx = new OffscreenCanvas(240, 300).getContext('2d', { willReadFrequently: true })
        const g = {
          world: worldState({ hour: 12 }),
          discoveries: new Set(),
          started: true,
          trail: '',
          hero: { x, y, ground: {} },
        }
        const draw = () => {
          ctx.clearRect(0, 0, 240, 300)
          trailDoors(ctx, g, 0, x - 120, Math.round(y) - 200, 240)
          return new Uint32Array(ctx.getImageData(111, 114, 19, 21).data.buffer).filter(Boolean).length
        }
        const hidden = draw()
        g.discoveries.add(place.id)
        const early = draw()
        g.wild = {}
        return [hidden, early, draw()]
      })
      // Once the lands arrive the foreground takes over the prompt.
      assert.deepEqual(counts, [0, 399, 0])
    },
  )

  await t.test('The original cabin cue gives way to a nearby interaction only', async () => {
    const counts = await page.evaluate(() => {
      const { entrances, trailDoors, spawnX, worldState } = art
      const canvas = new OffscreenCanvas(320, 320)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const g = {
        world: worldState(),
        discoveries: new Set(),
        trail: '',
        hero: { x: spawnX, ground: {} },
      }
      const draw = () => {
        ctx.clearRect(0, 0, 320, 320)
        trailDoors(ctx, g, 0, -180, 0, 320)
        return new Uint32Array(ctx.getImageData(0, 0, 320, 320).data.buffer).filter(Boolean).length
      }
      const before = draw()
      g.started = true
      const away = draw()
      g.hero.x = entrances.find((gate) => gate.place.id === 'cabin').outside
      return [before, away, draw()]
    })
    assert.deepEqual(counts, [97, 0, 399])
  })
})
