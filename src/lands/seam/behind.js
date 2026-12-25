import { backdrop } from '../kit/behind/index.js'
import { colossal, dusk, giants } from './look/far-library.js'
import { lampshade } from './look/lampshade.js'
import { bed, kelp, light } from './look/far-sea.js'
import { left, top } from './place.js'
import { wet } from './parts/line.js'

// Each side sees the other one, much larger: from the library one looks out into a sea, from the sea through its
// glass into a library. They are two backdrops, and each is only shown where its own side is.
const floor = top + 38 * 16

/** Who lives behind the windows of the library. `actors` and `front` are for whoever brings life. */
const sea = backdrop({
  layers: [
    { name: 'light', depth: 0.94, y: floor, art: light() },
    { name: 'kelp', depth: 0.84, y: floor, art: kelp({ seed: 5 }) },
    { name: 'bed', depth: 0.72, y: floor - 20, art: bed({ seed: 9 }) },
  ],
})

/** Who walks about in the library behind the sea. */
const library = backdrop({
  layers: [
    { name: 'dusk', depth: 0.95, y: floor, art: dusk() },
    { name: 'shelves', depth: 0.86, y: floor, art: colossal({ seed: 4 }) },
    { name: 'desk', depth: 0.72, y: floor - 10, art: giants({ seed: 2 }) },
    { name: 'lamp', depth: 0.35, y: top + 160 },
  ],
  // Its lower edge hangs a hand above the sea.
  actors: [lampshade({ on: 'lamp', x: left + 173 * 16, y: top + 160, drop: -75 })],
})

// Above the edge of the tank there is no water to look into: from there one sees the library on both sides.
const over = { left: left + 141 * 16, top, right: left + 200 * 16, bottom: top + 6 * 16 }

const sides = { sea, library }

// A backdrop keeps its people in `land.state.behind`; here each has a place of its own for them.
function as(name, land, run) {
  const kept = (land.state.sides ??= {})
  land.state.behind = kept[name]
  run(sides[name])
  kept[name] = land.state.behind
}
const both = (land, run) => {
  for (const name of Object.keys(sides)) as(name, land, run)
}

/** The parts of the picture in which one of them shows, as rectangles. */
function partsOf(scene) {
  const parts = { sea: [], library: [] }
  for (const { name, rects } of scene.leaves)
    for (const [x, y, w, h] of rects) {
      parts[name === wet ? 'library' : 'sea'].push([x, y, w, h])
      if (name === wet) continue
      const [a, b] = [Math.max(x, over.left), Math.max(y, over.top)]
      const [c, d] = [Math.min(x + w, over.right), Math.min(y + h, over.bottom)]
      if (c > a && d > b) parts.library.push([a, b, c - a, d - b])
    }
  return parts
}

export const behind = {
  start: (land, w) => both(land, (one) => one.start(land, w)),
  step: (land, w, dt) => both(land, (one) => one.step(land, w, dt)),
  paint(ctx, scene) {
    const parts = partsOf(scene)
    for (const name of Object.keys(sides)) {
      if (!parts[name].length) continue
      ctx.save()
      ctx.beginPath()
      for (const rect of parts[name]) ctx.rect(...rect)
      ctx.clip()
      as(name, scene.land, (one) => one.paint(ctx, scene))
      ctx.restore()
    }
  },
  front: (ctx, scene) => both(scene.land, (one) => one.front(ctx, scene)),
}
