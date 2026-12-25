import { canvas } from '@hermretro/hermatic-engine/core/pixels'

/** Remembers how a part of the picture looked, a few times a second. */
export function past() {
  const frames = []
  return {
    /** Keeps this moment if it is time, never more than `count` of them. */
    keep(source, box, view, time, every, count, her) {
      const newest = frames[0]
      if (newest && time - newest.at < every - 0.004 && time >= newest.at) return
      const frame = frames.length >= count ? frames.pop() : { image: canvas(1, 1) }
      const { image } = frame
      if (image.width !== box.w || image.height !== box.h) {
        image.width = box.w
        image.height = box.h
      }
      const ctx = image.getContext('2d')
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h)
      ctx.globalCompositeOperation = 'source-over'
      her?.(ctx, box)
      frames.unshift(Object.assign(frame, { at: time, x: box.x + view.ox, y: box.y + view.oy }))
    },
    /** Shows the moments `pick(at, i)` chooses, the oldest first. */
    draw(ctx, view, pick, alpha) {
      for (let i = frames.length - 1; i >= 0; i--) {
        const { image, x, y, at } = frames[i]
        if (!pick(at, i)) continue
        ctx.globalAlpha = alpha(i)
        ctx.drawImage(image, x - view.ox, y - view.oy)
      }
      ctx.globalAlpha = 1
    },
    frames,
  }
}
