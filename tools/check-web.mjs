// Opens what lies in dist the way a player gets it, walks a little way, opens the map, and asks for nothing to go
// wrong on the way: node tools/check-web.mjs [web|wasm|portable|pwa|webview] [folder for pictures]
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'

const [target = 'web', pictures] = process.argv.slice(2)
// The website shows the game in place of every page it does not have. The others stand in a folder somewhere.
const missing = target === 'web' || target === 'wasm'
const base = missing ? '/' : '/games/world/'
const types = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json',
}

const site = createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://world.test')
  const file = pathname.startsWith(base) ? resolve('dist', pathname.slice(base.length)) : ''
  if (extname(file) && existsSync(file)) {
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
    return response.end(readFileSync(file))
  }
  response.writeHead(404, { 'Content-Type': 'text/html' })
  response.end(missing ? readFileSync('dist/404.html') : '')
})
site.listen(0, '127.0.0.1')
await once(site, 'listening')
const { port } = /** @type {import('node:net').AddressInfo} */ (site.address())
const address =
  target === 'portable'
    ? pathToFileURL(resolve('dist/404.html')).href
    : `http://127.0.0.1:${port}${base}${missing ? 'not/a/page' : '404.html'}`

const browser = await launch()
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } })
const page = await context.newPage()
const wrong = []
page.on('pageerror', (error) => wrong.push(error.stack ?? error.message))
page.on('requestfailed', (request) => wrong.push(request.url() + ' ' + request.failure()?.errorText))
page.on('console', (message) => {
  // The page that is missing answers with its number, as it should.
  if (message.type() === 'error' && !/status of 404/.test(message.text())) wrong.push(message.text())
})

/** One visit: the world is made, she walks to the west, and the map shows where she has been. */
async function visit(name) {
  const picture = (what) =>
    pictures && page.screenshot({ path: join(pictures, `${target} ${name} ${what}.png`) })
  const told = () => page.evaluate(() => ({ ...document.querySelector('#scene').dataset }))
  const begun = performance.now()
  await page.goto(address)
  await page.waitForFunction(() => !document.querySelector('#scene').classList.contains('making'))
  console.log(target, name + ': playing after', Math.round(performance.now() - begun), 'ms')
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(4000)
  await page.keyboard.up('ArrowLeft')
  await picture('walk')
  assert.deepEqual(wrong, [])
  const { phase, stream } = await told()
  assert.equal(phase, 'playing')
  assert.equal(stream, undefined, 'a part of the world is still on its way')
  await page.keyboard.press('m')
  await page.waitForSelector('#journal[open] #chart', { timeout: 10000 })
  await picture('map')
  assert.deepEqual(wrong, [])
}

try {
  await visit('first')
  if (target === 'pwa') {
    // Whoever has been here once plays on without a network.
    await page.waitForFunction(() => navigator.serviceWorker.controller)
    await context.setOffline(true)
    site.close()
    site.closeAllConnections()
    await visit('offline')
  }
} finally {
  await browser.close()
  site.close()
}
