import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { breathOf } from './breath.js'
import { mossAt } from './moss.js'
import { darn } from './darn.js'

const R = Math.round
// Patchwork: every bed has got its own three wools.
const wools = [
  ['#a04a68', '#7a3458', '#d07a80'],
  ['#56685a', '#3d4a50', '#7d8a63'],
  ['#9f514b', '#6d3945', '#c57351'],
  ['#4a6b7c', '#324a5e', '#7fb6bd'],
  ['#b3802f', '#7b4442', '#e8a95e'],
  ['#6b5a8a', '#4a3a66', '#9a86b4'],
  ['#c57351', '#7a3f49', '#ffcc87'],
]

/** A small bed from the side: two posts, a mattress, and boards that somebody has bitten to length. */
const frame = (wide) =>
  still(wide + 4, 17, ({ d }, w) => {
    d(ink, 0, 0, 5, 17)
    d('#a65d4a', 1, 1, 3, 15)
    d('#ffcc87', 1, 1, 3, 1)
    d('#7b4442', 3, 2, 1, 14)
    d(ink, w - 5, 5, 5, 12)
    d('#a65d4a', w - 4, 6, 3, 10)
    d('#ffcc87', w - 4, 6, 3, 1)
    d(ink, 4, 10, w - 8, 5)
    d('#7b4442', 4, 11, w - 8, 3)
    d('#d08a5c', 4, 11, w - 8, 1)
  })
const narrow = frame(20)
const broad = frame(40)

// The headboard can be higher than the foot as the hill inhales.
function legs(it,b,w) {
  const y=R(it.y)
  for(const side of [-1,1]){
    const x=R(it.x+side*it.w/2)
    const drop=R(mossAt(it,w,x)-y)
    if(drop<=0)continue
    b.d(ink,x-2,y-1,5,drop+1)
    b.d('#7b4442',x-1,y-1,3,drop)
  }
}

function quilt(b, x, y, wide, n, rise = 0) {
  const [wool, dark, light] = wools[n % wools.length]
  for (let u = 0; u < wide; u++) {
    const s = u / (wide - 1)
    const h = R(rise * Math.sin(Math.min(1, s * 1.15) * Math.PI))
    const patch = (u >> 2) % 3
    b.d(ink, x + u, y - h - 1, 1, 1)
    b.d(patch === 1 ? light : wool, x + u, y - h, 1, 5 + h)
    b.d(dark, x + u, y + 3, 1, 3)
    if (u % 4 === 0) b.d(dark, x + u, y - h + 1, 1, 2)
  }
}

/** The head of a sleeper on its pillow, all nose. `way` 1 lies with the face up, -1 has turned round. */
function head(b, x, y, n, { up, turned, breath }) {
  const v = y - (up ? 7 : 0)
  b.d('#dfeee0', x - 1, y - 2, 9, 4)
  b.d('#a9b8b4', x - 1, y + 1, 9, 1)
  b.disk(ink, x + 3, v - 3, 5, 4)
  b.disk('#54404a', x + 3, v - 3, 4, 3)
  b.d('#7b6068', x + 1, v - 6, 4, 1)
  // A cap with a bobble, knitted by the same hand as everything here.
  const wool = wools[(n + 2) % wools.length]
  b.d(wool[0], x - 2, v - 6, 4, 5)
  b.d(wool[2], x - 1, v - 5, 1, 4)
  b.d('#fff3bb', x - 4, v - 4 + (breath > 0.5 ? 0 : 1), 2, 2)
  if (turned) return
  b.d(ink, x + 5, v - 7 - (breath > 0.6 ? 1 : 0), 4, 4)
  b.d('#d07a80', x + 5, v - 6 - (breath > 0.6 ? 1 : 0), 3, 2)
  if (up) {
    // Awake for once: two small eyes that see very little.
    b.d('#fff3bb', x + 3, v - 5, 1, 1)
    b.d('#fff3bb', x + 5, v - 3, 1, 1)
  } else b.d(ink, x + 3, v - 4, 2, 1)
}

const kind = {
  layer: 0,
  start(it) {
    it.up = it.wetFor = 0
    it.turned = false
  },
  // What drips on somebody who is asleep.
  fill(it, w) {
    if (it.n === undefined) return
    it.drops = (it.drops ?? 0) + 1
    if (it.drops % 3) return void (it.wetFor = 0.4)
    it.turned = !it.turned
    w.noise('cloth', it.x, it.y, { soft: true })
  },
  step(it, w, dt) {
    it.y = mossAt(it, w, it.x)
    it.up = Math.max(0, it.up - dt)
    it.wetFor = Math.max(0, it.wetFor - dt)
    const { ward } = it.land.state
    if (it.n !== undefined && ward && ward !== it.roused) {
      it.roused = ward
      // One after the other, along the wall, and down again.
      it.wake = w.time + it.n * 0.07
    }
    if (it.wake && w.time > it.wake) {
      it.wake = 0
      it.up = 1.5
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x - it.w / 2), R(it.y)]
    const breath = w.reduced ? 0.4 : ((breathOf(w)?.t ?? 0) / 8 + it.n * 0.13) % 1
    const chest = 0.5 - 0.5 * Math.cos(breath * 2 * Math.PI)
    legs(it,b,w)
    narrow(b.ctx, R(it.x), y)
    head(b, x + 3, y - 8, it.n, { up: it.up > 0 || it.wetFor > 0, turned: it.turned, breath: chest })
    quilt(b, x + 8, y - 9, it.w - 11, it.n, 2 + 2 * chest)
  },
}

/** A small bed in the row, with a mole in it. `n` which one, from 0; they all have their own wool. */
export const bed = ({ n, ...more }) => ({ kind, n, w: 20, h: 14, ...more })

/** Whether the guest it was made for has come, and lies in it. */
const beside = (it, h) => Math.abs(h.x - it.x) < it.w / 2 && Math.abs(h.y - it.y) < 14
const taken = (it, w) => w.hero.sit > 0.4 && beside(it, w.hero) && w.on(it.land, 'home:burrows-2')
// So long she sits there before the blanket comes.
const tucks = 1.4

const spare = {
  layer: 0,
  rests: taken,
  start(it) {
    it.dent = 0
    it.guest = 0
  },
  box: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - 11, bottom: it.y - 5, ledge: true }), // prettier-ignore
  landed(it, w, body, speed) {
    it.dent = Math.min(3, speed / 90)
    w.noise('cloth', it.x, it.y - 10, { soft: true })
  },
  step(it, w, dt) {
    it.y = mossAt(it, w, it.x)
    it.dent += (0 - it.dent) * Math.min(1, dt * 7)
    const before = it.guest
    it.guest = taken(it, w) ? it.guest + dt : 0
    // Whoever sits down before it is in it already.
    if (it.guest && w.hero.ground !== it) Object.assign(w.hero, { y: it.y - 11, ground: it })
    if (before < tucks && it.guest >= tucks) w.noise('cloth', it.x, it.y - 12, { soft: true })
  },
  near(it, b, w) {
    if (it.guest < tucks) return
    // Up to the chin, and folded in at both sides.
    const up = w.reduced ? 1 : Math.min(1, (it.guest - tucks) / 0.5)
    const [x, y] = [R(w.hero.x) - 14, R(it.y) - 11]
    quilt(b, x, y - R(3 * up), 30, 6, R(9 * up))
    b.d('#eef6e6', x + 6, y - R(12 * up), 17, 3)
    b.d('#c9d7e8', x + 6, y - R(12 * up) + 2, 17, 1)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x - it.w / 2), R(it.y)]
    const dent = R(it.dent)
    legs(it,b,w)
    broad(b.ctx, R(it.x), y)
    quilt(b, x + 13, y - 10 + dent, it.w - 16, 6)
    if (!w.on(it.land,'home:burrows-2')) darn(b,x+30,y-10+dent,-1)
    // The pillow. It has been shaken up for a guest who has not come yet.
    b.d(ink, x + 1, y - 16 + dent, 13, 8)
    b.d('#c9d7e8', x + 2, y - 15 + dent, 11, 6)
    b.d('#eef6e6', x + 2, y - 15 + dent, 10, 3)
    b.d('#8993ae', x + 4, y - 11 + dent, 6, 1)
  },
}

/** The free one: larger, made, and soft enough to stand on. Its pillow has feathers. */
export const spareBed = (more = {}) => ({ kind: spare, id: 'spare-bed', w: 2.5 * size, h: 14, ...more })

const seat = {
  layer: 0,
  step(it, w) {
    it.y = mossAt(it, w, it.x)
    const who = it.land.things.find((one) => one.name === it.who)
    if (who) who.y = who.homeY = it.y - 3
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 8, y - 11, 16, 5)
    b.d('#c57351', x - 7, y - 10, 14, 3)
    b.d('#ffcc87', x - 7, y - 10, 14, 1)
    for (const u of [-6, 3]) {
      b.d(ink, x + u - 1, y - 7, 5, 7)
      b.d('#7b4442', x + u, y - 7, 3, 6)
    }
  },
}

/** A stool on the moss. It rises with it, and takes `who` sits on it along. */
export const stool = ({ who, ...more }) => ({ kind: seat, who, w: 16, h: 11, ...more })

// A slatted stand bolted to the wall above the beds. It leaves air
// for the moss to rise and lets the drip through when the pot is away.
const slats = {
  layer:-1,
  box:it=>({left:it.x-11,right:it.x+11,top:it.y,bottom:it.y+4,ledge:true}),
  paint({x,y},b){
    for(const u of [-9,8]) {
      b.d(ink,x+u-2,y-4,5,10)
      b.d('#896361',x+u-1,y-3,3,8)
      b.d('#ffd4a3',x+u,y-2,1,1)
    }
    for(const u of [-10,-5,0,5]){
      b.d(ink,x+u,y,5,5)
      b.d('#a65d4a',x+u,y+1,4,3)
      b.d('#ffcc87',x+u,y+1,4,1)
    }
  }
}
export const stand=(more={})=>({kind:slats,w:22,h:6,dy:-24,free:true,...more})
