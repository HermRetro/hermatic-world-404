// The desktop player has a canvas of its own that knows less than a browser's. Whatever the kit and the
// finished lands paint has to be possible there too. Several workers share the lands among them; each runs
// this file.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { build } from 'vite'
import { PixelCanvas } from '../../node_modules/@hermretro/hermatic-engine/tools/native/canvas.mjs'

const workers = 4
// The part of the player that is written in Rust. It draws nothing here.
const written = []
Object.assign(globalThis, {
  __resize() {},
  __remove() {},
  __fill() {},
  __blit() {},
  __write: (id, x, y, width) => void written.push(width),
  __read: (id, x, y, width, height) => new Uint8Array(width * height * 4),
  OffscreenCanvas: PixelCanvas,
})
const screen = () => new PixelCanvas(569, 320)
const roomsIn = (folder) => import(join(folder, 'rooms.mjs'))

if (isMainThread) {
  let folder, rooms
  before(async () => {
    folder = await mkdtemp(join(tmpdir(), 'world-404-rooms-'))
    // The drawings of the girl are only understood by a bundler.
    await build({
      configFile: false,
      publicDir: false,
      logLevel: 'error',
      build: {
        outDir: folder,
        minify: false,
        lib: { entry: 'tests/native/rooms.mjs', formats: ['es'], fileName: () => 'rooms.mjs' },
      },
    })
    rooms = await roomsIn(folder)
  })
  after(() => rm(folder, { recursive: true }))

  test('Every room of the benches and the finished lands can be painted on the desktop', async () => {
    const parts = Array.from({ length: workers }, async (_, part) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { folder, part } })
      const [faults] = await once(worker, 'message')
      return faults
    })
    assert.deepEqual((await Promise.all(parts)).flat(), [])
  })

  test('A new game paints its ground anew, and a room she comes back to is still painted', () => {
    const land = rooms.all.find(({ id }) => id === 'ground')
    const count = (from) => {
      written.length = 0
      const game = rooms.paintRoom(land, screen(), from)
      return { game, painted: written.filter((width) => width === rooms.cell).length }
    }
    const first = count(null)
    assert.ok(first.painted > 0)
    assert.equal(count(first.game).painted, 0)
    assert.equal(count(null).painted, first.painted)
  })
} else {
  const { folder, part } = workerData
  const rooms = await roomsIn(folder)
  parentPort.postMessage(faultsIn(rooms, (n) => n % workers === part))
}

function faultsIn(rooms, mine) {
  const faults = []
  const missing = unknownModes()
  for (const land of rooms.all.filter((_, n) => mine(n)))
    rooms.paintRooms(land, screen(), (room, paint) => {
      missing.clear()
      try {
        paint()
      } catch (error) {
        faults.push(`${land.id} ${room}: ${error.stack.split('\n').slice(0, 3).join(' ')}`)
      }
      for (const mode of missing) faults.push(`${land.id} ${room}: no blend mode ${mode}`)
    })
  return faults
}

// A blend mode the player does not know is passed over without a word, and the picture is another one.
function unknownModes() {
  const missing = new Set()
  const { prototype } = screen().getContext('2d').constructor
  const mode = Object.getOwnPropertyDescriptor(prototype, 'globalCompositeOperation')
  Object.defineProperty(prototype, 'globalCompositeOperation', {
    ...mode,
    set(value) {
      mode.set.call(this, value)
      // The effects without a program for every pixel ask whether it is known (kit/screen/plain.js).
      if (mode.get.call(this) !== value && value !== 'saturation') missing.add(value)
    },
  })
  return missing
}
