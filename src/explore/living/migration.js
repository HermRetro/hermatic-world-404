import { brush } from '../../art/brush.js'
import { remember } from '../adventure/tools.js'
import { halo } from '../scenery/light.js'

const { abs, sin, cos, round, max, min, PI } = Math
const feed = 'work-amber-2674'
const flowers = 'work-amber-2084'
const reeds = 'work-marsh-3071'
const mirror = 'work-twilight-ruins-3189'
const spores = 'work-root-964'
const water = 'open-root-garden'
const brood = 'reed-brood'
const wax = 'lamp-wax'
export const keys = [brood, wax]

// The empty nest and skep already belong to these streets. The player
// can work either field first. The reward happens where they can see it.
export function update(g, dt) {
  const { site, hero, finds } = g
  const x = hero.x - site.left
  const onRoad = !g.room && hero.ground === site.floor
  if (onRoad && site.id === 'root' && abs(x - 2711) < 112 && finds.has(spores) && finds.has(water))
    remember(g, wax)

  const gap = abs(x - 1328)
  if (
    !onRoad ||
    site.id !== 'marsh' ||
    gap < 36 ||
    gap > 139 ||
    abs(hero.vx) > 9 ||
    !finds.has(reeds) ||
    finds.has(brood)
  ) {
    if (g.reedWatch) g.reedWatch = 0
    return
  }
  // Give the mother room. Walking straight past her shouldn't hatch the eggs.
  g.reedWatch = (g.reedWatch ?? 0) + dt
  if (g.reedWatch >= 1.4) remember(g, brood)
}

const ink = '#1a172e'
const cream = '#ffecc7'
const gold = '#ffcd61'
const russet = '#bf5840'
const moss = '#3d8076'
const mint = '#9ce4ba'
function ease(x) {
  const v = max(0, min(1, x))
  return v * v * (3 - 2 * v)
}

// Feet are the pivot, including the frames in which she bows to feed.
function finch(b, x, y, side, t, golden, air, lean, seed) {
  const { ctx, d, disk, line } = b
  const hood = golden ? russet : moss
  const coat = golden ? gold : mint
  const nod = round(8 * lean)
  const bill = -11 + nod
  ctx.save()
  ctx.translate(round(x), round(y))
  ctx.scale(side, 1)
  if (!air)
    for (const foot of [-3, 1]) {
      d(ink, foot, -5, 2, 5)
      d('#e99151', foot, -1, 4)
    }
  for (const h of [-7, -10]) {
    line(ink, -5, -7, -14, h - nod, 3)
    line(hood, -5, -6, -13, h + 1 - nod)
  }
  disk(ink, 0, -7, 8, 6)
  disk(coat, 0, -7, 7, 5)
  disk(cream, 3, -6, 4, 3)
  const head = 5 + round(2 * lean)
  disk(ink, head, bill - 1, 6, 5)
  disk(hood, head, bill - 1, 5, 4)
  d(coat, head - 2, bill - 5, 5)
  disk(cream, head + 1, bill, 3, 2)
  d(ink, head + 1, bill - 2, 2, 2)
  d(ink, head + 4, bill, 6, 3)
  d('#ef974d', head + 4, bill, 5, 2)
  if (seed) {
    d(ink, head + 8, bill + 1, 3, 5)
    d(gold, head + 8, bill + 2, 2, 3)
  }
  const tip = air ? round(-12 + sin(t * 25) * 9) : -5
  line(ink, -4, -9, -11, tip - 2, 5)
  line(hood, -4, -8, -10, tip - 1, 3)
  line(coat, -4, -8, -8, tip)
  d(cream, -7, -7, 3)
  ctx.restore()
}

function harvest(b, g, floor, t) {
  // Sol's log seat is just west of him. The returning bird picks up the
  // last crumb, then carries it back across the hill to Ori's seed heads.
  const live = g.finds.has(flowers)
  const phase = g.reduced ? 1 : (t - (g.foundAt[feed] ?? 0) + 20) % 20
  const out = ease((phase - 5) / 5)
  const home = ease((phase - 13) / 5)
  const u = out - home
  const x = 2619 - 567 * u + (live ? 3 * u * sin(t) : 0)
  const perch = floor(2610) - 18
  const stalk = floor(2052) - (live ? 45 : 15)
  // Glide between the two hayloft steps, under the upper deck and
  // over the lower one. The sheep can pass beneath the bird.
  const high = -67 + 2 * sin(5 * PI * u)
  const y = perch + (high - perch) * ease(u / 0.34) + (stalk - high) * ease((u - 0.63) / 0.37)
  const airborne = u > 0 && u < 1
  const bow = airborne ? 0 : max(0, sin(t * 5)) ** 5
  if (phase < 5) for (let j = 0; j < 3; j++) b.d(gold, 2627 + j * 4, perch - 2, 2)
  finch(
    b,
    x,
    y,
    phase < 5 || phase >= 11.8 ? 1 : -1,
    t,
    true,
    airborne,
    bow,
    airborne && (phase < 10 || live),
  )
}

function nest(b, g, floor, t) {
  const { d, disk, line } = b
  const y = floor(1328)
  const hatched = g.finds.has(brood)
  const amber = g.finds.has(feed)
  const watch = g.reduced ? 0 : ease((g.reedWatch ?? 0) / 1.4)
  const age = g.reduced ? 4 : t - (g.foundAt[brood] ?? -4)
  const phase = (age + 12) % 12
  const visit = hatched ? ease((phase - 2) / 2.1) - ease((phase - 7.6) / 2.1) : 0
  // This reed is a perch. A seed still hangs from the bill as she waits.
  const stem = 1396
  const tip = floor(stem) - 44
  line(ink, stem + 5, floor(stem + 5) - 2, stem - 1, tip, 3)
  line(moss, stem + 6, floor(stem + 5) - 3, stem, tip)
  line(moss, stem + 2, tip + 30, stem - 10, tip + 16, 2)
  disk(ink, stem, tip + 4, 4, 6)
  disk('#cb8c58', stem, tip + 3, 3, 5)
  if (hatched) {
    line(ink, 1340, y - 4, 1363, y - 10, 3)
    line('#ae7548', 1340, y - 5, 1363, y - 11, 2)
  }
  const x = stem - visit * 40
  const foot = tip + (y - tip - 10) * visit - 19 * sin(visit * PI)
  const lean = phase >= 4.1 && phase < 7.5 ? max(0, sin((phase - 4.1) * 2.1)) * visit : watch
  finch(b, x, foot, -1, t, amber, visit > 0 && visit < 1, lean, phase < 5.5 || !hatched)
  if (!hatched) {
    if (watch > 0) d(cream, 1328 + round(sin(32 * t) * watch * 2), y - 18, 2, 3)
    return
  }
  for (let j = -1; j <= 1; j++) {
    const head = ease((age - 0.26 * (j + 1)) / 0.36)
    if (!head) continue
    const u = 1328 + j * 10
    const v = y - 10 - round(head * (9 + 2 * sin(t * 4 + j) + 4 * lean))
    disk(ink, u, v, 6)
    disk(amber ? gold : mint, u, v, 5)
    disk(cream, u + 1, v + 2, 4, 2)
    d(ink, u + 1, v - 2, 2, 2)
    d(ink, u + 4, v, 4, 3)
    d('#ff9a46', u + 4, v, 4, 1)
    if (j === 1 && lean > 0.4) d('#ff9a46', u + 4, v + 2, 4, 1)
  }
}

// Between the two streets the flock passes behind Una's arches. Its
// formation rises into view over the wall and settles behind the next hill.
export function back(ctx, g, site, ox, oy, W, t) {
  if (
    site.id !== 'twilight-ruins' ||
    !g.finds.has(mirror) ||
    ox > site.left + 3640 ||
    ox + W < site.left + 2660
  )
    return
  const returning = g.night ? -1 : 1
  const phase = g.reduced ? 0.54 : ((t - (g.foundAt[mirror] ?? 0) + 3.7) % 19) / 12
  const flock = g.finds.has(feed) ? 5 : 3
  const b = brush(ctx)
  for (let i = 0; i < flock; i++) {
    const u = phase - Math.ceil(i / 2) * 0.046
    if (u < 0 || u > 1) continue
    const x = site.left - ox + 3120 + returning * (u - 0.5) * 875
    const y = 20 - oy - 227 * sin(u * PI) + (i % 2 ? -1 : 1) * i * 7
    const wing = round(6 * sin(t * 9 + i))
    for (const dir of [-1, 1]) {
      b.line('#2f2844', x, y, x + dir * 9, y - 3 - wing, 2)
      b.line('#2f2844', x + dir * 9, y - 3 - wing, x + dir * 14, y - wing)
    }
    b.disk('#2f2844', x, y, 4, 2)
    b.d(i === 0 && g.finds.has(feed) ? gold : cream, x - 1, y, 4)
  }
}

function lantern(b, x, y, r, t, lit) {
  const { ctx, disk, line } = b
  if (lit) halo(ctx, x, y, r * 4, '#b56632')
  disk(ink, x, y, r + 2, r + 4)
  disk('#794247', x, y, r, r + 2)
  if (!lit) return
  disk('#ed8e45', x, y, r - 1, r)
  disk('#ffee9d', x - 1, y + 1, r - 3, r - 1)
  for (const q of [-1, 1]) line('#c5734f', x + q * (r - 3), y - r + 1, x + q * (r - 2), y + r)
  if (sin(t) > 0) disk(cream, x - 2, y - 2, 1)
}

function hive(b, g, s, t) {
  const loft = s.walks.find((w) => w.trail === 'Seed Loft')
  const lit = g.finds.has(wax)
  const { d, line, disk } = b
  // The comb descends from the underside of Seed Loft. Keep its low
  // point above the player's head, even over the tall middle stump.
  for (const [i, x] of [2688, 2713, 2737].entries()) {
    const y = round(loft.surface(s.left + x))
    const tip = y + [83, 101, 69][i]
    line(ink, x - 2, y + 7, x - 2, tip, 5)
    line('#ad7a54', x, y + 7, x, tip)
    disk(ink, x - 1, tip - 12, 5, 6)
    disk('#995445', x - 1, tip - 11, 4, 4)
    disk('#e89c5d', x, tip - 12, 2, 3)
    const age = g.reduced ? 9 : t - (g.foundAt[wax] ?? -9)
    lantern(b, x, tip, i === 1 ? 11 : 8, t + i, lit && age > 0.24 * i)
  }
  // Bees run the open slot between Seed Loft and the stump walk. Their
  // pollen changes colour after the farm has been watered.
  const pollen = g.finds.has(water) ? '#80e5c8' : gold
  for (let i = 0; i < 3; i++) {
    const u = g.reduced ? [0, 0.53, 0.94][i] : (1 - cos(t * 0.81 + 2.1 * i)) / 2
    const x = 2711 + 335 * u
    const y = round(312 - 54 * sin(u * PI) + sin(t * 3 + i) * 5)
    const wing = round(2 * cos(24 * t + i))
    disk(ink, x, y, 5, 4)
    disk('#eb9e5a', x, y, 4, 3)
    d(ink, x - 2, y - 3, 2, 6)
    disk('#a5cfcd', x - 2, y - 5 + wing, 3, 2)
    disk('#d3f2dd', x + 2, y - 5 - wing, 2, 2)
    disk(pollen, x - 3, y + 3, 2)
  }
}

// One drawing per pitch. Keep the rest of the street quiet.
export function draw(ctx, g, site, ox, oy, W, t) {
  const here = (x, margin) => x + site.left > ox - margin && x + site.left < ox + W + margin
  const id = site.id
  if (id !== 'amber' && id !== 'root' && id !== 'marsh') return
  const b = brush(ctx)
  const floor = (x) => round(site.floor.surface(site.left + x))
  ctx.save()
  ctx.translate(site.left - ox, -oy)
  if (id === 'amber') {
    if (g.finds.has(feed) && g.activity?.kind !== 'feed' && here(2335, 310)) harvest(b, g, floor, t)
    if (g.finds.has(wax) && here(870, 145)) {
      // The beekeeper keeps a little of the cavern wax back home.
      const x = 870,
        y = floor(x)
      b.line(ink, x - 16, y - 27, x - 36, y - 48, 4)
      lantern(b, x - 34, y - 47, 6, t, true)
    }
  }
  if (id === 'marsh' && g.finds.has(reeds) && here(1328, 108)) nest(b, g, floor, t)
  if (id === 'root' && g.finds.has(spores) && here(2870, 212)) hive(b, g, site, t)
  ctx.restore()
}
