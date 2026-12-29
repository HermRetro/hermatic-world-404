import { halo } from './light.js'
import { plate } from './plates.js'
import { lying } from '../../lands/burrows/look/lying.js'
import { warren, ridge, windows } from '../../lands/burrows/look/far.js'
import { arcade as nave } from '../../lands/waterworks/look/depth.js'
import { town } from '../../lands/undercroft/look/far.js'
import { gear, beaten, meshed } from '../../lands/clockwork/look/gear.js'
import { clockTower } from '../../lands/still/look/towers.js'
import { dial } from '../../lands/still/look/dial.js'
import { limb, trailing } from '../../lands/kit/behind/marks.js'
import { vault as arch } from './near/stone.js'
import { dripstone } from './limestone.js'
import { exposure } from './exposure.js'
import { blend } from './palettes.js'
import { cable, glow, rotor, smoke, spire, waterfall } from './craft.js'

const { sin, cos, PI, round } = Math

export function burrowRoots(b, p, move) {
  for (const u of [-275, -23, 107, 165, 316]) {
    const knee = 38 + sin(u) * 13
    limb(b, p.near, [
      [u - 31, -80, 21],
      [u, 7, 11],
      [u + 18, knee, 4],
      [u + 51, knee + 19, 1],
    ])
    for (let i = 0; i < 4; i++) trailing(b, u + 19 + i * 7, knee + i * 3, 8 + b.rnd() * 26, p.mid, p.far)
    move((b, t) => {
      const v = (t * 0.26 + u + 400) % 1
      if (v < 0.5) b.d(p.rim + '93', u + 50, knee + 18 + v * v * 478, 1, 2 + v * 6)
    })
  }
}

// The fields on the other side of the hollow are sewn onto a quilt.
// A string of the original warren windows wakes up along the root.
function burrows(b, p, move) {
  // The two stitched banks descend separately beyond the western lift.
  plate(b, p, lying(ridge), -1808, 175, { edge: (x) => Math.max(0, x - 248, -326 - x) ** 2 * 0.006 })
  const homes = warren()
  plate(b, p, homes, -425, 221, {
    right: 309,
    edge: (x) => Math.max(0, x - 197, -349 - x) ** 2 * 0.016,
  })
  for (const [u, v] of windows) {
    const x = u - 425,
      y = v + 215
    if (x > 187 || x < -416 || y > 183 || y < 9) continue
    move((b, t) => {
      const pulse = Math.max(0, sin(t * 0.69 - x * 0.013))
      if (!pulse) return
      b.ctx.globalAlpha = pulse
      halo(b.ctx, x, y, 20, p.light)
      b.d(p.light, x - 3, y - 3, 2, 4)
      b.ctx.globalAlpha = 1
    })
  }
  // Stove pipes poke through the earth above the windows. Their smoke
  // collects under the ceiling instead of rising through the roots.
  for (const x of [-303, -162, 34, 170]) {
    const y = round(homes.ground(x + 425) + 221)
    const h = x === 34 ? 38 : 21
    b.d(p.near, x - 6, y - h, 13, h + 8)
    b.d(p.mid, x - 5, y - h, 4, h - 2)
    b.d(p.near, x - 9, y - h - 4, 18, 6)
    b.d(p.rim + '96', x - 8, y - h - 4, 16)
    move((b, t) => smoke(b, p, x, y - h - 6, t + x * 0.07 + 45))
  }
  for (const [x, y] of [
    [-53, 162],
    [4, 167],
    [72, 158],
  ]) {
    b.disk(p.near, x, y, 13)
    b.disk(p.far, x, y, 11)
    b.disk(p.mid, x, y, 9)
    b.d(p.near, x - 14, y + 10, 29, 4)
    move((b, t) => {
      const warm = sin(t * 0.62 - x * 0.029)
      b.disk(p.rim + '93', x, y, 8)
      b.ctx.globalAlpha = (warm + 1) * 0.45
      b.disk(p.light, x, y, 8)
      halo(b.ctx, x, y, 24, p.rim)
      b.ctx.globalAlpha = 1
      b.d(p.near, x - 8, y - 1, 17, 2)
      b.d(p.near, x, y - 8, 2, 17)
    })
  }
  // The last burrow is dug into the bank above the flume.
  const x = 286,
    y = 92
  const { d, disk } = b
  disk(p.mid, x, y, 44, 41)
  d(p.mid, x - 44, y, 89, 109)
  disk(p.near, x, y, 28, 25)
  d(p.near, x - 28, y, 57, 11)
  d(p.near, x - 34, y + 11, 67, 6)
  d(p.rim + '79', x - 33, y + 11, 65)
  for (let j = 0; j < 5; j++) d(p.mid, x - 20 + j * 10, y - 12, 2, 23)
  move((b, t) => glow(b, x + 12 * sin(t * 0.48), y - 4, 25, p.light))
}

function works(b, p, move) {
  const { d, disk } = b
  // The nave starts on a full pier and ends on a full pier. Its pipe
  // supplies both wheels. Outside those piers the same water is open.
  for (const x of [-352, 355]) dripstone(b, p, move, x, x < 0 ? 68 : 83, 67, 190)
  const arches = nave({
    tones: { body: '#173950', shade: '#133047', rim: '#2b6072' },
    bay: 146,
    thick: 24,
    storeys: [165, 114],
    long: 730,
    seed: 2,
  })
  plate(b, p, arches, -304, 212, { left: -304, right: 304 })
  d(p.near, -303, 67, 606, 14)
  d(p.mid, -303, 69, 606, 5)
  d(p.far, -303, 69, 606, 2)
  for (let x = -292; x < 300; x += 73) {
    d(p.near, x - 4, 64, 9, 20)
    d(p.far, x - 3, 65, 2, 17)
  }
  for (const [i, x] of [-219, 219].entries()) {
    const dir = i ? 1 : -1
    const u = x + dir * 52
    d(p.near, u - 7, 72, 15, 52)
    d(p.mid, u - 5, 76, 7, 45)
    d(p.near, u - 11, 118, 23, 9)
    d(p.far, u - 10, 120, 21, 2)
    d(p.near, x - 5, 156, 11, 56)
    d(p.near, x - 5, 76, 10, 89)
    disk(p.mid, x, 154, 10)
    move((b, t) => {
      waterfall(b, { ...p, light: p.rim }, u - 6, 127, 193, 13, t + i + 4)
      rotor(b, p, x, 154, 43, dir * t * 0.42, 12, true)
    })
  }
  move((b, t) => {
    const u = (t * 59) % 740
    if (u > 590) return
    for (let x = 0; x < 26; x++) b.d(p.rim + (x < 19 ? '49' : '9f'), u - 300 - x, 69, 1, 2)
    for (const x of [-271, 271]) {
      const distance = u - 300 - x
      if (distance < 0 || distance >= 47) continue
      b.d(p.rim, x - 4, 74 + distance, 3, 4)
      halo(b.ctx, x, 76 + distance, 14, p.rim)
    }
  })
  for (const x of [-73, 73]) {
    d(p.near, x - 1, 71, 2, 44)
    d(p.near, x - 5, 112, 11, 13)
    d(p.rim, x - 2, 114, 5, 8)
    move((b, t) => glow(b, x, 118, 19, p.light))
  }
}

function vault(b, p, move) {
  // In the collapsed street, the windows keep their orientation even
  // when the house they belong to has come down sideways.
  // Fractures in the ceiling descend into the buried rooftops.
  for (const [x, h, w] of [
    [-264, 90, 87],
    [-82, 54, 66],
    [31, 77, 50],
    [279, 63, 104],
  ])
    dripstone(b, p, move, x, h, w)
  const street = town({
    houses: [
      [278, 9, 0.22, 90, 74],
      [402, 6, 3.6, 104, 139],
      [484, 9, 0.06, 91, 170],
      [561, 8, 1.1, 128, 82],
      [695, 0, 3.84, 122, 134],
      [827, 11, 0.22, 114, 139],
      [968, 0, 3.63, 80, 92],
    ],
    tones: [
      '#37305c',
      '#322b55',
      '#483f70',
      '#2b2549',
      '#2a2448',
      '#d28f62',
      '#3c2c55',
      '#33254a',
      '#2e2850',
    ],
    seed: 3,
    high: 8,
    down: 211,
  })
  plate(b, p, street, -620, 201)
  for (const [i, window] of street.panes.entries()) {
    const { x: u, y: v, c, s } = window
    const x = u - 620,
      y = v + 201
    if (Math.abs(x) > 418 || y > 168 || (!window.lit && i % 3)) continue
    move((b, t) => {
      const tide = sin(t * 0.54 - x * 0.013 - y * 0.015)
      const on = window.lit ? 0.62 + tide * 0.29 : Math.max(0, tide * 1.35 - 0.45)
      if (!on) return
      b.ctx.globalAlpha = on
      for (const side of [-3, 3]) {
        const a = x + side * c,
          h = y + side * s
        b.line(p.light + 'c0', a - s * 5, h + c * 5, a + s * 5, h - c * 5, 3)
      }
      halo(b.ctx, x, y, 17, p.light)
      b.ctx.globalAlpha = 1
    })
  }
}

function mines(b, p, move) {
  // Behind the operating haulway, a headframe winds a skip up from the
  // black water. Follow the rope and the reflection to see it surface.
  const { d, line } = b
  // The haulway rises through the crack between the two banks.
  dripstone(b, p, move, -242, 73, 112, 190)
  dripstone(b, p, move, 234, 53, 90, 190)
  const timber = blend(p.mid, p.near, 0.32)
  for (const side of [-1, 1]) {
    const x = 9 + side * 24
    line(timber, x, 39, x + side * 24, 210, 7)
    line(p.far, x - 2, 39, x + side * 24 - 2, 210, 2)
    line(timber, x, 82, 9 - side * 37, 157, 4)
    line(timber, x, 149, 9 - side * 44, 197, 4)
  }
  for (const v of [38, 76, 150]) {
    const length = round(28 + v * 0.13)
    d(timber, 9 - length, v, length * 2, 7)
    d(p.far, 9 - length, v, length * 2)
  }
  d(p.mid, -9, 32, 37, 42)
  d(timber, 3, 27, 12, 49)
  move((b, t) => {
    const y = 146 + 39 * sin(t * 0.65)
    rotor(b, p, 9, 48, 19, (y - 146) / 19, 8, true)
    b.d(p.near, 27, 47, 2, y - 47)
    b.d(timber, 14, y, 28, 24)
    b.d(p.far, 14, y, 28, 2)
    for (let j = 0; j < 3; j++) b.d(p.rim, 18 + j * 7, y + 5, 5, 8)
    halo(b.ctx, 27, y + 8, 20, p.rim)
    // The hoist sheds a little water as it clears the pool.
    const lift = (t * 0.65 + PI * 1.5) % (2 * PI)
    if (lift > 0.84 && lift < 2.64) {
      for (let n = 0; n < 9; n++) {
        const fall = (lift - 0.84 - n * 0.16) * 2.5
        if (fall < 0 || fall > 1) continue
        const start = 170 + 39 * cos(0.84 + n * 0.16)
        b.d(p.rim, 16 + ((n * 17) % 25), start + fall * fall * (192 - start), 1, 2 + fall * 3)
      }
    }
  })
  // A dotted echo comes back off the crystal faces. The next landing
  // restarts it at the place where the traveller touched down.
  move((b, t, landing) => {
    const x = landing ? Math.max(-318, Math.min(318, landing.x)) : -36
    const age = landing ? landing.age : t % 10
    if (age > 3.8) return
    for (let n = 0; n < 3; n++) {
      const r = 82 * (age - n * 0.34)
      if (r < 2 || r > 168) continue
      const dots = Math.ceil(r * 1.35)
      const ink = p.light + (r < 40 ? 'b5' : r < 100 ? '67' : '34')
      for (let i = 0; i < dots; i++) {
        const a = (i * PI * 2) / dots
        const q = x + r * cos(a)
        if (Math.abs(q) < 431) b.d(ink, q, 127 + sin(a) * r * 0.58, 2)
      }
    }
  })
  const nodes = [
    [-317, 117],
    [-130, 86],
    [160, 111],
    [328, 85],
  ]
  for (const [i, [x, y]] of nodes.entries()) {
    b.d(p.mid, x - 8, -70, 17, 304)
    b.d(p.far, x - 7, -70, 3, 304)
    b.d(p.near, x - 14, -72, 29, 7)
    b.d(p.far, x - 12, -72, 25, 2)
    if (i) cable(b, p.mid, nodes[i - 1][0], -66, x, -66, 28)
    for (let n = 0; n < 7; n++) b.d(p.near, x - 9, n * 38, 20, 4)
    // The first pylon sits behind the cart. Keep its west face bare.
    for (let n = i === 0 ? 1 : -2; n <= 2; n++)
      spire(b, p, x + n * 16, 202, 14, (i === 2 ? 88 : 55) * (0.62 + b.rnd() * 0.38), n * 12)
    b.d(p.mid, x - 20, y, 48, 6)
    if (!i) continue
    const [a, v] = nodes[i - 1]
    cable(b, p.near, a, v - 3, x, y - 3, 19)
    move((b, t) => {
      const u = (1 + sin(t * 0.32 + i * 3)) * 0.5
      const xx = a + (x - a) * u,
        yy = v - 3 + (y - v) * u + 76 * u * (1 - u)
      b.d(p.near, xx, yy, 1, 11)
      b.d(p.near, xx - 8, yy + 10, 17, 11)
      b.d(p.mid, xx - 6, yy + 14, 13, 4)
      glow(b, xx + 4, yy + 15, 8, p.light)
    })
  }
}

function clockwork(b, p, move) {
  const tones = { body: p.near, shade: blend(p.near, '#130e1b', 0.55), rim: p.rim }
  const large = gear({ r: 54, teeth: 28, tones })
  // The clock face is far above the working floor. Its axle and the
  // counterweights continue all the way down to the escapement.
  const x = 8,
    y = -106
  const rim = blend(p.far, p.rim, 0.37)
  // Two deep masonry bays support the rock above the clock. The toothed
  // wheels and pendulums turn in front of these recessed arches.
  const stone = { ...p, near: p.mid, mid: blend(p.mid, p.far, 0.47), rim: p.far }
  for (const [u, v] of [
    [-262, 61],
    [61, 237],
  ]) {
    const center = (v + u) / 2
    const radius = (v - u) / 2
    const spring = 59
    for (let i = u; i <= v; i++) {
      const a = (i - center) / radius
      const floor = round(spring - radius * Math.sqrt(1 - a * a))
      b.d(stone.mid, i, -324, 1, floor + 325)
    }
    arch(b, stone, center, spring, radius - 8, 23)
  }
  for (const u of [-262, 61, 237]) {
    b.d(p.mid, u - 24, -324, 48, 540)
    b.d(p.near, u - 22, -324, 42, 540)
    b.d(p.mid, u - 13, -324, 26, 540)
    b.d(p.near, u - 28, -43, 56, 19)
    b.d(p.rim, u - 26, -43, 52, 2)
  }
  b.d(p.near, -272, y - 10, 515, 23)
  b.d(p.mid, -272, y - 8, 515, 4)
  b.disk(p.near, x, y, 114)
  b.disk(rim, x, y, 109)
  b.disk(p.mid, x, y, 105)
  b.disk(p.far, x, y, 84)
  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30,
      r = i % 5 === 0 ? 85 : 94
    b.line(
      i % 5 === 0 ? p.light : rim,
      x + cos(a) * r,
      y + sin(a) * r,
      x + cos(a) * 100,
      y + sin(a) * 100,
      i % 5 === 0 ? 3 : 1,
    )
  }
  const crown = gear({ r: 76, teeth: 40, tones })
  move((b, t) => {
    const beat = beaten({ time: t }, 0.58)
    crown(b.ctx, x, y, beat)
    for (const side of [-1, 1]) {
      const a = x + side * 169
      const bottom = -118 + round(side * 81 * sin(t * 0.37))
      b.d(p.near, a - 1, -317, 3, bottom + 317)
      b.d(p.near, a - 18, bottom, 36, 71)
      b.d(p.mid, a - 15, bottom + 5, 30, 61)
      b.d(rim, a - 12, bottom + 8, 5, 55)
      b.d(p.rim, a - 15, bottom + 5, 30, 3)
    }
    const theta = (beat * PI) / 120
    const hour = theta / 12 - PI * 0.83
    b.line(p.near, x, y, x + cos(hour) * 62, y + sin(hour) * 62, 11)
    b.line(p.rim, x, y, x + cos(hour) * 61, y + sin(hour) * 61, 4)
    b.line(p.near, x, y, x + cos(theta) * 94, y + sin(theta) * 94, 7)
    b.line(p.light, x, y, x + cos(theta) * 90, y + sin(theta) * 90, 2)
    b.disk(p.near, x, y, 9)
    b.disk(p.light, x, y, 5)
  })
  const small = gear({ r: 39, teeth: 20, tones })
  const offset = meshed({ teeth: 28, phase: 0 }, 20, Math.atan2(33, 91))
  for (const x of [-262, 61]) {
    const { d, disk, line } = b
    line(p.near, x, 112, x + 91, 145, 7)
    d(p.near, x + 91, 145, 7, 76)
    disk(p.mid, x, 112, 62)
    disk(p.far, x, 112, 54)
    disk(p.mid, x, 112, 45)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      line(p.light, x + cos(a) * 49, 112 + sin(a) * 49, x + cos(a) * 53, 112 + sin(a) * 53)
    }
    move((b, t) => {
      const pose = beaten({ time: t })
      large(b.ctx, x, 112, pose)
      small(b.ctx, x + 91, 145, offset - pose)
      const a = cos((t - 0.125) * PI) * 0.36
      const u = x + sin(a) * 69,
        v = 112 + cos(a) * 69
      b.line(p.near, x, 112, u, v, 3)
      b.disk(p.near, u, v, 11)
      b.disk(p.rim, u, v, 9)
      glow(b, u, v, 12, p.light)
    })
  }
}

function still(b, p, move) {
  // The distant towers fall apart floor by floor. The clock winds
  // backwards and the skyline puts itself back together, never trapping
  // the traveller or changing the bridge underfoot.
  const face = dial(34, true)
  dripstone(b, p, move, -92, 79, 91, 190)
  dripstone(b, p, move, 317, 65, 85, 190)
  for (const x of [-225, 83]) {
    b.d(p.near, x - 4, -82, 8, 153)
    b.d(p.mid, x - 1, -82, 2, 152)
    b.line(p.near, x, 63, x - 29, 95, 3)
    b.line(p.near, x, 63, x + 29, 95, 3)
  }
  move((b, t) => {
    const phase = exposure(t)
    for (const [index, x] of [
      [0, -294],
      [1, -183],
      [2, 12],
      [3, 152],
      [5, 232],
    ]) {
      clockTower(b, index, x, 213, phase)
    }
    for (const x of [-225, 83]) {
      face(b, x, 109, phase)
      halo(b.ctx, x, 109, 46, p.light)
    }
  })
}

function root(b, p, move) {
  for (const [i, x] of [-275, -79, 181].entries()) {
    for (const s of [-1, 1]) {
      const k = i % 2 ? 1.27 : 0.88
      const points = [
        [x + s * 103, -213, 2],
        [x + s * 27, -168, 17],
        [x, -47, 34],
        [x + s * 7, 54 * k, 21],
        [x + s * 62, 112, 11],
        [x + s * 77, 172, 7],
        [x + s * 52, 214, 3],
      ]
      limb(b, p.mid, points, 4)
      limb(b, p.near, points)
      for (let j = 0; j < 7; j++)
        trailing(b, x + s * 57 + j * 3, 111 + j * 2, 22 + b.rnd() * 44, p.mid, p.far)
      move((b, t) => {
        // Sap follows the fork before the hanging seed pod brightens.
        // Each root draws from the same pulse at a different time.
        const phase = (t * 0.11 + i * 0.39 + s * 0.07 + 1) % 1
        const intensity = Math.max(0, 1 - Math.abs(phase - 0.67) * 5)
        const h = 122 + sin(t * 0.53 + i + s) * 4
        b.line(p.near, x + s * 47, 96, x + s * 43, h)
        b.disk(p.far, x + s * 43, h, 6, 8)
        glow(b, x + s * 43, h, 11 + round(13 * intensity), p.light)
        for (let j = 0; j < 6; j++) {
          const u = phase * 1.68 - j * 0.024
          if (u < 0 || u > 1) continue
          const bend = points[3]
          const a = Math.min(1, u / 0.52),
            z = Math.max(0, (u - 0.52) / 0.48)
          const px = x + (bend[0] - x) * a + (x + s * 47 - bend[0]) * z
          const py = -47 + (bend[1] + 47) * a + (96 - bend[1]) * z
          b.d(p.light + (j ? '4d' : '9c'), px - 1, py, j ? 1 : 3, 3)
        }
      })
    }
  }
}

export const below = { burrows, waterworks: works, undercroft: vault, mines, clockwork, still, root }
