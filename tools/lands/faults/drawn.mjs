// Asks every thing once to draw itself, on a canvas that keeps nothing: a style, a tone or a pose that does not
// exist is often only looked up there, and would stop the game as soon as she comes near.
import { brush } from '../../../src/art/brush.js'
import { body } from '../world.mjs'

const blank = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) })
/** Something that can be asked for anything, called with anything, and has nothing to say. */
const nothing = new Proxy(function () {}, {
  get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : nothing),
  set: () => true,
  apply: () => nothing,
})
const answers = {
  getImageData: (_x, _y, w, h) => blank(w, h),
  createImageData: blank,
  getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
  measureText: () => ({ width: 0 }),
}

class Paper {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.own = null
  }
  getContext() {
    const canvas = this
    this.own ??= new Proxy(
      { canvas },
      {
        get: (kept, name) => (name in kept ? kept[name] : (answers[name] ?? nothing)),
        set: (kept, name, value) => {
          kept[name] = value
          return true
        },
      },
    )
    return this.own
  }
}

const stands = {
  OffscreenCanvas: Paper,
  document: { createElement: () => new Paper(0, 0) },
}

/** Runs `work` while every new canvas is one of paper. */
function onPaper(work) {
  const before = Object.keys(stands).map((name) => [
    name,
    Object.getOwnPropertyDescriptor(globalThis, name),
  ])
  for (const [name, value] of Object.entries(stands))
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
  try {
    return work(new Paper(640, 360).getContext())
  } finally {
    for (const [name, was] of before)
      if (was) Object.defineProperty(globalThis, name, was)
      else delete globalThis[name]
  }
}

export function drawn({ w, land }, tell) {
  onPaper((ctx) => {
    const b = brush(ctx)
    for (const it of [...land.things]) {
      if (!it.kind || it.gone || !Number.isFinite(it.x)) continue
      w.hero = body(it.x, it.y)
      let doing = 'wakes'
      try {
        w.waken(w.hero)
        doing = 'is asked for its word'
        it.kind.prompt?.(it, w)
        for (const hook of ['paint', 'over', 'near']) {
          doing = 'is drawn'
          it.kind[hook]?.(it, b, w, 1)
        }
        doing = 'gives light'
        it.kind.light?.(it, w)
      } catch (error) {
        tell.thing(
          'broken',
          true,
          it,
          'the thing ' + it.name + ' fails when it ' + doing + ': ' + error.message,
        )
      }
    }
  })
}
