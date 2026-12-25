import { shining } from '../../../../lighting/lights.js'
import { within } from '../../world/outlines.js'
import { prompts } from '../../../words.js'

// A window onto something larger: what lies outside of it is neither there nor seen.
const R = Math.round
const kinds = new WeakMap()

/** The part of a box inside a window `[left, top, right, bottom]`, or null. */
export function cut(box, [left, top, right, bottom]) {
  if (box.right <= left || box.left >= right || box.bottom <= top || box.top >= bottom) return null
  const part = {
    ...box,
    left: Math.max(box.left, left),
    top: Math.max(box.top, top),
    right: Math.min(box.right, right),
    bottom: Math.min(box.bottom, bottom),
  }
  // Boards that lie above the window have no surface in it.
  if (box.ledge && part.top !== box.top) return null
  return part
}

/** Paints only inside the window, and what shines beside it is put out: lamps are drawn later, without the clip. */
export function clipped(b, [left, top, right, bottom], paint) {
  const lights = shining(b.ctx)
  const before = lights.length
  b.ctx.save()
  b.ctx.beginPath()
  b.ctx.rect(left, top, right - left, bottom - top)
  b.ctx.clip()
  paint()
  b.ctx.restore()
  if (lights.length === before) return
  const { a = 1, d = 1, e, f } = b.ctx.getTransform()
  const inside = ({ x, y }) =>
    x >= left * a + e && x <= right * a + e && y >= top * d + f && y <= bottom * d + f
  lights.push(...lights.splice(before).filter(inside))
}

export const seen = (it, [left, top, right, bottom]) => {
  const [x, y] = [R(it.x), R(it.y) - 4]
  return x > left && x < right && y > top && y < bottom
}

// A load can be carried out, and is a thing like any other from then on.
const aboard = (it) => !('under' in it) || within(it.aboard, it.x, it.y - 2)
const there = (it) => !aboard(it) || seen(it, it.aboard.frame)

/** The kind of a thing that belongs to a piece behind a window: the same, but only there where one can see it. */
export function framed(kind) {
  if (kinds.has(kind)) return kinds.get(kind)
  const own = { ...kind }
  for (const hook of ['paint', 'over', 'near'])
    if (kind[hook])
      own[hook] = (it, b, ...more) =>
        aboard(it)
          ? clipped(b, it.aboard.frame, () => kind[hook](it, b, ...more))
          : kind[hook](it, b, ...more)
  for (const hook of ['prompt', 'touch', 'light', 'push', 'hear', 'pool'])
    if (kind[hook]) own[hook] = (it, ...more) => (there(it) ? kind[hook](it, ...more) : null)
  if (kind.use) own.prompt ??= (it) => (there(it) ? prompts.use : null)
  // Out of sight a load has no floor under it, so it waits.
  if (kind.step)
    own.step = (it, ...more) => ('under' in it && !there(it) ? null : kind.step(it, ...more))
  if (kind.box)
    own.box = (it, w) => {
      const boxes = kind.box(it, w)
      if (!boxes || !aboard(it)) return boxes
      return [boxes]
        .flat()
        .map((box) => cut(box, it.aboard.frame))
        .filter(Boolean)
    }
  if (kind.rope)
    own.rope = (it, w) => {
      const line = kind.rope(it, w)
      const [left, top, right, bottom] = it.aboard.frame
      if (!line || line[0] < left || line[0] >= right || line[2] <= top || line[1] >= bottom) return null
      return [line[0], Math.max(line[1], top), Math.min(line[2], bottom)]
    }
  kinds.set(kind, own)
  return own
}
