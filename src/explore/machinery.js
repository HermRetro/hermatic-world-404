import { thermal } from './expansions/thermal.js'
import { brush } from '../art/brush.js'
import { hull, smooth } from '../lands/kit/behind/marks.js'
import { bucket, runner, ray } from './traversal.js'
import { halo } from './scenery/light.js'
import { blend, palette } from './scenery/palettes.js'
import { cable, rotor } from './scenery/craft.js'

const { round, sin, cos, PI } = Math
const ink = '#111428'

// Folded wings spring back as the paper catches the air. The traveller
// hangs by the same crossbar at rest, in flight and on an early release.
function glider(b, p, g, arc, t) {
  const { d, disk, line } = b
  const post = arc.x - 26
  const ground = round(arc.ground.surface(post))
  const gold = '#efad64'
  d(ink, post - 3, ground - 54, 7, 54)
  d(p.mid, post - 1, ground - 52, 3, 51)
  d(p.rim, post - 2, ground - 47, 1, 43)
  disk(ink, post, ground - 54, 5)
  disk(gold, post, ground - 54, 3)
  d(ink, post - 7, ground - 5, 15, 5)
  d(p.rim, post - 5, ground - 4, 11)
  for (let i = 0; i < 4; i++) {
    const u = (i * 0.25 + t * 0.28) % 1
    const a = arc.x + 44 + i * 14 + 26 * u,
      v = ground - 18 - i * 8 - 69 * u
    line(p.rim + '7a', a, v, a + sin(u * PI) * 5, v - 12 * sin(u * PI))
  }
  const grip = runner(g, arc)
  const returning = g.reel?.line === arc ? (t - g.reel.at) / g.reel.duration : 1
  const bank = returning > 0 && returning < 1 ? sin(returning * PI) : 0
  const x = round(grip.x),
    y = round(grip.y)
  const h = x + round(8 * grip.dir)
  // Roll into the return current, turn through a narrow front view,
  // then open out facing the launch direction again at the pin.
  const yaw = 1 - 2 * smooth(bank * 1.6)
  const tilt = sin(2 * t) * 3 - 6 * bank
  const point = [x + 56 * yaw, y - 62 + tilt]
  const wing = [x - 45 * yaw - 22 * bank, y - 75 - tilt]
  const far = [x - 12 * yaw + 22 * bank, y - 86 + tilt]
  const hinge = [x - 22 * yaw, y - 54]
  const tab = [x - 9 * yaw, y - 43]
  for (const at of [-13, 22]) {
    line(ink, x + at * yaw, y - 56, h, y - 19, 2)
    line(p.rim, x + at * yaw, y - 56, h, y - 19)
  }
  hull(b, '#82a8cd', [far, tab, point])
  hull(b, '#31538c', [hinge, tab, point])
  hull(b, '#e5e9d8', [wing, hinge, point])
  hull(b, '#94b7d5', [wing, [x - 3 * yaw, y - 60], point])
  hull(b, gold, [wing, [x - 29 * yaw - 17 * bank, y - 73 - tilt], [x - 14 * yaw, y - 55], hinge])
  line(ink, ...far, ...point)
  line('#fff3cd', ...wing, ...point)
  line(ink, ...tab, ...point)
  line(p.mid, ...hinge, ...point)
  line(ink, ...wing, ...tab)
  d(ink, h - 7, y - 21, 15, 6)
  d(gold, h - 6, y - 20, 13, 3)
  halo(b.ctx, h, y - 19, 13, gold)
}

function hoist(b, p, g, s, t) {
  const { d, disk, line } = b
  const at = s.x
  const to = s.to.x
  const high = round(s.height(0)) - 48
  const low = round(s.height(1)) - 48
  const edge = blend(p.mid, p.rim, 0.41)
  cable(b, ink, at, high, to, low, s.sag)
  cable(b, edge, at, high - 1, to, low - 1, s.sag)
  const a = round((to - at) / 4)
  for (let i = 1; i < 4; i++) {
    const x = at + i * a
    const y = round(s.height((x - at) / (to - at))) - 48
    d(ink, x - 2, y - 3, 5, 6)
    d(p.rim, x - 1, y - 2, 3, 2)
    if (p.id === 'shore')
      for (let j = 0; j < 12; j++)
        d(j % 2 ? p.mid : edge, x + j, y + 3 + sin(j * 0.3 + t) * 1.5, 1, 10 - j * 0.67)
  }
  for (const [post, y, dir] of [
    [s, high, -1],
    [s.to, low, 1],
  ]) {
    const x = post.x + dir * 14
    const base = round(post.ground.surface(x))
    d(ink, x - 4, y - 7, 9, base - y + 7)
    d(p.mid, x - 2, y, 4, base - y)
    d(edge, x - 2, y, 1, base - y)
    for (let j = 15; j < base - y; j += 24) {
      d(ink, x - 5, y + j, 11, 4)
      d(p.mid, x - 4, y + j + 1, 9, 1)
    }
    line(ink, x - 2, y + 24, post.x - 3, y, 5)
    line(p.mid, x - 2, y + 20, post.x - 1, y)
    d(ink, post.x + (dir > 0 ? -5 : -21), y - 6, 27, 7)
    d(edge, post.x + (dir > 0 ? -5 : -21), y - 6, 27)
    disk(ink, post.x, y - 5, 6)
    disk(p.mid, post.x, y - 5, 4)
    disk(p.rim, post.x, y - 5, 2)
  }
  const grip = runner(g, s)
  const x = round(grip.x)
  const y = round(s.height((x - at) / (to - at))) - 48
  const hand = round(grip.y) - 19
  const dir = grip.dir
  line(ink, x - 1, y, x + 8 * dir - 1, hand, 3)
  line(p.rim, x, y, x + 8 * dir, hand)
  disk(ink, x, y, 6)
  disk(edge, x, y, 4)
  disk(p.light, x, y, 2)
  d(ink, x + dir * 8 - 7, hand - 2, 15, 6)
  d(p.rim, x + dir * 8 - 6, hand - 1, 13, 3)
  halo(b.ctx, x + dir * 8, hand, 13, p.light)
}

function wheel(b, p, w, t) {
  const { x, y, r } = w
  const gear = p.id === 'clockwork'
  const edge = blend(p.mid, p.rim, 0.42)
  const phase = t * w.rate
  const { d, line, disk } = b
  const floor = (a) => round(w.site.floor.surface(a))
  for (const dir of [-1, 1]) {
    const toe = x + dir * 32
    line(ink, x - 3, y, toe - 3, floor(toe) - 4, 7)
    line(p.mid, x - 1, y, toe - 1, floor(toe) - 4, 2)
  }
  if (gear) rotor(b, p, x, y, r - 5, phase, 20, true)
  else {
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4 + phase
      const points = [
        [0.18, -0.04],
        [0.94, -0.18],
        [1, 0.06],
        [0.26, 0.08],
      ]
      hull(
        b,
        j % 2 ? p.mid : edge,
        points.map(([u, v]) => [x + r * (u * cos(a) - v * sin(a)), y + r * (v * cos(a) + u * sin(a))]),
      )
      line(ink, x, y, x + r * cos(a), y + r * sin(a), 2)
    }
    disk(ink, x, y, 10)
    disk(edge, x, y, 7)
    disk(p.near, x, y, 5)
    disk(p.light, x, y, 2)
  }
  for (let i = 0; i < 4; i++) {
    const tray = bucket(w, t, i)
    const u = round(tray.x),
      v = round(tray.top)
    line(ink, x - 2, y + 2, u - 2, v + 2, 4)
    line(p.mid, x - 1, y + 2, u - 1, v + 2)
    d(ink, u - 23, v, 47, 8)
    d(edge, u - 22, v + 2, 45, 3)
    for (const dir of [-1, 1]) {
      line(ink, u, v + 13, u + dir * 13, v + 5, 3)
      d(ink, u + dir * 19 - 2, v, 5, 8)
      d(p.light, u + dir * 19, v + 4)
    }
    d(p.rim, u - 23, v, 47, 2)
    disk(ink, u, v + 9, 5)
    disk(p.mid, u, v + 9, 3)
    disk(p.light, u, v + 9, 1)
  }
}

// Foam traces the launch arc between waves. A jump opens the full
// column, which breaks into spray before reaching the planks overhead.
function blowhole(b, pad, t, age) {
  const { x, radius, ground } = pad
  const { d, disk } = b
  const y = round(ground.surface(x))
  const crest = '#b6fff5'
  const water = '#389399'
  const swell = (1 + sin(t * 2.4)) / 2
  const burst = age < 0.76 ? sin(PI * (age / 0.76) ** 0.72) : 0
  const rim = round(ground.support.surface(x))
  const height = y - rim - 27
  // Light and spray escape through the same seams as the jump.
  // The wet boards are visible before the lower room comes into view.
  for (let dx = -radius; dx <= radius; dx += 7) {
    const u = x + dx
    const a = round(ground.support.surface(u))
    d('#1e4856', u - 1, a + 1, 3, 6)
    d('#6ccaca', u, a + 1, 1, 4)
    const f = (t * 0.89 + (dx + radius) * 0.05) % 1
    const spray = (1 - Math.abs(dx) / radius) * (6 + swell ** 3 * 15 + burst * 38)
    d('#a9ffecbc', u + 3 * sin(f * PI), a - round(spray * 4 * f * (1 - f)), 1, 2)
  }
  halo(b.ctx, x, y - 7, 42, water)
  for (let dx = -radius; dx <= radius; dx++) {
    const z = round(ground.surface(x + dx))
    const depth = round(14 * (1 - (dx / radius) ** 2))
    d(ink, x + dx, z, 1, depth + 3)
    d('#215769', x + dx, z, 1, depth)
    d(water, x + dx, z, 1, 3 + round(sin(dx * 0.4 + t * 5)))
    d(crest, x + dx, z, 1, 2)
  }
  for (let i = -5; i <= 5; i++) {
    const u = i / 5
    const v = 0.5 + 0.5 * sin(i * 71 + t * 8)
    const h = round(
      (9 + 18 * swell ** 3 + burst * (height - 32)) * (1 - 0.64 * u * u) * (0.78 + 0.22 * v),
    )
    const a = x + round(i * (2 + burst))
    d('#62e2da69', a - 2, y - h, 5, h)
    d('#b7ffefac', a, y - h, 1, h * 0.62)
    disk(crest, a, y - h, i % 2 ? 1 : 2)
    const arc = (t * 0.85 + (i + 5) * 0.38) % 1
    d(crest, a + 21 * u * arc, y - 4 * arc * (1 - arc) * (h + 15), 2, 2)
  }
}

function spring(b, p, g, site, t) {
  const { x, kind, radius } = site.spring
  const { d, disk, line } = b
  const base = (u) => round(site.spring.ground.surface(x + u))
  const cap = kind === 'cap'
  const leaf = kind === 'leaf'
  const deep = blend(p.mid, cap ? '#ad6051' : '#3e9c71', 0.59)
  const light = blend(deep, p.light, 0.52)
  const age = g.bounce?.pad === site.spring && !g.reduced ? g.time - g.bounce.at : 9
  if (site.spring.landing) return thermal(b, p, site.spring, t, age)
  if (kind === 'blowhole') return blowhole(b, site.spring, t, age)
  const rebound = age < 0.74 ? sin(age * 19) * (1 - age / 0.74) : 0
  for (let i = -radius; i <= radius; i++) {
    const f = 1 - (i / radius) ** 2
    const v = base(i)
    const h = 4 + round(f * (cap ? 16 : 8))
    d(ink, x + i, v + 1, 1, h + 4)
    d(deep, x + i, v, 1, h)
    if (cap && i % 6 === 0) d(p.near, x + i, v + 5, 1, h - 5)
    d(light, x + i, v, 1, 5)
    d(p.light, x + i, v, 1, 2)
  }
  for (const dir of [-1, 1]) {
    const u = x + dir * radius,
      v = base(dir * radius)
    for (let k = 0; k < 3; k++) {
      const a = u + dir * k * 6
      const f = base(a - x)
      const h = 9 + round(9 * (1 - k / 3) + rebound * 7 + sin(t * 2.7 + k * 2))
      if (cap) {
        d(ink, a - 1, f - h, 4, h)
        d(light, a, f - h, 2, h)
        disk(p.near, a, f - h, 7, 5)
        disk(deep, a, f - h - 1, 6, 4)
        d(p.light, a - 3, f - h - 3, 2, 2)
      } else {
        const end = a + dir * (leaf ? 14 : 9)
        hull(b, deep, [
          [a - 2, f],
          [a + dir * 4, f - h + 2],
          [end, f - h - 4],
          [a + 3, f],
        ])
        line(light, a, f, end, f - h - 4)
      }
    }
    halo(b.ctx, u, v - 3, 16, p.light)
  }
  // Rising spores indicate the direction of the spring from both sides.
  for (let i = 0; i < 12; i++) {
    const f = (t * 0.61 + i / 12) % 1
    const dx = round(24 * sin(11 * i + t) * (1 - f * 0.53))
    d(p.light + (f > 0.67 ? '62' : 'b8'), x + dx, base(dx) - f * 51, 1, 1 + 3 * (1 - f))
  }
  if (age < 0.76)
    for (let i = 0; i < 13; i++) {
      const u = x + sin(i * 21) * (18 + age * 51)
      const v = base(0) - age * (53 + i * 12) * (1 - age * 0.46)
      d(p.light + (age > 0.42 ? '6e' : 'cf'), u, v, 2, 2)
    }
}

// The distant shoal swims edge-on. These six turn broadside into
// the updraft, showing the bright weight-bearing ridge along the back.
function skyRay(b, p, w) {
  const { d, line, disk } = b
  const x = round(w.x),
    y = round(w.top)
  const t = w.time * 1.58 + w.index * 2.58
  const edge = blend(p.light, p.rim, 0.6)
  const blue = blend(p.mid, '#4b83ae', 0.53)
  const face = blend(blue, p.rim, 0.33)
  const shade = blend(p.near, ink, 0.51)
  const pt = (a, v) => [x + a, y + v]
  let prev = pt(30, 7)
  for (let i = 1; i <= 38; i++) {
    const u = i / 38
    const next = pt(30 + i, 7 + u * 20 + 7 * u * sin(t - u * 4))
    line(shade, ...prev, ...next, i < 9 ? 3 : 1)
    prev = next
  }
  // The far fin turns over first, then the nearer wing catches the air.
  // Both hinge under the level ridge, clear of the rider's feet.
  function wing(phase, far) {
    const front = [],
      back = [],
      crease = []
    for (let n = 0; n <= 18; n++) {
      const u = n / 18
      const v = 9 + u * (23 + 14 * sin(phase - u * 1.8))
      const a = -18 + u * 16 + 37 * u * u
      const z = 32 + 3 * u - 13 * sin(u * PI)
      front.push(pt(a, v))
      back.push(pt(z, v))
      crease.push(pt(a + (z - a) * 0.26, v))
    }
    hull(b, far ? shade : blue, [...front, ...back.reverse()])
    hull(b, far ? blue : face, [...front, ...crease.reverse()])
    if (!far) for (let i = 1; i < front.length; i++) line(p.rim, ...front[i - 1], ...front[i])
  }
  wing(t + PI, true)
  // A pair of rolled feeding fins, a pale underside and the same
  // diamond markings as the larger rays out in the valley.
  const curl = round(sin(t) * 3)
  hull(b, shade, [pt(-37, 4), pt(-54, 6), pt(-59, 10 + curl), pt(-52, 9 + curl), pt(-35, 12)])
  hull(b, shade, [pt(-49, 0), pt(49, 0), pt(48, 4), pt(7, 16), pt(-23, 21), pt(-40, 16), pt(-49, 9)])
  hull(b, blue, [pt(-48, 1), pt(48, 1), pt(46, 4), pt(0, 15), pt(-28, 17), pt(-46, 10)])
  hull(b, edge, [pt(-43, 12), pt(-21, 15), pt(20, 10), pt(-18, 20), pt(-32, 18)])
  hull(b, face, [pt(-32, 12), pt(-53, 14), pt(-57, 17 - curl), pt(-49, 18 - curl), pt(-30, 16)])
  wing(t, false)
  for (let i = 0; i < 3; i++) {
    const v = 7 + sin(i) * 2
    disk(p.rim, x + i * 10 - 10, y + v, i === 1 ? 2.5 : 1.6)
    d(edge, x + i * 10 - 10, y + v)
  }
  d(edge, x - 49, y, 99, 2)
  d(p.near, x - 49, y + 2, 99)
  disk(shade, x - 34, y + 8, 4)
  if (Math.abs(sin(t * 0.53)) > 0.075) {
    disk(p.light, x - 35, y + 7, 2)
    d(shade, x - 36, y + 7, 2, 2)
  } else d(blue, x - 38, y + 9, 9, 3)
  for (let i = 0; i < 3; i++) line(shade, x - 28 + i * 3, y + 10, x - 26 + i * 3, y + 12)
}

export function machinery(ctx, g, ox, oy, W, t) {
  ctx.save()
  ctx.translate(-ox, -oy)
  const b = brush(ctx)
  for (const s of g.site.path.sites) {
    if (s.left > ox + W || s.right < ox) continue
    const p = palette(s, g.night)
    if (s.cable && s.cable.x - 55 < ox + W && s.cable.to.x + 165 > ox) {
      const draw = s.cable.paper ? glider : hoist
      draw(b, p, g, s.cable, t)
    }
    if (s.school)
      for (const [i, spot] of s.school.entries())
        if (spot.x + 72 > ox && spot.x - 72 < ox + W) skyRay(b, p, ray(s, g.rotation, i))
    if (s.wheel && s.wheel.x - 95 < ox + W && s.wheel.x + 95 > ox) wheel(b, p, s.wheel, g.rotation)
    if (s.spring && s.spring.x - 65 < ox + W && s.spring.x + 65 > ox) spring(b, p, g, s, t)
  }
  ctx.restore()
}
