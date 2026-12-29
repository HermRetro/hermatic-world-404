import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'

const { sin, round } = Math

// The strip returns around the take-up spool behind the walkable film.
// One exposed frame still shows the street on the other side of the cut.
function splice(b, c, p, t) {
  const { d, disk, line } = b
  const rim = blend(p.mid, c.steel, 0.28)
  const stock = blend(c.ink, p.mid, 0.35)
  const edge = blend(c.iron, p.mid, 0.46)
  const x = -4,
    y = -18
  disk(c.ink, x, y, 43)
  disk(rim, x, y, 41)
  disk(stock, x, y, 39)
  disk(c.ink, x, y, 35)
  disk(edge, x, y, 30)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + t * 0.11
    disk(stock, x + 20 * Math.cos(a), y + 20 * Math.sin(a), 8)
  }
  // The film slackens on the downhill side. Its perforations recede
  // with the curl and stay well below the contrast of the walkable edge.
  for (let i = 0; i <= 105; i++) {
    const u = i / 105
    const top = round(-61 + 77 * u * u)
    const X = i - 12
    d(c.ink, X, top, 1, 39)
    d(stock, X, top + 2, 1, 34)
    d(edge, X, top + 2)
    if (i % 10 < 5) d(rim, X, top + 5, 1, 3)
    d(c.ink, X, top + 11, 1, 21)
    if (i % 31 < 2) d(stock, X, top + 11, 1, 21)
  }
  d(c.ink, -23, -47, 44, 56)
  d(p.mid, -18, -42, 34, 42)
  d(p.far, -18, -31, 34, 20)
  disk(c.rope, -6, -31, 3)
  for (let j = 0; j < 4; j++) {
    const X = j * 9 - 18,
      Y = -14 - round(7 * sin(j * 2))
    d(p.near, X, Y, 9, 28)
    hull(b, p.near, [
      [X, Y],
      [X + 4, Y - 5],
      [X + 8, Y],
    ])
    d(j === 2 ? c.rope : c.wood, X + 3, Y + 2, 2, 3)
  }
  line(edge, -22, -45, -22, -2)
  line(p.mid, 18, -40, 18, 3)
  const scratch = round((t * 23) % 67)
  if (scratch < 34) d(p.haze + '4c', scratch - 18, -42, 1, 37)
}

// The projection deck caps a row of shuttered shop bays. The lane
// on its left is the one small piece of sky between the buildings.
function cinema(b, t) {
  const { d, line, disk } = b
  const deep = '#1c192e',
    wall = '#422c43',
    sill = '#724251'
  hull(b, deep, [
    [-56, -186],
    [-10, -220],
    [50, -185],
  ])
  hull(b, '#593046', [
    [-56, -189],
    [-10, -217],
    [45, -189],
  ])
  d(deep, -56, -191, 103, 191)
  d(wall, -56, -187, 98, 190)
  d(deep, -56, -192, 103, 7)
  d(sill, -56, -190, 103, 2)
  for (let i = 0; i < 4; i++) {
    const x = -48 + i * 23
    d('#35253c', x, -189, 4, 187)
    d('#583549', x, -188, 1, 133)
  }
  for (const y of [-174, -122]) {
    for (const x of [-36, 4]) {
      d(deep, x, y, 28, 37)
      d(x > 0 && y === -122 ? '#ac6054' : '#503149', x + 3, y + 3, 22, 31)
      d(deep, x + 12, y + 2, 3, 33)
      d(deep, x + 2, y + 14, 24, 2)
      d(sill, x - 2, y + 36, 32, 2)
    }
  }
  d(deep, -56, -188, 6, 189)
  d(sill, -54, -188, 2, 187)
  d(deep, -56, -69, 104, 11)
  d(sill, -56, -68, 104, 3)
  d(deep, 38, -57, 2, 57)
  // Run the wall into the actual underside of the console.
  d(deep, 35, -51, 207, 53)
  for (let i = 0; i < 4; i++) {
    const x = 54 + i * 47
    d('#32233b', x, -39, 39, 40)
    for (let j = 0; j < 6; j++) d(wall, x, -38 + 6 * j, 39, 2)
    d(sill, x - 6, -44, 2, 42)
  }
  line(deep, 36, -69, 63, -52, 7)
  line(sill, 37, -69, 64, -51, 2)
  disk(deep, 0, -31, 24)
  d(deep, -24, -32, 49, 33)
  disk('#503550', 0, -32, 18)
  d('#503550', -18, -32, 37, 32)
  d('#91566c', -18, -28, 37, 14)
  for (let i = 0; i < 6; i++) d('#2f213e', i * 6 - 18, -17 + sin(i) * 4, 7, 24)
  // A glimpse of film slipping down the jamb of the passage.
  d('#18182c', -19, -37, 8, 39)
  for (let i = 0; i < 6; i++) d('#795470', -17, -38 + i * 7 + (round(t * 6) % 7), 3, 3)
  hull(b, deep, [
    [-12, -1],
    [2, -14],
    [10, -14],
    [19, 0],
  ])
  d(deep, 27, -59, 3, 26)
  disk(deep, 28, -35, 6)
  disk('#d0825d', 28, -35, 4)
  d('#ffe2a8', 27, -37, 3, 5)
}

// The paper walk above is the ceiling here. One of the long row of
// apartment bays has an open door, with a strip of daylight through it.
function tenement(b, c) {
  const { d, line } = b
  const ink = '#261b34',
    wall = '#583247'
  d(ink, -124, -72, 219, 77)
  d(wall, -119, -63, 214, 65)
  for (const x of [-115, -68, -25, 23, 72]) {
    d(ink, x, -66, 5, 70)
    d('#784451', x + 3, -54, 2, 56)
    line(ink, x, -47, x + 15, -62, 3)
    if (x === -25 || x === 72) continue
    d(ink, x + 12, -47, 27, 33)
    d(x === -68 ? '#a25454' : '#49304a', x + 15, -44, 21, 27)
    d(ink, x + 24, -45, 2, 31)
    d(ink, x + 14, -33, 22, 2)
    d('#89515a', x + 10, -14, 31, 2)
  }
  d(ink, -17, -51, 36, 56)
  d('#966064', -18, -52, 37, 2)
  d('#675576', -12, -44, 25, 45)
  d('#b396a8', -10, -41, 16, 29)
  for (let j = 0; j < 4; j++) d('#675576', -10 + j * 4, -18 - j * 4, 4, 13)
  hull(b, ink, [
    [0, -40],
    [14, -47],
    [14, 3],
    [0, 0],
  ])
  d(c.rope, 3, -24, 2, 3)
}

// The pencilled house is still missing half its walls. The dressed
// stonework at its foot lines up with the pier under the sloping deck.
function drawing(b, c, p, ground) {
  const { d, line } = b
  const stone = blend(p.near, p.mid, 0.38)
  const blue = blend(c.iron, p.far, 0.23)
  const paper = blend(p.far, c.ice, 0.38)
  // The parapet starts as masonry and ends as the drafter's construction lines.
  for (let x = -89; x < 83; x++) {
    const y = ground(x)
    const h = Math.min(17, round((x < 0 ? 89 + x : 83 - x) * 0.5))
    if (x < 0) {
      d(p.near, x, y - h, 1, h + 1)
      if (h > 4) d(stone, x, y - h + 1, 1, h - 4)
      if (h > 4 && x % 14 === 0) d(c.dark, x, y - h + 2, 1, h - 4)
    } else if (h > 3) {
      d(blue, x, y - h, 1, 1)
      if ((x - 6) % 14 === 0) d(blue, x, y - h, 1, h + 1)
    }
  }
  for (let x = -31; x < 21; x++) {
    const y = -47 - round(0.8 * (28 - Math.abs(x + 4)))
    const foot = ground(x)
    const wall = x < -18 ? stone : x < -8 ? p.near : paper
    d(wall, x, y, 1, foot - y + 4)
    if (x < -8) {
      for (let h = -48; h < foot; h += 11) d(c.dark, x, h)
    } else if (x >= 16 && x % 3 === 1) {
      line(c.ice, x, -43, x, foot)
    }
  }
  // Ruled paper continues from the unfinished skyline.
  for (let j = 0; j < 6; j++) d(c.ice, -8, -46 + j * 9, 29)
  d(c.ink, -17, -45, 32, 53)
  d(stone, -15, -43, 28, 51)
  d(p.near, -12, -39, 22, 47)
  hull(b, c.ink, [
    [-10, -37],
    [0, -37],
    [0, 4],
    [-10, -2],
  ])
  hull(b, blue, [
    [0, -37],
    [16, -44],
    [16, 9],
    [0, 2],
  ])
  hull(b, c.iron, [
    [3, -35],
    [13, -40],
    [13, 4],
    [3, 1],
  ])
  d(p.rim, 10, -18, 2, 3)
  line(c.ink, -37, -43, -5, -72, 4)
  line(stone, -36, -44, -4, -73, 2)
  line(blue, -4, -71, 29, -44, 2)
  line(blue, -5, -68, 26, -43)
  line(blue, 20, -53, 20, ground(20))
  line(blue, -11, -59, 35, -59)
  line(blue, 15, -77, 15, -48)
  for (let j = 0; j < 6; j++) line(blue, 22, -39 + j * 4, 26 + (j % 2) * 2, -43 + j * 4)
  d(stone, -22, -71, 8, 18)
  d(p.mid, -23, -73, 10, 4)
  d(c.ink, -7, -58, 8, 7)
  d(p.rim, -6, -57, 6, 5)
  d(blue, -4, -57, 1, 6)
}

export function yesterday(b, c, p, ground, t, inside) {
  if (p.id === 'frames') {
    if (inside) cinema(b, t)
    else splice(b, c, p, t)
  } else if (inside) tenement(b, c)
  else drawing(b, c, p, ground)
}
