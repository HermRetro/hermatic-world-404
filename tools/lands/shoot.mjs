import { roadPreview } from '../road-preview.mjs'
// Pictures of the lands from the real game.
//
//   node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys "right:60 right+jump:40 :30"
//        [--size 1280x720] [--every 20] [--after 0.5] [--over]
//        [--hour 19.4] [--weather rain] [--gear handheld,cable] [--found a,b] [--on signal] [--kept '{"t":24}']
//        [--visits 3] [--change '{"channel":2}'] [--calm] [--bench name]    how the land is, see start.mjs
//   node tools/lands/shoot.mjs out.png --land burrows --sheet 0.5 [--area=x0,y0,x1,y1]
//
// `--at` is a place in the world, or the id of a thing she is set down upon: `--at=raft`. With `--over` she begins
// turned over, with her feet against whatever is above that place. How keys are written stands in keys.mjs.
// With `--every n` a picture is taken every n steps and all of them are laid out on one sheet, three to a row.
// The land has lived for half a second before the first picture and the first key, so that its things are there
// and its lamps burn; `--after` says how many seconds instead. album.mjs takes every room of a land at once.
import { fileURLToPath } from 'node:url'
import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { build } from 'vite'
import { launch } from '../browser.mjs'
import { keysOf, never } from './keys.mjs'
import { benchId } from './read.mjs'
import { list, options, startOf } from './start.mjs'

const root = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))

const empty = '\0bench'

export async function studio({
  viewport = { width: 1280, height: 720 },
  bench = '',
  calm = false,
  bare = false,
  entry = '../tools/lands/studio.mjs',
  preview = false,
  assetsOnly = false,
  plugins = [],
} = {}) {
  const result = await build({
    root: root(''),
    configFile: false,
    publicDir: false,
    envDir: false,
    define: preview ? { 'import.meta.env.DEV': 'true' } : undefined,
    logLevel: 'silent',
    plugins: [
      ...plugins,
      roadPreview,
      {
        name: 'lands-studio',
        enforce: 'pre',
        resolveId(id) {
          if (id === 'virtual:bench') return bench ? root('tests/lands/benches/' + bench + '.js') : empty
        },
        load(id) {
          if (id === empty) return 'export default null'

          if (id === root('src/road-entry.js')) return 'import ' + JSON.stringify(entry)
        },
      },
    ],
    build: { write: false, minify: false, rolldownOptions: { input: root('404.html') } },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  const files = new Map(output.map((item) => ['/' + item.fileName, item]))
  if (assetsOnly) return files
  return openDesk(files, { viewport, calm, bare })
}

// Atlas can build these files in a separate process and discard the bundler.
export async function openDesk(files, { viewport, calm, bare }) {
  const browser = await launch()
  const reducedMotion = calm ? 'reduce' : 'no-preference'
  const page = await browser.newPage({ viewport, reducedMotion, serviceWorkers: 'block' })
  // On a busy computer one picture may take its time.
  page.setDefaultTimeout(120000)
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
    .waitForFunction(() => 'studio' in window, null, { timeout: 60000 })
    .catch(() => {
      throw Error('The studio did not start\n' + problems.join('\n'))
    })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  // Only the picture, without the buttons over it.
  if (bare) await page.addStyleTag({ content: '#hud, .pad { visibility: hidden }' })
  /** Holds keys and answers with whether it is so far as `until` says. */
  const run = (keys, ticks, still = false, until = null) =>
    page.evaluate(([k, n, s, u]) => window.studio.run(k, n, s, u), [keys, ticks, still, until])
  return {
    page,
    problems,
    open: (options) => page.evaluate((o) => window.studio.open(o), { calm, ...options }),
    rooms: (land) => page.evaluate((l) => window.studio.rooms(l), land),
    look: (x, y) => page.evaluate(([a, b]) => window.studio.look(a, b), [x, y]),
    steady: () => page.evaluate(() => window.studio.steady()),
    run,
    /** Presses keys as keys.mjs reads them. Whenever `every` steps are over, `shot` is called. */
    async press(text, every = 0, shot = async () => {}) {
      for (const { keys, ticks, until } of keysOf(text)) {
        let there = false
        for (let left = ticks; left > 0 && !there; left -= every || ticks) {
          there = await run(keys, Math.min(left, every || ticks), left < ticks, until)
          if (every) await shot()
        }
        if (until && !there) throw Error(never(until))
      }
    },
    where: () => page.evaluate(() => window.studio.where()),
    async picture() {
      // Safari shows the light over the picture only as it was painted within a frame.
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => {
              window.studio.redraw()
              requestAnimationFrame(done)
            }),
          ),
      )
      return page.screenshot()
    },
    async sheet(land, scale, area) {
      const url = await page.evaluate(([l, s, a]) => window.studio.sheet(l, s, a), [land, scale, area])
      return Buffer.from(url.split(',')[1], 'base64')
    },
    board: (shots, across, names) => board(page, shots, across, names),
    close: () => browser.close(),
  }
}

/** Several pictures on one, in reading order, with their names if there are any. Any page can lay them out. */
export async function board(page, shots, across = 3, names = []) {
  const urls = shots.map((shot) => 'data:image/png;base64,' + shot.toString('base64'))
  const url = await page.evaluate(
    async ([list, n, titles]) => {
      const images = await Promise.all(
        list.map(async (src) => createImageBitmap(await (await fetch(src)).blob())),
      )
      const w = Math.round(images[0].width / 2)
      const h = Math.round(images[0].height / 2)
      const sheet = document.createElement('canvas')
      sheet.width = n * w
      sheet.height = Math.ceil(images.length / n) * h
      const ctx = sheet.getContext('2d')
      ctx.font = '14px monospace'
      for (const [i, image] of images.entries()) {
        const [x, y] = [(i % n) * w, Math.floor(i / n) * h]
        ctx.drawImage(image, x, y, w - 2, h - 2)
        if (!titles[i]) continue
        ctx.fillStyle = '#000'
        ctx.fillRect(x, y, 10 + ctx.measureText(titles[i]).width, 19)
        ctx.fillStyle = '#fff'
        ctx.fillText(titles[i], x + 5, y + 14)
      }
      return sheet.toDataURL('image/png')
    },
    [urls, across, names],
  )
  return Buffer.from(url.split(',')[1], 'base64')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      ...options,
      land: { type: 'string' },
      at: { type: 'string', default: '0,0' },
      over: { type: 'boolean' },
      keys: { type: 'string' },
      size: { type: 'string', default: '1280x720' },
      every: { type: 'string' },
      after: { type: 'string', default: '0.5' },
      sheet: { type: 'string' },
      area: { type: 'string' },
    },
  })
  const [width, height] = values.size.split('x').map(Number)
  const desk = await studio({ viewport: { width, height }, bench: values.bench, calm: values.calm })
  const land = values.land ?? (values.bench && (await benchId(values.bench)))
  try {
    const [x, y] = values.at.split(',').map(Number)
    const place = values.at.includes(',') ? { x, y } : { upon: values.at }
    await desk.open({ ...startOf(values, land), ...place, over: values.over })
    let png
    if (values.sheet)
      png = await desk.sheet(land, Number(values.sheet), values.area && list(values.area).map(Number))
    else {
      await desk.run([], Math.round(Number(values.after) * 120))
      const every = Number(values.every ?? 0)
      const shots = every ? [await desk.picture()] : []
      await desk.press(values.keys, every, async () => void shots.push(await desk.picture()))
      png = every ? await desk.board(shots) : await desk.picture()
      console.log(JSON.stringify(await desk.where()))
    }
    writeFileSync(positionals[0], png)
  } finally {
    if (desk.problems.length) console.error(desk.problems.join('\n'))
    await desk.close()
  }
}
