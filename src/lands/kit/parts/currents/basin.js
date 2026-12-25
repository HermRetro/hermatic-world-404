import { size } from '../../tiles.js'
import { waters } from '../../paint/water.js'
import { speck } from '../../paint/raster.js'
import { span, reveal, toward } from '../machinery.js'
import { drops } from './shared.js'

const R = Math.round

const tints = {
  moss: { skin: '#b9f5c0', glint: '#5fae8a', shallow: '#2f7f6d', deep: '#163f4c' },
  rust: { skin: '#ffcc87', glint: '#c57351', shallow: '#8a4d4c', deep: '#3a2a48' },
  moon: { skin: '#eafff6', glint: '#93beff', shallow: '#5b6fa8', deep: '#262f62' },
}

// Where the basin is open, in columns of half a square, so water never lies on the rock.
function hollows(it, w) {
  const [left, right] = [it.homeX - it.w / 2, it.homeX + it.w / 2]
  const [top, bottom] = [it.homeY - it.h, it.homeY]
  const runs = []
  for (let x = left; x < right; x += size / 2) {
    for (let y = top; y < bottom; y++) {
      if (w.plane.filled(x + 4, y, y + 1)) continue
      const from = y
      while (y < bottom && !w.plane.filled(x + 4, y, y + 1)) y++
      const last = runs.find((one) => one.right === x && one.top === from && one.bottom === y)
      if (last) last.right += size / 2
      else runs.push({ left: x, right: x + size / 2, top: from, bottom: y })
    }
  }
  return runs
}

function wanted(it, w) {
  if (it.levels) {
    let best = it.low
    for (const [name, squares] of Object.entries(it.levels))
      if (w.meets(it, name)) best = Math.max(best, squares)
    return best
  }
  return w.meets(it) ? it.full : it.low
}

const basinKind = {
  always: true,
  paintsWater: true,
  start(it, w) {
    it.hollows ??= hollows(it, w)
    it.goal = wanted(it, w)
    it.deep = it.goal * size
    it.pace = it.heard = 0
  },
  pool(it) {
    if (it.deep < 5) return null
    const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
    // Like still water it lies a little below the edge it is level with.
    return { left, top: R(it.y - it.deep + 3), right, bottom: it.y }
  },
  step(it, w, dt) {
    const goal = wanted(it, w)
    if (goal !== it.goal) {
      it.goal = goal
      it.shown = false
      reveal(w, it, it.x, it.y - (it.deep + goal * size) / 2)
    }
    const rest = goal * size - it.deep
    if (rest) {
      // It swells and settles rather than starting and stopping.
      const most = Math.min(it.speed, 5 + Math.abs(rest) * 1.6)
      it.pace = toward(it.pace, Math.sign(rest) * most, it.speed * 1.5 * dt)
      const next = it.deep + it.pace * dt
      it.deep = (goal * size - next) * rest <= 0 ? goal * size : next
      stir(it, w, dt)
    } else it.pace = 0
    if (it.sets) {
      const full = it.deep >= it.full * size - 1
      if (full !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, full)
    }
  },
  paint(it, b) {
    // The wall remembers how high it has stood.
    for (const squares of it.marks) {
      const y = it.y - squares * size + 3
      for (const run of it.hollows) {
        if (run.top > y || run.bottom < y + 4) continue
        for (const [n, long] of [7, 4, 5, 2].entries()) {
          b.d(n ? '#2f7f97' : '#5fb7c6', run.left, y + n * 2, long, 1)
          b.d(n ? '#2f7f97' : '#5fb7c6', run.right - long, y + n * 2, long, 1)
        }
      }
    }
  },
  over(it, b, w, t) {
    const pool = basinKind.pool(it)
    if (!pool) return
    it.look ??= waters({ ...it.land.look?.water, ...tints[it.style] })
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    for (const run of it.hollows)
      if (run.bottom > pool.top)
        ctx.rect(
          run.left,
          Math.max(run.top, pool.top - 2),
          run.right - run.left,
          run.bottom - Math.max(run.top, pool.top - 2),
        )
    ctx.clip()
    it.look.pool(ctx, pool, t)
    ctx.restore()
  },
}

// Bubbles where it comes in, a small whirl where it runs out.
function stir(it, w, dt) {
  it.heard -= dt
  if (it.heard > 0) return
  const rising = it.pace > 0
  it.heard = 0.7
  w.noise(rising ? 'pour' : 'bubble', it.x, it.y - it.deep, { soft: true, range: 420 })
  const count = Math.max(2, R(it.w / 90))
  const x = it.x + (speck(w.ticks, 3) - 0.5) * it.w * 0.8
  if (it.deep < 6 || w.plane.filled(R(x), R(it.y - it.deep) - 2, R(it.y - it.deep))) return
  w.puff({
    x,
    y: it.y - it.deep + 3,
    vy: rising ? -26 : -10,
    wide: 14,
    spread: 12,
    count,
    gravity: 60,
    colors: drops,
  })
}

/**
 * Water that rises and falls with signals, and everything that floats with it. Its letter is
 * the middle square of its lowest row, or the one left of the middle; the squares it can fill
 * are open ones, not `~`. Marks on the wall show every height it knows.
 *
 * - `w`, `h` its size in squares; it finds the rock inside that frame by itself
 * - `when` fills it to the top while it holds; it is `low` squares deep otherwise (0 is dry)
 * - `levels` instead of `when`: depths in squares by signal, `{ tap: 3, flood: 7 }`. The deepest
 *   one that is on counts, `low` if none is
 * - `speed` pixels a second
 * - `sets` a signal that is on while it is as deep as it can be
 * - `style` the land's own water, or 'moss', 'rust' or 'moon'
 *
 * @param {any} options
 */
export function basin({ w, h, when, levels, low = 0, speed = 30, sets, style, ...more }) {
  const known = levels ? Object.values(levels) : [h]
  return {
    kind: basinKind,
    when,
    levels,
    low,
    full: Math.max(...known),
    marks: [...new Set([low, ...known])].filter((one) => one > 0),
    speed,
    sets,
    style,
    h: h * size,
    free: true,
    ...more,
    ...span(w, more),
  }
}
