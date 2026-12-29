import { ink } from '../../../art/brush.js'
import { sing } from './gentlemen.js'
import { sitting } from './onlooker.js'
import { edgeOf, middleOf } from './spot.js'

// The song of seven. While the frogs sing it, others lift their heads out of the water to listen, one more
// with each right note. When it is whole nobody in the marsh makes a sound, and the Long Water goes away.
const R = Math.round
const ease = (u) => u * u * (3 - 2 * u)
const [full, empty] = [30, 57]

/** How long the water stays away, and how long it needs to go and to come. */
const lasts = { away: 180, down: 7, up: 14 }

/** The row the Long Water stands at now. */
export const lakeRow = (land) => full + (empty - full) * ease(land.state.tide ?? 0)
/** A water that is cut off from it by air, and only sinks with it once it is below its own level. */
export const besideLake = (row) => (w, land) => Math.max(row, lakeRow(land))

const ebbing = {
  always: true,
  start(it) {
    it.land.state.tide = 0
    it.since = 0
  },
  step(it, w, dt) {
    const { land } = it
    const low = w.on(land, 'low')
    if (low && !it.low) it.since = w.time
    if (low !== it.low && it.low !== undefined) {
      land.state.sung = true
      w.noise(low ? 'pour' : 'water', w.hero.x, w.hero.y)
    }
    it.low = low
    if (low && w.time - it.since > lasts.away) w.set(land, 'low', false)
    const before = land.state.tide
    land.state.tide = Math.max(0, Math.min(1, before + (low ? dt / lasts.down : -dt / lasts.up)))
    if (before < 1 && land.state.tide === 1) land.state.stillUntil = w.time + 1.6
    if (land.state.tide !== before) {
      const x = Math.max(middleOf(land, 143), Math.min(middleOf(land, 238), w.hero.x))
      w.hold('water', { id: 'tide', pitch: low ? 1 : 3, gain: 0.5, x, y: edgeOf(land, 34), range: 700 })
      return
    }
    // For a while everything drips.
    if (low && w.time >= land.state.stillUntil && w.ticks % 157 === 0)
      w.noise('drip', w.hero.x + ((w.ticks * 7) % 160) - 80, w.hero.y - 20)
  },
}
/** What lets the lake go and come back. The signal `low` is on while it is away. */
export const ebb = { id: 'ebb', kind: ebbing, x: -5400, y: 132, w: 16, h: 16, free: true }

// ---- who listens

const rest = 3.6
const listeners = {
  layer: 3,
  keen: 700,
  start(it) {
    Object.assign(it, { right: 0, last: -9, up: it.heads.map(() => 0), chord: 0, called: 0 })
  },
  hear(it, w, { name, note }) {
    if (name !== 'croak' || note === undefined || w.on(it.land, 'low')) return
    if (w.time - it.last > rest) it.right = 0
    it.last = w.time
    const goes = note === it.song[it.right]
    const had = it.right
    it.right = goes ? it.right + 1 : note === it.song[0] ? 1 : 0
    if (!goes && had > 2) w.noise('plip', it.x, it.y)
    if (it.right !== it.song.length) return
    it.right = 0
    it.chord = 3.4
    it.called = 0
  },
  step(it, w, dt) {
    if (it.right && w.time - it.last > rest) it.right = 0
    it.chord = Math.max(0, it.chord - dt)
    // One chord of all of them, and then nothing.
    if (it.chord > 2.4 && it.called < 3 && w.ticks % 9 === 0) {
      const n = it.called++
      const x = it.x + it.heads[n + 1]
      w.play(it, n * 2, { name: 'verse', sound: 'croak', aside: x - it.x, up: 10, over: 12 })
    }
    for (let n = 0; n < it.up.length; n++) {
      const goal = it.chord > 0 || it.right > n + 2 ? 1 : 0
      it.up[n] += Math.max(-dt * 9, Math.min(dt * 3, goal - it.up[n]))
    }
  },
  paint(it, b, w, t) {
    const line = w.levelAt(it.x, it.y + 12) ?? it.y + 3
    for (const [n, up] of it.up.entries()) {
      if (up <= 0) continue
      const x = R(it.x + it.heads[n])
      const y = R(line + 9 - up * 7)
      const { ctx } = b
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 14, line - 24, 28, 25)
      ctx.clip()
      sitting(it, b, w, t, {
        x,
        y,
        dir: it.x + it.heads[n] < it.sees ? 1 : -1,
        puffed: it.chord > 2 ? 0.6 : 0,
      })
      ctx.restore()
      const wide = 9 + (w.reduced ? 0 : R(1.5 * Math.sin(t * 2 + n)))
      b.d('#a9cfc4', x - wide, line, wide * 2, 1)
    }
  },
}

/** Heads in the water: `song` is what they listen for, `heads` where they come up, `sees` the one they look at. */
export const audience = ({ song, heads }) => ({
  id: 'listeners',
  kind: listeners,
  song,
  heads,
  w: 220,
  h: 12,
})

// ---- and who gives the beat

const beat = 0.62
const baton = {
  touchedBy:{bobbin:true,key:true},
  reach: 12,
  layer: 1,
  start(it) {
    it.next = null
    it.tapped = -9
  },
  prompt: (it, w) => (it.next === null && !w.on(it.land, 'low') ? 'Tap' : null),
  use(it, w) {
    it.tapped = w.time
    w.noise('knock', it.x, it.y - 20)
    // Every real lamp she has passed leaves a pin on the stand.
    // Once the row is full the frogs rehearse it without taking an
    // order. They can lower the lake for her only after she has led.
    const {sung,lamps}=it.land.state
    if (sung || it.song.every((note,i)=>lamps?.[i]===note))
      it.next = { n: 0, at: w.time + 0.8, rehearsal:!sung }
    return 'operate'
  },
  step(it, w) {
    const { next } = it
    if (!next || w.time < next.at) return
    if (w.on(it.land, 'low') || next.n === it.song.length) return void (it.next = null)
    const voice = it.land.things.find(
      (one) => one.size && one.on !== undefined && one.note === it.song[next.n],
    )
    if (voice) sing(voice, w, !next.rehearsal)
    it.tapped = w.time
    next.n++
    next.at = w.time + beat
  },
  // A stick, then one mark for every light she has heard.
  paint(it, b, w) {
    const x = R(it.x)
    const { y } = it
    const down = w.time - it.tapped < 0.16 ? 2 : 0
    for (const side of [-1, 1]) b.line(ink, x, y - 5, x + side * 6, y - 1, 3)
    b.d(ink, x - 1, y - 21, 3, 18)
    b.d('#c57351', x, y - 21, 1, 17)
    for (const side of [-1, 1]) b.line('#c57351', x, y - 5, x + side * 5, y - 1, 1)
    b.d(ink, x - 9, y - 30, 18, 10)
    b.d('#4a4450', x - 8, y - 29, 16, 8)
    b.d('#6d6262', x - 8, y - 29, 16, 1)
    b.d('#c57351', x - 8, y - 22, 16, 1)
    const {lamps,sung}=it.land.state
    if (!lamps && !sung) b.line('#fff3bb', x - 5, y - 24 + down, x + 7, y - 28 + down, 1)
    else for(const [i,note] of it.song.entries()) {
      const on=sung || lamps?.[i]===note
      const current=it.next && i===it.next.n-1
      const at=x-7+i*2
      b.d(on?'#fff3bb':'#8d7f78',at,y-23-(on?note:0),1,current?3:1)
      if(current) b.d('#fff3bb',at,y-33,1,3)
    }
  },
}

/** The stand of whoever led the frogs. Tapped, they sing again what they have sung once in this visit. */
export const stand = ({ song }) => ({ id: 'stand', kind: baton, song, w: 16, h: 28 })
