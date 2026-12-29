import { leaves } from './behind/leaves.js'
import { catFace, paw } from './behind/cat.js'
import { glide, tiptoe } from './behind/close.js'
import { etta, falling, readings, sameFish, tinyTank } from './behind/library.js'
import { herself, peeks, stack, swimmer } from './behind/sea.js'
import { backdrop, lanternFar, tableau } from '../kit/behind/index.js'
import { colossal, dusk, giants } from './look/far-library.js'
import { lampshade } from './look/lampshade.js'
import { bed, kelp, light } from './look/far-sea.js'
import { left, top } from './place.js'
import { wet } from './parts/line.js'
import { across, floorOf, surface } from './parts/sides.js'

// Each side sees the other one, much larger: from the library one looks out into a sea, from the sea through its
// glass into a library. They are two backdrops, and each is only shown where its own side is.
const floor = top + 38 * 16
// How long nothing large happens after something large, on either side.
const silence = 60

const hall = ['The Reading Room', 'The Tables']
const galleries = ['West Gallery', 'East Gallery']
// Somebody sits down there once, when the sea has been led away from it and the hall lies open.
const seat = { x: across(112), y: floorOf(18) }
const beyond = across(112) - 128 / 0.2

/** Who lives behind the windows of the library. */
const sea = backdrop({
  silence,
  layers: [
    { name: 'light', depth: 0.94, y: floor, art: light() },
    { name: 'kelp', depth: 0.84, y: floor, art: kelp({ seed: 5 }) },
    { name: 'stack', depth: 0.8, y: floorOf(17) },
    { name: 'bed', depth: 0.72, y: floor - 20, art: bed({ seed: 9 }) },
    { name: 'near', depth: 0.5, y: floor },
  ],
  actors: [
    { ...stack, on: 'stack', x: beyond, y: floorOf(17) },
    lanternFar({
      on: 'stack',
      id: 'lantern:seam',
      from: seat,
      hint: { x: across(44), y: floor },
      x: beyond,
      y: floorOf(17),
    }),
    { ...swimmer(['The Tables', ...galleries, 'The Narrows', 'The Castle']), on: 'near' },
    { ...herself(['The Tables', ...galleries]), on: 'near' },
  ],
  front: [tiptoe([...hall, ...galleries])],
})

const open = [...hall, ...galleries, 'The Lamp', 'The Narrows']
/** Who walks about in the library behind the sea. */
const library = backdrop({
  silence,
  layers: [
    { name: 'dusk', depth: 0.95, y: floor, art: dusk() },
    { name: 'shelves', depth: 0.86, y: floor, art: colossal({ seed: 4 }) },
    { name: 'desk', depth: 0.72, y: floor - 10, art: giants({ seed: 2 }) },
    { name: 'lamp', depth: 0.35, y: top + 160 },
  ],
  // Its lower edge hangs a hand above the sea.
  actors: [
    tableau({ on: 'shelves', x: across(152), y: floor, stages: readings }),
    { ...falling(open), on: 'shelves' },
    { ...catFace(open), on: 'shelves' },
    { ...tinyTank, on: 'desk', x: (1280 + 470) / 0.28, y: floor - 10 },
    { ...etta, on: 'lamp' },
    { ...sameFish, on: 'lamp' },
    { ...paw(['The Lamp', ...galleries]), on: 'lamp', y: surface },
    lampshade({ on: 'lamp', x: left + 173 * 16, y: top + 160, drop: -75 }),
  ],
  front: [glide([...hall, ...galleries, 'The Narrows', 'The Lamp'])],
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

// Nobody shows himself where only the other side can be seen.
const far = 340
const shows = {
  sea: ({ line }, { x }) => x < line + far,
  library: ({ line }, { x, y }) =>
    x > line - far || (x < across(40) && y < floorOf(38)) || y < floorOf(8),
}

/** Only these parts of the picture, for one of the two. */
function within(ctx, rects, draw) {
  if (!rects.length) return
  ctx.save()
  ctx.beginPath()
  for (const rect of rects) ctx.rect(...rect)
  ctx.clip()
  draw()
  ctx.restore()
}

export const behind = {
  start: (land, w) => both(land, (one) => one.start(land, w)),
  step(land, w, dt) {
    for (const name of Object.keys(sides))
      if (shows[name](land.state, w.hero)) as(name, land, (one) => one.step(land, w, dt))
    peeks(land, w, dt)
  },
  paint(ctx, scene) {
    const parts = partsOf(scene)
    for (const name of Object.keys(sides))
      within(ctx, parts[name], () => {
        as(name, scene.land, (one) => one.paint(ctx, scene))
        leaves(ctx, scene, name)
      })
  },
  // Whoever passes close by ends at the line like everybody else.
  front(ctx, scene) {
    const { ox, oy, W, H, land } = scene
    const cut = Math.max(ox, Math.min(ox + W, land.state.line))
    within(ctx, [[ox, oy, cut - ox, H]], () => as('sea', land, (one) => one.front(ctx, scene)))
    within(ctx, [[cut, oy, ox + W - cut, H]], () => as('library', land, (one) => one.front(ctx, scene)))
  },
}
