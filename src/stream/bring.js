// On the website this stands in place of the bundler's own helper: it is called for every import() and hears which
// files that part of the world is made of (tools/export-web.mjs). A browser never asks again for a module that was
// dropped once, nor for one that is built on it. So the files are fetched first, again if need be, and the import
// finds all of them in the cache.

/** The waits, in milliseconds, before a file is asked for once more. After them the part counts as failed. */
const waits = [500, 2000]
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Everything the page itself has loaded, and what is here or on its way since.
 * @type {Map<string, Promise<unknown>>}
 */
const files = new Map(
  [...document.querySelectorAll('link')].map(({ href }) => [href, Promise.resolve()]),
)
/** @type {Promise<boolean> | undefined} */
let cached

/** @param {RequestInit} [how] */
async function insist(href, how) {
  for (let tries = 0; ; tries++) {
    try {
      const response = await fetch(href, how)
      if (!response.ok) throw Error('Could not fetch ' + href)
      await response.arrayBuffer()
      return response
    } catch (error) {
      if (tries === waits.length) throw error
      await wait(waits[tries])
    }
  }
}

// Where nothing may be kept, fetching first would download everything twice. This very file tells.
function caches() {
  cached ??= insist(import.meta.url, { method: 'HEAD' }).then(
    ({ headers }) => /max-age=[1-9]/.test(headers.get('Cache-Control') ?? ''),
    (error) => {
      cached = undefined
      throw error
    },
  )
  return cached
}

function fetched(href) {
  if (!files.has(href)) {
    const file = insist(href)
    files.set(href, file)
    file.catch(() => files.delete(href))
  }
  return files.get(href)
}

// All files of a part at once, instead of one after the other as they name each other.
function preload(href) {
  if (files.has(href)) return
  files.set(href, Promise.resolve())
  const link = document.createElement('link')
  link.rel = 'modulepreload'
  link.crossOrigin = ''
  link.href = href
  document.head.append(link)
}

/**
 * @template T
 * @param {() => Promise<T>} load the import() itself
 * @param {string[]} [parts] its files, from the root of the site
 */
export async function __vitePreload(load, parts = []) {
  const hrefs = parts.map((part) => new URL(part, location.origin).href)
  // The game itself comes first and does not wait for the answer.
  const first = !cached
  const known = caches()
  if (first) known.catch(() => {})
  if (!first && (await known)) await Promise.all(hrefs.map(fetched))
  else hrefs.forEach(preload)
  return load()
}
