import { roadPreview } from '../road-preview.mjs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { launch } from '../browser.mjs'

const path = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))

export async function screenshot(document, options, phone) {
  // Keep the real page, styles and renderer. Substitute only the map and game loop.
  const result = await build({
    root: path(''),
    configFile: false,
    publicDir: false,
    envDir: false,
    logLevel: 'silent',
    plugins: [
      roadPreview,
      {
        name: 'world404-frame',
        enforce: 'pre',
        load(id) {
          if (id === path('src/trails/design.json')) return JSON.stringify(document)
          if (id === path('src/road-entry.js')) return "import '../tools/agent/frame.mjs'"
        },
      },
    ],
    build: { write: false, rolldownOptions: { input: path('404.html') } },
  })
  const { output } = Array.isArray(result) ? result[0] : result
  const files = new Map(output.map((item) => ['/' + item.fileName, item]))
  const browser = await launch()
  try {
    const viewport = phone ? { width: 390, height: 844 } : { width: 1280, height: 720 }
    const page = await browser.newPage({ viewport, serviceWorkers: 'block' })
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      const file = files.get(url.pathname)
      if (url.origin !== 'https://world.test' || !file) return route.abort()
      const contentType =
        file.type === 'chunk'
          ? 'text/javascript'
          : url.pathname.endsWith('.css')
            ? 'text/css'
            : url.pathname.endsWith('.html')
              ? 'text/html'
              : 'application/octet-stream'
      return route.fulfill({ contentType, body: file.code ?? file.source })
    })
    await page.goto('https://world.test/404.html')
    await page.evaluate((args) => window.drawFrame(args), options)
    const png = await page.screenshot()
    return { png: png.toString('base64') }
  } finally {
    await browser.close()
  }
}
