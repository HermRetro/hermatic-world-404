import { roadPreview } from '../../tools/road-preview.mjs'
// The real page with the bench of the interface in it, and with all the lands of the map.
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const root = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
const bench = JSON.stringify(root('tests/lands/benches/interface.js'))

// What is added to the end of a file of the game. Nothing in it is replaced.
const additions = {
  'src/stream/rules.js': `
import { lands as near, places } from '../lands/places.js'
import own, { country as more } from ${bench}
for (const { land } of more) content[land.id] = { default: land }
content[own.id] = { default: own }
places.push({ id: own.id, name: 'The Bench', tint: '#8c5a5c', left: own.at[0], top: own.at[1],
  right: own.at[0] + 1280, bottom: own.at[1] + 320, ends: [] })
near.splice(0, near.length, ...places)`,
  'src/page/play.js': `
import { lands as rulesOfLands } from '../stream/rules.js'
window.bench = {
  get game() { return game },
  enter(x, y, found = [], seen = []) {
    game.started = true
    const w = rulesOfLands().wake(game, { found, seen })
    w.raise(landPackOfBench('interface').default)
    rulesOfLands().visit(game, { land: 'interface', x, y })
    clock.reset()
    refresh(true)
  },
}
import { landPack as landPackOfBench } from '../stream/rules.js'`,
}

let site
async function files() {
  const result = await build({
    root: root(''),
    configFile: false,
    publicDir: false,
    envDir: false,
    logLevel: 'silent',
    plugins: [
      roadPreview,
      {
        name: 'bench-site',
        enforce: 'pre',
        transform(code, id) {
          const name = Object.keys(additions).find((one) => id === root(one))
          return name && code + additions[name]
        },
      },
    ],
    build: { write: false, minify: false, rolldownOptions: { input: root('404.html') } },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  return new Map(output.map((item) => ['/' + item.fileName, item]))
}

const types = { css: 'text/css', html: 'text/html', js: 'text/javascript' }

/** Serves it and answers with a list of whatever goes wrong. */
export async function serveBench(page) {
  site ??= await files()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.stack ?? error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('ERR_FAILED')) errors.push(message.text())
  })
  await page.route('**/*', (route) => {
    const { origin, pathname } = new URL(route.request().url())
    const file = site.get(pathname)
    if (origin !== 'https://site.test' || !file) return route.abort()
    return route.fulfill({
      contentType: types[pathname.split('.').at(-1)] ?? 'application/octet-stream',
      body: file.code ?? Buffer.from(file.source),
    })
  })
  return errors
}
