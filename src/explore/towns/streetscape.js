import { workings } from '../expansions/workings.js'
import { grove, limb } from '../expansions/orchard.js'
import { formation, keepsake } from '../expansions/paths.js'
import { lineOf, wheel, lamp, bag, note, flowers, kiteFlag } from '../life/craft.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'

const { round, abs, sin } = Math

function trestle(b, c, w, x, base) {
  const { d, line, disk } = b
  const y = round(w.surface(x)),
    h = base - y,
    skin = w.skin
  const iron = skin === 'iron' || skin === 'brass' || skin === 'stone'
  const face = iron ? c.iron : c.shade,
    trim = iron ? c.steel : c.wood
  const radius = skin === 'stone' ? 14 : skin === 'cap' ? 12 : iron ? 6 : 5
  if (skin === 'root') {
    let last = x
    for (let i = 0; i < h; i++) {
      const u = x + round(10 * sin(i * 0.035) * sin((i / h) * Math.PI))
      const r = round(6 + 4 * (i / h) + 6 * (i / h) ** 8)
      d(c.ink, u - r, y + i, 2 * r + 1)
      d(c.shade, u - r + 2, y + i, 2 * r - 4)
      d(c.wood, u - r + 3, y + i, 2)
      if (i % 7 < 4) d(c.dark, u + 2, y + i, 3)
      if (i > 1 && i === round(h * 0.4)) {
        const tip = x < (w.left + w.right) / 2 ? 30 : -30
        line(c.ink, last, y + i, last + tip, y + 7, 9)
        line(c.shade, last, y + i, last + tip, y + 7, 5)
      }
      last = u
    }
    return
  }
  if (skin === 'cap') {
    for (let i = 0; i < h; i++) {
      const r = round(6 + 11 * (1 - i / h) ** 5 + 6 * (i / h) ** 6)
      d(c.ink, x - r - 2, y + i, 2 * r + 4)
      d(c.shade, x - r, y + i, 2 * r)
      d(c.grain, x - r, y + i, 2)
    }
    disk(c.grain, x, y + 21, 12, 5)
    return
  }
  d(c.ink, x - radius - 2, y, 2 * radius + 5, h)
  d(face, x - radius, y, 2 * radius + 1, h)
  d(trim, x - radius + 1, y, 2, h)
  for (const sign of [-1, 1]) {
    const end = Math.min(w.right, Math.max(w.left, x + sign * Math.min(38, h * 0.61)))
    line(c.ink, x, y + Math.min(h - 2, 45), end, w.surface(end) + 5, 6)
    line(face, x, y + Math.min(h - 2, 45), end, w.surface(end) + 5, 3)
  }
  if (iron)
    for (let i = 22; i < h; i += 30) {
      d(c.ink, x - radius - 2, y + i, 2 * radius + 4, 5)
      d(trim, x - radius - 2, y + i, 2 * radius + 4)
    }
  if (skin === 'brass' && h > 49) wheel(b, c, x, y + 26, 18)
  if (h > 38) {
    d(c.ink, x - radius - 3, base - 8, 2 * radius + 7, 8)
    d(face, x - radius - 2, base - 6, 2 * radius + 5, 6)
    d(trim, x - radius - 1, base - 6, radius + 1)
  }
}

export function decking(b, c, w, s, t) {
  if (s.id === 'canopy' && w.skin === 'root') return limb(b, c, w)
  if (formation(b, c, w, t)) return
  const { d, disk, line } = b
  const { left: a, right: z, skin } = w
  const length = z - a
  const depth = w.fascia ?? Infinity
  const natural = skin === 'cap' || skin === 'root'
  const metal = skin === 'iron' || skin === 'stone' || skin === 'brass'
  const cord = skin === 'rope' || skin === 'silk'
  const paper = skin === 'paper'
  const cloth = skin === 'cloth' || skin === 'linen'
  const col = natural ? c.pine : metal ? c.iron : skin === 'hay' ? c.grain : paper ? c.steel : c.wood
  if (!cord && !paper && skin !== 'hull') {
    const n = Math.max(1, round(length / (skin === 'cap' ? 110 : 137)))
    for (let i = 0; i < n; i++) {
      const x = round(a + (length * (i + 0.5)) / n)
      const base = w.bearing(x)
      if (s.town.houses.some((p) => x > p.x - 85 && x < p.x + 85 && p.street === w)) continue
      if (s.stops.some((v) => abs(v.x - x) < 33)) continue
      trestle(b, c, w, x, base)
    }
  }
  if (cord || skin === 'hull') {
    for (const x of [a + 3, z - 3]) {
      const y = round(w.surface(x))
      // Haul a boat by both ends. The short cross-arms cantilever
      // inwards over the gunwales, keeping the walk below open.
      const side = x === a + 3 ? 1 : -1
      const mast = x + side * 4,
        base = s.id === 'canopy' ? y + 9 : w.bearing(mast)
      d(c.ink, mast - 3, y - 40, 7, base - y + 40)
      d(c.shade, mast - 1, y - 39, 3, base - y + 39)
      d(c.wood, mast - 1, y - 36, 1, base - y + 36)
      if (skin === 'hull') {
        const hook = mast + side * 23
        line(c.ink, mast - 2, y - 38, hook - 2, y - 61, 5)
        line(c.wood, mast, y - 36, hook, y - 59, 2)
        line(c.rope, hook, y - 59, hook, w.surface(hook))
        disk(c.ink, hook, y - 58, 4)
        disk(c.grain, hook, y - 58, 2)
      }
      d(c.ink, x - 2, y - 35, 5, 38)
      d(c.grain, x - 1, y - 34, 2, 36)
      disk(c.light, x, y - 34, 2)
    }
    for (let i = 1; i < w.points.length; i++) {
      const [x, y] = w.points[i - 1],
        [u, v] = w.points[i]
      lineOf(b, c.ink, x, y - 32, u, v - 32, 10, 2)
      lineOf(b, c.rope, x, y - 33, u, v - 33, 10)
      if (i > 1) d(c.shade, x - 1, y - 33, 3, 36)
    }
  }
  for (let x = a; x <= z; x++) {
    const i = x - a,
      f = abs((i / length) * 2 - 1),
      y = round(w.surface(x))
    const h = Math.min(
      Math.max(3, depth - 3),
      round(
        skin === 'hull'
          ? 8 + 25 * (1 - f ** 4)
          : skin === 'hay'
            ? 23 + sin(i * 7) * 2
            : paper
              ? 7 + 11 * f
              : skin === 'cap'
                ? 4 + 19 * (1 - f * f)
                : metal
                  ? 14
                  : cloth
                    ? 10 + 6 * sin(i * 0.21)
                    : cord
                      ? 6
                      : 10,
      ),
    )
    d(c.ink, x, y - 1, 1, h + 4)
    d(i % (metal ? 28 : 16) < 2 && !natural && !paper ? c.dark : col, x, y + 1, 1, h - 2)
    if ((skin === 'tile' || cloth) && h > 3) d(i % 20 < 10 ? c.red : c.grain, x, y + 4, 1, h - 2)
    if (natural && h > 5 && i % 24 < 6) d(c.sage, x, y + 3, 1, 3)
    if (skin === 'cap' && h >= 10) {
      const ribs = round(i + sin(f * 3) * 7)
      d(ribs % 9 < 2 ? c.shade : c.wood, x, y + round(h * 0.47), 1, round(h * 0.53))
      if (ribs % 17 < 4) d(c.grain, x, y + round(h * 0.47), 1, 2)
    }
    if (metal && h > 8 && i % 28 === 5) d(skin === 'brass' ? c.grain : c.steel, x, y + 4, 2, 2)
    if ((skin === 'timber' || skin === 'pier') && h >= 8 && i % 16 === 5) d(c.shade, x, y + 4, 2, 2)
    if (skin === 'hay' && depth >= 17) d(c.wood, x, y + 11, 1, i % 7 < 1 ? 6 : 2)
    if ((metal || paper) && h > 5) d(paper ? c.ice : c.steel, x, y + h - 3, 1, paper ? 2 : 1)
    if (paper && h > 5) {
      const crease = Math.abs(((i + 17) % 47) - 23) / 23
      d(c.ice, x, y + 2, 1, Math.max(1, round((h - 4) * crease)))
      d(c.cloth, x, y + 4)
    }
    d(c.rim, x, y, 1, 2)
  }
  if (paper && depth > 29)
    for (let x = a + 18; x < z; x += 24) {
      line(c.dark, x, w.surface(x) + 5, x + 10, w.surface(x + 10) + 5)
      d(c.ice, x, w.surface(x) + 22 + sin(t + x) * 5, 3, 2)
    }
  if (skin === 'hay')
    for (let x = a + 14; x < z; x += 32) d(c.shade, x, w.surface(x) + 2, 2, Math.min(20, depth - 2))
  if (cloth && depth >= 42) {
    for (let x = a + 17; x < z - 9; x += 47) {
      const y = w.surface(x) + 20
      line(c.ink, x, y - 14, x, y, 2)
      d(c.pine, x - 6, y, 13, 20 + sin(t + x) * 2)
      d(c.grain, x - 6, y + 3, 13, 2)
    }
  }
  if (skin === 'hull')
    for (let i = 0; i < 3; i++)
      lineOf(
        b,
        c.grain,
        a + 15,
        w.surface(a + 15) + 8 + i * 3,
        z - 15,
        w.surface(z - 15) + 8 + i * 3,
        8 + i * 2,
      )
}

// A courier with a habit of stealing just the blue letters. The loop
// starts on a pillar box and ends on the weather vane beside the line.
function mailGull(b, c, town, t, delivered) {
  const { d, line, disk } = b
  const time = t % 24
  const leg = time < 12 ? time : 24 - time
  const f = Math.max(0, Math.min(1, (leg - 2) / 8))
  const u = f * f * (3 - 2 * f)
  const perch = town.houses.find((p) => p.plan === 'dispatch')
  const vane = town.device
  const x = round((perch.x + 106) * (1 - u) + vane.x * u)
  const lift = sin(Math.PI * f)
  const y = round((perch.y - 54) * (1 - u) + (vane.ground.surface(vane.x) - 57) * u - 260 * lift)
  const dir = time < 12 ? 1 : -1
  const airborne = f > 0 && f < 1
  const wing = airborne ? round(11 * sin(t * 11)) : -2
  b.ctx.save()
  b.ctx.translate(x, y)
  b.ctx.scale(dir, 1)
  if (!airborne) for (const dx of [-3, 2]) d(c.grain, dx, 0, 2, 6)
  line(c.ink, -12, -4, -6, 0, 3)
  disk(c.ink, 0, -1, 10, 5)
  disk(c.cloth, 0, -1, 9, 4)
  disk(c.ink, 7, -6, 5)
  disk(c.cloth, 7, -6, 4)
  d(c.ink, 8, -8, 2, 2)
  d(c.grain, 11, -6, 6, 2)
  line(c.ink, -2, -4, -12, -6 + wing, 5)
  line(c.steel, -2, -3, -11, -5 + wing, 3)
  if (time < 12 && !delivered) {
    d(c.ink, 13, -4, 12, 9)
    d('#8bcdfa', 14, -3, 10, 7)
    line(c.iron, 14, -3, 19, 1)
    line(c.iron, 19, 1, 23, -3)
  }
  b.ctx.restore()
}

function mechanism(b, c, s, g, t) {
  const { d, disk, line } = b
  const { x, ground, gate } = s.town.device
  const y = round(ground.surface(x)),
    on = g.finds.has(gate)
  const accent = on ? c.sage : c.light
  const sign = on ? -1 : 1
  const age = g.reduced ? Infinity : g.time - g.foundAt[gate]
  const turn = Number.isFinite(age) ? age : t
  if (!on) halo(b.ctx, x, y - 22, 22 + round(sin(t * 2) * 3), c.light)
  if (s.town.extension) return workings(b, c, s, g, t, on, age)
  // The old district mechanisms share the same restored brass footing.
  for (let i = -11; i <= 11; i++) {
    const v = round(ground.surface(x + i))
    d(c.ink, x + i, v - 5, 1, 5)
    d(i % 9 ? c.wood : c.grain, x + i, v - 4, 1, 3)
  }
  switch (s.id) {
    case 'sunset-lake': {
      d(c.ink, x - 2, y - 75, 6, 75)
      d(c.wood, x, y - 74, 2, 74)
      kiteFlag(b, c, x + 2, on ? y - 73 : y - 43, t)
      line(c.rope, x - 1, y - 73, x - 6, y - 22)
      for (let i = 0; i < 3; i++) d(c.grain, x - 3, y - 68 + i * 28, 8, 3)
      disk(c.ink, x - 6, y - 22, 5)
      disk(accent, x - 6, y - 22, 3)
      break
    }
    case 'harbour': {
      d(c.ink, x - 3, y - 53, 7, 53)
      d(c.wood, x - 1, y - 52, 3, 52)
      disk(c.ink, x, y - 50, 5)
      disk(c.rope, x, y - 50, 3)
      d(c.grain, x - 5, y - 12, 11, 3)
      line(c.grain, x - 21, y - 35, x + 22, y - 35, 3)
      for (let j = 0; j < 9; j++) {
        d(accent, x + (22 - j) * sign, y - 35 - j, 2, 2 * j + 2)
        d(c.red, x + (j - 22) * sign, y - 42, 2, 15)
      }
      disk(c.ink, x, y - 34, 6)
      disk(accent, x, y - 34, 4)
      break
    }
    case 'burrows': {
      d(c.ink, x - 15, y - 20, 31, 20)
      d(c.wood, x - 12, y - 17, 25, 17)
      d(c.grain, x - 15, y - 19, 31, 4)
      for (let i = -1; i <= 1; i++) {
        d(c.shade, x + 8 * i - 3, y - 14, 2, 11)
        d(c.rope, x + 8 * i, y - 10, 2, 2)
      }
      if (on) flowers(b, c, x, y - 19, t, true)
      else {
        line(c.pine, x, y - 17, x - 4, y - 30, 3)
        disk(c.sage, x - 8, y - 29, 6, 3)
        disk(accent, x + 5, y - 36 + sin(t * 3) * 2, 3, 5)
      }
      break
    }
    case 'drowned': {
      d(c.ink, x + 13, y - 66, 6, 66)
      line(c.ink, x, y - 63, x + 14, y - 49, 4)
      d(c.ink, x - 19, y - 68, 40, 8)
      d(c.wood, x - 17, y - 66, 34, 5)
      d(c.rope, x - 1, y - 61, 3, 16)
      disk(c.ink, x, y - 45, 12)
      disk(c.grain, x, y - 45, 10)
      d(c.grain, x - 10, y - 44, 21, 8)
      d(c.cloth, x - 6, y - 50, 2, 11)
      d(c.ink, x - 15, y - 39, 31, 7)
      d(c.rope, x - 13, y - 37, 27, 4)
      disk(accent, x + sign * 3, y - 31, 3)
      line(c.rope, x, y - 30, x + sign * 5, y - 13)
      disk(c.grain, x + sign * 5, y - 13, 3)
      break
    }
    case 'clockwork':
      d(c.ink, x - 7, y - 23, 15, 23)
      wheel(b, c, x, y - 22, 22, on ? turn * 0.48 : 0)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + (on ? turn * 0.48 : 0)
        disk(c.grain, x + Math.cos(a) * 19, y - 22 + sin(a) * 19, 2)
      }
      disk(accent, x, y - 22, 6)
      disk(c.cloth, x - 1, y - 24, 2)
      break
    case 'seam':
      for (let i = 0; i < 4; i++) {
        d(c.ink, x - 14, y - 6 * i - 6, 28, 6)
        d(i % 2 ? c.iron : c.red, x - 13, y - 6 * i - 5, 26, 4)
        d(c.cloth, x - 9, y - 6 * i - 4, 22, 2)
      }
      if (on)
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++)
            line(i === 2 ? c.cloth : c.rope, x, y - 26, x + side * 21, y - 28 - 4 * i, 2)
          line(c.red, x, y - 27, x + 3, y - 17, 2)
        }
      else note(b, c, x, y - 31)
      break
    case 'amber':
      line(c.ink, x - 2, y - 57, x - 2, y - 3, 5)
      line(c.wood, x - 1, y - 56, x - 1, y - 4, 3)
      line(c.ink, x - 3, y - 23, x + 10, y - 45, 4)
      line(c.wood, x - 2, y - 23, x + 11, y - 45, 2)
      wheel(b, c, x, y - 49, 12, on ? turn * 0.09 : 0)
      d(c.rope, x - 12, y - 49, 2, on ? 16 : 31)
      disk(accent, x - 11, y - (on ? 32 : 17), 4)
      break
    case 'whispering-pines':
      for (const dx of [-10, 10, 0]) {
        const u = y - (dx ? 10 : 25)
        disk(c.ink, x + dx, u, 11)
        disk(c.wood, x + dx, u, 9)
        disk(c.grain, x + dx, u, 6)
        disk(c.shade, x + dx, u, 3)
      }
      line(c.ink, x, y - 24, x + 13 * sign, y - 44, 5)
      line(accent, x + 1, y - 23, x + 1 + 13 * sign, y - 43, 2)
      disk(c.ink, x + 13 * sign, y - 44, 5)
      disk(c.grain, x + 13 * sign, y - 44, 3)
  }
}

export function townStreets(b, c, s, g, t, ox, W) {
  const town = s.town
  if (!town) return
  if (s.id === 'canopy' && town.left + 365 < ox + W && town.left + 1395 > ox) grove(b, c, s, t)
  for (const w of town.layers) {
    if (w.left > ox + W + 54 || w.right < ox - 54 || (w.secret && !g.finds.has(w.secret))) continue
    decking(b, c, w, s, t)
  }
  if (s.id === 'harbour' && ox + W > town.left + 605 && ox < town.device.x + 35)
    mailGull(b, c, town, g.reduced ? 0 : t, g.finds.has(town.gate))
  if (abs(town.device.x - ox - W / 2) < W / 2 + 80) mechanism(b, c, s, g, t)
  for (const worker of town.people) {
    if (worker.destination) continue
    const x = worker.end + 18
    if (x < ox - 60 || x > ox + W + 60 || x > worker.ground.right - 12) continue
    const y = round(worker.ground.surface(x))
    if (worker.holds === 'crate') bag(b, c, x, y)
    if (worker.holds === 'parcel') {
      b.d(c.ink, x - 6, y - 26, 12, 26)
      note(b, c, x, y - 28)
    }
  }
  const device = town.device
  if (g.finds.has(device.gate)) {
    const w = device.bridge
    if (town.extension && !g.finds.has(town.record) && w.right > ox - 32 && w.left < ox + W + 32)
      keepsake(b, c, town, t)
    if (s.id === 'clockwork')
      for (let i = 0; i < 14; i++) {
        const x = w.left + 15 + i * 19
        const y = w.surface(x) - ((t * 10 + 27 * i) % 113)
        b.disk(i % 2 ? c.ice : c.light, x, y, 1.6)
      }
    const age = g.time - g.foundAt[device.gate]
    // One pulse travels from the machine to the nearer end, then
    // follows the real tread. Leave the landing visible through it.
    if (!g.reduced && age >= 0 && age < 1.8) {
      const left = abs(device.x - w.left) <= abs(device.x - w.right)
      const start = left ? w.left : w.right
      const end = left ? w.right : w.left
      const y = device.ground.surface(device.x) - 24
      for (let i = 0; i < 7; i++) {
        const phase = (age - i * 0.042) / 1.54
        if (phase < 0 || phase > 1) continue
        const reach = Math.min(1, phase * 2.5)
        const stride = Math.max(0, (phase - 0.4) / 0.6)
        const x = round(device.x + (start - device.x) * reach + (end - start) * stride)
        const v = y + (w.surface(start) - y - 5) * reach - 26 * sin(reach * Math.PI)
        const top = reach < 1 ? v : w.surface(x) - 5
        if (i === 0) halo(b.ctx, x, top, 24, c.light)
        b.disk(i > 2 ? c.rope : c.light, x, top, i > 2 ? 1 : 2)
      }
    }
  }
}

export function houseLantern(b, c, p, g) {
  if (!p.memory) return
  const open = g.finds.has(p.gate)
  const x = p.x + p.side * 70,
    y = p.y - 62
  b.d(c.ink, x - 2, y - 12, 5, 6)
  if (open) lamp(b, c, x, y)
  else {
    b.d(c.ink, x - 15, y - 8, 31, 18)
    b.d(blend(c.wood, c.dark, 0.32), x - 14, y - 7, 29, 14)
    b.d(c.grain, x - 14, y - 6, 29, 2)
    b.d(c.ink, x - 9, y - 1, 18, 3)
    b.d(c.light, x - 8, y - 1, 16)
  }
}
