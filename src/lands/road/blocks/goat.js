import { ink } from '../../../art/brush.js'
import { goat } from '../../kit/parts/creatures/goat.js'
import { mood } from '../../kit/parts/creatures/being.js'
import { label } from '../../kit/parts/notes/label.js'
import { prints, signs } from '../texts.js'
import { front } from './brambles.js'
import { blockOf, ground, open } from './block.js'

// The goat behind the brambles, and the note that asks not to untie it. Untied, it eats its way through to the
// other side, and then the note. From then on it belongs to no one.
const post = -1297
const stands = -1272
const R = Math.round
const notes = [signs.goat, signs.goatAgain, signs.goatLast].map((text) =>
  label({ text, width: 54, up: 43, look:'card' }),
)

/** @type {any} */
const free = goat({ keen: 90 }).kind
const pace = 74

/** Walks there. True once it is there. */
function trot(it, w, x, dt) {
  const far = x - it.x
  if (Math.abs(far) < 2) {
    it.pace = 0
    return true
  }
  if (it.mood !== 'walk') mood(it, 'walk')
  it.dir = Math.sign(far)
  it.x += it.dir * Math.min(Math.abs(far), pace * dt)
  it.pace = pace
  it.gait += pace * dt
  return false
}
function chew(it, w) {
  it.pace = 0
  if (it.mood !== 'eat') mood(it, 'eat')
  if (w.ticks % 40 === 0) w.noise('chew', it.x, it.y)
}

// What it is about: on its rope, busy with the thorns, busy with the note, or a goat.
const does = {
  tied(it, w) {
    it.pace = 0
    if (it.mood !== 'full') mood(it, 'full')
    it.dir = Math.sign(w.hero.x - it.x) || 1
    // It pulls at its rope towards what grows there.
    if (Math.abs(w.hero.x - it.x) > 170) it.dir = 1
  },
  thorns(it, w, dt) {
    const wall = blockOf(w, 'brambles')
    if (wall.since === Infinity) return (it.does = 'note')
    if (wall.since === null) {
      if (trot(it, w, front(0) - 12, dt)) open(w, 'brambles')
      return
    }
    it.x = front(wall.since / wall.lasts) - 13
    it.dir = 1
    it.gait += 11 * dt
    chew(it, w)
  },
  note(it, w, dt) {
    const { kept } = it.land
    if (!trot(it, w, post + 15, dt)) return
    it.dir = -1
    chew(it, w)
    if ((it.chewed += dt) < 1.6) return
    it.chewed = 0
    it.waited = 0
    kept.goat = Math.min(kept.goat + 1, notes.length - 1)
    it.land.state.note = false
    w.noise('goat', it.x, it.y)
    mood(it, 'full')
    it.does = 'nothing'
  },
}

const kind = {
  ...free,
  name: 'goat',
  paint: undefined,
  start(it, w) {
    free.start(it, w)
    it.chewed = it.waited = 0
    it.does = w.found.has('road/brambles') ? 'nothing' : 'tied'
    it.land.state.note = true
    // Meanwhile somebody has written a new one.
    it.x = it.does === 'tied' ? stands : -1215
    it.y = ground(it.x)
    it.homeX = it.x
  },
  step(it, w, dt) {
    if (!does[it.does]) {
      free.step(it, w, dt)
      // Paper is paper. It takes its time over the second one.
      const near = Math.abs(w.hero.x - it.x) < 260 && it.under && ['stand', 'full'].includes(it.mood)
      if (it.land.state.note && it.land.kept.goat === 1 && near && (it.waited += dt) > 14)
        it.does = 'note'
      return
    }
    it.clock += dt
    does[it.does](it, w, dt)
    it.y = ground(it.x)
    it.under = null
  },
  hear: (it, w, call) => (does[it.does] ? null : free.hear(it, w, call)),
  // On a road one gets past a goat. Its back is a step like any goat's.
  push: undefined,
  box(it, w) {
    const back = does[it.does] ? null : free.box(it, w)
    return back && { ...back, ledge: true }
  },
  atop(it, b, w, t) {
    free.paint(it, b, w, t)
    if (it.does !== 'tied') return
    // The rope from the post to its neck, slack, for it has given up.
    const [x, y] = [post + 3, ground(post) - 15]
    const [u, v] = [it.x + it.dir * 6, it.y - 14]
    for (let i = 0; i <= 16; i++) {
      const p = i / 16
      b.d('#d9bf9e', R(x + (u - x) * p), R(y + (v - y) * p + 20 * p * (1 - p)), 2, 1)
    }
  },
}

const stake = {
  // The thorns stop her a few steps past the post, and there she has to be able to do something about them.
  reach: 36,
  opens: true,
  sign: { rise: 50 },
  layer: -1,
  start(it) {
    it.beside = false
    it.read = 0
  },
  step(it, w, dt) {
    if (!it.land.state.note) return
    const h = w.hero
    const stays = Math.abs(h.x-it.x)<22 && Math.abs(h.y-it.y)<12 && Math.abs(h.vx)<10
    it.read = stays ? it.read+dt : 0
    notes[it.land.kept.goat].kind.step(it, w)
  },
  touchedBy:{bobbin:true},
  prompt: (it, w) => (goatOf(w).does === 'tied' ? prints.untie : null),
  use(it, w) {
    goatOf(w).does = 'thorns'
    w.noise('rope', it.x, it.y - 14)
    w.call('goat', it.x, it.y, it, 200)
    return 'operate'
  },
  atop(it, b, w) {
    const { d } = b
    const [x, y] = [it.x, it.y]
    d(ink, x - 4, y - 21, 9, 23)
    d('#694459', x - 3, y - 20, 7, 21)
    d('#bf7161', x - 3, y - 20, 2, 21)
    d('#ffcc87', x - 3, y - 20, 7)
    const tied = goatOf(w).does === 'tied'
    d(ink, x - 5, y - 17, 11, tied ? 6 : 4)
    d('#d9bf9e', x - 4, y - 16, 9, 1)
    if (tied) d('#a88f7f', x - 4, y - 14, 9, 2)
    else for (let v = 0; v < 13; v++) d('#d9bf9e', x + 5 + (v >> 2), y - 15 + v)
    if (!it.land.state.note) return
    // A small folded warning tied to the stake. She can read it if she
    // pauses here. The goat unfolds it too, just before eating it.
    d(ink, x-10, y-27, 13, 10)
    d('#cfb081', x-9, y-26, 11, 8)
    d('#ffe3a2', x-9, y-26, 8, 2)
    d('#7c5547', x-8, y-22, 5)
    d('#975047', x, y-25, 2, 3)
    if (it.read>0.45 || (goatOf(w).does==='note' && goatOf(w).chewed>0)) {
      const note=notes[it.land.kept.goat]
      b.line(ink,x-5,y-26,x-17,y-44,3)
      b.line('#bd9669',x-4,y-25,x-16,y-44)
      note.kind.paint({x:x-13-Math.round(note.w/2),y},b,w)
    }
  },
}
const goatOf = (w) => w.lands.get('road').things.find((it) => it.name === 'brambles-goat')

export const pasture = [
  { kind: stake, id: 'brambles-post', x: post, y: ground(post), w: 12, h: 22 },
  { ...goat({ keen: 90 }), kind, id: 'brambles-goat', x: stands, y: ground(stands), free: true },
]
