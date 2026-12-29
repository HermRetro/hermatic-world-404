import { cream, ink, peach } from '../../../art/brush.js'
import { topAt } from './ice.js'
import { prompts } from '../../words.js'

// A suitcase that walks. It is always one carriage ahead of whoever comes from the tail, and trots off to the
// front as soon as it hears steps behind it. It only knows about people who follow. Met from the front it sits
// down, thinks, and opens.
const size = 16
const homes = [58, 96, 146, 216, 252, 304, 338]
const last = 352
const trot = 170
const R = Math.round
// Over the buffers it jumps.
const gaps = [
  [150, 154],
  [158, 162],
  [198, 202],
]
const colOf = (land, x) => (x - land.left) / size
const xOf = (land, col) => land.left + col * size

const crossing = (it,col) => gaps.find(([from,to]) =>
  col>from-1 && col<to+1 && (from!==150 || it.flap?.open))

function blocked(it,w) {
  const x=it.x+18
  return w.plane.filled(x,it.y-30,it.y-1) || w.boxes.some(box=>!box.ledge &&
    box.top<it.y && box.bottom>it.y-27 && x>=box.left && x<box.right)
}

const kind = {
  always: true,
  layer: 1,
  // It waits for a guard. She still needs to meet it face to face.
  acceptsTool:it=>it.spot!==null && !it.open && !crossing(it,colOf(it.land,it.x)),
  touchedBy:{
    flag(it,w) {
      it.wait=w.time+4
      it.state='stands'
      it.eye=-1
      w.noise('steps',it.x,it.y)
    },
  },
  reach: 15,
  start(it, w) {
    it.open = !!w.on(it.land, it.sets)
    it.state = it.open ? 'open' : 'stands'
    it.t = it.walked = 0
    it.dir = 1
    it.spot = it.open ? it.land.kept.caseAt : null
    if (it.spot !== null) it.x = xOf(it.land, it.spot)
  },
  step(it, w, dt) {
    it.t += dt
    it.flap??=it.land.things.find(one=>one.name==='flap')
    it.y=topAt(it.land,it.x)
    if (it.open) return
    const h = w.hero
    const { land } = it
    const col = colOf(land, h.x)
    // Not where she looks: it gets up and goes on while nobody sees it.
    const seen = Math.abs(h.x - it.x) < 430 && h.y > land.top + 12 * size
    if (it.spot === null || (!seen && it.state !== 'runs')) {
      const next = homes.find((one) => one > col + 26) ?? null
      const back = homes.filter((one) => one < col - 30).pop() ?? null
      // Whoever comes from the front meets it on its way; it has not heard anybody yet.
      const before = it.spot !== null && it.spot < col
      if (before && col - it.spot < 70) return
      const goal = before ? (back ?? it.spot) : (next ?? back ?? homes[0])
      if (it.spot === goal) return
      if (Math.abs(xOf(land, goal) - h.x) < 430) return
      Object.assign(it, { spot: goal, x: xOf(land, goal), state: 'stands' })
      return
    }
    tasks[it.state](it, w, dt)
  },
  prompt: (it) => (it.state === 'sits' ? prompts.open : null),
  use(it, w) {
    it.open = true
    it.state = 'open'
    it.t = 0
    it.land.kept.caseAt = colOf(it.land, it.x)
    w.set(it.land, it.sets, true, true)
    w.call('clack', it.x, it.y - 10, it, 140)
    w.puff({ x: it.x, y: it.y - 16, vy: -26, count: 7, colors: [cream, peach, '#c9a0a8'] })
    return 'operate'
  },
  paint(it, b, w) {
    if (it.spot === null) return
    const { d } = b
    const col = colOf(it.land, it.x)
    const gap = crossing(it,col)
    const leap = gap ? Math.sin((Math.PI * (col - gap[0] + 1)) / (gap[1] - gap[0] + 2)) : 0
    const [x, y] = [R(it.x), R(it.y - 16 * leap)]
    const runs = it.state === 'runs' && !w.reduced
    const step = Math.floor(it.walked / 7) % 2
    const legs = it.state === 'sits' || it.open ? 0 : 7
    const up = legs + (runs && step ? 1 : 0)
    // Four short legs in button boots.
    if (legs)
      for (const [n, u] of [-11, -6, 5, 10].entries()) {
        const lift = runs && n % 2 === step ? 2 : 0
        d(ink, x + u - 1, y - 7 - lift, 4, 7)
        d('#a85c50', x + u, y - 7 - lift, 2, 4)
        d(ink, x + u - 1 + (it.dir > 0 ? 1 : -1), y - 3 - lift, 5, 3)
      }
    const top = y - up - 20
    d(ink, x - 16, top, 32, 20)
    d('#8a5a48', x - 15, top + 1, 30, 18)
    d('#c58a5f', x - 15, top + 1, 30, 1)
    d('#5c344a', x - 15, top + 14, 30, 1)
    for (const u of [-16, 12]) for (const v of [0, 16]) d('#ffcc87', x + u, top + v, 4, 4)
    // The labels of twelve towns.
    const tones = ['#a45658', '#3f8a7a', '#dca440', '#4a6a9a', cream, '#8a62a0']
    for (let n = 0; n < 12; n++)
      d(tones[(n * 5) % 6], x - 12 + (n % 6) * 4 + (n > 5 ? 1 : 0), top + (n > 5 ? 9 : 4), 3, 3)
    if (it.open) {
      d(ink, x - 16, top - 11, 32, 12)
      d('#7a4260', x - 14, top - 9, 28, 9)
      d('#c9a0a8', x - 14, top - 1, 28, 2)
      return
    }
    d(ink, x - 5, top - 4, 10, 5)
    d('#c58a5f', x - 4, top - 3, 8, 1)
    if (w.time<it.wait) {
      d(ink,x-8,top-5,16,6)
      for(let i=0;i<4;i++) d(cream,x-7+4*i,top-4+(i%2)*2,3,2)
    }
    // Two clasps, and they look.
    const wink = it.state === 'stands' && w.time % 4.2 < 0.16
    for (const u of [-9, 6]) {
      d(ink, x + u - 1, top + 1, 5, 4)
      d(wink ? '#a85c50' : '#ffcc87', x + u, top + 2, 3, 2)
      if (!wink) d(ink, x + u + 1 + (it.eye ?? 0), top + 2, 1, 2)
    }
  },
}

const tasks = {
  stands(it, w) {
    const h = w.hero
    const dx = h.x - it.x
    it.eye = Math.sign(dx)
    if (Math.abs(h.y - it.y) > 90 || Math.abs(dx) > 150) return
    // Whoever is before it is somebody it meets. Whoever is behind it follows it.
    if (dx > 0 && (h.vx < -4 || Math.abs(dx) < 40)) {
      it.state = 'sits'
      w.call('thud', it.x, it.y, it, 60)
      w.noise('sigh', it.x, it.y - 10, { soft: true })
    } else if (dx < 0 && Math.abs(dx) < 120 && !(w.time < it.wait) && !blocked(it,w)) {
      it.state = 'runs'
      it.dir = 1
      w.noise('creak', it.x, it.y - 10, { soft: true })
    }
  },
  sits(it, w) {
    // It has made up its mind and does not run any more, unless she comes round behind it.
    if (w.hero.x < it.x - 60) it.state = 'stands'
  },
  runs(it, w, dt) {
    const { land } = it
    if(blocked(it,w)) {
      it.state='stands'
      it.eye=-1
      w.noise('creak',it.x,it.y)
      return
    }
    const before = Math.floor(it.walked / 16)
    it.x += trot * dt
    it.walked += trot * dt
    if (Math.floor(it.walked / 16) !== before) w.noise('steps', it.x, it.y, { soft: true })
    const col = colOf(land, it.x)
    if (col < last && Math.abs(it.x - w.hero.x) < 460) return
    // Out of sight it is a carriage farther on, or behind her again if there is no farther.
    it.state = 'stands'
    it.spot = homes.find((one) => one > colOf(land, w.hero.x) + 26) ?? homes[0]
    it.x = xOf(land, it.spot)
  },
}

/** `sets` is kept once it has opened. Its square gives the floor it walks on. */
export const suitcase = ({ sets, ...more }) => ({
  kind,
  id: 'suitcase',
  sets,
  era: 'now',
  free: true,
  w: 32,
  h: 24,
  ...more,
})

/** Where it stands open, for what was in it. */
export const beside = (it) => {
  const one = it.land.things.find((other) => other.name === 'suitcase')
  return one ? [R(one.x) + 26, one.y] : [it.x, it.y]
}
