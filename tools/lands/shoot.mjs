// Pictures of the lands from the real game.
//
//   node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys "right:60 right+jump:40 :30"
//        [--size 1280x720] [--hour 19.4] [--weather rain] [--gear handheld,cable] [--found a,b] [--every 20]
//   node tools/lands/shoot.mjs out.png --land burrows --sheet 0.5 [--area=x0,y0,x1,y1]
//
// `--bench name` takes the land from tests/lands/benches/name.js instead.
// `--keys` runs held keys for a number of steps (120 a second). With `--every n` a picture is
// taken every n steps and all of them are laid out on one sheet, three to a row.
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { build } from 'vite'
import { chromium } from 'playwright-core'

const root = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))

const empty = '\0bench'

export async function studio({ viewport = { width: 1280, height: 720 }, bench = '' } = {}) {
  const result = await build({
    root: root(''),
    configFile: false,
    publicDir: false,
    envDir: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'lands-studio',
        enforce: 'pre',
        resolveId(id) {
          if (id === 'virtual:bench') return bench ? root('tests/lands/benches/' + bench + '.js') : empty
        },
        load(id) {
          if (id === empty) return 'export default null'

          if (id === root('src/main.js')) return "import '../tools/lands/studio.mjs'"
        },
      },
    ],
    build: { write: false, minify: false, rolldownOptions: { input: root('404.html') } },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  const files = new Map(output.map((item) => ['/' + item.fileName, item]))
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage({ viewport, serviceWorkers: 'block' })
  const problems = []
  page.on('pageerror', (error) => problems.push(error.stack ?? error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('ERR_FAILED'))
      problems.push(message.text())
  })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    const file = files.get(url.pathname)
    if (url.origin !== 'https://world.test' || !file) return route.abort()
    const type = url.pathname.endsWith('.css')
      ? 'text/css'
      : url.pathname.endsWith('.html')
        ? 'text/html'
        : file.type === 'chunk'
          ? 'text/javascript'
          : 'application/octet-stream'
    return route.fulfill({ contentType: type, body: file.code ?? Buffer.from(file.source) })
  })
  await page.goto('https://world.test/404.html')
  await page
    .waitForFunction(() => 'studio' in window, null, { timeout: 15000 })
    .catch(() => {
      throw Error('The studio did not start\n' + problems.join('\n'))
    })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  return {
    page,
    problems,
    open: (options) => page.evaluate((o) => window.studio.open(o), options),
    run: (keys, ticks, still = false) =>
      page.evaluate(([k, n, s]) => window.studio.run(k, n, s), [keys, ticks, still]),
    where: () => page.evaluate(() => window.studio.where()),
    picture: () => page.screenshot(),
    async sheet(land, scale, area) {
      const url = await page.evaluate(([l, s, a]) => window.studio.sheet(l, s, a), [land, scale, area])
      return Buffer.from(url.split(',')[1], 'base64')
    },
    // Several pictures on one page, in reading order.
    async board(shots, across = 3) {
      const urls = shots.map((shot) => 'data:image/png;base64,' + shot.toString('base64'))
      const url = await page.evaluate(
        async ([list, n]) => {
          const images = await Promise.all(
            list.map(async (src) => createImageBitmap(await (await fetch(src)).blob())),
          )
          const w = Math.round(images[0].width / 2)
          const h = Math.round(images[0].height / 2)
          const sheet = document.createElement('canvas')
          sheet.width = n * w
          sheet.height = Math.ceil(images.length / n) * h
          const ctx = sheet.getContext('2d')
          for (const [i, image] of images.entries())
            ctx.drawImage(image, (i % n) * w, Math.floor(i / n) * h, w - 2, h - 2)
          return sheet.toDataURL('image/png')
        },
        [urls, across],
      )
      return Buffer.from(url.split(',')[1], 'base64')
    },
    close: () => browser.close(),
  }
}

export const keysOf = (text) =>
  (text ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      const [names, ticks] = part.split(':')
      return { keys: names ? names.split('+') : [], ticks: Number(ticks) }
    })

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      land: { type: 'string' },
      bench: { type: 'string', default: '' },
      at: { type: 'string' },
      keys: { type: 'string' },
      size: { type: 'string', default: '1280x720' },
      hour: { type: 'string', default: '19.4' },
      weather: { type: 'string', default: 'auto' },
      gear: { type: 'string', default: '' },
      found: { type: 'string', default: '' },
      every: { type: 'string' },
      sheet: { type: 'string' },
      area: { type: 'string' },
    },
  })
  const [width, height] = values.size.split('x').map(Number)
  const list = (text) => text.split(',').filter(Boolean)
  const desk = await studio({ viewport: { width, height }, bench: values.bench })
  const land = values.land ?? values.bench
  try {
    const [x, y] = (values.at ?? '0,0').split(',').map(Number)
    await desk.open({
      land,
      x,
      y,
      hour: Number(values.hour),
      weather: values.weather,
      gear: list(values.gear),
      found: list(values.found),
    })
    let png
    if (values.sheet)
      png = await desk.sheet(land, Number(values.sheet), values.area && list(values.area).map(Number))
    else {
      const every = Number(values.every ?? 0)
      const shots = every ? [await desk.picture()] : []
      for (const { keys, ticks } of keysOf(values.keys)) {
        for (let left = ticks; left > 0; left -= every || ticks) {
          await desk.run(keys, Math.min(left, every || ticks), left < ticks)
          if (every) shots.push(await desk.picture())
        }
      }
      png = every ? await desk.board(shots) : await desk.picture()
      console.log(JSON.stringify(await desk.where()))
    }
    writeFileSync(positionals[0], png)
  } finally {
    if (desk.problems.length) console.error(desk.problems.join('\n'))
    await desk.close()
  }
}
