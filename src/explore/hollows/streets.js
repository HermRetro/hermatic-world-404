import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { reply, blink } from '../life/greetings.js'
import { local } from '../life/travellers.js'
import { chamber, level, order, stamps, waterLift } from './travel.js'
import { proofs } from './paths.js'
import { dark, fire, hot, blue, beacon, stamp, bell, envelope, glyph } from './marks.js'
import { cottage, migrant } from './horizon.js'
const { sin, cos, PI, round, abs } = Math
function keeper(b, g, t, key, x, outfit, id) {
  const w = level(chamber(g), key)
  const talk = g.speech?.at === x
  const actor = local(outfit, id)
  const offset = g.aside?.at === x ? g.aside.dx : 0
  const pos = x + round(offset)
  const near = g.hero.ground === w && abs(g.hero.x - x) < 64
  actor.show(
    b.ctx,
    pos,
    w.surface(pos),
    talk
      ? reply(g, 'wave')
      : { act: near ? 'idle' : 'work', n: Math.floor(t * 4 + x) % 8, blink: blink(t, x), seen: near },
    near || talk
      ? Math.sign(g.hero.x - pos) || 1
      : x === 415 || x === 933 || x === 328 || x === 1134
        ? -1
        : 1,
  )
}

function film(b, g, t) {
  const { disk, d } = b
  const on = g.finds.has('negative-print')
  for (let i = 0; i < 19; i++) {
    const x = i * 94 - 146,
      y = 228 + sin(i * 14) * 32
    d('#31233c', x - 25, y, 76, 304)
    cottage(b, x, y, 34, '#31233c', '#4e2e42', '#886454')
  }
  if (on)
    hull(b, '#ffdf9e27', [
      [306, 276],
      [1399, -219],
      [1399, 338],
    ])
  // The visible facades follow the actual roof lines, with a dark lane
  // between houses. The undeveloped negative leaves only faint outlines.
  const r = chamber(g)
  for (const key of ['foot', 'arch', 'post', 'tower']) {
    const w = level(r, key)
    const a = w.left + 6,
      z = w.right - 6
    const base = level(r, 'bed')
    for (let x = a; x <= z; x++) {
      const y = w.surface(x) + 5
      d(on ? '#473044' : '#482e463d', x, y, 1, base.surface(x) - y + 2)
      if (on && (x - a < 7 || z - x < 6 || (x - a) % 48 === 0))
        d('#31213a', x, y, 1, base.surface(x) - y)
      if (on) d('#261c31', x, y, 1, 9)
    }
    const n = Math.floor((z - a) / 44)
    for (let j = 0; j < n; j++) {
      const x = round(a + ((j + 0.5) * (z - a)) / n)
      for (let k = 0; k < 4; k++) {
        const y = round(w.surface(x)) + 26 + k * 54
        if (y + 45 > base.surface(x)) break
        d('#211a31', x - 14, y - 2, 29, 40)
        const warm = on && ((x + k * 3) % 5 < 2 || g.finds.has('missing-star'))
        const lamp = warm
          ? g.finds.has('missing-star')
            ? '#ffc67b'
            : '#db8762'
          : on
            ? '#724856'
            : '#463048'
        d(lamp, x - 10, y + 2, 21, 31)
        if (warm) {
          halo(b.ctx, x, y + 13, 32, fire)
          d('#904752', x - 9, y + 23, 6, 10)
          d('#773949', x - 9, y + 20, 7, 3)
        }
        d('#332038', x - 1, y + 1, 2, 32)
        d('#332038', x - 10, y + 13, 21, 2)
        d(on ? '#90585a' : '#57394c', x - 15, y + 35, 31, 3)
      }
    }
  }
  for (let i = 0; i < 7; i++) d('#ffe1b91c', (i * 181 + round(t * 7) * 7) % 1388, -180, 1, 621)
  // Keep the beam, tool hit and rotating reels on one compact machine.
  for (const x of [256, 284]) {
    disk(dark, x, 244, 15)
    disk('#965d56', x, 244, 12)
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 0.4 + (on ? t * 1.7 : 0)
      disk(dark, x + 8 * cos(a), 244 + 8 * sin(a), 3)
    }
    disk(fire, x, 244, 2)
  }
  d(dark, 247, 256, 50, 35)
  d('#723e4b', 250, 259, 43, 27)
  for (let i = 0; i < 5; i++) d('#3c273f', 255 + i * 5, 265, 3, 14)
  d(dark, 249, 289, 8, 10)
  d(dark, 285, 289, 8, 10)
  d(dark, 290, 267, 17, 17)
  disk(dark, 306, 277, 13)
  disk(blue, 306, 277, 10)
  disk('#427792', 306, 277, 8)
  disk(hot, 303, 273, 3)
  if (on) {
    beacon(b, 306, 277, hot, 52)
    for (let i = 0; i < 44; i++) {
      const distance = (i * 41 + 34 * t) % 782
      d(
        '#fcd79a84',
        310 + distance,
        277 - distance * (0.16 + 0.2 * sin(i)) + 4 * cos(t + i),
        1 + (i % 3),
      )
    }
  }
  for (const s of stamps) {
    if (!on) continue
    const lit = g.finds.has('letterpress') || order.indexOf(s.mark) < (g.print ?? 0)
    stamp(b, s.x, s.y, s.mark, lit, t, false)
    if (!g.finds.has(proofs[s.mark])) {
      d('#17162ecc', s.x - 16, s.y - 41, 33, 24)
      d(fire, s.x - 6, s.y - 30, 12, 2)
    }
    const miss = g.misprint
    if (miss?.plate === s.mark && g.time - miss.at < 1.35) {
      if (miss.reason === 'parcel') envelope(b, s.x, s.y - 64)
      else if (miss.reason === 'proof') {
        const missing = proofs.findIndex((k) => !g.finds.has(k))
        disk(dark, s.x, s.y - 65, 12)
        glyph(b, s.x, s.y - 65, missing, fire)
      } else disk('#ff725487', s.x, s.y - 29, 17)
    }
    if (g.finds.has('night-parcel') && proofs.every((k) => g.finds.has(k))) {
      for (let i = 0; i < 3; i++)
        disk(
          i < (g.print ?? 0) || g.finds.has('letterpress') ? hot : '#69465a',
          s.x - 10 + i * 10,
          s.y - 56,
          3,
        )
    }
  }
  if (g.finds.has('letterpress')) {
    if (!g.finds.has('printed-letter')) envelope(b, 821, 14)
    // Only one letter is collectible. Let its loose paper trail disperse.
    for (let i = 0; i < 8; i++) {
      const height = (i * 41 + t * 18) % 253
      const x = 813 + sin(0.8 * t + i * 5) * (0.4 * height + 14)
      d('#ffe7ba88', x, -12 - height, 4 + cos(3 * t + i) * 3, 2)
    }
  }
  if (g.finds.has('missing-star')) {
    for (let j = 0; j < 7; j++) beacon(b, 345 + 113 * j, 292 + 15 * sin(j), fire, 34)
  }
}
function bazaar(b, g, t) {
  const { d, disk } = b
  for (let j = 0; j < 10; j++) {
    const x = j * 231 - 100
    d('#16132f', x, -144, 59, 714)
    d('#352543', x + 5, -126, 6, 678)
    for (let i = 0; i < 5; i++) {
      const y = -109 + i * 132
      d('#211732', x + 12, y, 239, 13)
      d('#5d3851', x - 7, y, 73, 4)
      for (let k = 0; k < 5; k++)
        d(!g.night || k % 2 ? '#46314e' : '#764050', x + 84 + k * 27, y + 23, 13, 45)
    }
  }
  // The ceiling vaults frame the lanterns. The far bays are barely
  // lit while the shutters are closed.
  for (let x = -40; x < 2040; x += 231) {
    for (let i = 0; i < 3; i++) {
      const y = 23 + i * 132
      disk('#17152f', x + 88, y + 8, 90, 68)
      d('#17152f', x, y + 6, 177, 64)
      disk('#2e2341', x + 88, y + 9, 81, 60)
      d('#2e2341', x + 8, y + 8, 161, 60)
      for (let k = 0; k < 7; k++) {
        const a = x + 19 + k * 22
        const top = y - Math.sin(k * 0.523) * 34
        d('#16142c', a, top, 14, y - top + 55)
        if (g.night && (i + k) % 3 === 0) {
          d('#955052', a + 2, top + 7, 10, 19)
          d('#dc855a', a + 3, top + 8, 2, 16)
          halo(b.ctx, a + 7, top + 16, 27, '#f6865a')
        }
      }
    }
  }
  for (let j = 0; j < 3; j++) {
    const y = 82 - j * 42,
      x = 201 + j * 363
    for (let i = 0; i < 366; i++) {
      const u = y + 65 * sin((i / 366) * PI)
      d(dark, x + i, u, 1, 2)
      if (i % 61 === 30) {
        const X = x + i + sin(t * 1.2 + i) * 4
        b.line(dark, x + i, u, X, u + 24)
        disk(dark, X, u + 24, 9, 15)
        disk(g.night ? '#b34745' : '#483347', X, u + 24, 7, 12)
        if (g.night) beacon(b, X, u + 24, '#ff9348', 49)
      }
    }
  }
  for (const [x, y, w] of [
    [395, 334, 97],
    [621, 334, 76],
    [867, 171, 91],
    [1117, 386, 73],
  ]) {
    d('#251829', x - w + 12, y - 65, w * 2 - 25, 65)
    for (let i = 0; i < 8; i++) {
      const X = x - w + 21 + (i * (w * 2 - 38)) / 8
      d('#573550', X, y - 57, 11, 53)
      if (x === 395) for (let j = 0; j < 4; j++) d('#c98859', X + 3, y - 52 + 13 * j, 5, 3)
      else if (x === 867) {
        const jar = i % 2 ? '#576b94' : '#43939a'
        disk(jar, X + 5, y - 37, 6, 9)
        d('#9ba9bf', X + 3, y - 49, 5, 5)
        d('#d19868', X + 2, y - 51, 7, 3)
        d(blue, X + 2, y - 42, 2, 5)
      } else if (x === 621) {
        d('#8a4e49', X, y - 17, 12, 14)
        d('#ae7654', X - 1, y - 18, 14, 3)
      } else {
        disk(i % 2 ? '#805075' : '#904449', X + 5, y - 39, 6, 11)
        d('#cd7c58', X + 2, y - 31, 6, 2)
      }
    }
    for (let i = 0; i < 15; i++) {
      const X = x - w + (i * w * 2) / 15
      const c = x === 395 ? '#ba5151' : x === 867 ? '#59758b' : '#93406c'
      d(i % 2 ? c : '#e1946b', X, y - 70, Math.ceil((w * 2) / 15) + 1, 10)
      disk(i % 2 ? c : '#e1946b', X + w / 15, y - 61, w / 15 + 1, 5)
    }
    for (const j of [-1, 1]) {
      d(dark, x + j * (w - 11), y - 67, 6, 67)
      if (g.night) beacon(b, x + j * (w - 19), y - 39)
    }
  }
  if (g.finds.has('night-parcel')) {
    d(dark, 314, 219, 83, 29)
    d('#714153', 317, 222, 77, 23)
    for (let i = 0; i < 3; i++) glyph(b, 331 + i * 24, 233, i, g.finds.has(proofs[i]) ? hot : '#997489')
  }
}
function letters(b, g, t) {
  const { d, disk, line } = b
  const lit = g.finds.has('lit-zero')
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 24; i++) {
      const x = 76 * i - 213,
        y = 350 + sin(i * 0.66) * 26 + j * 63
      d('#201e3e', x - 18, y, 111, 372)
      cottage(b, x, y, 32, '#201e3e', '#302841', j || i % 3 ? '#75475a' : fire)
    }
  for (const x of [185, 654, 1093]) {
    const paths =
      x === 654
        ? [
            [
              [-132, 86],
              [-78, 36],
              [72, 36],
              [129, 86],
              [129, 279],
              [78, 329],
              [-78, 329],
              [-132, 279],
              [-132, 86],
            ],
          ]
        : [
            [
              [-108, 15],
              [110, 221],
              [-131, 221],
            ],
            [
              [-28, 122],
              [-28, 355],
            ],
          ]
    for (const [width, c] of /** @type {[number,string][]} */ ([
      [58, '#12132a'],
      [49, '#643847'],
      [39, lit ? '#88484b' : '#382c49'],
      [27, lit ? '#5a3242' : '#292540'],
    ])) {
      for (const pts of paths)
        for (let j = 1; j < pts.length; j++) {
          const [a, y] = pts[j - 1],
            [z, v] = pts[j]
          line(c, x + a - width / 2, y - width / 2, x + z - width / 2, v - width / 2, width)
        }
    }
    for (const pts of paths)
      for (let j = 1; j < pts.length; j++) {
        const [a, y] = pts[j - 1],
          [z, v] = pts[j]
        const n = Math.ceil(Math.hypot(a - z, y - v) / 36)
        for (let i = 0; i <= n; i++) {
          const X = x + a + ((z - a) * i) / n,
            Y = y + ((v - y) * i) / n
          disk('#382637', X, Y, 8)
          const elapsed = g.time - g.foundAt['lit-zero']
          const ready = lit && (g.reduced || !(elapsed < (1336 - X) / 570))
          disk(ready ? fire : '#764758', X, Y, 5)
          if (ready) {
            halo(b.ctx, X, Y, 30, fire)
            disk(hot, X - 1, Y - 1, 3)
          }
        }
      }
    for (const j of [-1, 1]) {
      d('#141527', x + j * 83, 2, 14, 492)
      d('#513145', x + j * 83, 2, 3, 492)
      for (let i = 0; i < 6; i++) line('#191730', x + j * 83, 11 + 84 * i, x + 7, 53 + 84 * i, 6)
    }
  }
  bell(b, 1287, 106, lit, t, 19)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 418; j++) {
      const u = j / 417,
        y = 37 + 41 * u + (30 + 7 * i) * sin(PI * u)
      d('#121125', 865 + j, y, 2, 2)
    }
  }
  if (lit) {
    const win = g.finds.has('missing-star')
    const x = win ? 198 : 211 + 15 * cos(t)
    const y = win ? -110 : -109 + 7 * sin(t)
    halo(b.ctx, x, y, 74, hot)
    for (let i = -11; i <= 11; i++) {
      const n = round(12 / (abs(i) + 1))
      d(hot, x - n, y + i, n * 2 + 1)
    }
    if (win)
      for (let i = 0; i < 5; i++)
        migrant(b, 496 - ((t * 22 + i * 123) % 665), -169 + 12 * i, t + i, '#755572')
  }
}
export function backstreet(b, g, t) {
  if (g.hollow === 'past') film(b, g, t)
  if (g.hollow === 'sign') letters(b, g, t)
  if (g.hollow === 'bazaar') bazaar(b, g, t)
}
export function scenes(b, g, t) {
  const { disk, d } = b
  switch (g.hollow) {
    case 'past':
      keeper(b, g, t, 'bed', 1134, 'hiker', 'deadair')
      break
    case 'bazaar':
      keeper(b, g, t, 'lantern', 843, 'hiker', 'cloud')
      if (g.night) {
        keeper(b, g, t, 'bed', 620, 'keeper', 'drowned')
        for (let i = 0; i < 4; i++)
          disk('#ffcf9a70', 638 + sin(i + t) * 4, 307 - ((i * 7 + t * 11) % 34), 2)
      }
      keeper(b, g, t, 'bed', 415, 'hiker', 'rail')
      envelope(b, 357, 309)
      break
    case 'mill': {
      const on = g.finds.has('head-water') && !g.drained
      for (const x of [400, 686]) {
        d(dark, x, 661, 8, 250)
        d('#346277', x + 2, 663, 3, 249)
      }
      stamp(b, 64, -79, 0, g.finds.has(proofs[0]), t)
      bell(b, 775, round(level(chamber(g), 'sill').surface(775)), on, t, 26)
      keeper(b, g, t, 'beam', 909, 'keeper', 'coast')
      const top = 815 - waterLift(g)
      d('#214e68b7', 408, top, 279, 291)
      if (g.finds.has('head-water')) {
        for (let i = 0; i < 6; i++) {
          const x = 578 + sin(i * 6.6 + t * 0.6) * 46
          const y = 873 + sin(i + t) * 10
          disk(g.finds.has('silver-fry') ? hot : blue, x, y, 6, 2)
          disk('#77b4ca', x - 6 * Math.sign(cos(i * 6.6 + t * 0.6)), y, 2, 4)
        }
        if (g.drained) beacon(b, 578, 873, blue, 43)
      }
      for (let i = 0; i < 279; i++) d(blue, 408 + i, top + 2 * sin(i * 0.1 + t * 2))
      // Short wakes sit at the waterline and follow the logs through the stroke.
      for (const edge of [459, 636]) {
        for (let j = 0; j < 6; j++) {
          const phase = (t * 0.58 + j * 0.18) % 1
          const x = edge + (edge < 500 ? -1 : 1) * (3 + phase * 34)
          d(blue + '9a', x, top + 3 + sin(j * 5 + t * 2) * 3, 5 + phase * 4)
        }
      }
      for (let j = 0; j < 43; j++)
        d('#86dee386', 424 + ((j * 47) % 236) + 9 * sin(t + j), top + 5 + j * 3, 5 + (j % 11))
      break
    }
    case 'tree': {
      stamp(b, 50, 225, 1, g.finds.has(proofs[1]), t)
      if (g.night)
        for (let i = 0; i < 14; i++) {
          const x = 50 + cos(t + i * 2) * (18 + 3 * i),
            y = 195 + sin(t * 1.2 + i * 4) * (16 + 2 * i)
          disk(i % 2 ? blue : hot, x - 2, y, 1 + abs(2 * sin(9 * t)), 2)
          disk(blue, x + 2, y, 2, 2)
        }
      keeper(b, g, t, 'market', 328, 'keeper', 'shore')
      for (let i = 0; i < 4; i++) {
        const x = 41 + i * 60 + sin(t * 0.14 + i) * 17,
          y = level(chamber(g), 'market').surface(x)
        const facing = cos(t * 0.14 + i) < 0 ? -1 : 1
        b.ctx.save()
        b.ctx.translate(round(x), round(y))
        b.ctx.scale(facing, 1)
        b.ctx.translate(-round(x), -round(y))
        disk('#263341', x, y - 4, 22, 5)
        disk('#568279', x, y - 4, 21, 4)
        disk('#7bb294', x + 17, y - 9, 6)
        for (let j = 0; j < 2; j++) {
          d('#7bb294', x + 14 + j * 6, y - 18, 1, 7)
          disk(hot, x + 14 + j * 6, y - 18, 2)
        }
        disk('#432945', x - 4, y - 16, 14)
        disk('#95504c', x - 4, y - 16, 12)
        cottage(b, x - 5, y - 16, 10, '#aa6854', '#cb704b', hot)
        if (g.night) halo(b.ctx, x - 6, y - 23, 26, hot)
        b.ctx.restore()
      }
      break
    }
    case 'mount':
      const mine = level(chamber(g), 'notch')
      bell(b, 281, round(mine.surface(281)), !!g.piston, t, 23)
      bell(b, 318, 966, !!g.piston, t, 19)
      const support = round(mine.surface(318))
      d(dark, 313, support, 9, 969 - support)
      d('#6e4955', 315, support, 2, 964 - support)
      for (let i = 0; i < 8; i++) d('#835568', 311, 524 + 57 * i, 13, 4)
      disk(dark, 319, 727, 15)
      disk(blue, 319, 727, 9)
      if (g.finds.has('cage-light')) {
        for (let j = 0; j < 11; j++) {
          const x = 329 + j * 14
          const y = 747 - 13 * sin(j * 0.42)
          disk('#7dc9e0', x, y, 2)
          if (j === 0 || j === 10) beacon(b, x, y, blue, 14)
        }
      }
      keeper(b, g, t, 'bed', 933, 'hiker', 'edge')
      stamp(b, 160, 246, 2, g.finds.has(proofs[2]), t)
      // A second glint makes the direction of the vane visible from the ridge.
      d(dark, 319, -67, 3, 84)
      for (let i = 0; i < 30; i++)
        d(
          i % 9 < 5 ? '#da6843' : '#ffe2b2',
          322 + i,
          -66 + sin(i * 0.16 + t * 3) * i * 0.14,
          1,
          15 - i * 0.23,
        )
      // The lens is bolted to the outside of the ledge.
      d(dark, 776, 390, 27, 12)
      d('#577199', 779, 390, 21, 5)
      d('#364877', 780, 372, 5, 23)
      disk('#151832', 781, 373, 15)
      disk(blue, 781, 373, 12)
      disk('#625daf', 781, 373, 8)
      beacon(b, 781, 373, blue)
      if (g.finds.has('iris'))
        for (let i = 0; i < 4; i++) b.line('#90eaf086', 781, 373 + i, 187, 201 + i)
      break
  }
}
