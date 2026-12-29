// The desktop player's own journal: the map, the shelf and the papers, played with its keys.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { newGame } from '../../src/game/index.js'
import { saveProgress } from '../../src/game/progress.js'
import { lands, landPack } from '../../src/stream/rules.js'

// Nobody looks at the pictures here. The canvas takes everything and shows nothing.
class Blank {
  constructor(width, height) {
    Object.assign(this, { width, height, style: {}, dataset: {}, overlays: [] })
    const blank = ({ width, height }) => ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    })
    const known = {
      canvas: this,
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
      measureText: (text) => ({ width: text.length * 6 }),
      getImageData: (x, y, width, height) => blank({ width, height }),
      createImageData: (width, height) => blank({ width, height }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    }
    const told = (this.told = [])
    known.fillText = (text) => told.push(text)
    this.context = new Proxy(known, { has: () => true, get: (all, name) => all[name] ?? (() => {}) })
  }
  getContext(kind) {
    return kind === '2d' ? this.context : null
  }
}

let create, folder
before(async () => {
  globalThis.OffscreenCanvas = /** @type {any} */ (Blank)
  globalThis.localStorage = /** @type {any} */ ({
    getItem: (key) => saves.get(key) ?? null,
    setItem: (key, value) => saves.set(key, value),
    removeItem: (key) => saves.delete(key),
  })
  // The drawings of the girl are only understood by a bundler.
  folder = await mkdtemp(join(tmpdir(), 'world-404-desktop-'))
  await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      outDir: folder,
      minify: false,
      lib: { entry: 'src/road-native.mjs', formats: ['es'], fileName: () => 'native.mjs' },
    },
  })
  create = (await import(join(folder, 'native.mjs'))).default
})
const saves = new Map()
after(async () => {
  delete globalThis.OffscreenCanvas
  delete globalThis.localStorage
  await rm(folder, { recursive: true })
})

/** The desktop player at the lake, with a save that has these things in it. */
function play({ found = [], seen = [] } = {}) {
  saves.clear()
  if (found.length || seen.length) {
    const g = newGame()
    g.started = true
    const w = lands().wake(g, { found })
    w.raise(landPack('burrows').default)
    for (const room of seen) w.seen.add(room)
    saveProgress(g, globalThis.localStorage)
  }
  const canvas = new Blank(569, 320)
  const game = create({ canvas })
  /** One press after the other, each with a frame behind it. Answers with everything written meanwhile. */
  const tap = (...keys) => {
    canvas.told.length = 0
    for (const key of keys) {
      game.step({}, { [key]: true })
      game.step({}, {})
      game.draw(1 / 60)
    }
  }
  return { ...game, tap }
}
const phase = (game) => game.inspect().phase

test('The map of the old road opens and closes, also before the first step', () => {
  const game = play()
  game.draw(1 / 60)
  game.tap('map')
  assert.equal(phase(game), 'map')
  game.tap('up', 'left', 'right', 'down')
  assert.equal(phase(game), 'map')
  game.tap('map')
  assert.notEqual(phase(game), 'map')
  game.tap('pause')
  assert.equal(phase(game), 'paused')
  game.tap('enter')
  assert.notEqual(phase(game), 'paused')
})

test('A new game is asked for twice', () => {
  const game = play({ found: ['page:nell-1'] })
  game.tap('pause', 'right', 'enter')
  assert.equal(phase(game), 'confirm')
  game.tap('enter')
  assert.notEqual(phase(game), 'confirm')
  const kept = () => [...saves.values()].join().includes('page:nell-1')
  assert.ok(kept())
  game.tap('pause', 'right', 'enter', 'right', 'enter')
  assert.equal(kept(), false)
})

test('Papers from the shelf open over the journal and go back to it', () => {
  const found = ['page:nell-1', 'page:nell-2', 'page:nell-3', 'letter:toma']
  const game = play({ found, seen: ['burrows:0,0'] })
  game.tap('map', 'up', 'enter', 'right')
  // Escape puts away the paper first, and only then the journal.
  game.tap('pause')
  assert.equal(phase(game), 'map')
  // It opens at the second of three leaves, where it was put away. The last one leads out of it.
  game.tap('enter', 'use', 'use')
  assert.equal(phase(game), 'map')
  game.tap('pause')
  assert.notEqual(phase(game), 'map')
})

test('The map of the lands lies in her hand until she lets go of it', () => {
  const game = play({ seen: ['burrows:0,0', 'burrows:1,0'] })
  game.tap('map', 'up', 'enter')
  for (let n = 0; n < 60; n++) game.step({ down: true }, { down: !n })
  game.draw(1 / 60)
  game.tap('pause')
  assert.equal(phase(game), 'map', 'the first Escape only lets go')
  game.tap('right', 'enter', 'right', 'enter', 'right', 'enter')
  assert.equal(phase(game), 'map')
  game.tap('down', 'enter')
  assert.notEqual(phase(game), 'map')
})

test('Her desktop journal takes a drawing, a few words and one particular collected leaf', () => {
  const game = play({ found: ['page:nell-1', 'page:nell-2'] })
  const notes = () => JSON.parse(saves.get('hermretro.world404.camp.v2')).notes
  game.tap('map', 'left', 'enter', 'enter')
  game.step({ use: true }, { use: true })
  game.step({ use: true, right: true }, { right: true })
  game.step({}, {})
  game.tap('enter')
  // The first letter row, then the bottom row of the keyboard: Q, W, Done.
  game.tap('right', 'right', 'right', 'enter', 'enter', 'right', 'enter', 'up', 'up', 'right', 'enter')
  game.tap('down', 'left', 'left', 'left', 'enter', 'right', 'right', 'enter')
  game.tap('right', 'enter', 'pause')
  assert.equal(phase(game), 'map', 'closing the paper returns to the sketch')
  game.tap('right', 'right', 'enter')
  const [page] = notes().entries
  assert.equal(page.words, 'QW')
  assert.ok(page.sketch)
  assert.equal(page.paper, 'page:nell-2')
  game.tap('pause', 'pause')
  assert.notEqual(phase(game), 'map')
})

test('She can place and connect two notes with only the controls of the desktop player', () => {
  const game = play()
  const notes = () => JSON.parse(saves.get('hermretro.world404.camp.v2')).notes
  game.tap('map', 'left', 'enter', 'down', 'right', 'right', 'right', 'enter')
  game.tap('right', 'right', 'right', 'enter', 'down', 'right', 'right', 'enter')
  game.tap('left', 'left', 'enter', 'right', 'enter')
  const { entries } = notes()
  assert.equal(entries.length, 2)
  assert.notEqual(entries[0].x, entries[1].x)
  game.tap('down', 'right', 'enter', 'enter')
  assert.equal(notes().threads.length, 1)
  game.tap('down', 'right', 'enter', 'enter')
  assert.equal(notes().threads.length, 0)
  game.tap('down', 'right', 'right', 'enter', 'pause')
  assert.equal(notes().entries.length, 2, 'she changed her mind')
  game.tap('down', 'right', 'right', 'enter', 'right', 'enter')
  assert.equal(notes().entries.length, 1)
})

test('The bag shares its pockets with the page. Enter casts and E stays free', () => {
  const game = play({ found: ['item:fork', 'gear:cable'] })
  game.tap('map', 'left', 'left', 'enter', 'right', 'enter')
  assert.equal(game.inspect().tool, 'cable')
  assert.equal(phase(game), 'playing')
  game.tap('enter', 'map', 'left', 'left', 'enter', 'down', 'use')
  assert.equal(game.inspect().tool, 'fork')
  game.tap('enter')
  assert.equal(phase(game), 'playing')
})
