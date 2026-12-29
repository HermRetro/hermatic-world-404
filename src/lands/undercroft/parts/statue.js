import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { drift, speck } from '../../kit/paint/raster.js'

// Somebody in a long coat who held a lantern up over the square. Drawn once as spots in a field, so that the
// stone of the old street and the dust of today have the same outline. Its upper left corner is (53, 13).
export const wide = 352
export const tall = 304
const mid = 208

const R = Math.round
const [none, dark, low, face, light, deep] = [0, 1, 2, 3, 4, 5]

let field = null
function spots() {
  if (field) return field
  const f = new Uint8Array(wide * tall)
  const dot = (x, y, c) => {
    if (x >= 0 && x < wide && y >= 0 && y < tall) f[y * wide + x] = c
  }
  /** Rows from `y0` to `y1`; `edge(v)` says from where to where. Its left side has the light. */
  const body = (y0, y1, edge, tone = face) => {
    for (let y = y0; y < y1; y++) {
      const [a, z] = edge((y - y0) / (y1 - y0), y).map(R)
      for (let x = a; x < z; x++) {
        const k = (x - a) / (z - a)
        dot(x, y, x === a || x === z - 1 || y === y0 ? dark : k < 0.12 ? light : k > 0.72 ? low : tone)
      }
    }
  }
  const disk = (x, y, r, c) => {
    for (let v = -r; v <= r; v++)
      for (let u = -r; u <= r; u++) if (u * u + v * v <= r * r + r * 0.6) dot(x + u, y + v, c)
  }
  const bar = (x, y, w, h, c) => {
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) dot(x + u, y + v, c)
  }

  // Two boots, the left one a step ahead, and the legs in them.
  body(214, 268, () => [170, 198], low)
  body(214, 268, () => [222, 250], low)
  body(262, 276, () => [214, 260])
  body(276, 288, (k) => [210 - 4 * k, 266])
  body(262, 276, () => [152, 202])
  body(276, 288, (k) => [140 - 4 * k, 206])
  for (const [x, y] of [[139, 285], [207, 285]]) bar(x, y, 64, 2, dark) // prettier-ignore

  // The coat: narrow at the belt, wide at its hem, with folds that all fall from there.
  body(96, 208, (k) => [144 - 16 * Math.max(0, k * 1.6 - 0.6) + 5 * Math.sin(Math.min(1, k * 2.4) * 3.1), 272 + 16 * Math.max(0, k * 1.6 - 0.6) - 5 * Math.sin(Math.min(1, k * 2.4) * 3.1)]) // prettier-ignore
  body(208, 224, () => [128, 288])
  for (let n = 0; n < 7; n++) {
    const x = 146 + n * 20 + (n > 3 ? 4 : 0)
    for (let y = 156; y < 208; y++) dot(R(x + ((x - mid) * (y - 156)) / 420), y, n % 2 ? low : deep)
  }
  bar(147, 146, 122, 9, low)
  bar(147, 146, 122, 1, dark)
  bar(147, 154, 122, 1, dark)
  bar(198, 143, 20, 15, dark)
  bar(200, 145, 16, 11, light)
  bar(203, 148, 10, 5, low)
  // The edge of the coat, and nine buttons.
  for (let y = 98; y < 208; y++) if (y < 143 || y > 157) dot(mid + 12, y, dark)
  for (let n = 0; n < 9; n++) {
    const y = 103 + n * 11 + (n > 3 ? 12 : 0)
    disk(mid + 3, y, 3, dark)
    disk(mid + 3, y, 2, light)
  }
  // Collar and scarf.
  body(88, 104, (k) => [172 - 8 * k, 244 + 8 * k])
  for (let u = 0; u < 72; u += 6) bar(173 + u, 91, 1, 10, low)

  // The right arm ends in a pocket.
  body(104, 178, (k) => [252 + 6 * k, 280 + 6 * k], low)
  bar(254, 176, 34, 3, dark)
  // The left one is stretched out and up here as level as a street.
  for (let x = 32; x < 156; x++) {
    const k = (x - 32) / 124
    const under = 143 + R(24 * k * k + 3 * Math.sin(k * 9))
    for (let y = 128; y <= under; y++)
      dot(x, y, y === 128 || y === under ? dark : y < 131 ? light : y > under - 6 ? low : face)
    if (x % 24 === 9 && x > 60) bar(x, 137, 1, under - 137, low)
  }
  // The seam where it is sewn to the coat.
  for (let y = 98; y < 170; y++) dot(R(150 + 7 * Math.sin((y - 98) / 23)), y, dark)
  bar(56, 128, 1, 16, dark)
  bar(48, 128, 1, 16, dark)
  // The glove. Whatever hangs from it is still there.
  body(127, 147, () => [32, 49], light)
  for (const y of [132, 137, 142]) bar(33, y, 13, 1, low)

  // A round face that looks up, with something round over each ear.
  body(16, 92, (k) => {
    const far = 47 * Math.min(1, Math.sqrt(1 - Math.max(0, (k - 0.45) / 0.55) ** 2.6) * 0.72 + 0.28)
    return [mid - far, mid + far]
  })
  // Hair, combed out from under the band.
  for (let y = 25; y < 58; y++)
    for (let x = mid - 46; x < mid + 46; x++)
      if (y < 36 + 4 * Math.sin(x * 0.23) - Math.abs(x - mid) * 0.05 || Math.abs(x - mid) > 38)
        dot(x, y, (x + y) % 9 < 2 ? dark : deep)
  bar(mid - 48, 16, 96, 9, dark)
  bar(mid - 47, 17, 94, 6, low)
  bar(mid - 47, 17, 94, 2, light)
  for (const side of [-1, 1]) {
    const x = mid + side * 50
    disk(x, 56, 17, dark)
    disk(x, 56, 15, low)
    disk(x - 1, 55, 11, face)
    disk(x - 1, 55, 7, dark)
    disk(x - 1, 55, 5, light)
    // Eyes turned to the light it holds.
    disk(mid + side * 18, 56, 7, light)
    disk(mid + side * 18 - 2, 52, 4, dark)
    bar(mid + side * 18 - 4, 50, 2, 2, light)
  }
  bar(mid - 7, 74, 13, 1, dark)
  bar(mid - 9, 73, 2, 1, dark)
  bar(mid + 6, 73, 2, 1, dark)
  return (field = f)
}

const stone = [null, ink, '#3f3a5e', '#5d5680', '#a9a0bd', '#2a2544']
const whole = still(wide, tall, ({ d }) => {
  const f = spots()
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < wide;) {
      const c = f[y * wide + x]
      let n = 1
      while (x + n < wide && f[y * wide + x + n] === c) n++
      if (c !== none) d(stone[c], x, y, n, 1)
      x += n
    }
})

/** On the old page: the whole of it. She stands on its crown, its shoulders, its sleeve and its hem. */
const standing = {
  layer: -2,
  paint(it, b, w) {
    whole(b.ctx, it.x, it.y)
    // The cuff has a stitched hem. Through the handset a pulse
    // travels along it in the direction of the hanging lantern.
    if(!w.on(it.land,'sundial') || w.on(it.land,'statue'))return
    const x=it.land.left+60*16+6,y=it.land.top+21*16+3
    const at=w.reduced ? -1 : Math.floor(w.time*8)%14
    for(let n=0;n<11;n++){
      b.d('#232448',x-n*6,y,5,3)
      b.d(n===at?'#fff3bb':'#dfaf75',x-n*6,y,4,1)
    }
    b.d('#ffcc87',x-60,y-2,1,5)
  },
}

// Every dark spot is an edge where dust can lie, more of it on what faces up. On rock it is only a breath.
function edges(it, w) {
  const f = spots()
  const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
  const at = (x, y) => (x < 0 || y < 0 || x >= wide || y >= tall ? none : f[y * wide + x])
  const all = []
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < wide; x++) {
      if (at(x, y) === none || speck(x, y, 5) < 0.12) continue
      const rim = [-2, 2].some((n) => at(x + n, y) === none || at(x, y + n) === none)
      if (!rim && at(x, y) !== dark) continue
      const rock = w.plane.filled(left + x, top + y, top + y + 1)
      const lies = at(x, y - 2) === none
      const bright = (lies ? 1 : rim ? 0.7 : 0.3 + 0.3 * drift(x / 24, y / 24, 8)) - (rock ? 0.35 : 0)
      all.push({ x, y, bright })
    }
  return all
}

const falls = 5.5
const dust = {
  layer: -3,
  start(it, w) {
    it.age = w.meets(it) ? falls + 1 : 0
    it.art = null
  },
  // It begins once she has put the small screen away and stands: before that she has no eye for it.
  step(it, w, dt) {
    if (!w.meets(it) || w.hero.old || it.age > falls) return
    if (!it.age && !w.hero.ground) return
    if (!it.age) w.glance(it.x - 40, it.y - 90, falls + 1.5)
    it.age += dt
  },
  paint(it, b, w) {
    if (!it.age || w.hero.old) return
    it.edges ??= edges(it, w)
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
    const ready = it.age >= falls || w.reduced
    if (ready) {
      it.art ??= still(wide, tall, ({ d }) => {
        for (const { x, y, bright } of it.edges) d(tone(bright), x, y)
      })
      return it.art(b.ctx, it.x, it.y)
    }
    // It comes down out of the light and stays where there is something to lie on.
    for (const [n, { x, y, bright }] of it.edges.entries()) {
      const at = 0.4 + (y / tall) * 2.6 + speck(n, 3, 9) * 2
      if (it.age >= at) b.d(tone(bright), left + x, top + y)
      else if (n % 5 === 0 && at - it.age < 1.3) {
        const up = (at - it.age) * 34
        b.d(peach, left + x + R(5 * Math.sin(up * 0.12 + n)), top + y - R(up))
      }
    }
  },
}
const tone = (k) => (k === 1 ? cream : k > 0.62 ? '#e8b48f' : k > 0.44 ? '#a08cae' : '#6c628a')

// Two soles in the soot of the back wall, as high as she is, toes up.
const soles = still(100, 58, ({ d }) => {
  for (const [side, x] of [
    [-1, 24],
    [1, 76],
  ])
    // prettier-ignore
    for (let v = 0; v < 56; v++) {
      const heel = v > 38
      if (v > 33 && !heel) continue
      const half = heel ? 9 * Math.sqrt(1 - ((v - 47) / 10) ** 2) : 13 * Math.sqrt(1 - ((v - 15) / 19.5) ** 2)
      const lean = heel ? 0 : side * 2.5 * Math.cos(v / 12)
      for (let u = R(x + lean - half); u < R(x + lean + half); u++) {
        if (speck(u, v, 3) < 0.1) continue
        d(v % 6 === 5 ? '#2f2a52' : '#544c80', u, v + 1)
      }
    }
})
const prints = { layer: -4, paint: (it, b) => soles(b.ctx, it.x, it.y) }

const place = { w: wide, h: tall, free: true }
export const statue = () => ({ kind: standing, era: 'then', ...place })
/** @param {{ when: string }} options */
export const outline = (options) => ({ kind: dust, id: 'outline', era: 'now', ...place, ...options })
export const shoePrints = () => ({ kind: prints, era: 'now', w: 100, h: 58, free: true })
