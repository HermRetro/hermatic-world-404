import assert from 'node:assert/strict'
import { once } from 'node:events'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { test } from 'node:test'
import { launch } from '../../tools/browser.mjs'
import { arrive, holdClock, patience, roadBuild } from '../helpers/road-site.mjs'

const folder = '/assets/world-404/'
const types = { '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png' }
const read = (name) => readFileSync(roadBuild + folder + name, 'utf8')
const code = new Map(
  readdirSync(roadBuild + folder)
    .filter((name) => name.endsWith('.js'))
    .map((name) => [name, read(name)]),
)
const html = readFileSync(roadBuild + '/404.html', 'utf8')
/** The page and its first files, which name all that the game begins with. */
const start = html + [...code].filter(([name]) => html.includes(name)).map(([, text]) => text)
/** Whether a file comes after the beginning and several others are built on it. */
function shared(path) {
  const name = path.slice(folder.length)
  const users = [...code.values()].filter((text) => text.includes(`from"./${name}"`))
  return users.length > 1 && !start.includes(name)
}

/**
 * The page the way the website serves it, where files are kept for good. A browser that is watched file by file
 * keeps nothing. The first file `drops` answers yes to breaks off in the middle, once.
 */
async function website(t, drops) {
  const asked = []
  const told = { asked, dropped: '' }
  const site = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://world.test')
    const path = roadBuild + pathname
    const file = extname(path) && existsSync(path)
    if (file && request.method === 'GET') asked.push(pathname)
    const body = readFileSync(file ? path : roadBuild + '/404.html')
    response.writeHead(file ? 200 : 404, {
      'Content-Type': types[extname(path)] ?? 'text/html',
      'Content-Length': body.length,
      'Cache-Control': file ? 'public, max-age=31536000, immutable' : 'no-store',
    })
    if (!told.dropped && file && drops(pathname)) {
      told.dropped = pathname
      return response.write(body.subarray(0, body.length / 2), () => request.socket.destroy())
    }
    response.end(body)
  })
  site.listen(0, '127.0.0.1')
  await once(site, 'listening')
  t.after(() => {
    site.close()
    site.closeAllConnections()
  })
  const { port } = /** @type {import('node:net').AddressInfo} */ (site.address())
  return Object.assign(told, { address: `http://127.0.0.1:${port}/not/a/page` })
}

test('A shared file that is dropped once is fetched again, and she walks on', async (t) => {
  const browser = await launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } })
  page.setDefaultTimeout(patience)
  const errors = []
  let pages = 0
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('load', () => pages++)
  await holdClock(page)
  const camp = { country: { found: ['gear:handheld'], rest: { land: 'undercroft', x: 1, y: 1 } } }
  await page.addInitScript(
    (camp) => localStorage.setItem('hermretro.world404.camp.v2', camp),
    JSON.stringify(camp),
  )
  const site = await website(t, shared)
  await page.goto(site.address)
  await arrive(page)
  const region = () => page.locator('#scene').getAttribute('data-region')
  assert.equal(await region(), 'Sunset Lake')
  await page.keyboard.down('a')
  // This rejects as soon as the game says that it could not load something.
  for (let i = 0; i < 400 && (await region()) !== 'Whispering Pines'; i++)
    await page.evaluate(() => window.advance())
  await page.keyboard.up('a')
  assert.equal(await region(), 'Whispering Pines')
  assert.ok(site.dropped, 'Nothing shared was fetched')
  assert.deepEqual(errors, [])
  assert.equal(pages, 1)
  const again = site.asked.filter((name, i) => site.asked.indexOf(name) !== i)
  assert.deepEqual(again, [site.dropped], 'only what was dropped comes twice')
})
