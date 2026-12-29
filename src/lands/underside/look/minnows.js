// A pair on opposite sides of the same sky exchange sides through the amber band.
const R = Math.round
const [skin, spine, fin, eye] = ['#ae5454','#893f51','#f5996a','#ffe3aa']

function minnow(b, x, y, way, side, wag) {
  for (let n=-7;n<=7;n++) {
    const half = R(4 * Math.sqrt(1 - (n / 8) ** 2))
    b.d(skin,x+n,y-half,1,2*half)
    b.d(spine,x+n,y-side*half,1,2)
  }
  b.line(spine,x-3*way,y-side*3,x-6*way,y-side*6)
  for (let n=0;n<5;n++)
    b.d(spine,x-way*(7+n),y-n+wag,1,2*n+1)
  b.d(fin,x-3,y+side,6,1)
  b.d(spine,x+4*way-1,y-side-1,3,3)
  b.d(eye,x+4*way,y-side)
}

export function minnows(it, b, w, t) {
  const pond = it.water === 'first-pond'
  const well = it.water === 'well'
  if (!pond && !well) return
  const a = (w.reduced ? 0.77 : t * 0.59) + (pond ? 0 : Math.PI)
  const u = Math.sin(a)
  const turn = Math.cos(a)
  const half = (it.h - 26) / 2
  for (const side of [-1,1]) {
    const x = R(it.x + 28 * u * side)
    const y = R(it.y - it.h / 2 + half * turn * side)
    const way = turn * side < 0 ? -1 : 1
    minnow(b,x,y,way,-way,w.reduced ? 0 : R(1.3 * Math.sin(t*6 + side)))
    for(let n=0; n<2; n++) {
      const v = w.reduced ? n*5 : R((t*6+n*5)%11)
      b.d(fin,x-12*way+n*2,y+way*v,2,1)
    }
  }
}
