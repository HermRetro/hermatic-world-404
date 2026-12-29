import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { crown, tree } from '../scenery/craft.js'
import { footing, motes } from '../scenery/near/strip.js'
import { stain, ring, windowpane } from '../scenery/near/workshop.js'

const { cos, sin, PI, round, abs, max } = Math

// All four landscapes have an uninterrupted floor. The upper routes
// offer different views of the same event as it unfolds below.
// prettier-ignore
export default {
  ember: {
    name: 'The Sleeping Hearth',
    profile: [
      [136,67],[240,67],[357,-17],[483,-17],[594,29],[728,122],[835,122],
      [980,44],[1044,44],[1160,130],[1230,130],[1350,48],[1615,48],[1740,-35],[1814,-35],[1920,0],
    ],
    spans: [[736,849],[1138,1250]],
    // One long limb above a scorched valley. Drop to the den from
    // its broken tip or follow the stream under it.
    walks: [
      ['Charred Reach',[[652,-197],[727,-197],[846,-223],[967,-188],[1082,-133],[1188,-118],[1260,-118]],
        [[566,627,43],[496,546,89],[416,475,131]],null],
    ],
    ridges: [['root',[1364,1426,4],[1426,1510,-34],[1510,1582,2]]],
    focus: 1300,
    paint: hearth,
  },
  glass: {
    name: 'The Hour Sea',
    profile: [
      [91,-31],[197,-97],[321,-97],[462,-12],[524,-12],[699,122],[786,122],
      [897,69],[1038,69],[1180,167],[1306,167],[1418,86],[1664,86],
      [1752,9],[1823,-57],[1840,-57],[1920,0],
    ],
    // A fracture between two tilted sheets of glass. A missed
    // crossing puts you at the base of the sand clock.
    walks: [
      ['Sundial',[[486,-236],[550,-236],[697,-182],[801,-164],[918,-164]],
        [[395,459,45],[313,370,90]],null],
      ['Shadow Dial',[[993,-149],[1057,-149],[1178,-115],[1270,-148],[1328,-148]],
        null,[[1350,1399,44],[1420,1474,94],[1492,1546,137],[1568,1628,184]]],
    ],
    focus:957,
    paint: sandglass,
  },
  silent: {
    name: 'The Last Rehearsal',
    profile: [
      [94,-39],[202,-39],[303,23],[438,23],[579,137],[650,137],[802,11],[919,11],
      [1028,-13],[1124,-13],[1237,13],[1414,13],[1486,-25],[1772,-25],[1920,0],
    ],
    spans: [[475,680],[1251,1405]],
    walks:[
      ['Minstrel Row',[[472,-116],[538,-116],[660,-172],[705,-172],[819,-198],[872,-198]],
        [[402,454,49],[319,379,89]],[[888,946,45],[966,1023,90],[1043,1103,135]]],
    ],
    ridges:[['stone',[1517,1582,-69],[1582,1661,-117],[1661,1742,-75]]],
    focus:1312,
    paint: rehearsal,
  },
  basin: {
    name: 'The Scorpion Pool',
    profile:[
      [96,63],[149,63],[299,192],[389,192],[513,89],[600,89],[719,177],[823,242],
      [975,242],[1088,168],[1229,168],[1364,91],[1472,91],[1646,-39],[1750,-39],[1920,0],
    ],
    spans:[[291,406],[784,1017]],
    walks:[
      ['Sting Point',[[1184,-42],[1246,-42],[1353,-94],[1480,-139],[1570,-139]],
        [[1111,1167,48],[1028,1092,96],[969,1014,141],[897,953,185],[819,881,234]],null],
    ],
    focus:1488,
    trail:'Sting Point',
    discovery:'A sleeping constellation raises its tail and lights the far shore.',
    paint: pool,
  },
}
function hearth(add, p) {
  const { dark, shadow } = stain(p)
  const russet = blend(p.far, '#c3412f', p.night ? 0.32 : 0.56)
  const copper = blend(russet, p.rim, 0.47)
  const fur = blend(p.haze, p.light, 0.48)
  for (const [at, h, lean] of [
    [197, 209, 26],
    [804, 346, -39],
    [1658, 170, 32],
  ]) {
    add(at, 122, h + 60, (b, move, foot) => {
      const fork = tree(b, p, foot, h, 18, lean)
      const side = lean < 0 ? 1 : -1
      fork(side * 58, -h * 0.62, h * 0.31, 8)
      const autumn = { ...p, near: shadow, mid: blend(p.mid, p.far, 0.4), far: russet }
      crown(b, autumn, side * 58, round(-h * 0.62), 48, 32)
      crown(b, autumn, lean, -h, 65, 42)
      footing(b, p, 110, foot, 8)
      motes(move, p, lean, -h + 19, 91, h * 0.61, true, 14)
    })
  }
  // The back rises first. The ear follows a moment later and a
  // lit seed escapes on each exhalation above the curled brush.
  add(1502, 184, 247, (b, move, foot) => {
    footing(b, p, 181, foot, 42)
    // A shelf of burnt bark catches the entire brush over the hollow.
    for (let x = -145; x <= 145; x++) {
      const lip = round(
        -83 + 22 * (x / 109) ** 2 + 5 * sin(x * 0.07) + max(0, abs(x) - 98) ** 1.25 * 0.56,
      )
      b.d(dark, x, lip, 1, 126 - lip)
      b.d(shadow, x, lip, 1, round(12 + 4 * sin(x * 0.05)))
      if (x % 7 === 0) b.d(p.mid, x, lip, 1, round(19 + 7 * cos(x * 0.17)))
      if (x % 9 === 0) b.line(shadow, x, lip + 6, x - 4, lip + 24 + round(11 * sin(x * 0.2)), 2)
    }
    b.ctx.save()
    b.ctx.translate(0, -47)
    b.disk(dark, 0, -32, 103, 18)
    b.disk(shadow, 8, -45, 99, 27)
    b.ctx.restore()
    move((b, t) => {
      b.ctx.save()
      b.ctx.translate(0, -47)
      const breath = sin(1.47 * t)
      const y = round(-69 - 2 * breath)
      const ear = round(5 * max(0, cos(1.47 * t - 0.5)) ** 18)
      b.disk(dark, 27, y, 70, 43)
      b.disk(russet, 27, y - 1, 67, 40)
      b.disk(copper, 20, y - 10, 54, 31)
      b.disk(russet, 22, y - 6, 56, 32)
      for (const x of [-67, -30]) {
        const tip = x + (x === -67 ? -13 : 12) + ear
        hull(b, dark, [
          [x - 16, -82],
          [tip, -136],
          [x + 25, -82],
        ])
        hull(b, copper, [
          [x - 12, -86],
          [tip, -125],
          [x + 20, -86],
        ])
        hull(b, p.mid, [
          [x - 8, -86],
          [tip, -117],
          [x + 13, -86],
        ])
      }
      hull(b, russet, [
        [-101, -64],
        [-68, -102],
        [-35, -106],
        [-5, -96],
        [6, -78],
        [-4, -79],
        [2, -70],
        [-12, -71],
        [-29, -44],
        [-78, -48],
      ])
      hull(b, fur, [
        [-101, -64],
        [-76, -72],
        [-59, -65],
        [-43, -70],
        [-18, -79],
        [-39, -56],
        [-78, -48],
      ])
      b.line(dark, -69, -79, -62, -75, 3)
      b.line(dark, -62, -75, -51, -79, 3)
      b.disk(dark, -96, -64, 6, 4)
      b.line(fur, -59, -84, -55, -86, 2)
      const lift = 3 * sin(1.47 * t - 0.9)
      const curl = [
        [79, -66, 23],
        [70, -48, 25],
        [37, -40, 23],
        [-11, -40, 18],
        [-45, -45 + lift, 12],
        [-68, -56 + lift, 1],
      ]
      limb(b, dark, curl, 2)
      limb(b, russet, curl)
      hull(b, fur, [
        [-70, -57 + lift],
        [-31, -57 + lift],
        [-37, -50 + lift],
        [-18, -48],
        [-36, -35 + lift],
        [-54, -38 + lift],
      ])
      b.line(copper, 8, -54, 34, -54, 2)
      b.line(copper, 34, -54, 59, -62, 2)
      const age = ((t * 1.47) / (2 * PI) + 0.75) % 1
      const x = -102 - 35 * age
      const v = -65 - 68 * age + 6 * sin(8 * age)
      b.ctx.globalAlpha = sin(PI * age)
      b.line(p.rim, x, v, x + 5 * cos(23 * age), v - 4, 2)
      halo(b.ctx, x, v, 14, p.light)
      b.ctx.restore()
    })
  })
}

// The gorge opens at the exact break between the two dials. The
// hourglass empties, hesitates, then falls upward into the other bulb.
function sandglass(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const gold = blend(p.rim, p.haze, 0.44)
  for (const [x, lean, h] of [
    [224, 33, 81],
    [540, 55, 210],
    [1472, -56, 160],
    [1746, -30, 64],
  ]) {
    add(x, 101, h + 40, (b, move, foot) => {
      const point = [lean, -h]
      hull(b, shadow, [[-41, 56], [-37, -27], point, [37, -14], [41, 56]])
      hull(b, face, [[-37, -27], point, [-13, -3]])
      hull(b, trim, [[6, -15], point, [34, -51]])
      b.line(trim, -37, -27, ...point)
      b.line(p.mid, -13, -3, 6, -15)
      b.line(p.rim + 'aa', -13, -3, ...point)
      footing(b, p, 96, foot, 13, true)
      move((b, t) => {
        const u = (t * 0.127 + x * 0.017) % 1
        b.ctx.globalAlpha = sin(PI * u) ** 6
        b.line(gold, lean - 15, -h + 4, lean + 15, -h - 4)
        halo(b.ctx, lean, -h, 16, p.rim)
        b.ctx.globalAlpha = 1
      })
    })
  }
  add(956, 162, 244, (b, move, ground) => {
    const y = -110
    for (const dir of [-1, 1]) {
      const x = dir * 68
      b.d(dark, x - 6, -208, 13, 264)
      b.d(face, x - 4, -207, 5, 236)
      for (let j = -175; j < -24; j += 23) b.d(trim, x - 3, j, 2, 8)
      for (const v of [-190, -38]) {
        b.d(dark, x - 10, v, 21, 7)
        b.d(trim, x - 9, v + 1, 19)
      }
      const edge = y + 86 * dir
      b.disk(dark, 0, edge, 80, 7)
      b.disk(p.mid, 0, edge - 2, 75, 4)
      b.disk(trim, 0, edge - 5, 69, 1)
      for (let i = 0; i < 82; i++) {
        const r = round(4 + Math.min(42, i * 0.77))
        const v = y + i * dir
        b.d(shadow, -r, v, r * 2 + 1)
        b.d(face, -r + 6, v, Math.min(r * 0.8, 18))
        b.d(trim, r * 0.6, v, Math.min(r * 0.24, 9))
        b.d(gold + 'c3', -r, v, 2)
        b.d(p.far, r, v, 2)
        if (i > 72 || i < 56) b.d(p.light + '76', -r + 5, v, 1)
      }
    }
    b.d(dark, -16, -27, 33, 43)
    footing(b, p, 149, ground, 10, true)
    move((b, t) => {
      const a = t * 0.36
      const fill = 0.5 + 0.5 * sin(a)
      const flow = cos(a)
      const dir = Math.sign(flow)
      for (const side of [-1, 1]) {
        const full = side > 0 ? fill : 1 - fill
        // The receiving cone grows toward the neck. In the other
        // bulb the drained surface dips towards the middle.
        const receiving = side === dir
        for (let x = -42; x <= 42; x++) {
          const lip = max(0, (abs(x) - 1) * 1.33)
          const fall = abs(flow) * 0.24 * abs(x)
          const z = round(max(lip, 81 * (receiving ? 1 - full : full) + fall))
          const top = receiving ? z : round(lip)
          const end = receiving ? 81 : Math.min(z, 81)
          if (top >= end) continue
          b.d(x < 9 ? trim : face, x, y + side * top, 1, side * (end - top))
          b.d(gold, x, y + side * (receiving ? top : end))
        }
      }
      b.ctx.globalAlpha = Math.min(1, abs(flow) * 4)
      for (let i = 0; i < 27; i++) {
        const u = (t * 1.39 + i / 27) % 1
        const v = y + dir * u * (81 * (dir > 0 ? 1 - fill : fill))
        b.d(i % 3 ? gold : p.light, round(sin(i * 13) * 1.35), v, 1, 2)
      }
      halo(b.ctx, 0, y, 19, p.light)
      b.ctx.globalAlpha = 1
    })
    motes(move, p, -77, -7, 64, 67)
  })
}

function rehearsal(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [at, h] of [
    [220, 91],
    [629, 335],
    [1690, 124],
  ]) {
    add(at, 119, h + 97, (b, move, foot) => {
      b.d(dark, -32, -h, 64, h + 69)
      b.d(shadow, -29, -h, 42, h + 41)
      hull(b, dark, [
        [-38, -h],
        [0, -h - 63],
        [38, -h],
      ])
      hull(b, face, [
        [-31, -h],
        [0, -h - 59],
        [-7, -h],
      ])
      b.d(trim, -43, -h, 86, 3)
      for (let i = 0; i < h - 49; i += 41) {
        for (let k = -1; k < 2; k++) windowpane(b, p, k * 16, -h + i + 22, 4, 9, (k + i) % 3 === 0)
      }
      footing(b, p, 117, foot, 7, true)
      motes(move, p, 0, -h + 40, 98, 100)
    })
  }
  // A pair of bronze conductors keep the time. Each downbeat
  // lights the next bank of pipes in the clock tower.
  add(1306, 202, 289, (b, move, foot) => {
    const y = -136
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const x = dir * (72 + 18 * i)
        const top = -78 - 13 * i
        b.disk(dark, x, top, 10)
        b.d(dark, x - 10, top, 21, 115 - top)
        b.d(shadow, x - 6, top, 14, 92 - top)
        b.d(face, x - 7, top, 3, 83 - top)
        b.d(trim, x - 8, top, 17, 2)
        b.d(dark, x - 3, top + 6, 7, 18)
        move((b, t) => {
          const pulse = max(0, cos(PI * (t - 0.14 * i - (dir > 0 ? 1 : 0)))) ** 4
          b.ctx.globalAlpha = pulse
          b.d(p.rim, x - 2, top + 8, 5, 13)
          if (pulse > 0.14) halo(b.ctx, x, top + 13, 12, p.rim)
          b.ctx.globalAlpha = 1
        })
      }
    }
    b.d(dark, -54, y, 109, 162 - y)
    b.d(shadow, -44, y, 89, 160 - y)
    hull(b, dark, [
      [-62, y - 20],
      [0, y - 133],
      [62, y - 20],
    ])
    hull(b, face, [
      [-59, y - 24],
      [-1, y - 128],
      [-9, y - 24],
    ])
    b.disk(dark, 0, y, 66)
    b.disk(p.mid, 0, y, 60)
    b.disk(shadow, 0, y, 57)
    ring(b, trim, 0, y, 54, 54)
    for (let i = 0; i < 60; i++) {
      const a = (PI * i) / 30
      const r = i % 5 ? 52 : 45
      b.line(
        i % 5 ? face : p.rim,
        53 * sin(a),
        y - 53 * cos(a),
        r * sin(a),
        y - r * cos(a),
        i % 5 ? 1 : 2,
      )
    }
    for (let dir of [-1, 1]) {
      const x = 95 * dir
      b.d(dark, x - 17, -50, 35, 98)
      b.d(face, x - 14, -48, 19, 69)
      b.d(trim, x - 20, -52, 41, 4)
      hull(b, dark, [
        [x - 15, -52],
        [x - 8, -103],
        [x + 8, -103],
        [x + 15, -52],
      ])
      hull(b, trim, [
        [x - 10, -54],
        [x - 5, -98],
        [x + 3, -54],
      ])
      b.disk(dark, x, -109, 11)
      b.disk(trim, x - dir * 2, -108, 6)
      b.disk(dark, x - dir * 5, -109, 2)
      hull(b, dark, [
        [x - 13, -115],
        [x + 9 * dir, -137],
        [x + 13, -115],
      ])
      move((b, t) => {
        const sweep = sin(t * PI) * dir
        const hand = x - dir * (23 + sweep * 4)
        const v = -95 + sweep * 10
        b.line(dark, x, -97, hand, v, 5)
        b.line(face, x, -97, hand, v, 2)
        b.line(p.rim, hand, v, hand - dir * (6 + sweep * 13), v - 31)
        b.disk(trim, hand, v, 4)
      })
    }
    footing(b, p, 198, foot, 9, true)
    move((b, t) => {
      for (const [hand, r, w] of [
        [0.11 * t, 43, 2],
        [-0.83 + 0.011 * t, 29, 4],
      ]) {
        b.line(trim, 0, y, sin(hand) * r, y - cos(hand) * r, w + 2)
        b.line(p.light, 0, y, sin(hand) * r, y - cos(hand) * r, w)
      }
      b.disk(p.rim, 0, y, 4)
      halo(b.ctx, 0, y, 24, p.light)
      const x = sin(PI * t) * 24
      const v = -53 - 7 * sin(PI * t) ** 2
      b.line(trim, 0, -78, x, v, 2)
      b.disk(dark, x, v, 10)
      b.disk(trim, x, v, 7)
    })
  })
}

// On the low road the constellation's legs are visible first. The
// broken rim leads up past its pincers to the missing end of the tail.
function pool(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  const star = blend(p.rim, p.light, 0.48)
  for (const [x, h, dir] of [
    [213, 93, 1],
    [654, 119, -1],
    [951, 83, 1],
    [1727, 118, -1],
  ]) {
    add(x, 101, h + 53, (b, move, ground) => {
      const bed = footing(b, p, 93, ground, 7, true)
      for (const [u, a] of [
        [-26, 0.69],
        [12, 1],
        [47, 0.45],
      ]) {
        const top = round(ground(u) - h * a)
        const tip = [u - dir * 15, top]
        const base = round(bed(u) + 5)
        hull(b, dark, [[u - 19, base], [u - 12, top + 16], tip, [u + 14, top + 13], [u + 22, base]])
        hull(b, face, [[u - 11, top + 16], tip, [u, top + 26], [u - 14, base - 4]])
        b.line(trim, ...tip, u + 14, top + 13)
        b.d(shadow, u - 6, top + 27, 9, 12)
        b.d(face, u - 4, top + 29, 5, 6)
        // The western pillars answer the discovery as well. At
        // zero motion the slit remains lit all the way home.
        move((b, t, found) => {
          if (!found) return
          const v = top + 32
          b.d(star, u - 4, v - 3, 5, 6)
          b.ctx.globalAlpha = 0.7 + 0.2 * sin(t + x + u)
          halo(b.ctx, u - 2, v, 18, p.light)
          b.ctx.globalAlpha = 1
        })
      }
      motes(move, p, 0, -5, 99, h + 23)
    })
  }
  add(1346, 255, 450, (_, move) => {
    move((b, t, found) => {
      const awake = found ? 1 : 0
      const y = round(-210 + 4 * sin(t * 0.87))
      const body = found ? face : shadow
      const line = found ? star : trim
      function jewel(x, v, r) {
        b.disk(dark, x, v, r + 2)
        b.disk(body, x, v, r)
        b.line(line, x - r * 0.58, v - r * 0.64, x + r * 0.22, v - r * 0.84)
        if (found) {
          b.d(star, x - 1, v - 1, 3, 3)
          halo(b.ctx, x, v, 10, p.light)
        }
      }
      const plot = []
      for (let j = 0; j <= 8; j++) {
        const a = j * (0.51 + 0.013 * sin(t * 1.4 + j * 0.34))
        const high = awake * (8 + j * 1.3)
        const x = 43 + 75 * sin(a)
        const v = y - 58 * (1 - cos(a)) - high * (1 - cos(a * 0.5)) * 0.62
        plot.push([round(x), round(v)])
      }
      for (let i = 0; i < plot.length; i++) {
        if (i) {
          b.line(dark, ...plot[i - 1], ...plot[i], 7)
          b.line(trim, ...plot[i - 1], ...plot[i], 2)
        }
        jewel(...plot[i], 13 - i * 0.55)
      }
      const [tipX, tipY] = plot.at(-1)
      hull(b, line, [
        [tipX - 4, tipY + 7],
        [tipX - 14, tipY + 24],
        [tipX - 20, tipY + 29],
        [tipX + 3, tipY + 25],
        [tipX + 7, tipY + 6],
      ])
      if (found) {
        const r = round(5 + 2 * cos(t * 1.5))
        const x = tipX - 18,
          v = tipY + 29
        b.d(p.light, x - r, v, 2 * r + 1)
        b.d(p.light, x, v - r, 1, 2 * r + 1)
        halo(b.ctx, x, v, 28, p.light)
      }
      for (let j = 0; j < 4; j++) {
        const x = 29 - j * 22
        const u = x + (1.45 - j) * 19
        const knee = y + 33 + 7 * sin(t * 1.9 + j)
        const v = u + (1.8 - j) * 9 + 9 * sin(t * 1.9 + j + 0.9)
        limb(b, dark, [
          [x, y + 9, 5],
          [u, knee, 4],
          [v, y + 59, 1],
        ])
        b.line(body, x, y + 9, u, knee)
        jewel(u, knee, 4)
      }
      for (const dir of [-1, 1]) {
        const reach = sin(t * 0.78 + dir * 0.65)
        const x = round(-128 + reach * 8)
        const v = round(y - 4 + dir * (38 + 8 * reach))
        const jaw = round(7 + awake * (8 + 6 * reach))
        limb(b, dark, [
          [-48, y, 9],
          [-72, y + dir * 29, 8],
          [x + 20, v, 6],
        ])
        jewel(-72, y + dir * 29, 9)
        hull(b, body, [
          [x + 24, v],
          [x + 6, v - 16],
          [x - 29, v - 14 - jaw],
          [x - 45, v - 1 - jaw],
          [x - 22, v - 5 - jaw],
          [x - 6, v],
          [x - 31, v + 6],
          [x - 43, v + 2],
          [x - 30, v + 15],
          [x + 3, v + 13],
        ])
        b.line(dark, x - 43, v + 2, x - 30, v + 15, 2)
        b.line(dark, x - 30, v + 15, x + 3, v + 13, 2)
        b.line(line, x - 43, v + 2, x - 32, v + 6)
        b.line(trim, x + 6, v - 16, x - 28, v - 14 - jaw, 2)
        b.line(line, x - 28, v - 14 - jaw, x - 44, v - 2 - jaw)
        jewel(x + 10, v, 12)
      }
      for (let j = 0; j < 5; j++) {
        const r = 16 + 2 * j
        const x = 40 - 18 * j
        b.disk(dark, x, y, r + 2, 19 + 2 * j)
        b.disk(body, x, y, r, 17 + 2 * j)
        b.line(trim, x, y - r + 1, x + 5, y - r + 6, 2)
        b.d(line, x + 4, y - 2, 4, 4)
        b.line(trim, x + 7, y - r + 4, x + 12, y - r + 10, 2)
        b.d(shadow, x + 4, y + 8, 6, 2)
      }
      b.disk(dark, -53, y, 23, 20)
      b.disk(body, -51, y - 2, 20, 15)
      b.line(line, -68, y - 4, -59, y - 1, 3)
      if (found) {
        b.disk(p.light, -65, y - 4, 3)
        halo(b.ctx, -65, y - 4, 18, p.light)
      }
    })
  })
}
