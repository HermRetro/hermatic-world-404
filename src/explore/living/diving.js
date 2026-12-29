import { box, contour } from '@hermretro/hermatic-engine/physics/collision'
import { dive } from '../journeys/river.js'
import { brush } from '../../art/brush.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

export const keys = ['lamp-nursery', 'divers-sill', 'air-chest']
const [nursery] = keys
const { round, sin, cos } = Math
const bed = 293
// The inverted bronze cups trap air at two different heights. Distances
// are measured from the Bell House sill. The pillars continue down past
// each waterline. Swimming under their skirts is the only connection.
const cups = [
  { a: 72, z: 274, roof: 41, lip: 137 },
  { a: 341, z: 505, roof: 49, lip: 110 },
  { a: 590, z: 710, roof: 0, lip: 2 },
]
const pillars = [
  [48, 72, bed],
  [274, 341, 196],
  [505, 590, 153],
  [710, 734, bed],
]
const shelves = [
  { a: 72, z: 190, y: 134, plate: 131, key: keys[1] },
  { a: 405, z: 505, y: 107, plate: 455, key: keys[2] },
]

export function build(districts) {
  const site = districts.get('drowned')
  const hall = site.buildings.find((q) => q.id === 'tide')
  const x = hall.left
  const y = site.floor.surface(x)
  const shaft = cups[2]
  // This is a slatted stretch of the existing road. Down releases only
  // this walk, exactly as it does at the fishing jetty on the Root River.
  site.floor.pool = { left: x + shaft.a, right: x + shaft.z }
  site.nursery = { x, y, water: cups.map((q) => ({ top: y + q.lip })) }
  // Keep the solid skirts available to replay checkpoints without
  // offering a saved landing on the underside of an air bell.
  const skirts = [...pillars, ...cups.filter((c) => c.roof).map((c) => [c.a, c.z, c.roof])]
  site.nursery.walls = skirts.map(([a, z, h]) =>
    box(x + a, y, x + z, y + h, { id: 'bell-arch-' + a, site, surface: () => y }),
  )
  site.path.geometry.push(...site.nursery.walls)
  site.platforms ??= []
  site.nursery.dry = shelves.map(({ a, z, y: v, key }) => {
    const dry = contour(
      [
        [x + a, y + v],
        [x + z, y + v],
      ],
      {
        id: key,
        site,
        trail: 'The Lamp Nursery',
        support: site.floor,
        below: true,
        pool: { left: x + a, right: x + z },
      },
    )
    site.platforms.push(dry)
    site.path.geometry.push(dry)
    return dry
  })
}

export function hint(g) {
  const h = g.hero
  if (g.site.nursery && h.ground === g.site.floor && dive(h.ground, h.x))
    return { key: 'S', name: 'Sounding Well', up: false }
  if (g.site.nursery?.dry.includes(h.ground) && dive(h.ground, h.x))
    return { key: 'S', name: 'Dive', up: false }
}

function within(g) {
  const q = g.site.nursery
  if (!q || g.room || g.hollow || g.under || g.trip || g.hero.y <= q.y) return
  const x = g.hero.x - q.x
  if (x >= cups[0].a && x <= cups[2].z) return q
}
export function water(g) {
  const q = within(g)
  if (!q) return
  const x = g.hero.x - q.x
  // Changing columns is possible only beneath *both* surfaces.
  const w = q.water[x < cups[0].z ? 0 : x < cups[1].z ? 1 : 2]
  if (g.hero.y >= w.top) return w
}
export function swim(g) {
  const q = within(g)
  if (!q) return
  const h = g.hero
  const low = q.y + bed - 3
  if (h.y > low) {
    h.y = h.lastFloor = low
    h.vy = 0
  }
}
export function update(g) {
  const q = g.site.nursery
  if (!q || g.finds.has(nursery)) return
  const shelf = shelves[q.dry.indexOf(g.hero.ground)]
  if (!shelf || g.finds.has(shelf.key) || Math.abs(g.hero.x - q.x - shelf.plate) > 18) return
  g.finds.add(shelf.key)
  g.foundAt[shelf.key] = g.time
  if (shelves.every(({ key }) => g.finds.has(key))) {
    g.finds.add(nursery)
    g.foundAt[nursery] = g.time
  }
}

const ink = '#101327',
  stone = '#203147',
  patina = '#3d6370',
  bronze = '#906252'
const rail = '#99e6cf',
  gold = '#ffc979'
// Cast ribs in the old diving bells. The hollows under them are dry,
// their mouths open directly onto the darker water below.
function airBell(b, { a, z, roof, lip }) {
  const { d, disk } = b
  const mid = (a + z) / 2
  for (let x = a; x < z; x++) {
    const edge = Math.abs((x - mid) / (mid - a))
    const upper = round(roof + edge ** 4 * 14)
    d(ink, x, 6, 1, upper - 6)
    d('#563e45', x, upper - 4, 1, 3)
    d(bronze, x, upper - 4, 1)
    d('#251e32', x, upper, 1, lip - upper)
    d('#33293b', x, upper + 4, 1, lip - upper - 4)
    if ((x - a) % 27 < 3) d('#211e32', x, upper, 1, lip - upper)
  }
  for (const x of [a + 16, z - 16]) {
    d(ink, x - 4, roof + 9, 9, lip - roof)
    d('#634048', x - 2, roof + 9, 4, lip - roof)
    d(bronze, x - 2, roof + 9, 1, lip - roof)
  }
  const x = a === 72 ? 228 : 375,
    y = (roof + lip) / 2 + 2
  for (const [r, c] of [
    [20, ink],
    [18, bronze],
    [16, ink],
    [14, '#225268'],
  ])
    disk(c, x, y, r)
  for (let i = -2; i <= 2; i++) d('#56878c', x - 10 + i * 2, y - i * 3, 12)
  d(ink, x - 1, y - 14, 3, 29)
  d(ink, x - 14, y - 1, 29, 3)
  d('#83ccbc', a, lip, z - a, 1)
  d('#397788', a, lip + 1, z - a, 2)
}
function masonry() {
  const cut = woodcut(740, 322, 481)
  const { d, disk, line, between, rock, rnd } = cut.b
  for (let v = 1; v < bed; v++) {
    d(blend('#206277', '#131c36', v / bed), 72, v, 638)
    for (let n = 0; n < 3; n++) d('#8ffcd513', 600 + 40 * n - v * 0.24, v, 6 + v * 0.07)
  }
  // A row of drowned intake arches behind the two surviving caissons.
  for (let x = 87; x < 707; x += 99) {
    disk('#16354a', x, 215, 39, 55)
    disk('#142a41', x, 218, 32, 50)
    d('#142a41', x - 32, 218, 65, 75)
    for (let i = -24; i < 32; i += 12) d('#141e37', x + i, 192, 3, 101)
    d('#244256', x - 35, 211, 70, 2)
  }
  for (const [a, z, h] of pillars) {
    d(ink, a, 7, z - a, h - 7)
    for (const x of [a + 1, z - 13]) {
      for (let i = h - 21; i > 7; i -= 16) {
        d(stone, x, i, 12, 15)
        d('#314358', x + 2, i, 2, 14)
      }
    }
    // The piers key into the underside of the promenade.
    d('#172339', a, 7, z - a, 12)
    d('#28425a', a, 17, z - a)
    if (h === bed) continue
    d(stone, a, h - 16, z - a, 12)
    d(ink, a, h - 13, z - a, 2)
    d(patina, a, h - 5, z - a)
    for (let x = a + 4; x < z - 2; x += 11) d(patina, x, h - 9, 2, 2)
  }
  for (let i = 0; i < 2; i++) airBell(cut.b, cups[i])
  for (const { a, z, y, plate } of shelves) {
    const base = plate < 200 ? a : z
    line(ink, base, y + 46, plate, y + 6, 6)
    line(patina, base, y + 46, plate, y + 6)
    d(ink, a, y, z - a, 10)
    d(bronze, a, y + 2, z - a, 4)
    d(gold, a, y, z - a, 2)
    for (let x = a + 5; x < z; x += 12) d(ink, x, y + 2, 2, 4)
    // Feed pipe to a squat glass incubator, deep below each valve.
    d(ink, plate - 4, y + 8, 9, bed - y - 8)
    d('#67454c', plate - 2, y + 8, 5, bed - y - 8)
    d(bronze, plate - 2, y + 8, 1, bed - y - 8)
    for (let j = y + 27; j < bed; j += 28) d(ink, plate - 5, j, 11, 4)
  }
  for (let i = 0; i < 72; i++) {
    const x = round(between(77, 706))
    const h = between(4, 38)
    for (let v = 0; v < h; v++) {
      const k = x + 2 * sin(i + v * 0.19)
      d('#235566', k, bed - v, 2)
      if (v % 8 === 0) line('#317173', k, bed - v, k + 3 * cos(i + v), bed - v - 4, 2)
    }
  }
  d(ink, 48, bed, 686, 10)
  for (let i = 0; i < 108; i++) {
    const x = between(73, 709)
    rock(x, bed + 1, between(3, 12), between(3, 12), [ink, '#1c2b40', '#284357', '#356170'])
    if (rnd() < 0.3) d('#6c9f99', x, bed - 5, 2)
  }
  for (let x = 590; x < 710; x += 12) {
    d(ink, x, 0, 11, 8)
    d('#477789', x, 2, 11, 2)
    d(rail, x, 0, 11, 2)
  }
  for (const x of [591, 703]) {
    d(ink, x, -9, 6, 18)
    d(bronze, x + 2, -8, 3, 12)
    d(gold, x, -9, 6, 2)
  }
  // The two pipes can be traced over the lintel and into a gauge on
  // the opposite side. Each plate press moves one needle in BOTH rooms.
  for (const [x, z, v, y] of [
    [109, 439, 23, 70],
    [149, 471, 31, 66],
  ]) {
    function pipe(col, off, size) {
      d(col, x + off, v + off, z - x + size, size)
      d(col, x + off, v + off, size, y - v)
      d(col, z + off, v + off, size, y - v)
    }
    pipe(ink, -3, 7)
    pipe('#6d4749', -1, 3)
    pipe(bronze, -1, 1)
    for (let k = x + 24; k < z; k += 54) {
      d(ink, k - 1, v - 3, 5, 7)
      d(patina, k, v - 3, 2, 7)
    }
  }
  // Below the older, taller bell a line of kelp records the previous tide.
  for (let i = 0; i < 10; i++) {
    const x = 235 + 3 * i
    const h = between(5, 31)
    for (let v = 0; v < h; v++) d('#305059', x + 2 * sin(v * 0.27), cups[0].lip + 3 + v, 2)
  }
  return cut.finish()
}
function pressure(b, g, x, y, slot) {
  const { d, disk, line } = b
  const id = shelves[slot].key
  const on = g.finds.has(id)
  const u = on ? Math.min(1, g.reduced ? 1 : (g.time - (g.foundAt[id] ?? -10)) * 1.4) : 0
  const wash = on ? rail : '#96705a'
  disk(ink, x, y, 13)
  disk(bronze, x, y, 11)
  disk(ink, x, y, 10)
  for (let k = -5; k <= 5; k++) d(wash, x + 8 * sin(k * 0.3), y - 8 * cos(k * 0.3), 1, 2)
  const angle = 2.3 * u - 1.15
  line(on ? rail : gold, x, y, x + sin(angle) * 7, y - cos(angle) * 7)
  disk(wash, x, y, 2)
  if (on) {
    halo(b.ctx, x, y, 26, rail)
    // The paired valves exhale briefly as pressure equalises.
    if (u < 1) for (let i = 0; i < 7; i++) d(rail, x + 5 * cos(i + u * 4), y - 12 - u * (i + 4), 2)
  }
}
function incubator(b, g, { plate: x, y, key }, t) {
  const { d, disk, ctx } = b
  const on = g.finds.has(key),
    glow = on ? rail : gold
  pressure(b, g, x < 200 ? 109 : 439, x < 200 ? 70 : 66, 0)
  pressure(b, g, x < 200 ? 149 : 471, x < 200 ? 70 : 66, 1)
  d(ink, x - 19, y - (on ? 1 : 5), 38, 7)
  d(glow, x - 17, y - (on ? 0 : 4), 34, 3)
  for (let j = 0; j < 2; j++) {
    const k = x - 7 + j * 14
    disk(ink, k, y + 13, 6)
    const lit = g.finds.has(shelves[j].key)
    disk(lit ? rail : bronze, k, y + 13, 3)
    if (lit) halo(ctx, k, y + 13, 15, rail)
  }
  if (on) {
    halo(ctx, x, 244, 58, rail)
    const u = (t * 48) % (235 - y)
    d(rail, x - 1, y + u, 2, 9)
  } else halo(ctx, x, y, 30, gold)
  const color = on ? '#285867' : '#202d44'
  disk(ink, x, 257, 22, 26)
  d(ink, x - 22, 257, 45, 31)
  disk(color, x, 258, 19, 24)
  d(color, x - 19, 258, 39, 24)
  for (let j = -1; j <= 1; j++) {
    const v = 262 + sin(t * 2 + j) * 3 + 7 * Math.abs(j)
    disk(on ? rail : '#39576a', x + 9 * j, v, 4)
    disk(on ? '#fff6c6' : '#527388', x + 9 * j - 1, v - 1, 1)
  }
  d(patina, x - 16, 251, 2, 24)
  for (const v of [278, 286]) {
    d(ink, x - 24, v, 49, 8)
    d(on ? rail : patina, x - 22, v + 1, 45, 2)
  }
}
function brood(b, t) {
  for (let i = 0; i < 7; i++) {
    const x = 361 + 258 * sin(t * 0.1 + i * 0.89)
    const y = 236 + 14 * sin(t * 0.75 + 4 * i)
    const u = t * 2 + i
    const w = 7 + sin(u) * 1.5
    halo(b.ctx, x, y, 22, rail)
    for (let j = -1; j <= 1; j++)
      for (let v = 0; v < 12; v++) b.d('#88beba', x + j * 3 + sin(u + v * 0.32) * 1.5, y + v)
    b.disk('#458899', x, y - 3, w, 5 - sin(u))
    b.disk(rail, x, y, w, 1)
    b.disk('#feffdd', x, y - 5, 2)
  }
}
let stamp
export function draw(ctx, g, site, ox, oy, W, t) {
  const q = site.nursery
  if (!q || ox + W < q.x + 42 || ox > q.x + 741 || oy + ctx.canvas.height < q.y - 10 || oy > q.y + 322)
    return
  ctx.save()
  ctx.translate(round(q.x - ox), round(q.y - oy))
  ctx.drawImage((stamp ??= masonry()), 0, 0)
  const b = brush(ctx)
  if (g.reduced) t = 0
  for (const shelf of shelves) incubator(b, g, shelf, t)
  if (g.finds.has(nursery)) brood(b, t)
  for (const { a, z, lip } of cups) {
    for (let i = 0; i < 15; i++) {
      const x = a + 13 + (z - a - 27) * (0.5 + 0.46 * cos(i * 5) + 0.04 * sin(t + i))
      const y = bed - 15 - ((t * 22 + 83 * i) % (bed - 20 - lip))
      if (i % 4 === 0) b.disk('#5498a2', x, y, 1.5)
      b.d('#9edccd', x, y - 1)
      b.d('#aff1d57e', x, lip + 3 + cos(t * 3 + i), 7)
    }
  }
  ctx.restore()
}
