import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { $ } from '../../../page/elements.js'
import { visible, cover, runs } from './area.js'
import { strips, grows } from './strips.js'
import { mosaic, grain } from './mosaic.js'
import { shader } from './shader.js'
import { plain } from './plain.js'
import { past } from './past.js'

// The last hand on the picture of a land, before darkness and lamplight. Only
// what lies in sight is touched, and never anything outside its area.
const order = [
  'elsewhere',
  'late',
  'trails',
  'mirror',
  'shuffled',
  'tear',
  'ripple',
  'smear',
  'mosaic',
  'snow',
  'swapped',
  'missing',
  'tones',
]
const easing = 0.55

const boxOf = (it) => ({
  left: it.x - it.w / 2,
  top: it.y - it.h,
  right: it.x + it.w / 2,
  bottom: it.y,
})

export function screens() {
  const owners = new WeakMap()
  const coarse = mosaic()
  const exact = shader()
  const rough = plain()
  let sheet, back

  const page = (one, { width, height }) => {
    if (one?.width === width && one.height === height) return one
    const made = canvas(width, height)
    made.getContext('2d').imageSmoothingEnabled = false
    return made
  }
  const copy = (source) => {
    sheet = page(sheet, source)
    const ctx = sheet.getContext('2d')
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(source, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    return sheet
  }

  // What changes while it is watched eases in and out. What only comes into
  // view with the camera is already there.
  function ease(owner, wanted, usual, time) {
    let memory = owners.get(owner)
    if (!memory || time < memory.at || time - memory.at > 0.3)
      owners.set(owner, (memory = { at: null, now: new Map() }))
    const step = memory.at === null ? Infinity : (time - memory.at) / easing
    const { now } = memory
    memory.at = time
    for (const state of now.values()) state.goal = 0
    const counts = {}
    for (const one of wanted ?? []) {
      const n = (counts[one.kind] = (counts[one.kind] ?? 0) + 1)
      const key = one.id ?? one.kind + n
      const state = now.get(key) ?? { level: 0 }
      now.set(key, state)
      state.one = one.area ? one : { ...one, area: usual }
      state.goal = one.strength ?? 1
    }
    for (const [key, state] of now) {
      const gap = state.goal - state.level
      state.level += Math.sign(gap) * Math.min(Math.abs(gap), step)
      if (!state.goal && state.level < 0.01) now.delete(key)
    }
    return now.values()
  }

  // The sky is a sheet of its own behind this one. Where it shows through, it
  // belongs to the picture too.
  function skyUnder(ctx, boxes) {
    const sky = $('#F canvas')
    if (!sky?.width) return
    back = page(back, ctx.canvas)
    const own = back.getContext('2d')
    own.globalCompositeOperation = 'copy'
    own.drawImage(sky, 0, 0)
    own.globalCompositeOperation = 'source-over'
    own.drawImage(ctx.canvas, 0, 0)
    for (const { x, y, w, h } of boxes) ctx.drawImage(back, x, y, w, h, x, y, w, h)
  }

  function within(ctx, squares, draw) {
    if (!squares.length) return
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.beginPath()
    for (const square of squares) ctx.rect(...square)
    ctx.clip()
    draw()
    ctx.restore()
  }

  function showPast(ctx, { state, one, box, squares, view, g, time }) {
    state.past ??= past()
    const girl = (own, frame) => stamp(own, frame, view, g)
    if (one.kind === 'late') {
      const every = 0.05
      state.past.keep(ctx.canvas, box, view, time, every, Math.ceil(one.by / every) + 2, girl)
      const oldest = state.past.frames.find((frame) => frame.at <= time - one.by)
      within(ctx, squares, () =>
        state.past.draw(
          ctx,
          view,
          (at) => at === (oldest ?? state.past.frames.at(-1)).at,
          () => 1,
        ),
      )
    } else {
      state.past.keep(ctx.canvas, box, view, time, one.every, one.count + 1, girl)
      within(ctx, squares, () =>
        state.past.draw(
          ctx,
          view,
          (at) => at < time - 0.02,
          (i) => 0.42 - 0.09 * i,
        ),
      )
    }
  }

  // She stands before the picture, so what the picture remembers has to be told of her.
  function stamp(ctx, frame, { ox, oy, H }, g) {
    const { x, y, dir } = g.hero
    const tall = H > 320 ? 44 : 52
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(Math.round(x) - ox - frame.x, Math.round(y) - oy - frame.y)
    ctx.scale(-dir, 1)
    ctx.drawImage($('#avatar'), -tall / 2, -Math.round(tall * 0.904), tall, tall)
    ctx.restore()
  }

  function showElsewhere(ctx, { state, one, box, squares, view }) {
    const { area } = one
    const w = Math.round(area.right - area.left)
    const h = Math.round(area.bottom - area.top)
    const source = { left: one.from.x - w / 2, right: one.from.x + w / 2, bottom: one.from.y }
    const seen = visible({ ...source, top: one.from.y - h }, view)
    if (seen?.w === w && seen.h === h) {
      state.last ??= canvas(w, h)
      state.last.getContext('2d').drawImage(ctx.canvas, seen.x, seen.y, w, h, 0, 0, w, h)
    }
    if (!state.last) return
    const x = Math.round(area.left) - view.ox
    const y = Math.round(area.top) - view.oy
    within(ctx, squares, () => ctx.drawImage(state.last, x, y))
  }

  function showStrips(ctx, { one, box, level, squares, view, t }) {
    const moves = strips[one.kind](one, box, view, t, level)
    if (!moves.length) return
    const from = copy(ctx.canvas)
    within(ctx, squares, () => {
      for (const [x, y, w, h, ...to] of moves) ctx.drawImage(from, x, y, w, h, ...to)
      if (one.kind !== 'mirror') return
      const axis = Math.max(box.y, Math.round(one.at ?? (one.area.top + one.area.bottom) / 2) - view.oy)
      ctx.globalAlpha = one.dim
      ctx.fillStyle = '#11172f'
      ctx.fillRect(box.x, axis, box.w, box.y + box.h - axis)
    })
  }

  function showMosaic(ctx, { one, box, squares, view, w }) {
    const draw = coarse(ctx.canvas, view, one.coarsest)
    const grains = new Map()
    const grainAt = (col, row) => {
      const key = col * 4096 + row
      if (!grains.has(key)) grains.set(key, grain(w, col * 16 + 8, row * 16 + 12, one))
      return grains.get(key)
    }
    within(ctx, squares, () => {
      for (let block = 2; block <= one.coarsest; block *= 2)
        within(
          ctx,
          runs(box, view, (col, row) => grainAt(col, row) === block),
          () => draw(ctx, block),
        )
    })
  }

  function showPixels(ctx, { one, box, squares, view, t, w }) {
    const image = exact(ctx.canvas, one, view, t, w.reduced, box) ?? rough(ctx.canvas, one, view, t)
    within(ctx, squares, () => ctx.drawImage(image, 0, 0))
  }

  const show = {
    late: showPast,
    trails: showPast,
    elsewhere: showElsewhere,
    mosaic: showMosaic,
    ...Object.fromEntries(Object.keys(strips).map((name) => [name, showStrips])),
    ...Object.fromEntries(['snow', 'swapped', 'missing', 'tones'].map((name) => [name, showPixels])),
  }

  /** Lays on what the lands and the things in sight ask for. */
  return (ctx, g, view, scenes, things) => {
    const w = g.wild
    const jobs = []
    const collect = (owner, wanted, usual) => {
      for (const state of ease(owner, wanted, usual, w.time)) {
        const box = visible(state.one.area, view)
        if (!box) continue
        const { one, level } = state
        const squares = cover(one.area, box, grows.has(one.kind) ? 1 : level, view)
        jobs.push({
          state,
          one,
          box,
          level,
          squares,
          view,
          w,
          g,
          time: w.time,
          t: w.reduced ? 0 : w.time,
        })
      }
    }
    for (const scene of scenes) collect(scene.land, scene.land.look.screen?.(scene), scene.land)
    for (const it of things) if (it.kind.screen) collect(it, it.kind.screen(it, w), boxOf(it))
    if (!jobs.length) return
    skyUnder(
      ctx,
      jobs.map(({ box }) => box),
    )
    jobs.sort((a, b) => order.indexOf(a.one.kind) - order.indexOf(b.one.kind))
    for (const job of jobs) show[job.one.kind](ctx, job)
  }
}
