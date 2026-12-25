import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { $ } from '../../../page/elements.js'
import { brush } from '../../../art/brush.js'
import { visible, cover, runs } from './area.js'
import { strips, grows } from './strips.js'
import { mosaic, grain } from './mosaic.js'
import { shader } from './shader.js'
import { plain } from './plain.js'
import { fogs } from './fog.js'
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
  'fog',
  'swapped',
  'missing',
  'tones',
]
const easing = 0.55
// How long the ground takes to go when somebody stands still, and to come back.
const hushing = 0.28
// Each of these costs as much as all the rest of a picture together, so there is one at a time.
const large = new Set(['mosaic', 'snow', 'smear', 'tear'])

const pixels = new Set(['snow', 'swapped', 'missing', 'tones'])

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
  const simple = plain()
  const foggy = fogs()
  let sheet, back, apart, reigning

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

  function showPast(ctx, { state, one, box, squares, view, w, g, time }) {
    if (w.reduced) return calmPast(ctx, { state, one, squares, view, g })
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

  // Reduced motion: nothing comes late, and instead of a trail there is one faint copy of her. It stands where she
  // was a step ago until she has gone a step further.
  const step = 24
  function calmPast(ctx, { state, one, squares, view, g }) {
    if (one.kind === 'late') return
    const { x, y, dir } = g.hero
    const [last, before] = (state.stood ??= [{ x, y, dir }])
    if (Math.hypot(x - last.x, y - last.y) > step) state.stood = [{ x, y, dir }, last]
    if (!before) return
    within(ctx, squares, () => {
      ctx.globalAlpha = 0.3
      stamp(ctx, { x: 0, y: 0 }, view, { hero: before })
    })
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

  function showMosaic(ctx, { one, box, squares, view, w, clock }) {
    const draw = coarse(ctx.canvas, view, one)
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
    keepClear(ctx, one.clear, squares, view, w, clock)
  }

  // Painted once more on a sheet that collects no light, or every lamp among them would shine twice.
  function keepClear(ctx, things, squares, { ox, oy }, w, t) {
    apart = page(apart, ctx.canvas)
    const own = apart.getContext('2d')
    own.clearRect(0, 0, apart.width, apart.height)
    own.save()
    own.translate(-ox, -oy)
    const b = brush(own)
    for (const it of things) it.kind.paint?.(it, b, w, t)
    for (const it of things) it.kind.over?.(it, b, w, t)
    w.gear.paint(b, t, own)
    own.restore()
    within(ctx, squares, () => ctx.drawImage(apart, 0, 0))
  }

  // How far the snow has drifted and how much of the ground has gone. Both go on from where they are when
  // the effect is given other numbers.
  function snowing(state, { drift, hush }, { time, w }) {
    const goal = Number(hush)
    const snow = (state.snow ??= { hush: goal, x: 0, y: 0, at: time, moved: [0, 0] })
    const dt = Math.max(0, Math.min(0.1, time - snow.at))
    const [across, down] = Array.isArray(drift) ? drift : [0, drift]
    const gap = goal - snow.hush
    snow.at = time
    snow.hush += Math.sign(gap) * Math.min(Math.abs(gap), dt / hushing)
    if (w.reduced) return snow
    snow.x += across * dt
    snow.y += down * dt
    // Counted against the way it goes, like a picture seen through a window that moves.
    snow.moved = [Math.floor(-snow.x), Math.floor(-snow.y)]
    return snow
  }

  // Effects that need every pixel. Those that follow each other go through the small program together.
  function showPixels(ctx, jobs) {
    const [{ view, w }] = jobs
    const effects = jobs.map((job) => ({
      one: job.one,
      come: job.one.kind === 'snow' ? snowing(job.state, job.one, job) : null,
      // The picture is cut to its squares in the end, so one effect alone need not mind them.
      squares: jobs.length > 1 ? job.squares : [[job.box.x, job.box.y, job.box.w, job.box.h]],
    }))
    const image = exact(ctx.canvas, view, effects, w.reduced)
    if (image) {
      within(
        ctx,
        jobs.flatMap(({ squares }) => squares),
        () => ctx.drawImage(image, 0, 0),
      )
      return
    }
    for (const [n, { one, come }] of effects.entries()) {
      const rough = simple(ctx.canvas, one, view, come)
      within(ctx, jobs[n].squares, () => ctx.drawImage(rough, 0, 0))
    }
  }

  function showFog(ctx, job) {
    const image = foggy(ctx.canvas, job.one, job.view, job)
    within(ctx, job.squares, () => ctx.drawImage(image, 0, 0))
  }

  const show = {
    fog: showFog,
    late: showPast,
    trails: showPast,
    elsewhere: showElsewhere,
    mosaic: showMosaic,
    ...Object.fromEntries(Object.keys(strips).map((name) => [name, showStrips])),
  }

  // Whichever large effect is there stays until it has gone. The others wait outside and come in then.
  function oneLarge(jobs, { W, H }) {
    const size = ({ box, level }) => box.w * box.h * level
    const all = jobs.filter(({ one, box }) => large.has(one.kind) && box.w * box.h * 4 > W * H)
    if (!all.some(({ state }) => state === reigning))
      reigning = all.reduce((most, job) => (!most || size(job) > size(most) ? job : most), null)?.state
    const waiting = new Set(all.filter(({ state }) => state !== reigning))
    for (const { state } of waiting) state.level = 0
    return jobs.filter((job) => !waiting.has(job))
  }

  /** Lays on what the lands and the things in sight ask for. */
  return (ctx, g, view, scenes, things) => {
    const w = g.wild
    let jobs = []
    const collect = (owner, wanted, usual) => {
      for (const state of ease(owner, wanted, usual, w.time)) {
        const box = visible(state.one.area, view)
        if (!box) continue
        const { one, level } = state
        const squares = cover(one.area, box, grows.has(one.kind) || one.kind === 'fog' ? 1 : level, view)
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
          clock: scenes[0]?.t ?? w.time,
          t: w.reduced ? 0 : w.time,
        })
      }
    }
    for (const scene of scenes) collect(scene.land, scene.land.look.screen?.(scene), scene.land)
    for (const it of things) if (it.kind.screen) collect(it, it.kind.screen(it, w), boxOf(it))
    if (!jobs.length) return
    jobs = oneLarge(jobs, view)
    skyUnder(
      ctx,
      jobs.map(({ box }) => box),
    )
    jobs.sort((a, b) => order.indexOf(a.one.kind) - order.indexOf(b.one.kind))
    for (let n = 0; n < jobs.length;) {
      const rest = jobs.slice(n)
      const other = rest.findIndex(({ one }) => !pixels.has(one.kind))
      const together = other < 0 ? rest : rest.slice(0, other)
      if (together.length) showPixels(ctx, together)
      else show[rest[0].one.kind](ctx, rest[0])
      n += together.length || 1
    }
  }
}
