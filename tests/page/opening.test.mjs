// The world is made in front of her while the game is still on its way.
import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { launch } from '../../tools/browser.mjs'
import { arrive, holdClock, patience, serve } from '../helpers/site.mjs'

let browser
before(async () => {
  browser = await launch()
})
after(() => browser?.close())

const entry = /\/entry-[^/]+\.js$/
// The opening is in the files the page names itself. Whatever else there is belongs to the game.
const opening = new Set(readFileSync('dist/404.html', 'utf8').match(/\/assets\/[^"]+\.js/g))
const address = 'https://site.test/404.html'

/** Opens the page. Every script but those of the opening waits until `release` says whether it comes at all. */
async function open(t, { width = 1280, height = 720, reducedMotion = 'no-preference', held = false }) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion })
  const gate = Promise.withResolvers()
  if (!held) gate.resolve(true)
  const errors = await serve(page, (name) => !name.endsWith('.js') || opening.has(name) || gate.promise)
  t.after(async () => {
    gate.resolve(false)
    await page.close()
  })
  page.setDefaultTimeout(patience)
  await holdClock(page)
  const run = (n, ms = 50) =>
    page.evaluate(
      async ([n, ms]) => {
        for (let i = 0; i < n; i++) await window.advance(ms)
      },
      [n, ms],
    )
  const making = () => page.locator('#scene').evaluate((el) => el.classList.contains('making'))
  return { page, errors, run, making, release: gate.resolve }
}

// WebKit waits for the held game scripts before firing load. The opening can already draw.
async function startDrawing(page) {
  await page.goto(address, { waitUntil: 'domcontentloaded' })
  await page.locator('#scene.making').waitFor()
}

/** How many pixels of the picture have the light of the stones on them. */
const stones = (page) =>
  page.locator('#game').evaluate((el) => {
    const { data } = el.getContext('2d').getImageData(0, 0, el.width, el.height * 0.45)
    let n = 0
    for (let i = 0; i < data.length; i += 4)
      if (data[i] === 255 && data[i + 1] === 249 && data[i + 2] === 214) n++
    return n
  })

test('While the game is on its way the page says what it is, leads home and draws', async (t) => {
  const { page, errors, run, making } = await open(t, { held: true })
  await startDrawing(page)
  assert.equal(await page.title(), 'Page not found – HermRetro')
  assert.ok(await page.locator('#fallback').isHidden())
  assert.ok(await page.getByRole('heading', { name: 'Level not found' }).isVisible())
  assert.ok(await page.getByRole('link', { name: 'HermRetro home' }).isVisible())
  const early = await stones(page)
  await run(60)
  const standing = await stones(page)
  assert.ok(early === 0 && standing > 300, 'The stones fall into place: ' + [early, standing])
  // The land has one idea after the other, for as long as it takes.
  const look = () => page.locator('#game').evaluate((el) => el.toDataURL())
  const first = await look()
  await run(30)
  assert.notEqual(await look(), first)
  await run(400)
  assert.ok(await making())
  // Leaving the page cancels the held import, which some browsers report as an error.
  assert.deepEqual(errors, [])
  await page.getByRole('link', { name: 'HermRetro home' }).click()
  await page.waitForURL('https://site.test/')
})

test('Sunburst lights the sky from the sun out and gives her control at eight seconds', async (t) => {
  const { page, errors, run, making } = await open(t, { width: 1152, height: 640 })
  await page.goto(address, { waitUntil: 'networkidle' })
  const colors = () =>
    page.locator('#game').evaluate((el) => {
      const ctx = el.getContext('2d')
      const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data)
      return { sun: pixel(434, 165), far: pixel(30, 74) }
    })
  const arrived = () =>
    page.locator('#avatar').evaluate((el) =>
      el
        .getContext('2d')
        .getImageData(0, 0, el.width, el.height)
        .data.some((value) => value > 0),
    )

  // The first animation frame sets the clock to zero.
  await run(34)
  const paper = await colors()
  assert.ok(paper.sun[0] < 80)
  await run(16)
  const burst = await colors()
  assert.ok(burst.sun[0] > 180)
  assert.deepEqual(burst.far, paper.far)
  await run(70)
  assert.notDeepEqual((await colors()).far, paper.far)
  assert.ok(!(await arrived()))
  await run(40)
  assert.ok(await arrived())
  assert.ok(await making())
  await run(1)
  assert.ok(!(await making()))
  assert.deepEqual(errors, [])
})

test('Nothing answers before the world is finished, and then she walks', async (t) => {
  const { page, errors, run, making, release } = await open(t, { held: true })
  await startDrawing(page)
  await run(20)
  for (const key of ['m', 'Escape', 'r', 'e']) await page.keyboard.press(key)
  release(true)
  await page.waitForLoadState('networkidle')
  await run(20)
  assert.ok(await making())
  for (const key of ['m', 'Escape', 'r', 'e']) await page.keyboard.press(key)
  assert.ok(await page.getByRole('button', { name: 'Space to jump' }).isHidden())
  await arrive(page)
  assert.ok(await page.locator('#journal').isHidden())
  assert.ok(await page.getByRole('button', { name: 'Space to jump' }).isVisible())
  assert.equal(await page.locator('#scene').getAttribute('data-phase'), 'playing')
  assert.equal(await page.locator('#scene.playing').count(), 0)
  await page.keyboard.down('d')
  await run(18)
  assert.equal(await page.locator('#scene.playing').count(), 1)
  assert.deepEqual(errors, [])
})

test('The last picture of the opening is the first of the game', async (t) => {
  for (const options of [{}, { width: 390, height: 844 }, { reducedMotion: 'reduce' }]) {
    const { page, errors, run, making } = await open(t, options)
    const start = async () => {
      await page.goto(address)
      await page.addStyleTag({
        content:
          '#hud, #area, #message, .pad { visibility: hidden !important; animation: none !important }',
      })
      await page.waitForLoadState('networkidle')
    }
    await start()
    let steps = 0
    while (await making()) {
      await run(1)
      steps++
    }
    await start()
    await run(steps - 1)
    assert.ok(await making())
    const picture = async () => (await page.screenshot({ animations: 'disabled' })).toString('base64')
    const last = await picture()
    await run(1)
    assert.ok(!(await making()))
    const first = await picture()
    const share = await page.evaluate(
      async (pictures) => {
        const [a, b] = await Promise.all(
          pictures.map(async (data) => {
            const image = await createImageBitmap(
              new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))]),
            )
            const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')
            ctx.drawImage(image, 0, 0)
            return ctx.getImageData(0, 0, image.width, image.height).data
          }),
        )
        let wrong = 0
        for (let i = 0; i < a.length; i += 4)
          if (Math.max(...[0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k]))) > 12) wrong++
        return (wrong * 4) / a.length
      },
      [last, first],
    )
    assert.ok(share < 0.004, JSON.stringify(options) + ': ' + share)
    assert.deepEqual(errors, [])
  }
})

test('With reduced motion the stones and the land stand still from the beginning', async (t) => {
  const { page, errors, run, release } = await open(t, { held: true, reducedMotion: 'reduce' })
  await startDrawing(page)
  await run(1)
  const standing = await stones(page)
  assert.ok(standing > 300)
  const land = () =>
    page.locator('#game').evaluate((el) => {
      const ctx = el.getContext('2d')
      const low = Math.round(el.height * 0.7)
      return ctx.getImageData(0, low, el.width, el.height - low).data.join()
    })
  const first = await land()
  await run(80)
  assert.equal(await stones(page), standing)
  assert.equal(await land(), first)
  release(true)
  await page.waitForLoadState('networkidle')
  await arrive(page)
  assert.deepEqual(errors, [])
})

const plain = (page) => page.locator('#fallback').evaluate((el) => getComputedStyle(el).opacity)

test('The plain page waits for the script before it shows itself', async (t) => {
  const page = await browser.newPage()
  const gate = Promise.withResolvers()
  await serve(page, (name) => !entry.test(name) || gate.promise)
  t.after(async () => {
    gate.resolve(false)
    await page.close()
  })
  await page.goto(address, { waitUntil: 'commit' })
  await page.locator('#fallback').waitFor({ state: 'attached' })
  assert.equal(await plain(page), '0')
  await page.evaluate(() => document.getAnimations().forEach((one) => one.finish()))
  assert.equal(await plain(page), '1')
})

test('Where no script can run the plain page is there at once', async (t) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  t.after(() => context.close())
  const page = await context.newPage()
  await serve(page)
  await page.goto(address)
  assert.equal(await plain(page), '1')
  assert.ok(await page.getByRole('heading', { name: 'Page not found' }).isVisible())
})

test('Without the game the page is what every missing page is', async (t) => {
  const { page, run, release } = await open(t, { held: true })
  await startDrawing(page)
  await run(10)
  release(false)
  await page.locator('#fallback').waitFor()
  assert.equal(await plain(page), '1')
  assert.ok(await page.locator('#scene').isHidden())
  assert.ok(await page.getByRole('heading', { name: 'Page not found' }).isVisible())
  await page.getByRole('link', { name: 'Back to HermRetro' }).click()
  await page.waitForURL('https://site.test/')
})

test('Whoever knows the way or presses a key waits less', async (t) => {
  const { page, errors, run } = await open(t, {})
  // Everything is here before the first step, so that only the opening itself is measured.
  const wait = async (key) => {
    await page.goto(address)
    await page.waitForLoadState('networkidle')
    if (key) await page.keyboard.press(key)
    return arrive(page)
  }
  const usual = await wait()
  const hurried = await wait('Space')
  assert.ok(hurried < usual / 2, [hurried, usual].join())
  // She rests at a fire and comes back.
  await page.keyboard.down('d')
  await run(40, 250)
  await page.keyboard.up('d')
  const again = await wait()
  assert.ok(again < usual * 0.8, [again, usual].join())
  assert.deepEqual(errors, [])
})

test('The window may change its shape at any moment', async (t) => {
  const { page, errors, run, making, release } = await open(t, { held: true })
  await startDrawing(page)
  await run(30)
  const turn = async (width, height) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  }
  await turn(844, 390)
  await run(10)
  release(true)
  await page.waitForLoadState('networkidle')
  // Well into the building of the land.
  while ((await page.locator('#scene.lit').count()) === 0) await run(1)
  assert.ok(await making())
  await turn(390, 844)
  await arrive(page)
  assert.equal(await page.locator('#game').evaluate((el) => el.height), 370)
  assert.equal(await page.locator('#scene.phone').count(), 1)
  assert.ok((await stones(page)) > 300)
  assert.deepEqual(errors, [])
})
