import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../../kit/paint/raster.js'
import { done } from '../../../kit/parts/finds/done.js'
import { size } from '../../../kit/tiles.js'
import { placeOf } from './great.js'

// The two horns of the lid on the Crown and the ring between them. No hand has ever opened it. Lightning does, once
// the line of the great kite ends here and not at the winch.
const R = Math.round
// The bolt stays so long, and so long it takes down the line, in seconds.
const [light, down] = [0.6, 0.5]

const kiteOf = (it) => it.land.things.find((one) => one.id === it.land.id + '/great-kite')
const endOf = (it) => it.land.things.find((one) => one.id === it.land.id + '/line-end')

// In rain the two bronze tips ring. With the flying line tied between
// them, answering the first voice from the other side closes the circuit.
function tune(it,w,h) {
  const side = h.x<it.x?-1:1
  w.play(it,side<0?1:4,{name:'fork-hum',up:26,range:180})
  if (it.heard===-side && it.until>w.time) {
    it.heard=0
    it.chord=true
  } else {
    it.heard=side
    it.until=w.time+5
  }
}

const hornsKind = {
  tunes:true,
  acceptsTool: (it,w) => it.kite.up===1 && it.end.at==='ring' && w.weather()==='rain' && it.landed,
  touchedBy: {fork:tune},
  toolPoint: (it,w) => ({x:it.x+(w.hero.x<it.x?-25:25),y:it.y-23}),
  layer: 1,
  always: true,
  start(it) {
    it.kite = kiteOf(it)
    it.end = endOf(it)
    it.heard=0
    it.chord=false
    it.struck = -99
    it.flash = false
    it.landed = true
  },
  step(it, w) {
    const { kite, end } = it
    // The storm itself says when, every seventeen seconds. In her hand it is only a line: nothing ever happens to her.
    if (it.heard && (w.time>=it.until || end.at!=='ring' || w.weather()!=='rain')) it.heard=0
    const flash = it.chord || (w.weather() === 'storm' && w.sky.at().flash > 0)
    it.chord=false
    if (flash && !it.flash && kite.up === 1 && (end.at === 'ring' || end.at === 'winch')) {
      it.struck = w.time
      it.landed = false
      w.call('roar', kite.x, kite.y - 100, it, 900)
    }
    it.flash = flash
    end.charge = w.time - it.struck < (w.reduced ? 1.4 : down) ? 1 : 0
    if (it.landed || w.time - it.struck < down) return
    it.landed = true
    w.puff({
      x: end.x,
      y: end.y - 6,
      count: 14,
      vy: -40,
      spread: 60,
      colors: ['#fff3bb', '#ffcc87', '#a5f3ee'],
    })
    if (end.at === 'winch') return void w.call('bell', end.x, end.y, it, 320)
    if (end.at !== 'ring' || !done(w, it, { x: it.x, y: it.y - 8 })) return
    end.kind.free(end, w)
    w.call('thud', it.x, it.y, it, 420)
    if (!w.reduced) w.shake = 0.4
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const open = w.on(it.land, it.sets)
    // What has run along here before has left its mark in the rock.
    for (let u = 34; u < it.scorch * size; u += 7) {
      const n = speck(u, 3, 5)
      b.d('#11172f', x + u, y + 1 + R(n * 2), 5 + R(n * 4), 2)
      if (n > 0.6) b.d('#c57351', x + u + 2, y + 1 + R(n * 2), 1, 1)
    }
    for (const side of [-1, 1]) horn(b, x + side * 25, y, side)
    if (!open) {
      b.d(ink, x - 3, y - 4, 7, 5)
      b.d('#6b7ba6', x - 2, y - 3, 5, 3)
      b.disk(ink, x, y - 9, 7)
      b.disk('#a9b6cf', x, y - 9, 6)
      b.disk('#ffcc87', x - 1, y - 10, 5)
      b.disk('#1c2546', x, y - 9, 3)
    }
    if (w.weather()==='rain' && it.end.at==='ring') {
      for (const d of [-1,1]) {
        const u=x+d*25
        const hot=it.heard===d
        b.disk(hot ? '#fff3bb' : '#6fa9bd',u,y-27,hot?3:2)
        if(hot)emit(b.ctx,u,y-27,24,'#a5f3ee',0.7)
      }
    }
    if (w.weather() !== 'storm') return
    // In a storm a small spark goes to and fro between the tips.
    const beat = w.reduced ? 1 : Math.floor(t * 2)
    const tone = beat % 3 ? '#a5f3ee' : '#fff3bb'
    let at = y - 27
    for (let u = -22; u < 22; u += 4) {
      const next = y - 27 + R((speck(u, beat, 9) - 0.5) * 9)
      b.d(tone, x + u, Math.min(at, next), 4, 1 + Math.abs(next - at))
      at = next
    }
    emit(b.ctx, x, y - 27, 40, '#a5f3ee', 0.5)
  },
  over(it, b, w) {
    const age = w.time - it.struck
    if (w.reduced || age > light) return
    const [X, Y] = placeOf(it.kite, w)
    b.ctx.globalAlpha *= Math.min(1, 2 * (1 - age / light))
    // From the clouds to the cross of the kite.
    let from = X + 60
    for (let v = 0; v < 260; v += 13) {
      const to = X + (60 * (260 - v)) / 260 + (speck(v, R(it.struck), 4) - 0.5) * 34
      b.line('#a5f3ee', from, Y - 260 + v, to, Y - 247 + v, 4)
      b.line('#fff3bb', from + 1, Y - 260 + v, to + 1, Y - 247 + v, 2)
      from = to
    }
    emit(b.ctx, X, Y, 200, '#dfeeff', 0.7)
    b.ctx.globalAlpha = 1
  },
}

function horn(b, x, y, side) {
  const rows = Array.from({ length: 26 }, (_, v) => [
    side * R(5 * Math.sin((v / 26) * Math.PI)),
    8 - R(v / 4),
  ])
  for (const [v, [u, wide]] of rows.entries()) b.d(ink, x + u - (wide >> 1) - 1, y - v - 2, wide + 2, 3)
  for (const [v, [u, wide]] of rows.entries()) {
    const left = x + u - (wide >> 1)
    b.d('#6b7ba6', left, y - v - 1, wide, 1)
    b.d('#a9b6cf', left, y - v - 1, Math.ceil(wide / 3), 1)
  }
  b.d('#ffcc87', x - 1, y - 27, 2, 2)
}
/** Horns and ring over a lid. `sets` opens it, `scorch` is how many squares the mark in the rock is long. */
export const horns = (options) => ({ kind: hornsKind, w: 60, h: 30, scorch: 13, ...options })
