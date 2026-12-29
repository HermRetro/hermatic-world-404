import { pose } from '../../kit/parts/creatures/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { cream, peach } from '../../../art/brush.js'
import { prints } from '../texts.js'
import { at } from '../secrets/watch.js'

// 3. Two bells, 1320 pixels apart, and a hare on each of their beams. Whoever rings one and then the other before the
// first has quite faded makes the great bell between them speak, and from then on it strikes the hours.
const fast = 8
const nearly = 12
const colors = { h: '#8a7c96', H: '#5f5470', q: '#b3a3b4' }
const poses = {
  sits: [
    '.....KK...',
    '....KhhK..',
    '...KhhhhK.',
    '...KhhKhK.',
    '..KhhhhqK.',
    '.KHhhhhK..',
    '.KHHhhhK..',
    'KKHHhhqqK.',
    '.KKKKKKK..',
  ],
  pants: [
    '..........',
    '....KKKK..',
    '..KKhhhhK.',
    '...KhhKhK.',
    '..KhhhhqrK',
    '.KHhhhhKr.',
    'KHHHhhhK..',
    'KHHHhqqqK.',
    '.KKKKKKK..',
  ],
  pricks: [
    '....K.K...',
    '...KhKhK..',
    '...KhKhK..',
    '...KhhhK..',
    '...KhhKhK.',
    '..KhhhhqK.',
    '.KHhhhhK..',
    '.KHHhhhK..',
    'KKHHhhqqK.',
    '.KKKKKKK..',
  ],
}
const hares = Object.fromEntries(
  Object.entries(poses).map(([name, rows]) => [name, pose(rows, { foot: 5, colors })]),
)

/** Where the cord of each hangs, the bell itself, and the beam with the hare. The old bits of the bells. */
const places = [
  { bit: 1, x: 1896, bell: [1859, at(1925) - 20], beam: [1847, at(1925) - 42], look: 'sits', dir: 1 },
  { bit: 2, x: 3266, bell: [3271, at(3245) - 46], beam: [3286, at(3245) - 68], look: 'pants', dir: -1 },
]
const great = { x: 2915, y: -470 }

const bells = {
  always: true,
  start(it, w) {
    Object.assign(it, { rung: [-99, -99], bits: w.game?.bells ?? 0, near: -99 })
  },
  step(it, w) {
    // The first time they are rung as they always were.
    const bits = w.game?.bells ?? 0
    for (const [n, { bit }] of places.entries()) if (bits & bit & ~it.bits) rings(it, w, n)
    it.bits = bits
    const { struck } = w.sky
    if (struck !== null && w.kept(it) && !w.sky.rushing)
      w.noise('great-bell', great.x, great.y, { range: 5200 })
    const last = Math.max(...it.rung)
    const age = w.time - last
    if (!w.kept(it) && age < fast && Math.floor(age) !== Math.floor(age - 1 / 60))
      w.noise('tick', w.hero.x, w.hero.y - 30, { soft: true })
  },
}

function rings(it, w, n) {
  const since = w.time - it.rung[1 - n]
  it.rung[n] = w.time
  if (since < nearly) it.near = w.time
  if (since > fast || w.kept(it)) return
  w.noise('great-bell', w.hero.x, w.hero.y - 200)
  ring(w, it.land, places[n].bell[0], places[n].bell[1], { from: 10, to: 150, lasts: 1.6 })
  done(w, it, { x: places[n].x, y: at(places[n].x) - 30 })
}

const cord = {
  touchedBy:{bobbin:true,fork:true,key:true},
  reach: 13,
  sign: { x: 0, y: -44 },
  start: (it) => (it.at = -9),
  prompt: (it, w) => ((w.game?.bells ?? 0) & places[it.n].bit ? prints.ring : null),
  use(it, w, h) {
    it.at = w.time
    const [x, y] = places[it.n].bell
    w.call('bell', x, y, h, 420, { note: it.n ? 3 : 1, shown: true })
    rings(
      it.land.things.find(({ kind }) => kind === bells),
      w,
      it.n,
    )
    return 'operate'
  },
  atop(it, b, w) {
    const all = it.land.things.find(({ kind }) => kind === bells)
    const { beam, look, dir } = places[it.n]
    const up = w.kept(all) || w.time - all.near < 8
    hares[up ? 'pricks' : look](b, beam[0], beam[1], dir)
    const left = Math.ceil(fast - (w.time - Math.max(...all.rung)))
    if (!w.kept(all))
      for (let i=0;i<left;i++) b.d(cream,beam[0]-14+i*4,beam[1]+3,2,2)
    const age = w.time - it.at
    if (age > 1.2) return
    const swing = w.reduced ? 3 : Math.round(4 * Math.cos(age * 9) * (1 - age / 1.2))
    const [x, y] = places[it.n].bell
    for (const side of [-1, 1]) b.d(peach, x + side * 12 + swing, y - 3, 1, 7)
  },
}

export const hare = [
  { kind: bells, id: 'hare', x: 2600, y: at(2600), w: 16, h: 16 },
  ...places.map(({ x }, n) => ({
    kind: cord, id: 'hare-bell-' + n, n, x, y: at(x), w: 14, h: 34,
    // The whole low cord, right back to the little bronze bell.
    ...(n === 0 && { x: 1878, w: 52, reach: 8 }),
  })),
]
