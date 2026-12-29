import { ink, cream } from '../../art/brush.js'
import { blend } from '../scenery/palettes.js'
import { hob } from '../../lands/kit/parts/folk/beekeeper.js'
import { folk } from '../../lands/kit/parts/folk/folk.js'
import { head, hairs, skins } from '../../lands/kit/parts/folk/figure.js'
import { sewn, shouldersOf, sleeveOf } from '../../lands/kit/parts/folk/clothes.js'
import { hull } from '../../lands/kit/behind/marks.js'

// Where the road gives no name, the things people bring on the trip tell
// their story. A rolled sleeping mat, a storm hood, a little radio.
const walkers = {
  deadair: ['jacket', 'radio', 'copper', 'tan', '#527e95', '#efad52', 'tunes'],
  rail: ['cardigan', 'cap', 'silver', 'dark', '#52618e', '#f89d55', 'reads'],
  thumbnail: ['small', 'fold', 'raven', 'tan', '#bb7157', '#ffdc94', 'writes'],
  cloud: ['stout', 'wind', 'silver', 'umber', '#926698', '#8cd4d6', 'knits'],
  'moonlit-heights': ['coat', 'snow', 'rust', 'tan', '#5075a3', '#e66058', 'drinks'],
  edge: ['jacket', 'pilot', 'straw', 'dark', '#994259', '#f7bc5b', 'writes'],
  samehill: ['stout', 'brim', 'copper', 'pale', '#637e57', '#ebb660', 'drinks'],
  'whispering-pines': ['jacket', 'pack', 'straw', 'umber', '#4d8771', '#ffae5a', 'reads'],
  'twilight-ruins': ['robe', 'hood', 'silver', 'dark', '#734d78', '#dfad6c', 'writes'],
  still: ['coat', 'brim', 'raven', 'tan', '#437589', '#ffbf6a', 'reads'],
  underside: ['jacket', 'fold', 'rust', 'umber', '#66588d', '#f5a690', 'drinks'],
  rainwell: ['dress', 'rain', 'raven', 'tan', '#de8b39', '#ffe590', 'sews'],
  glass: ['robe', 'veil', 'silver', 'umber', '#407c94', '#e9c48c', 'reads'],
  basin: ['cardigan', 'pilot', 'copper', 'pale', '#845b86', '#ffb15e', 'writes'],
}
const watchers = {
  frost: ['coat', 'snow', 'silver', 'umber', '#506989', '#ce8547', 'knits'],
  coast: ['stout', 'storm', 'silver', 'dark', '#d98838', '#ffdd83', 'polishes'],
  drowned: ['coat', 'dive', 'copper', 'tan', '#457677', '#f59f5d', 'polishes'],
  shore: ['dress', 'brim', 'rust', 'tan', '#397e87', '#f4ba78', 'sews'],
  basin: ['robe', 'stars', 'raven', 'pale', '#6c508e', '#95cfd8', 'reads'],
}
// Jobs recur along the road. Keep the familiar faces at home, and dress
// their counterparts for the conditions they actually work in.
const trades = {
  beekeeper: {
    canopy: ['apron', 'pack', 'silver', 'tan', '#507964', '#ebaf65', 'waters'],
    root: ['cardigan', 'bloom', 'rust', 'dark', '#794559', '#ffbb70', 'waters'],
    burrows: ['stout', 'honey', 'straw', 'umber', '#934f46', '#ffcc82', 'opens'],
  },
  cal: {
    blank: ['cardigan', 'quill', 'silver', 'dark', '#444d87', '#bddbfd', 'writes'],
    frost: ['stout', 'snow', 'copper', 'pale', '#62779e', '#ffc777', 'reads'],
    cloud: ['jacket', 'pilot', 'raven', 'tan', '#c3695b', '#fff0c0', 'writes'],
    'moonlit-heights': ['coat', 'hood', 'straw', 'umber', '#614870', '#d3f0e4', 'reads'],
    observatory: ['robe', 'stars', 'copper', 'dark', '#53518c', '#ffe189', 'writes'],
    samehill: ['small', 'brim', 'rust', 'pale', '#b0734b', '#ccde76', 'reads'],
    'crystal-caverns': ['robe', 'prism', 'silver', 'tan', '#6479a3', '#cbfcff', 'polishes'],
    mines: ['apron', 'pit', 'raven', 'umber', '#846754', '#c38644', 'polishes'],
    glass: ['dress', 'veil', 'raven', 'dark', '#507c93', '#ffb875', 'reads'],
    basin: ['cardigan', 'prism', 'rust', 'pale', '#935779', '#ffdaa0', 'writes'],
  },
  luz: {
    frames: ['coat', 'reel', 'raven', 'pale', '#4a566c', '#f9855e', 'reads'],
    thumbnail: ['apron', 'quill', 'copper', 'tan', '#9e4d68', '#f9b87c', 'writes'],
    burrows: ['stout', 'cap', 'rust', 'dark', '#93475b', '#f6ba58', 'stirs'],
    undercroft: ['dress', 'plume', 'silver', 'tan', '#9b4160', '#f8c265', 'tunes'],
    still: ['jacket', 'hood', 'silver', 'dark', '#435878', '#afded9', 'reads'],
    root: ['dress', 'bloom', 'straw', 'umber', '#53795d', '#f1b176', 'waters'],
    shore: ['apron', 'rain', 'rust', 'pale', '#4c98a3', '#ffb270', 'opens'],
    silent: ['cardigan', 'reel', 'silver', 'umber', '#726689', '#fff4e6', 'reads'],
  },
  mender: {
    deadair: ['stout', 'radio', 'raven', 'umber', '#89516a', '#fba771', 'polishes'],
    edge: ['coat', 'pilot', 'silver', 'pale', '#4f6392', '#ffdb89', 'reads'],
    'whispering-pines': ['stout', 'brim', 'copper', 'tan', '#556f53', '#ffaf55', 'hammers'],
    'crystal-caverns': ['coat', 'pit', 'rust', 'dark', '#584e88', '#65e3da', 'polishes'],
    waterworks: ['apron', 'dive', 'silver', 'pale', '#42677d', '#66c3ac', 'hammers'],
    undercroft: ['robe', 'plume', 'raven', 'umber', '#904778', '#ffbf7c', 'sews'],
    overflow: ['cardigan', 'storm', 'straw', 'tan', '#326275', '#fba765', 'hammers'],
    seam: ['dress', 'fold', 'raven', 'pale', '#715999', '#aac1ff', 'sews'],
    ember: ['apron', 'pit', 'copper', 'umber', '#984539', '#fac366', 'hammers'],
  },
  ash: {
    sleeper: ['jacket', 'cap', 'raven', 'umber', '#557aa1', '#e0b270', 'reads'],
    'sunset-lake': ['apron', 'brim', 'rust', 'pale', '#965748', '#ffcf8a', 'stirs'],
    mines: ['stout', 'pit', 'straw', 'tan', '#45645d', '#ffc96b', 'opens'],
    ember: ['coat', 'cap', 'silver', 'dark', '#8a3c45', '#ffa956', 'drinks'],
  },
  mott: {
    rail: ['jacket', 'pit', 'copper', 'dark', '#42638f', '#e7b35b', 'hammers'],
    observatory: ['cardigan', 'stars', 'silver', 'tan', '#7c6090', '#c1d9ff', 'polishes'],
    waterworks: ['coat', 'radio', 'straw', 'umber', '#367778', '#f5ab54', 'tunes'],
  },
  una: {
    cloud: ['robe', 'wind', 'copper', 'dark', '#815680', '#fff0bc', 'knits'],
    'twilight-ruins': ['jacket', 'quill', 'raven', 'tan', '#645887', '#efa965', 'polishes'],
    'crystal-caverns': ['dress', 'prism', 'copper', 'dark', '#4c6a88', '#f2acff', 'tunes'],
    undercroft: ['dress', 'wind', 'raven', 'pale', '#934878', '#fda37a', 'knits'],
    seam: ['cardigan', 'fold', 'silver', 'umber', '#465780', '#f0bb7a', 'reads'],
    silent: ['stout', 'plume', 'raven', 'pale', '#635377', '#fff2ca', 'tunes'],
  },
  netboy: {
    harbour: ['coat', 'storm', 'copper', 'pale', '#387990', '#fce4ad', 'sews'],
    coast: ['jacket', 'dive', 'rust', 'tan', '#ae6343', '#f6bf75', 'sews'],
  },
  fen: {
    overflow: ['stout', 'dive', 'rust', 'dark', '#627765', '#ef994e', 'reads'],
    rainwell: ['coat', 'rain', 'straw', 'tan', '#7a4573', '#c4efde', 'sews'],
    shore: ['jacket', 'storm', 'raven', 'umber', '#468379', '#fad2a2', 'writes'],
    drowned: ['cardigan', 'dive', 'silver', 'pale', '#335b74', '#80d1bf', 'sews'],
  },
  ori: {
    burrows: ['small', 'pit', 'rust', 'pale', '#695679', '#fdd175', 'waters'],
    root: ['stout', 'bloom', 'raven', 'tan', '#735342', '#b7da68', 'waters'],
    rainwell: ['apron', 'bloom', 'copper', 'dark', '#38877f', '#edac88', 'waters'],
    amber: ['dress', 'brim', 'rust', 'tan', '#a45447', '#ffce6a', 'waters'],
  },
  toma: { coast: ['apron', 'storm', 'raven', 'tan', '#3d6481', '#d2c18a', 'sews'] },
}
const cache = new Map()

function headwear(b, style, color, dark, trim, n) {
  const { d, disk, line } = b
  const light = blend(color, cream, 0.35)
  if (style === 'honey') {
    for (let i = 0; i < 3; i++) {
      const u = 10 - i * 3
      disk(ink, 0, -i * 4, u + 1, 4)
      disk(trim, 0, -i * 4, u, 3)
      d('#b37046', -u, -i * 4 + 1, u * 2, 2)
    }
    d(dark, -12, 0, 24, 2)
    for (let i = 0; i < 4; i++) d('#ffe0b7', -12 + i * 2, 3, 1, 11)
    d(trim, -12, 14, 17)
  } else if (style === 'pit') {
    disk(ink, 0, -1, 11, 8)
    disk(color, 0, -1, 10, 7)
    d(light, -7, -6, 6, 2)
    d(dark, -9, -3, 19)
    d(ink, -11, -2, 25, 5)
    d(trim, -10, -1, 23, 2)
    disk(ink, 5, -5, 5)
    disk('#956147', 5, -5, 4)
    disk('#ffcd77', 5, -5, 3)
    disk(cream, 6, -6, 2)
    d(dark, -10, 1, 3, 8)
  } else if (style === 'quill' || style === 'plume') {
    const plume = style === 'plume'
    disk(ink, -3, -3, 12, 6)
    disk(color, -3, -3, 11, 5)
    d(light, -10, -6, 7)
    d(dark, -11, -1, 22, 3)
    const sway = Math.round(Math.sin(n * 0.78) * 2)
    const end = plume ? -19 : -14
    line(ink, -6, -2, -15 + sway, end, 5)
    line(plume ? trim : cream, -6, -3, -15 + sway, end, 3)
    line(dark, -6, -2, -9 + sway, -10)
    disk(trim, -7, 0, 3)
    if (plume) {
      disk(dark, -11, 5, 4)
      disk(cream, -11, 6, 2)
      d(trim, -11, 8, 1, 5)
    }
  } else if (style === 'bloom') {
    for (let j = -1; j <= 1; j++) {
      const u = j * 7,
        v = j === 0 ? -5 : -2
      disk(ink, u, v, 6)
      for (const k of [-1, 1]) {
        disk(color, u + k * 3, v, 3)
        disk(trim, u, v + k * 3, 3)
      }
      disk('#fff0a3', u, v, 2)
    }
    line('#78af63', -10, 0, -12, 11, 2)
    disk(trim, -12, 9, 3)
  } else if (style === 'reel') {
    d(dark, -10, -2, 21, 4)
    for (const x of [-7, 5]) {
      disk(ink, x, -6, 7)
      disk(color, x, -6, 6)
      disk(trim, x, -6, 2)
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2 + (n * Math.PI) / 16
        disk(ink, x + 4 * Math.cos(a), -6 + 4 * Math.sin(a), 1)
      }
    }
    d(light, 1, -2, 4)
    d(trim, -11, 2, 2, 9)
    d(ink, -12, 11, 4, 4)
  } else if (style === 'prism') {
    for (const j of [-1, 1, 0]) {
      const x = j * 7,
        y = j ? -9 : -15
      hull(b, ink, [
        [x - 6, 0],
        [x + j * 5, y - 2],
        [x + 6, 1],
      ])
      hull(b, color, [
        [x - 4, -1],
        [x + j * 5, y + 2],
        [x + 4, 0],
      ])
      line(trim, x + j * 5, y + 1, x - 3, 0, 2)
    }
    d(dark, -10, -2, 20, 4)
    disk(trim, 2, 0, 2)
    d(cream, 2, -1)
  } else if (style === 'veil' || style === 'snow' || style === 'hood') {
    for (let i = 0; i < 3; i++) {
      disk(ink, -2 - i * 2, -4 - i * 2, 11 - i * 2, 6)
      disk(i === 1 ? dark : color, -2 - i * 2, -4 - i * 2, 10 - i * 2, 5)
    }
    d(light, -9, -10, 6, 2)
    d(ink, -12, -3, 23, 6)
    d(trim, -11, -2, 21, 4)
    if (style === 'snow') {
      for (let x = -10; x < 9; x += 3) d(dark, x, -2, 1, 3)
      disk(ink, -6, -14, 5)
      disk(light, -6, -14, 4)
      disk(cream, -7, -15, 3)
      d(trim, -10, 0, 4, 10)
    } else if (style === 'veil') {
      d(trim, -7, 8, 16, 4)
      line(dark, -9, 7, 5, 10)
    } else {
      for (let y = -9; y <= 8; y++) d(color, -12, y, 5)
      disk(trim, -7, 5, 2)
    }
  } else if (style === 'fold') {
    hull(b, ink, [
      [-15, 1],
      [0, -15],
      [14, 2],
    ])
    hull(b, '#fff2c5', [
      [-12, 0],
      [0, -13],
      [0, 0],
    ])
    hull(b, '#d19f78', [
      [0, 0],
      [0, -13],
      [12, 0],
    ])
    line(cream, -10, 0, -1, -10)
    d(ink, -12, -1, 25, 4)
    d(trim, -11, 0, 23, 2)
    d(dark, -1, 0, 2, 2)
  } else if (style === 'pilot' || style === 'dive' || style === 'radio') {
    // The forward earpiece is behind the face in profile.
    d(ink, -10, -4, 21, 5)
    d(dark, -9, -3, 19, 3)
    d(light, -6, -3, 9)
    if (style === 'radio') {
      line(ink, -10, 2, -14, -13, 2)
      disk(ink, -14, -13, 3)
      disk(n < 3 ? cream : trim, -14, -13, 2)
      d(dark, 7, -1, 3, 4)
    } else {
      const dive = style === 'dive'
      for (const x of [-3, 5]) {
        disk(ink, x, -3, 5)
        disk(trim, x, -3, 4)
        disk('#31516d', x, -3, 3)
        d('#63a5b2', x - 2, -5, 5, 3)
        d('#d1fcf2', x - 2, -5, 2)
        d('#d1fcf2', x - 1, -4)
      }
      if (dive) {
        d(ink, -6, 10, 16, 4)
        d(trim, -5, 11, 14, 2)
        for (const x of [2, 5, 8]) d(dark, x, 11, 1, 2)
      }
    }
    disk(ink, -8, 5, 5)
    disk(color, -8, 5, 4)
    disk(dark, -8, 5, 3)
    disk(trim, -8, 5, 2)
    d(cream, -9, 4, 2)
  } else if (style === 'wind' || style === 'stars') {
    for (let j = -2; j <= 2; j++) {
      const v = -3 - (j % 2 === 0 ? 0 : 3)
      disk(ink, j * 4, v, 6)
      disk(style === 'wind' ? '#b89aa7' : dark, j * 4, v, 5)
      if (style === 'wind') disk('#f6e0cc', j * 4 - 1, v - 1, 4)
    }
    d(trim, -11, 0, 21, 2)
    if (style === 'stars') {
      d(light, 3, -10, 4)
      disk(cream, -6, -8, 6)
      disk(dark, -4, -10, 5)
      d(trim, 4, -6, 5)
      d(trim, 6, -8, 1, 5)
    }
  } else {
    const w = style === 'cap' ? 9 : style === 'pack' ? 11 : 15
    disk(ink, -1, -3, 10, 7)
    disk(color, -1, -3, 9, 6)
    d(light, -6, -8, 6)
    d(light, -8, -7, 3, 2)
    d(dark, 5, -6, 2, 4)
    d(trim, -10, -4, 17, 3)
    d(ink, style === 'cap' ? -7 : -w, -1, 2 * w + 1, 4)
    d(color, style === 'cap' ? -6 : 1 - w, 0, 2 * w - 1, 2)
    if (style === 'pack' || style === 'brim') {
      line('#39715b', -5, -3, -11, -14, 2)
      line('#86b466', -6, -5, -10, -13, 3)
      disk(trim, -6, -3, 2)
    }
    d(light, 2, 0, w - 2)
    if (style === 'rain' || style === 'storm') {
      d(ink, -12, 2, 6, 11)
      d(color, -11, 2, 4, 10)
      d(dark, -8, 4, 2, 8)
      d(trim, -11, 10, 3)
    }
  }
}

// The narrow coat ends higher than the others. Keep the trousers under
// its hem on every step, including the frame where the shoulders rise.
export function tailoredLegs(cut, color, trim) {
  return {
    y: cut === 'cardigan' ? -13 : cut === 'small' ? -6 : -10,
    wide: cut === 'small' || cut === 'cardigan' ? 3 : 4,
    cloth: [blend(color, ink, 0.5), blend(color, ink, 0.72)],
    boot: [blend(trim, '#763c41', 0.54), blend(trim, ink, 0.68)],
  }
}

// Positions are measured from the hem, so the straps stay attached when
// the wearer sits down, waves, or changes stride.
function traveller([cut, style, hue, tone, color, trim, work]) {
  const hair = hairs[hue],
    skin = skins[tone]
  const dark = blend(color, ink, 0.5),
    hi = blend(color, cream, 0.37)
  const cloth = [color, hi, dark, trim, blend(trim, ink, 0.55)]
  const high = cut === 'cardigan' ? 26 : cut === 'small' ? 14 : 20
  const y = 3 - high
  const face = head({
    skin,
    hair,
    top: -high - 10,
    hat(b, p) {
      headwear(b, style, color, dark, trim, p.n)
    },
    worn(b) {
      if (style === 'storm' || style === 'snow' || style === 'cap') {
        b.disk(ink, 1, 12, 7, 5)
        b.disk(hair.h, 1, 12, 6, 4)
        b.disk(hair.H, 1, 11, 6, 4)
        b.d(hair.h, 0, 10, 5)
        b.d(hair.h, -3, 12, 1, 3)
        b.d(hair.h, 2, 14, 1, 2)
      }
      if (['rain', 'wind', 'pack', 'brim', 'prism', 'bloom'].includes(style))
        for (let i = 0; i < 4; i++) {
          const u = -8 - (i % 2),
            v = 6 + i * 3
          b.disk(ink, u, v, 3)
          b.disk(hair.h, u, v, 2)
          b.d(i === 3 ? trim : hair.H, u - 2, v - 1, 3, 2)
        }
    },
  })
  return folk({
    pace: 4,
    parts: {
      face,
      body: sewn(cut, cloth),
      skin,
      sleeve: sleeveOf(cloth),
      reach: cut === 'small' ? 0.72 : cut === 'cardigan' ? 0.94 : 0.85,
      cuff: trim,
      shoulders: shouldersOf(cut, y),
      hip: cut === 'small' ? -6 : cut === 'cardigan' ? -12 : -9,
      legs: tailoredLegs(cut, color, trim),
      lap: cut === 'robe' || cut === 'dress' ? [color, dark] : undefined,
      long: cut === 'robe',
      work,
      behind(b, p) {
        const { d, disk } = b
        if (['pack', 'snow', 'pilot', 'radio', 'dive'].includes(style)) {
          const base = p.seat === undefined ? Math.min(-3, y + 14) : -high + 10
          d(ink, -16, y - 5, 12, base - y + 5)
          d(ink, -17, y - 2, 12, base - y + 1)
          d(dark, -15, y - 3, 10, base - y + 2)
          d(color, -15, y, 5, base - y - 2)
          d(hi, -15, y, 2, base - y - 3)
          d(ink, -16, y + 2, 9, 3)
          d(trim, -16, y + 3, 9)
          d(cream, -12, y + 3, 2, 2)
          disk(ink, -12, y - 6, 6)
          disk(trim, -12, y - 6, 5)
          disk(dark, -12, y - 6, 3)
          disk(hi, -12, y - 6, 1)
        }
        if (['snow', 'veil', 'wind', 'hood'].includes(style)) {
          for (let i = 0; i < 20; i++) {
            const v = y - 2 + Math.sin(i * 0.38 - p.n * 0.8) * i * 0.12 + i * 0.23
            d(ink, -5 - i, v - 1, 2, 6)
            d(dark, -5 - i, v, 2, 4)
            d(trim, -5 - i, v, 2, 3)
            if (i === 16) d(hi, -5 - i, v, 1, 3)
          }
        }
      },
      over(b) {
        b.d(dark, -7, y - 2, 15, 3)
        b.d(trim, -7, y - 3, 15, 2)
        b.disk(hi, -4, y - 2, 2)
      },
    },
  })
}

export function local(who, id) {
  if (who === 'beekeeper' && id === 'ember') return hob
  const outfit = who === 'keeper' ? watchers[id] : who === 'hiker' ? walkers[id] : trades[who]?.[id]
  if (!outfit) return
  if (!cache.has(outfit)) cache.set(outfit, traveller(outfit))
  return cache.get(outfit)
}
