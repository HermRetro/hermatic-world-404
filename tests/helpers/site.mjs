// The built page in a browser, as the tests visit it.
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = 'https://site.test'

/** So long, in milliseconds, a test waits for something in a page. Others may use the computer as well. */
export const patience = 20000

/**
 * Serves the production build straight from disk, with all external requests blocked, and answers with a
 * list of whatever goes wrong in the page. `pass` hears the name of every file and may hold it back, or
 * refuse it by answering false.
 * @param {import('playwright-core').Page} page
 * @param {(name: string) => unknown} pass
 */
export async function serve(page, pass = () => true, build = fileURLToPath(new URL('../../dist', import.meta.url))) {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.route('**/*', async (route) => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== site) return route.abort()
    if (pathname === '/')
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Home</title>' })
    if ((await pass(pathname)) === false) return route.abort('internetdisconnected')
    try {
      await route.fulfill({ path: join(build,pathname) })
    } catch {
      errors.push(pathname)
      await route.abort()
    }
  })
  return errors
}

/** From here on time only passes in the page when a test calls `window.advance(ms)`. */
export const holdClock = (page) =>
  page.addInitScript(() => {
    let frame,
      now = 0
    window.requestAnimationFrame = (callback) => {
      frame = callback
      return 1
    }
    window.advance = async (ms = 50) => {
      frame((now += ms))
      const scene = document.querySelector('#scene')
      if (!scene.dataset.stream) return
      // Disk responses are asynchronous even when the test clock is stepped synchronously. Let deferred
      // scenery arrive, then simulate the first frame after a blocked transition.
      await new Promise((resolve, reject) => {
        const observer = new MutationObserver(check)
        function check() {
          if (scene.dataset.stream === 'loading') return
          observer.disconnect()
          if (scene.dataset.stream) reject(Error('Scene import failed'))
          else resolve()
        }
        observer.observe(scene, { attributes: true, attributeFilter: ['data-stream'] })
        check()
      })
      frame(now)
    }
  })

/** Steps through the making of the world, to where she can walk. Answers with how long that took. */
export const arrive = (page) =>
  page.evaluate(async () => {
    const scene = document.querySelector('#scene')
    let steps = 0
    while (scene.classList.contains('making')) {
      if (++steps > 2000) throw Error('The world was never finished')
      await window.advance(250)
      // Modules arrive between two frames.
      await new Promise((resolve) => setTimeout(resolve, 4))
    }
    return steps / 4
  })

export async function visit(page) {
  await page.goto(site + '/404.html')
  return arrive(page)
}

export async function revisit(page) {
  // A held clock goes faster than a slow computer draws. The page answers once it has caught up; until then a
  // reload would wait as well, and run out of patience.
  await page.evaluate(() => {})
  await page.reload()
  return arrive(page)
}
