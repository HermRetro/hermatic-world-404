import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { skyTile } from '../../kit/parts/finds/weathers.js'
import { weathers } from './flags/grammar.js'
import { pinned } from '../look/flags.js'

// Six empty frames on the Crown. A square of weather that is set into one of them becomes a word, and the sky knows it.
const R = Math.round
const lift = 22

const frameKind = {
  layer: -2,
  reach: 2,
  // A square carries its own flag pattern. Project it back onto an
  // empty line and decide what to ask of it with the remaining clips.
  acceptsTool: (it,w) => w.kept(it) && !it.line.up && !it.line.hand,
  touchedBy: {
    lens(it,w) {
      it.line.clips = [it.sky,null,null,null]
      w.noise('lens-click',it.x,it.y)
    },
  },
  start(it) {
    it.line = it.land.things.find(one=>one.name==='line-crown')
    it.set = -9
  },
  prompt: (it, w) => (!w.kept(it) && w.found.has('sky:' + it.sky) ? 'Set in' : null),
  use(it, w) {
    done(w, it, { y: it.y - lift - 8 })
    it.set = w.time
    w.call('clank', it.x, it.y, it, 200)
    return 'operate'
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 2, y - lift, 5, lift)
    b.d('#6b7ba6', x - 1, y - lift, 3, lift)
    b.d('#a9b6cf', x - 1, y - lift, 1, lift)
    b.d(ink, x - 9, y - lift - 21, 18, 22)
    b.d('#6b7ba6', x - 8, y - lift - 20, 16, 20)
    b.d('#a9b6cf', x - 8, y - lift - 20, 16, 1)
    b.d('#a9b6cf', x - 8, y - lift - 20, 1, 20)
    const top = y - lift - 18
    if (w.kept(it)) {
      if (!it.line.up && it.line.clips[0]===it.sky) {
        b.d('#fff3bb',x-2,y-lift-25,5,4)
        pinned(b,it.sky,R(it.line.x)-7,y-13)
      }
      skyTile(b, it.sky, x, y - lift - 2, w.reduced ? 0 : t)
      emit(b.ctx, x, y - lift - 10, 24, '#a5f3ee', 0.3)
      return
    }
    // What belongs here is scratched into the iron behind it.
    b.d('#1c2546', x - 8, top, 16, 16)
    pinned(b, it.sky, x - 7, top + 4)
    b.d('#1c2546c4', x - 8, top, 16, 16)
  },
}
/** An iron frame for one square of weather. Each that is set is a word at the mast from then on. */
export const skyFrame = (sky, options) => ({
  kind: frameKind,
  id: 'frame-' + sky,
  sky,
  w: 12,
  h: 40,
  ...options,
})

/** The words of the sky that can be said here by now, for the line of the mast. */
export const spare = (land, w) => weathers.filter((sky) => w.found.has(land.id + '/frame-' + sky))

// The sky itself, as something that obeys. What it was told last is kept, and is still so after loading: then the
// flags that say it hang there as well.
const skyKind = {
  always: true,
  start(it) {
    it.told = false
  },
  obey(it, w, { thing, except, act, turned }) {
    if (except || act !== 'come') return null
    it.land.kept.weather = turned ? '' : thing
    if (!turned) w.set(it.land, it.sets, true, true)
    return true
  },
  unsaid(it) {
    it.land.kept.weather = ''
  },
  step(it) {
    if (it.told) return
    it.told = true
    const { weather } = it.land.kept
    const line = it.land.things.find((one) => one.id === it.land.id + '/line-crown')
    if (!weather || line.up) return
    line.clips = [weather, 'come', null, null]
    line.up = true
    line.rise = 1
    line.hers = true
  },
}
/** `by` the masts that the sky listens to, `sets` once it has been asked for anything. */
export const wholeSky = (options) => ({
  kind: skyKind,
  obeys: weathers,
  w: 1,
  h: 1,
  free: true,
  ...options,
})
