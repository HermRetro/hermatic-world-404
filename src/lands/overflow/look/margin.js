import { places, routeTo } from '../parts/arrow.js'

// The two chips out of the edge of the cliff, copied by the cabinet maker.
// Warm wood on the model, frost in the valley.
const R = Math.round
const cream = '#fff3bb'
const dark = '#202045'

export function cut(b, x, y, k, face, rim) {
  const ledge = (u, v, a, h) => {
    b.d(dark, x + u * k - 1, y + v * k - 1, a * k + 2, h * k + 2)
    b.d(face, x + u * k, y + v * k, a * k, h * k)
    b.d(rim, x + u * k, y + v * k, a * k, k)
  }
  ledge(-4, 0, 4, 2)
  ledge(0, 1, 2, 2)
  ledge(2, 3, 3, 2)
}

export function rub(it, w) {
  it.land.state.rubbing = w.time
  w.noise('chalk', it.x, it.y - 30)
  return 'operate'
}

// One stroke all the way from the crumb to the sock, through the real turns.
// No answer is marked as right. The mouse will have to try it.
function tracing(from, to, project) {
  const path = [places[from], ...routeTo(places[from], String(to))].map(project)
  const marks = []
  for (let n = 1; n < path.length; n++) {
    const [x, y] = path[n - 1]
    const [u, v] = [path[n][0] - x, path[n][1] - y]
    const count = Math.ceil(Math.hypot(u,v))
    for (let j = 0; j < count; j++) marks.push([R(x + u*j/count),R(y + v*j/count)])
    if (n < path.length - 1 && path[n][1] === path.at(-1)[1])
      for (let j = 0; j < 12; j++) marks.push(path[n].map(R))
  }
  marks.push(path.at(-1).map(R))
  return marks
}

// Rub with the pencil or shine a light across the pegs. A drawing of the
// Arrow sets out with whatever is standing at this end of the valley.
export function rubbing(it, b, w, left, top, project) {
  const {land} = it
  const age = w.time - (land.state.rubbing ?? -99)
  if (age < 0 || age > 6) return
  const {crumb, sock, window} = land.kept
  if (!places[crumb] || !places[sock]) return
  if (it.sketch?.from !== crumb || it.sketch.to !== sock)
    it.sketch = {from:crumb, to:sock, marks:tracing(crumb, sock, project)}
  const {marks} = it.sketch
  const end = marks.length - 1
  const at = w.reduced ? end : Math.min(R(end * age / 3.6), end)
  const start = w.reduced ? 0 : Math.max(0, R(end * (age - 5)))
  for (let i=start; i<=at; i+=3) {
    const [x,y] = marks[i]
    b.d(dark, left+x-1, top+y-2, 3, 3)
    b.d(cream, left+x, top+y-1, 1, 1)
  }
  const [u,v] = marks[at]
  const [x,y] = [left + u, top + v]
  if (window === crumb) {
    b.d(dark,x-6,y+1,13,10)
    b.d('#c57351',x-5,y+2,11,8)
    b.d(cream,x-4,y+3,3,4)
    b.d(cream,x+1,y+3,3,4)
  } else if (crumb === 1 && !w.on(land,'free')) {
    b.d(dark,x-5,y+1,11,10)
    b.d('#417e94',x-4,y+2,9,8)
    b.d('#f8b57c',x-2,y+3,5,3)
    b.d('#9fe7d6',x-3,y+6,7,1)
  } else {
    b.disk(dark,x-2,y+2,3)
    b.disk('#ffc681',x-2,y+2,2)
  }
  // Its point travels exactly along the line.
  for(let j=0; j<8; j++) {
    b.d(dark, x-1, y+j-1, j+3, 3)
    b.d('#fff3d6', x, y+j, j+1, 1)
  }
  b.line(cream,x+3,y+6,x+6,y+11,2)
}
