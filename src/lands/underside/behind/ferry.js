import { halo, hull, once } from '../../kit/behind/marks.js'

// On the farther water is a ferry with its own other side. A high tide
// floats it off the spit. Its passengers light their lamps and walk onto
// the roof when the moon is high enough to put their feet there.
const R = Math.round
const sin = Math.sin
const [shadow, boards, roof, rim, light] = ['#241f43', '#45375b', '#563752', '#9b5663', '#ffc68d']
const width = 152
const middle = 54
const hullOf = once(width, 100, (b) => {
  // Above and below decks. The roof is the keel of the other boat.
  for (const way of [-1, 1]) {
    const y = (v) => middle + v * way
    hull(b, shadow, [[4,y(11)],[145,y(11)],[126,y(2)],[99,y(0)],[25,y(1)]])
    b.line(roof, 7, y(10), 138, y(10), 2)
    b.line(rim, 6, y(11), 144, y(11))
    for (let x = 31; x <= 101; x += 14) {
      b.line(shadow, x, y(11), x, y(24), 3)
      b.line(boards, x, y(11), x, y(24))
    }
    b.line(shadow, 26, y(25), 106, y(25), 4)
    b.line(rim, 25, y(27), 107, y(27))
    hull(b, boards, [[28,y(27)],[103,y(27)],[87,y(32)],[44,y(32)]])
    for (const x of [49,80]) {
      b.line(shadow, x, y(31), x, y(40), 6)
      b.line(rim, x-3, y(40), x+3, y(40))
    }
    b.line(shadow, 108, y(12), 108, y(43), 2)
    b.line(shadow, 83, y(32), 108, y(42))
    b.line(shadow, 108, y(42), 138, y(11))
  }
})

function lantern(b, x, y) {
  halo(b.ctx, x, y, 9, '#d48670')
  b.d('#df886f', x-2, y-3, 4, 6)
  b.d(light, x-1, y-2, 2, 4)
}

export function ferry(b, s) {
  const land = s.w.lands.get('underside')
  if (!land || s.foot - 174 > s.bottom || s.foot + 48 < s.top) return
  const { high = 0, hoist: moon = 0, echo = 0 } = land.state
  const t = s.w.reduced ? 0 : s.t
  // The far shore floods as well. Keep the channel at the same height
  // as the keel even while the tide is advancing or going back.
  const x = R(1115 + 86 * high)
  const y = R(s.foot - 80 * high)
  const start = R(s.left)
  const length = R(s.right) - start
  if (high > 0) {
    b.ctx.save()
    b.ctx.globalAlpha *= Math.min(1,high * 5)
    b.d('#1c264a',start,y,length,R(s.foot)-y+1)
    b.d('#20284c',start,y,length,5)
    for (let n=Math.floor(start/21); n*21<s.right; n++) {
      const depth = (n*17) % 27
      const u = n*21 + R(sin(t*0.6+n)*3)
      b.d(depth < 4 ? '#724056' : '#323155',u,y+depth,9+n%8,1)
      b.d('#553450',u+8,y-1,n%15,1)
    }
    b.ctx.restore()
  }
  if (x > s.right + 6 || x + width < s.left) return
  b.ctx.save()
  b.ctx.translate(x,y + R(sin(t*0.8)))
  b.ctx.globalAlpha *= 0.94
  const image = hullOf()
  b.ctx.drawImage(image,0,0,width,middle,0,-middle,width,middle)
  // Rows of the reflection tilt apart below the keel.
  for (let n=0; n<42; n+=2) {
    const wave = R(sin(t*1.2 + n*0.7) * (1+n/18))
    b.ctx.drawImage(image,0,middle+n,width,2,wave,n,width,2)
  }
  for (const side of [-1,1]) {
    const wave = 2 * sin(t * 1.15 + side)
    hull(b,side < 0 ? '#c97169' : '#784360',[[109,-41*side],[124,(-38+wave)*side],[109,-35*side]])
    for (let n = 0; n < 5; n++) {
      const up = moon > 0.25 + n * 0.15
      const glow = high > 0.18 + n * 0.13
      const u = 38 + n*14
      if (up === (side > 0)) {
        const v = side * 12
        b.disk(roof, u, v + side*6, 2)
        b.line(roof,u,v,u,v+side*4,3)
        if (glow) lantern(b,u + 3, v + side*4)
      }
    }
  }
  if (echo > s.w.time) lantern(b, 108, -44)
  else b.d('#e48776',107,-44,2,2)
  for (let j=0;j<5;j++) {
    const u = 72 + R(4*sin(t*0.7+j))
    b.d(j === 0 ? '#ab6069' : '#323155', u-47+j*10, j*7, 94-20*j, 1)
  }
  b.ctx.restore()
}
