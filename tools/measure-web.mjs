// node tools/measure-web.mjs [dist] [output directory] [reference opening.png]
// Compare on the same machine and Chromium build. Timings are observations, not pass/fail limits.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright-core'

const [root = 'dist', output, reference] = process.argv.slice(2)
const manifest = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8'))
const files = new Map()
for (const name of Object.keys(manifest.files)) {
  const path = join(root, name)
  const body = await readFile(path)
  files.set('/' + name, { path, name, bytes: body.length, gzipBytes: gzipSync(body).length })
}

// Drive one game tick per real browser frame. Hold animation time still during
// screenshots and keyboard setup. The CPU sample excludes the wait for vsync.
function installClock() {
  const nextFrame = requestAnimationFrame.bind(window)
  let id = 0,
    tick = 0
  const callbacks = new Map()
  window.requestAnimationFrame = (callback) => {
    callbacks.set(++id, callback)
    return id
  }
  window.cancelAnimationFrame = (key) => callbacks.delete(key)
  window.sample = async (frames) => {
    const callbackMs = [],
      intervalMs = []
    let previous = await new Promise(nextFrame)
    for (let i = 0; i < frames; i++) {
      const now = await new Promise(nextFrame)
      intervalMs.push(now - previous)
      previous = now
      const ms = (tick++ * 1000) / 60
      const start = performance.now()
      for (const key of [...callbacks.keys()]) {
        const callback = callbacks.get(key)
        callbacks.delete(key)
        callback?.(ms)
      }
      callbackMs.push(performance.now() - start)
    }
    return { callbackMs, intervalMs }
  }
}

function stats(samples) {
  const sorted = samples.sort((a, b) => a - b)
  const round = (x) => Number(x.toFixed(2))
  return {
    mean: round(samples.reduce((a, b) => a + b) / samples.length),
    p95: round(sorted[Math.ceil(sorted.length * 0.95) - 1]),
    max: round(sorted.at(-1)),
  }
}

// Routes deliver uncompressed response bodies, without a web server. Report
// the gzip estimate separately so changing server settings cannot skew results.
function transfer(requests) {
  const total = (list, key) => list.reduce((sum, item) => sum + item[key], 0)
  const scripts = requests.filter((item) => item.name.endsWith('.js'))
  return {
    requests: requests.length,
    bytes: total(requests, 'bytes'),
    gzipBytes: total(requests, 'gzipBytes'),
    jsBytes: total(scripts, 'bytes'),
    files: requests.map((item) => item.name),
  }
}

const viewport = { width: 1280, height: 800 }
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const hash = (body) => createHash('sha256').update(body).digest('hex')
async function measure(voyage) {
  const page = await browser.newPage({ viewport, serviceWorkers: 'block' })
  const errors = [],
    requests = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url())
    const file = origin === 'https://site.test' && files.get(pathname)
    if (!file) {
      errors.push('Unexpected request for ' + pathname)
      return route.abort()
    }
    // The page asks for the headers of one file, which carries nothing.
    if (route.request().method() !== 'HEAD') requests.push(file)
    await route.fulfill({ path: file.path })
  })
  await page.addInitScript(installClock)
  await page.goto('https://site.test/' + manifest.entry)
  await page.locator('#scene:not([hidden])').waitFor({ state: 'attached' })
  // The world is made in front of her before it is hers.
  await page.evaluate(async () => {
    while (document.querySelector('#scene').classList.contains('making')) await window.sample(10)
  })
  await page.evaluate(() => document.fonts.ready)
  const scene = page.locator('#scene')
  const region = () => scene.getAttribute('data-region')
  const capture = async (name) => {
    const path = output && join(output, name + '.png')
    return hash(await page.screenshot({ path, animations: 'disabled' }))
  }
  const sample = async (frames) => {
    const { callbackMs, intervalMs } = await page.evaluate((n) => window.sample(n), frames)
    return {
      frames,
      callbackMs: stats(callbackMs),
      intervalMs: stats(intervalMs),
      region: await region(),
      transfer: transfer(requests.splice(0)),
    }
  }

  const report = {
    renderer: await page.locator('#game').getAttribute('data-renderer'),
    loadMs: await page.evaluate(() => performance.getEntriesByType('navigation')[0].loadEventEnd),
    startup: transfer(requests.splice(0)),
  }
  if (voyage) {
    await page.evaluate(() => window.sample(1))
    await page.keyboard.down('d')
    report.lakeside = await sample(171)
    await page.keyboard.up('d')
    const landing = page.locator('#crossing:not([hidden]) span')
    await page.evaluate(() => window.sample(9))
    assert.equal(await landing.textContent(), 'Sunken Wharf')
    await page.keyboard.press('s')
    report.stairs = await sample(102)
    await page.keyboard.down('d')
    await page.evaluate(() => window.sample(32))
    await page.keyboard.up('d')
    await page.evaluate(() => window.sample(9))
    assert.equal(await landing.textContent(), 'Forgotten Coast')
    await page.keyboard.press('e')
    report.coast = await sample(366)
    assert.equal(report.coast.region, 'Forgotten Coast')
    if (output) await capture('coast')
  } else {
    assert.ok(await page.locator('#message').isVisible())
    report.openingSha256 = await capture('opening')
    report.idle = await sample(120)
    await page.keyboard.down('a')
    report.west = await sample(600)
    await page.keyboard.up('a')
    assert.notEqual(report.west.region, report.idle.region, 'Expected to leave the starting region')
    if (output) await capture('west')
  }
  assert.deepEqual(errors, [])
  await page.close()
  return report
}

try {
  if (output) await mkdir(output, { recursive: true })
  const expected = reference && hash(await readFile(reference))
  const report = {
    chromium: browser.version(),
    viewport,
    revision: manifest.revision,
    mainland: await measure(false),
    voyage: await measure(true),
  }
  const json = JSON.stringify(report, null, 2)
  if (output) await writeFile(join(output, 'report.json'), json + '\n')
  console.log(json)
  if (expected) assert.equal(report.mainland.openingSha256, expected, 'Opening screenshot changed')
} finally {
  await browser.close()
}
