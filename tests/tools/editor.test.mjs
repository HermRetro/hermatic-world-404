import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Readable } from 'node:stream'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { build, createServer } from 'vite'
import { launch } from '../../tools/browser.mjs'
import { addLink, addTrail, base, compile, compileDraft, removeTrail } from '../../editor/model.js'
import { editorServer } from '../../tools/editor.mjs'
import { localRequest, writeMap } from '@hermretro/hermatic-engine/editor/server'
import saved from '../../src/trails/design.json' with { type: 'json' }
import { patience } from '../helpers/site.mjs'

const blank = () => ({
  version: 1,
  points: {},
  trails: [],
  links: [],
  props: [],
  cavern: {},
  vines: {},
  machines: {},
})
test('The project map compiles and an empty overlay preserves every existing discovery', () => {
  compile(saved)
  const map = compile(blank())
  assert.deepEqual(map.ledges, base.ledges)
  assert.ok(!('totalCoins' in map))
  assert.equal(map.camps.length, 14)
})
test('New trails, scenery and paired passages survive a JSON round trip and delete together', () => {
  const doc = blank()
  const p = (i) => base.byKey.get('main:' + i)
  const key = addTrail(doc, p(2), p(0), true)
  const id = doc.trails[0].id
  doc.points[key] = { y: -93 }
  doc.props.push({ kind: 'pine', x: 130, path: id, id: 'prop-42', size: 86 })
  let map = compile(doc)
  addLink(doc, map.byKey.get(key), p(7))
  doc.trails[0].name = 'Moon Walk'
  map = compile(JSON.parse(JSON.stringify(doc)))
  const node = map.byKey.get(key)
  assert.equal(map.ledges[node.door].key, 'main:7')
  assert.equal(map.byKey.get('main:7').door, node.id)
  assert.equal(map.floorAt(node.x, 'Moon Walk'), -93)
  assert.ok(map.paths.get('Moon Walk').every((p) => !('coin' in p)))
  removeTrail(doc, id)
  assert.deepEqual(doc, blank())
})
test('An editor climb at Moonstep Pool keeps the displayed entrance and directional climb usable', async (t) => {
  // Load the draft in a fresh module graph before the atlas is built, like an editor frame.
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { design } = await vite.ssrLoadModule('/src/trails/design.js')
  addTrail(design, base.byKey.get('main:0'), base.byKey.get('main:2'), true)
  compile(design)
  const { newGame, action, advance, nearbyAccess } = await vite.ssrLoadModule('/src/game/index.js')
  const { setTime } = await vite.ssrLoadModule('/src/nature/simulation.js')
  const { thresholds } = await vite.ssrLoadModule('/src/nature/secrets.js')
  const { nearest } = await vite.ssrLoadModule('/src/trails/atlas.js')
  const { outside: x, altitude: y } = thresholds.find((gate) => gate.place.kind === 'tide')
  function arrive(hour) {
    const game = newGame()
    Object.assign(game.hero, { x, y, lastFloor: y, ground: nearest(x) })
    setTime(game.world, { hour, weather: 'clear' })
    assert.ok(nearbyAccess(game.hero))
    return game
  }
  const night = arrive(22)
  assert.equal(action(night), 'Enter')
  assert.equal(advance(night, { use: true }), 'nature:tide')
  assert.equal(action(night), 'Leave')
  assert.equal(advance(night, { use: true }), 'leave')
  assert.equal(action(night), 'Enter')
  advance(night, { upTap: true, up: true })
  assert.equal(night.hero.climbing.trail, design.trails[0].name)
  for (let i = 0; i < 300 && night.hero.climbing; i++) advance(night, {})
  assert.equal(night.trail, design.trails[0].name)
  advance(night, { drop: true })
  assert.equal(night.hero.climbing, nearest(x))
  const day = arrive(13)
  assert.equal(action(day), null)
  advance(day, { use: true })
  assert.equal(day.hero.climbing.trail, design.trails[0].name)
})

test('The editor identifies a passage competing with a conditional entrance', () => {
  const doc = blank()
  doc.links.push({ from: 2, to: 6, trail: 'sunken-wharf' })
  assert.throws(() => compile(doc), /column 2.*Moonstep Pool/)
})

test('A doorway on a side trail keeps passages off its own point and leaves the main trail free', () => {
  const doc = blank()
  doc.links.push({ from: 37, to: 46, trail: 'crystal-deep' })
  assert.throws(() => compile(doc), /overlaps a doorway/)
  doc.links[0].to = 45
  const map = compile(doc)
  assert.equal(map.ledges[map.byKey.get('main:37').door].key, 'crystal-deep:3')
})

test('A draft from before the change keeps its ground and fires, even under an old coin', () => {
  const doc = blank()
  doc.points['main:-10'] = { y: 172, camp: true, coin: false }
  doc.points['main:6'] = { coin: true }
  const map = compileDraft(doc)
  assert.deepEqual(doc.points, { 'main:-10': { y: 172, camp: true } })
  assert.equal(map.byKey.get('main:-10').y, 172)
  assert.ok(map.byKey.get('main:-10').camp)
  assert.ok(!('coin' in map.byKey.get('main:6')))
  for (const p of [{ coin: 'yes' }, { coin: true, y: -5000 }, { coin: false, bad: true }])
    assert.throws(() => compileDraft({ ...doc, points: { 'main:-10': p } }))
})

test('Terrain, crates, vines and fires enforce the authored boundaries', () => {
  const doc = blank()
  doc.vines.ivy = 265
  doc.machines.plate = -518
  doc.cavern['312'] = 443
  doc.points['main:-10'] = { y: 172, camp: true }
  const map = compile(doc)
  assert.equal(map.vines.find((v) => v.id === 'ivy').top, map.surfaces.get('hollow:east').surface(265))
  assert.equal(map.machines.plate, -518)
  assert.equal(map.camps.length, 15)
  assert.equal(map.byKey.get('main:-10').camp, true)
  for (const fields of [
    { version: 9 },
    { points: { 'main:0': { camp: false } } },
    { points: { 'main:2': { coin: false } } },
    { points: { 'main:99': { coin: true } } },
    { points: { 'main:0': { y: 47 } } },
    { links: [{ from: 4, trail: 'star-rail', to: 75 }] },
    { machines: { boards: 1 } },
    { cavern: { 132: 430 } },
    { vines: { well: 789 }, machines: { boards: 750 } },
    { props: [{ kind: 'bird', path: 'main', id: 'prop-z', x: Infinity, size: 16 }] },
    { points: { 'main:-8': { y: 1100 } } },
    { malformed: true },
  ])
    assert.throws(() => compile({ ...doc, ...fields }))
})
test('Only same-origin loopback saves can replace a valid, unchanged project document', async (t) => {
  const request = {
    socket: { remoteAddress: '127.0.0.1' },
    headers: {
      host: 'localhost:5173',
      origin: 'http://localhost:5173',
      'content-type': 'application/json',
    },
  }
  assert.equal(localRequest(request), true)
  assert.equal(localRequest({ ...request, socket: { remoteAddress: '100.64.0.8' } }), false)
  assert.equal(
    localRequest({ ...request, headers: { ...request.headers, origin: 'http://other.test' } }),
    false,
  )
  const dir = mkdtempSync(join(tmpdir(), 'world-editor-'))
  const folder = join(dir, 'src', 'trails')
  mkdirSync(folder, { recursive: true })
  const file = join(folder, 'design.json')
  t.after(() => {
    assert.deepEqual(readdirSync(folder), ['design.json'])
    rmSync(dir, { recursive: true })
  })
  const doc = blank()
  writeFileSync(file, JSON.stringify(doc))
  const next = { ...doc, cavern: { 312: 465 } }
  // Load the actual Vite validator in middleware mode, without binding a port.
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  let save
  editorServer({
    config: { root: dir },
    middlewares: {
      use: (route, fn) => {
        save = fn
      },
    },
    ssrLoadModule: (url) => vite.ssrLoadModule(url),
  })
  const payload = Buffer.from(JSON.stringify({ doc: next, previous: doc }))
  let result
  await save(Object.assign(Readable.from([payload]), request, { method: 'POST' }), {
    setHeader() {},
    end: (msg) => {
      result = msg
    },
  })
  assert.equal(result, 'Saved')
  assert.throws(() => writeMap(file, doc, doc, compile), /changed on disk/)
  assert.throws(() => writeMap(file, { ...doc, version: 0 }, next, compile), /version/)
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), next)
})
test('The production build excludes the editor and playtest bridge', () => {
  assert.ok(!readdirSync('dist').includes('editor'))
  for (const file of readdirSync('dist/assets/world-404').filter((s) => s.endsWith('.js'))) {
    assert.doesNotMatch(
      readFileSync('dist/assets/world-404/' + file, 'utf8'),
      /worldPreview|__world\/save|hermretro\.editor|editor\/frame/,
    )
  }
})

// Compile only the two development entries in memory. No dev server, project writes or external traffic.
async function open(t) {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    define: { 'import.meta.env.DEV': 'true' },
    build: { write: false, rolldownOptions: { input: ['editor/index.html', 'editor/frame.html'] } },
  })
  const files = new Map(result.output.map((o) => ['/' + o.fileName, o.code ?? o.source]))
  const browser = await launch()
  const page = await browser.newPage({ viewport: { width: 1330, height: 780 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  t.after(async () => {
    await browser.close()
    assert.deepEqual(errors, [])
  })
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'http://localhost') return route.abort()
    const body = files.get(pathname)
    if (!body) return route.fulfill({ status: 404 })
    const contentType = pathname.endsWith('.js')
      ? 'application/javascript'
      : pathname.endsWith('.html')
        ? 'text/html'
        : pathname.endsWith('.css')
          ? 'text/css'
          : 'application/octet-stream'
    return route.fulfill({ body, contentType })
  })
  page.setDefaultTimeout(patience)
  await page.goto('http://localhost/editor/index.html')
  await page.locator('#art iframe:visible').first().waitFor()
  return page
}

test('Draft authoring, isolated playtest and phone layout use the real game', async (t) => {
  const page = await open(t)
  const click = (name) => page.getByRole('button', { name, exact: true }).first().click()
  const mapFrame = page.frameLocator('#art iframe:visible').first()
  await mapFrame.locator('.optics:visible').waitFor()
  assert.equal(await mapFrame.locator('#game').getAttribute('data-renderer'), 'canvas')
  const stage = page.locator('#surface')
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.editor.v1'))?.doc)
  await page.evaluate(() => localStorage.setItem('hermretro.world404.camp.v2', 'untouched'))
  await click('Trail')
  for (const x of [210, 540]) await stage.click({ position: { x, y: x === 210 ? 310 : 326 } })
  assert.equal((await draft()).trails.length, 1)
  const field = page.getByRole('textbox', { name: 'Name' })
  await field.fill('New Canopy')
  await field.press('Enter')
  await field.blur()
  await click('Play from here')
  const game = page.frameLocator('#test iframe')
  await game.locator('#avatar').waitFor({ state: 'visible' })
  assert.equal(await game.locator('.optics:visible').count(), 1)
  assert.equal(await game.locator('#area').textContent(), 'New Canopy')
  assert.equal(await game.locator('#counter').count(), 0)
  assert.equal(await page.locator('[data-tool="coin"]').count(), 0)
  await game.locator('#pause').click()
  await game.locator('#again').click()
  await game.locator('#again').click()
  await click('Stop')
  assert.equal(
    await page.evaluate(() => localStorage.getItem('hermretro.world404.camp.v2')),
    'untouched',
  )
  await click('Lantern Hollow')
  await click('Terrain')
  const box = await stage.boundingBox()
  await page.mouse.move(box.x + box.width / 2 + 15, box.y + box.height / 2 - 16)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 15, box.y + box.height / 2 + 8, { steps: 3 })
  await page.mouse.up()
  assert.ok((await draft()).cavern[312] > 452)
  await click('Undo')
  assert.deepEqual((await draft()).cavern, {})
  await click('Redo')
  assert.ok((await draft()).cavern[312] > 452)
  await click('Lantern')
  await stage.click({ position: { x: 400, y: 244 } })
  const doc = await draft()
  assert.equal(doc.props[0].path, 'hollow:east')
  await page.reload()
  await page.getByRole('button', { name: 'New Canopy' }).waitFor()
  assert.deepEqual(await draft(), doc)
  const download = page.waitForEvent('download')
  await click('Export map')
  const file = await download
  assert.deepEqual(JSON.parse(readFileSync(await file.path(), 'utf8')), doc)
  const input = page.locator('#file')
  const upload = (data) =>
    input.setInputFiles({
      name: 'design.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await upload({ version: 0 })
  await page.locator('#error').waitFor()
  assert.deepEqual(await draft(), doc)
  await upload({ ...doc, points: { 'main:-10': { y: 172, coin: true } } })
  await page.waitForFunction(() => document.querySelector('#file').files.length === 0)
  assert.deepEqual(await draft(), { ...doc, points: { 'main:-10': { y: 172 } } })
  await upload(blank())
  await page.waitForFunction(() => document.querySelector('#file').files.length === 0)
  assert.equal(await draft(), undefined)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('[data-toggle=right]').tap()
  await page.locator('[data-tool=flowers]').tap()
  await stage.tap({ position: { x: 150, y: 360 } })
  assert.equal((await draft()).props[0].kind, 'flowers')
  for (const [width, height] of [
    [390, 844],
    [568, 320],
    [3440, 1440],
  ]) {
    await page.setViewportSize({ width, height })
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    assert.ok(await stage.isVisible())
  }
})

test('Regional cycles and habitat placements validate without changing old map files', () => {
  const doc = blank()
  doc.climate = { 'sunset-lake': { weather: 'rain', event: 'swarm' } }
  doc.props = [{ id: 'prop-red', kind: 'fox', path: 'main', x: 200, size: 19 }]
  assert.equal(compile(doc).camps.length, 14)
  assert.throws(() => compile({ ...doc, climate: { ocean: doc.climate['sunset-lake'] } }))
  doc.climate['sunset-lake'].weather = 'invalid'
  assert.throws(() => compile(doc), /Invalid regional cycle/)
  delete doc.climate
  doc.props[0].path = 'pine-crown'
  assert.throws(() => compile(doc), /Wildlife/)
})

test('Living world previews stay temporary and habitat and zone edits reach the isolated game', async (t) => {
  const page = await open(t)
  await page.locator('#nature summary').click()
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem('hermretro.editor.v1'))?.doc)
  await page.locator('#weather').selectOption('storm')
  await page.locator('#event').selectOption('aurora')
  assert.equal(await page.locator('#hour').inputValue(), '21:00')
  assert.equal(await draft(), undefined)
  await page.locator('#front').selectOption('fog')
  await page.locator('#recurring').selectOption('bloom')
  assert.deepEqual((await draft()).climate['sunset-lake'], { weather: 'fog', event: 'bloom' })
  await page.getByRole('button', { name: 'Fox', exact: true }).click()
  await page.locator('#surface').click({ position: { x: 320, y: 330 } })
  assert.equal((await draft()).props[0].kind, 'fox')
  await page.locator('#play').click()
  const frame = page.frameLocator('#test iframe')
  await frame.locator('#avatar').waitFor()
  const result = await page.locator('#test iframe').evaluate((el) => {
    const w = el.worldPreview.game.world
    return [w.zones[1].weather, w.zones[1].event, w.animals[1].filter((a) => a.kind === 'fox').length]
  })
  assert.deepEqual(result, ['storm', 'aurora', 1])
  await page.locator('#stop').click()
  await page.locator('#natural').click()
  assert.equal(await page.locator('#hour').inputValue(), '17:30')
  assert.equal(await page.locator('#front').inputValue(), 'fog')
  await page.locator('#undo').click()
  assert.equal((await draft()).props.length, 0)
})

test('Editor rejects a passage or second camp on the wharf fire shelf', () => {
  const doc = blank()
  doc.links.push({ from: 6, to: 7, trail: 'sunken-wharf' })
  assert.throws(() => compile(doc), /Passage overlaps fire main:8/)
  const duplicate = blank()
  duplicate.points['main:6'] = { camp: true }
  assert.throws(() => compile(duplicate), /Campfires overlap/)
})
