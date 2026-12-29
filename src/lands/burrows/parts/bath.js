import { ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { load } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { darn } from './darn.js'
import { picture } from '../../kit/parts/switches/pictures.js'

const R = Math.round

const draw = ({ d, disk }, w, h) => {
  // Four feet of a lion that has never been seen here.
  for (const u of [4, w - 10]) {
    d(ink, u, h - 5, 7, 5)
    d('#c57351', u + 1, h - 4, 5, 3)
  }
  for (let v = 0; v < h - 4; v++) {
    const slim = v < 4 ? 0 : R(((v - 4) / 12) ** 2 * 5)
    d(ink, slim, v, w - 2 * slim, 1)
    if (v < 1 || v > h - 6) continue
    d('#c9a27a', slim + 1, v, w - 2 * slim - 2, 1)
    d('#fff3bb', slim + 1, v, w - 2 * slim - 9, 1)
    d('#8a6b6a', w - slim - 5, v, 4, 1)
  }
  d(ink, 0, 3, w, 1)
  d('#fff3bb', 0, 0, w, 2)
  d('#c9a27a', 2, 2, w - 4, 1)
  disk('#fff3bb', w - 5, 1, 3, 2)
  d('#4a9392', 8, 9, 12, 1)
}

/** The tub of the moles. It swims, and somebody may stand on it; it is far too heavy to carry. */
export const bathtub = (more = {}) =>
  load({ name: 'bathtub', w: 34, h: 20, floats: true, solid: true, lifts: false, paint: draw, ...more })

const head = [
  '....KKKKKKK.......',
  '..KKAABBAAAKK.....',
  '.KAABBAAAAAAAK....',
  '.KAAAAAAAAAAAK....',
  'KBBBBBBBBBBBBBK...',
  'KmmmmmmMMMMMMMKK..',
  'KmMMMMwMMMwMMMppK.',
  'KMMMMMMMMMMMMMpqK.',
  '.KMMMMMMMMMMDDKK..',
  '..KDDDDDDDDDKK....',
]
const towel = [
  '..KTTTTTTTTTK.....',
  '.KTUUTTTTTTTTK....',
  '.KUUUUUUUUUUUK....',
  '.KTTTTTTTTTTTK....',
  '.KUUUUUUUUUUUK....',
  '.KTTTTTTTTTTTK....',
  '..KKKpqKKKpqK.....',
]
const mirrored = (rows) => rows.map((row) => [...row].reverse().join(''))
const fur = {
  K: ink,
  M: '#6b5f8c',
  m: '#9b8cc0',
  D: '#443a63',
  p: '#f39b9b',
  q: '#c06a78',
  w: '#fff3bb',
}
const wool = [
  { A: '#d9655a', B: '#fff3bb', T: '#d07a80', U: '#fff3bb' },
  { A: '#4a9392', B: '#dfeee0', T: '#7fb6bd', U: '#dfeee0' },
  { A: '#c98a2e', B: '#ffe98f', T: '#c98a2e', U: '#fff3bb' },
].map((one) => ({ ...fur, ...one }))
const sitting = [...head, ...towel]
const views = {
  sitting: [sitting, mirrored(sitting)],
  head: [head.slice(0, 8), mirrored(head.slice(0, 8))],
}

/** A mole with a bathing cap, its foot or the water at `y`, `way` it looks. */
const bather = (b, pose, x, y, n, way) => {
  const rows = views[pose][way > 0 ? 0 : 1]
  plot(b, rows, wool[n], x - (way > 0 ? 7 : 11), y - rows.length)
}

const bathing = {
  layer: 1,
  start(it) {
    it.look = 0
    it.way = 1
  },
  regard(it, w, x) {
    it.look = w.time + 3
    it.way = x < it.x ? -1 : 1
  },
  step(it, w) {
    if (w.time < it.look || Math.abs(w.hero.x - it.x) > 150) return
    it.way = w.hero.x < it.x ? -1 : 1
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    const t = w.reduced ? 0 : w.time
    // Two sit on the edge with a towel, and look now and then at the third.
    bather(b, 'sitting', x - 9, y + R(Math.sin(t * 1.3) * 0.6), 0, it.way)
    bather(b, 'sitting', x + 8, y + R(Math.sin(t * 1.3 + 2) * 0.6), 1, t % 11 < 8 ? it.way : 1)
  },
  // That one is in it, up to the nose.
  over(it, b, w) {
    if (!w.meets(it) || !it.afloat) return
    const t = w.reduced ? 0 : w.time
    const x = R(it.x + it.afloat + 13 * Math.sin(t * 0.35))
    const level = w.levelAt(x, it.y + 12)
    if (level === null) return
    bather(b, 'head', x, R(level + 1 + Math.sin(t * 1.7)), 2, Math.cos(t * 0.35) >= 0 ? 1 : -1)
    b.d('#dfeee0', x - 11, R(level), 5, 1)
    b.d('#dfeee0', x + 9, R(level), 5, 1)
  },
}

/** The night shift in bathing caps, on the edge of a dam. `afloat` px beside them swims the third. */
export const bathers = (more = {}) => ({ kind: bathing, w: 34, h: 24, ...more })

const [green, pale, dull] = ['#4a9392', '#99e3ca', '#33595f']
// A short bend: out of the rock, round, and down.
const pipe = still(24, 26, (b) => {
  b.disk(ink, 10, 11, 10, 9)
  b.d(ink, 0, 2, 11, 17)
  b.d(ink, 1, 10, 20, 11)
  b.disk(dull, 10, 11, 9, 8)
  b.d(dull, 0, 3, 10, 9)
  b.disk(green, 9, 9, 8, 6)
  b.d(green, 0, 3, 9, 8)
  b.d(pale, 0, 4, 11, 1)
  b.d(dull, 3, 11, 17, 9)
  b.d(green, 5, 11, 8, 9)
  b.d(pale, 5, 12, 1, 8)
  // Where it leaves the rock, and round its mouth.
  b.d(ink, 0, 0, 5, 21)
  b.d(green, 0, 1, 4, 19)
  b.d(pale, 3, 1, 1, 19)
  b.d(ink, 0, 19, 23, 6)
  b.d(green, 1, 20, 21, 4)
  b.d(pale, 1, 20, 21, 1)
  b.d('#0d1f2b', 4, 24, 15, 1)
})
const plate = still(18, 18, (b) => {
  b.d(ink, 0, 0, 18, 18)
  b.d('#33595f', 1, 1, 16, 16)
  b.d('#4a9392', 1, 1, 16, 1)
  picture(b, 'fish', 9, 9, '#dfeee0', '#7fb6bd')
  for (const [u, v] of [[2, 2], [15, 2], [2, 15], [15, 15]]) b.d('#99e3ca', u, v, 1, 1) // prettier-ignore
})

/**
 * The end of a green pipe that sticks out of the rock to the right, with the fish of the waterworks on its plate.
 * Its square is the open one beside the rock.
 */
export const fishpipe = (more = {}) => ({
  free: true,
  w: 30,
  h: 22,
  kind: {
    layer: 1,
    paint(it, b,w) {
      const x=R(it.x),y=R(it.y)
      // A battered collar, with the plate riveted to it.
      b.d(ink,x-17,y-25,10,24)
      b.d(dull,x-16,y-24,7,22)
      b.d(green,x-15,y-24,2,21)
      pipe(b.ctx, it.x + 1, it.y + 2)
      plate(b.ctx, it.x - 14, it.y - 26)
      const shelf=y+14
      // Water leaves a pale salt rim along the banks at its old height.
      for (const [dx,len] of [[-45,18],[65,32]]) {
        const at=y+66
        for(let k=0;k<len;k++) {
          const px=x+dx+k
          if(w.plane.filled(px,at,at+1))continue
          b.d(k%9===0?'#5d8089':'#3b5669',px,at,1,1+(k%7===0?2:0))
        }
      }
      if(!w.on(it.land,'home:burrows-2'))darn(b,x+72,shelf+3,1)
    },
  },
  ...more,
})
