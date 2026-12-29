import { roadPreview } from '../road-preview.mjs'
// The whole game in a page whose clock stands still until keys are pressed. session.mjs keeps one open.
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { launch } from '../browser.mjs'
import { arrive, holdClock } from '../../tests/helpers/site.mjs'
import { newGame } from '../../src/game/index.js'
import { saveProgress } from '../../src/game/progress.js'
import { keysOf, never } from '../lands/keys.mjs'
import { board } from '../lands/shoot.mjs'

const root = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
const site = 'https://world.test'
const step = 1000 / 120

const codes = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  jump: 'Space',
  use: 'KeyE',
  map: 'KeyM',
  pause: 'Escape',
  again: 'KeyR',
}

// The page as it is, with a hand on its clock. Nothing in it is replaced.
async function pages() {
  const result = await build({
    root: root(''),
    configFile: false,
    publicDir: false,
    envDir: false,
    logLevel: 'silent',
    plugins: [
      roadPreview,
      {
        name: 'play-by-hand',
        enforce: 'pre',
        transform(code, id) {
          if (id !== root('src/page/play.js')) return
          return `${code}
import { hand } from ${JSON.stringify(root('tools/play/hand.mjs'))}
window.hand = hand({
  get game() { return game },
  refresh() { clock.reset(); refresh(true) },
  keep() { saveUnseen(game, storage) },
})`
        },
      },
    ],
    build: { write: false, minify: false, rolldownOptions: { input: root('404.html') } },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  return new Map(output.map((item) => ['/' + item.fileName, item]))
}

const types = { css: 'text/css', html: 'text/html', js: 'text/javascript' }
function serve(page, files) {
  return page.route('**/*', (route) => {
    const { origin, pathname } = new URL(route.request().url())
    const file = files.get(pathname)
    if (origin !== site || !file) return route.abort()
    return route.fulfill({
      contentType: types[pathname.split('.').at(-1)] ?? 'application/octet-stream',
      body: file.code ?? Buffer.from(file.source),
    })
  })
}

/** What the browser keeps for somebody who has found these things already. */
function savedWith(found) {
  const kept = {}
  const g = newGame()
  g.country = { found }
  saveProgress(g, { getItem: () => null, setItem: (name, text) => (kept[name] = text) })
  return kept
}

/**
 * Opens the game. `save` is what `keep` gave, `at` a place `{ land, x, y }` to begin at.
 * @param {{ save?: Record<string, string>, found?: string[], at?: any, hour?: number, weather?: string,
 *   viewport?: { width: number, height: number }, calm?: boolean }} options
 */
export async function open({
  save = null,
  found = [],
  at = null,
  hour,
  weather,
  viewport = { width: 1280, height: 720 },
  calm = false,
} = {}) {
  const files = await pages()
  const browser = await launch()
  const reducedMotion = calm ? 'reduce' : 'no-preference'
  const page = await browser.newPage({ viewport, reducedMotion, serviceWorkers: 'block' })
  let problems = []
  page.on('pageerror', (error) => problems.push(error.stack ?? error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('ERR_FAILED'))
      problems.push(message.text())
  })
  await serve(page, files)
  await holdClock(page)
  await page.addInitScript(
    (kept) => {
      for (const [name, text] of Object.entries(kept)) localStorage.setItem(name, text)
    },
    save ?? (found.length ? savedWith(found) : {}),
  )
  await page.goto(site + '/404.html')
  // No frame comes by itself, so nothing may wait for one.
  await page
    .waitForFunction(() => 'hand' in window, null, { polling: 50 })
    .catch(async () => {
      await browser.close()
      throw Error('The page did not begin. ' + problems.join('\n'))
    })
  if (at) {
    await arrive(page)
    await page.evaluate((place) => window.hand.enter(place), at)
  }
  if (hour !== undefined || weather)
    await page.evaluate((time) => window.hand.clock(time), { hour, weather })

  const down = new Set()
  async function hold(keys) {
    for (const key of [...down])
      if (!keys.includes(key)) {
        await page.keyboard.up(codes[key] ?? key)
        down.delete(key)
      }
    for (const key of keys)
      if (!down.has(key)) {
        await page.keyboard.down(codes[key] ?? key)
        down.add(key)
      }
  }

  return {
    page,
    /**
     * Presses keys one after the other as keys.mjs reads them, `right:240 right+jump:40 :60 use`, and lets go of
     * all of them at the end. With `every` it takes a picture each time so many steps are over.
     */
    async play(text = '', every = 0) {
      const shots = []
      let since = 0
      for (const { keys, ticks, until } of keysOf(text, true)) {
        await hold(keys)
        let there = false
        for (let left = ticks; left > 0 && !there;) {
          const n = every ? Math.min(left, every - since) : left
          there = await page.evaluate(([ms, u]) => window.hand.go(ms, u), [n * step, until])
          left -= n
          since += n
          if (since !== every) continue
          shots.push(await page.screenshot())
          since = 0
        }
        if (until && !there) {
          await hold([])
          throw Error(never(until))
        }
      }
      await hold([])
      const report = await page.evaluate(() => window.hand.report())
      const picture = shots.length ? await board(page, shots) : await page.screenshot()
      return { ...report, problems: problems.splice(0), picture }
    },
    /** Presses a button of the page by what is written on it. */
    click: (name) => page.getByRole('button', { name }).first().click(),
    /** Everything the browser would keep. */
    async keep() {
      return page.evaluate(() => {
        window.hand.keep()
        return { ...localStorage }
      })
    },
    close: () => browser.close(),
  }
}
