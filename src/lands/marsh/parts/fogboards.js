import { leftOf, topOf } from '../../kit/tiles.js'
import { fogOver, lies, unmirrored } from './sight.js'
import { timbers } from './timbers.js'

// Two kinds of boards that belong together: some are there and are not seen in fog, some are seen in fog and
// are not there. The water shows the first kind and never the second.
const toward = (from, to, step) => from + Math.max(-step, Math.min(step, to - from))
const surface = 32 + 3

const stretch = (it) => ({
  left: leftOf(it.land.col0 + it.from),
  right: leftOf(it.land.col0 + it.to + 1),
  top: topOf(it.land.row0 + it.at),
})
const over = (it, h, margin = 0) => h.x > it.box.left - 7 - margin && h.x < it.box.right + 7 + margin

function measure(it) {
  it.box = stretch(it)
  it.x = (it.box.left + it.box.right) / 2
  it.w = it.box.right - it.box.left
  it.y = it.box.top + it.h
}
const ledge = (it) => ({ ...it.box, bottom: it.box.top + 8, ledge: true })

// Cast at the near lip. Solid wood sounds and stands out of the
// fog. Thread passes through an illusion, leaving a hole in it.
const sound = {
  toolPoint(it,w) {
    const {left,right,top}=it.box
    if (w.hero.ground===it) return null
    return { x: Math.max(left+7,Math.min(right-7,w.hero.x+12*w.hero.dir)), y: top-1 }
  },
  touchedBy:{ bobbin(it,w,h) {
    const {x,y}=it.kind.toolPoint(it,w)
    if (it.kind===hidden || it.bears) {
      it.shown=w.time+3
      w.noise('wood',x,y)
    } else {
      it.touched={x,at:w.time, thread:true}
      w.noise('hush',x,y)
    }
    return 'operate'
  }},
}

// ---- there, and not seen

const hidden = {
  ...sound,
  layer: -1,
  start(it) {
    measure(it)
    it.seen = 1 - fogOver(it.land)
    it.wet = 0
    it.entered = null
  },
  box: ledge,
  step(it, w, dt) {
    const h = w.hero
    // The lamp on the pier shows them, once its missing square is back.
    const shown = it.shown>w.time || it.lamp && w.found.has(it.lamp) ? 1 : 1 - fogOver(it.land)
    it.seen = toward(it.seen, shown, dt * 0.9)
    if (h.ground !== it) return
    // What she has walked on in fog she finds again.
    if (fogOver(it.land) > 0.6) {
      it.wet = Math.max(it.wet, Math.abs(h.x - (it.entered ??= h.x)))
      if (it.wet > it.w * 0.6 && !w.kept(it)) w.keep(it)
    }
  },
  paint(it, b, w, t) {
    const { left, top, right } = it.box
    const { ctx } = b
    it.art(ctx, left, top, it.seen)
    if (it.seen < 1) {
      // Its piles stand in the lake, and fog does not lie under water.
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top + surface, right - left, it.deep - surface)
      ctx.clip()
      it.art(ctx, left, top, 1)
      ctx.restore()
    }
    if (it.seen > 0.7) return
    // Right under her feet the wood is dark with wet for as long as she stands there.
    const h = w.hero
    if (h.ground === it) {
      const [a, z] = [Math.max(left, h.x - 26), Math.min(right, h.x + 26)]
      for (let x = Math.ceil(a / 4) * 4; x < z; x += 4) {
        const far = Math.abs(x - h.x) / 26
        if ((x * 7) % 11 > far * 11) b.d(far < 0.5 ? '#c9b48c' : '#6d6262', x, top, 3, 1)
      }
    }
    if (!w.kept(it)) return
    for (let x = left; x < right; x += 9) {
      const shine = (Math.floor(x / 9) + Math.floor(t * 1.5)) % 7 === 0
      b.d(shine ? '#a9cfc4' : '#5f7a80', x + (x % 5), top, 5, 1)
    }
  },
}

/** Boards from one column to another that are always there. In fog only the water shows them. */
export const hiddenBoards = ({ from, to, row = 28, piles = [], deep = 170, ...rest }) => {
  const art = timbers({ cols: to - from + 1, piles, deep, salt: from })
  return {
    kind: hidden,
    from,
    to,
    at: row,
    deep,
    art,
    h: 16,
    x: 0,
    y: 0,
    twin: (it, b) => art(b.ctx, it.box.left, it.box.top, 1),
    ...rest,
  }
}

// ---- seen, and not there

const gone = 4
const mist = {
  ...sound,
  acceptsTool:(it)=>it.seen>0.3 && !it.touched,
  layer: -1,
  start(it) {
    measure(it)
    it.seen = 0
    it.touched = null
    it.held = 0
  },
  box: (it) => (it.bears ? ledge(it) : null),
  step(it, w, dt) {
    const h = w.hero
    const on = h.ground === it
    const there = lies(it.land, w, it.x)
    it.held = on && !there ? it.held + dt : 0
    // If the fog lifts while she stands up here, it waits until she has gone, but not for ever.
    const stays = there || (on && it.held < 3)
    const solid = unmirrored(it.land)
    if (it.touched && (solid || (w.time - it.touched.at > gone &&
      (it.touched.thread || Math.abs(h.x - it.touched.x) > 96)))) it.touched = null
    it.bears = solid && (it.seen > 0.3 || on) && stays
    it.seen = toward(it.seen, stays && !it.touched ? 1 : 0, dt * (it.touched ? 3.4 : 0.9))
    if (it.bears || it.seen < 0.3) return
    const foot = h.y
    const through = !h.ride && over(it, h) && foot > it.box.top && foot < it.box.top + 26 && h.vy > 0
    if (!through || it.touched) return
    it.touched = { x: h.x, at: w.time }
    w.noise('hush', h.x, it.box.top, { volume: 0.6 })
    w.puff({
      x: h.x,
      y: it.box.top + 3,
      count: 14,
      wide: 26,
      spread: 34,
      vy: -10,
      gravity: -6,
      life: 1.1,
      size: 3,
      colors: ['#b3bfa9', '#82948c', '#566a6d'],
    })
  },
  paint(it, b, w) {
    const { left, top } = it.box
    const { ctx } = b
    if (it.posts && !it.touched) posts(it, b)
    if (it.shown>w.time && it.bears) b.d('#dff2d2',left,top-1,it.w,1)
    if (!it.touched) return it.art(ctx, left, top, it.seen)
    // From the place she touched it turns to mist to both sides.
    const reach = (w.time - it.touched.at) * 420
    const whole = it.box.right - left
    const [a, z] = [it.touched.x - reach - left, it.touched.x + reach - left]
    for (const [from, to] of [
      [-4, a],
      [z, whole + 4],
    ]) {
      if (to <= from) continue
      ctx.save()
      ctx.beginPath()
      ctx.rect(Math.round(left + from), top - 2, Math.round(to - from), surface + 6)
      ctx.clip()
      it.art(ctx, left, top, 1)
      ctx.restore()
    }
  },
}

// Two posts carry a stair, and the treads hang on the board that goes up between them.
function posts(it, b) {
  if (it.seen < 0.5) return
  for (const [u, down] of it.posts) {
    const x = Math.round(it.box.left + u)
    b.d('#11172f', x - 1, it.box.top + 8, 6, down)
    b.d('#4a4450', x, it.box.top + 8, 4, down)
    b.d('#6d6262', x, it.box.top + 8, 1, down)
  }
}

/** Boards that only fog makes. They bear her while she has no reflection. */
export const falseBoards = ({
  from,
  to,
  row = 28,
  piles = [],
  deep = surface - 1,
  posts = null,
  ...rest
}) => ({
  kind: mist,
  from,
  to,
  at: row,
  posts,
  art: timbers({ cols: to - from + 1, piles, deep, salt: from + row }),
  h: 16,
  x: 0,
  y: 0,
  twin: false,
  ...rest,
})
