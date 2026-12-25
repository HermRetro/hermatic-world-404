import assert from 'node:assert/strict'
import test, { mock } from 'node:test'
import { newGame } from '../../src/game/index.js'
import { patience } from '../../src/lands/kit/paint/patience.js'
import { landscape } from '../../src/trails/scenery/landscape.js'

// What one rectangle costs, in milliseconds.
const price = 0.02
const [W, H] = [640, 360]

/** A page on which every rectangle takes time; the hills and strips of wood are told by their height. */
function busy() {
  const before = globalThis.document
  let now = 0
  const country = new Set()
  const canvas = () => {
    const image = { width: 1, height: 1 }
    const ctx = new Proxy(
      { canvas: image },
      {
        get: (own, name) =>
          own[name] ??
          (() => {
            if (name !== 'fillRect') return
            now += price
            if ([249, 990].includes(image.height)) country.add(image)
          }),
        set: (own, name, value) => ((own[name] = value), true),
      },
    )
    return Object.assign(image, { getContext: () => ctx })
  }
  globalThis.document = /** @type {any} */ ({ createElement: canvas })
  const clock = mock.method(performance, 'now', () => now)
  return {
    country,
    screen: Object.assign(canvas(), { width: W, height: H }).getContext(),
    timed(paint) {
      const start = now
      paint()
      return now - start
    },
    end() {
      clock.mock.restore()
      globalThis.document = before
    },
  }
}

test('The country of the old road is painted a little a frame before she comes to it', () => {
  const page = busy()
  try {
    const { soon, paint } = landscape()
    const x = -900
    const whole = page.timed(() => landscape().soon(x, W, Infinity))
    page.country.clear()
    let frames = 0
    for (let time = 1; time > 0; frames++) {
      time = page.timed(() => soon(x - 300, W, patience.ahead))
      assert.ok(time <= patience.ahead + 10, `a frame of ${time} ms`)
    }
    assert.ok(frames > 5 && whole > 10 * patience.ahead, `${frames} frames for ${whole} ms`)
    const ready = page.country.size
    assert.ok(ready > 0)
    page.country.clear()
    paint(page.screen, newGame(), 0, x, 0, W, H)
    assert.equal(page.country.size, 0)
    // The woods wait until they are painted, but never the ground she stands on.
    landscape().paint(page.screen, newGame(), 0, x, 0, W, H)
    assert.ok(page.country.size > 0)
    assert.ok([...page.country].every(({ height }) => height === 990))
  } finally {
    page.end()
  }
})
