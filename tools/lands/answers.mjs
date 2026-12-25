// What a thing has for her when she comes by: whether E does something with it, whether it is a find, somebody
// alive or a mechanism, whether it only moves or sounds in the picture, or only stands there. See barren.mjs.
import { brush } from '../../src/art/brush.js'
import { wiresOf } from './specs.mjs'

/** What she can do something with, without E. */
const lively = ['touch', 'rope', 'push', 'pool', 'landed', 'bumped', 'wants', 'seat', 'kindle', 'rests']
/** What says something to her without a thing that could be seen: wind, water, ground that carries her. */
const bodily = ['rope', 'push', 'pool', 'floor']
const drawing = ['paint', 'over', 'near']

/** A page nobody looks at. It notes what is drawn on it and where. */
function notebook() {
  const calls = []
  const box = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity }
  const note = (x, y, w, h) => {
    box.left = Math.min(box.left, x)
    box.top = Math.min(box.top, y)
    box.right = Math.max(box.right, x + w)
    box.bottom = Math.max(box.bottom, y + h)
  }
  const numbers = new Map()
  const numberOf = (image) => {
    if (!numbers.has(image)) numbers.set(image, numbers.size)
    return numbers.get(image)
  }
  const usual = {
    canvas: { width: 640, height: 320 },
    globalAlpha: 1,
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
    fillRect(x, y, w, h) {
      calls.push([ctx.fillStyle, x, y, w, h].join())
      note(x, y, w, h)
    },
    drawImage(image, ...at) {
      const [x, y, w = image.width, h = image.height] = at.length > 4 ? at.slice(4) : at
      calls.push([numberOf(image), ...at].join())
      note(x, y, w, h)
    },
  }
  const ctx = new Proxy(usual, { get: (own, name) => (name in own ? own[name] : () => undefined) })
  return { ctx, calls, box }
}

/** For as long as `work` lasts there is something that can be drawn on. */
export function withPaper(work) {
  const before = globalThis.document
  globalThis.document = /** @type {any} */ ({
    createElement: () => {
      const image = { width: 1, height: 1 }
      return Object.assign(image, { getContext: () => Object.assign(notebook().ctx, { canvas: image }) })
    },
    querySelector: () => null,
  })
  try {
    return work()
  } finally {
    globalThis.document = before
  }
}

/** What of a thing is to be seen: its `box`, or null if there is nothing, and whether it moves by itself. */
export function pictured(it, w) {
  const at = w.time
  const seen = [0, 0.7, 1.9].map((later) => {
    const page = notebook()
    const b = brush(page.ctx)
    w.time = at + later
    try {
      for (const hook of drawing) it.kind[hook]?.(it, b, w, w.time)
    } catch {
      // What wants a real page to be drawn is certainly to be seen.
      return {
        calls: ['?'],
        box: { left: it.x - it.w / 2, top: it.y - it.h, right: it.x + it.w / 2, bottom: it.y },
      }
    } finally {
      w.time = at
    }
    return page
  })
  const [first, ...others] = seen.map(({ calls }) => calls.length)
  const drawn = seen.find(({ calls }) => calls.length)
  const lines = seen.map(({ calls }) => calls.join('\n'))
  return {
    box: drawn ? drawn.box : null,
    moves: others.some((many) => many !== first) || lines.some((text) => text !== lines[0]),
  }
}

/** Finds have names that the whole world knows them by, and squares and their holes belong to them. */
const isFind = (it) => it.name.includes(':') || !!it.kind.hole || !!it.kind.square
/** People and animals. */
const isSomebody = (it) =>
  !!it.kind.animal || !!it.kind.stoops || (Array.isArray(it.says) && it.says.length > 0)

/** The word beside E while she stands there with nothing in her hands, or null. */
function wordOf(it, w) {
  if (!it.kind.use) return null
  try {
    return it.kind.prompt ? it.kind.prompt(it, w) : 'Use'
  } catch {
    return null
  }
}

/**
 * What a thing is to somebody passing, with the world as it is: `{ much, why, box }`. `much` is 1 for what
 * answers her, 0.5 for what only moves or sounds or has no word for her now, 0 for what only stands there, and null for what nobody sees.
 */
export function answerOf(it, w, { roams = false } = {}) {
  const { kind } = it
  const { box, moves } = pictured(it, w)
  const say = (much, why) => ({ much, why, box })
  if (!box && !bodily.some((hook) => kind[hook])) return say(null, 'not to be seen')
  if (isFind(it)) return say(1, 'a find')
  if (isSomebody(it)) return say(1, 'somebody')
  if (wordOf(it, w)) return say(1, 'answers E')
  const wires = wiresOf(it)
  if (it.weight !== undefined || lively.some((hook) => kind[hook])) return say(1, 'a mechanism')
  if (wires.sets.length || (wires.waits.length && kind.step)) return say(1, 'a mechanism')
  if (kind.step && (kind.box || kind.floor)) return say(1, 'a mechanism')
  // A door that opens later, a toy that rests: it looks like something, and E does nothing.
  if (kind.use) return say(0.5, 'has no word for her now')
  if (moves || roams || kind.step || kind.hear || kind.hum) return say(0.5, 'only moves or sounds')
  return say(0, 'only stands there')
}
