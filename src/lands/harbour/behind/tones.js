import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { hours } from '../hours.js'

// The colours of the distance, each three times: for the night, for both ends of the day and for the day.
export const far = {
  night: { rim: '#3a4a78', lit: '#2f3d69', body: '#28345e', shade: '#222d54', deep: '#1e294e' },
  dusk: { rim: '#f0b78c', lit: '#b98a93', body: '#8a7296', shade: '#6f6590', deep: '#5d5a88' },
  day: { rim: '#fff3e0', lit: '#e6e6e6', body: '#c6d0dc', shade: '#aebbd0', deep: '#a0b0ca' },
}
export const mid = {
  night: {
    ...{ rim: '#34436f', lit: '#27335c', body: '#202b50', shade: '#1b2546', deep: '#18213f' },
    ...{ rock: '#141c38', stone: '#1e294c', edge: '#3f4d7c', moss: '#24505f', rope: '#3f4d7c' },
    ...{ lamp: '#ffcc87', flag: '#7a3344' },
    // Ground, trees, road and lamps far below.
    down: ['#0a1022', '#0e1730', '#1f2b50', '#ffcc87'],
  },
  dusk: {
    ...{ rim: '#ed965b', lit: '#a7727f', body: '#735e86', shade: '#58517d', deep: '#484874' },
    ...{ rock: '#33345f', stone: '#4a4672', edge: '#c57351', moss: '#4a6d78', rope: '#5c4668' },
    ...{ lamp: '#ffe3a8', flag: '#e17c50' },
    // Ground, trees, road and lamps far below.
    down: ['#1b2348', '#20305a', '#4a4672', '#ffcc87'],
  },
  day: {
    ...{ rim: '#ffffff', lit: '#dfe3da', body: '#b3c0d4', shade: '#94a4c2', deep: '#8496b8' },
    ...{ rock: '#53628f', stone: '#6d7ca6', edge: '#a9b6cf', moss: '#63a68e', rope: '#6f7ba0' },
    ...{ lamp: '#fff3bb', flag: '#e17c50' },
    // Ground, trees, road and lamps far below.
    down: ['#2f5b78', '#2f6f73', '#8d93ab', '#ead9b4'],
  },
}
export const near = {
  night: {
    rim: '#2c3963',
    lit: '#1f2a50',
    body: '#192244',
    shade: '#151d3b',
    deep: '#121933',
    belly: '#1b2546',
  },
  dusk: {
    rim: '#c57351',
    lit: '#83607f',
    body: '#574e7c',
    shade: '#424470',
    deep: '#363c65',
    belly: '#5a4468',
  },
  day: {
    rim: '#fff3bb',
    lit: '#cdd7dd',
    body: '#94a6c4',
    shade: '#7889b0',
    deep: '#6a7ba4',
    belly: '#8496b8',
  },
}
export const under = {
  night: { veil: '#1b2f5299', ray: '#3f4d7c22' },
  dusk: { veil: '#7e8bb377', ray: '#ffcc8716' },
  day: { veil: '#dfe3da88', ray: '#fff3bb1c' },
}

/**
 * A drawing in the tones of the hour. `paint(b, part)` makes it once for every part of the day, with its middle at
 * 0, 0 `foot` pixels under the upper edge; the later parts lie over the earlier as they do in the clouds.
 */
export function byHour(wide, tall, foot, paint) {
  const images = new Map()
  const imageOf = (part) => {
    let image = images.get(part)
    if (image) return image
    image = canvas(wide, tall)
    const own = image.getContext('2d')
    own.translate(wide >> 1, foot)
    paint(brush(own, 77), part)
    images.set(part, image)
    return image
  }
  /** `slices(image, draw)` may lay it down in pieces; left out it is drawn as it is. */
  return (ctx, w, x, y, slices) => {
    const { globalAlpha } = ctx
    for (const [part, shows] of Object.entries(hours)) {
      const alpha = shows(w)
      if (alpha <= 0) continue
      ctx.globalAlpha = globalAlpha * alpha
      const left = Math.round(x) - (wide >> 1)
      const top = Math.round(y) - foot
      if (slices) slices(imageOf(part), left, top)
      else ctx.drawImage(imageOf(part), left, top)
    }
    ctx.globalAlpha = globalAlpha
  }
}
