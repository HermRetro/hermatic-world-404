import { ink } from '../../art/brush.js'
import { emit } from '../../lighting/lights.js'
import { floorAt } from '../../trails/atlas.js'
import { airs, backdrop, lanternFar, stilt, train } from '../kit/behind/index.js'
import { halo } from '../kit/behind/marks.js'
import { arcade, market } from './arcade.js'
import { clearing } from './clearing.js'
import { legs } from './lastscene.js'
import { speck } from '../kit/paint/raster.js'

// What lives far behind the old road. Nothing here is ever explained, and most evenings most of it stays away.
const R = Math.round
const S = Math.sin
const within = (hour, from, to) => (from < to ? hour >= from && hour < to : hour >= from || hour < to)
// So much of a night is over at this hour, counted from noon.
const night = (w) => Math.floor(w.sky.day() + (w.hour() < 12 ? -1 : 0))

// 1. Somebody goes round the lake with a lantern, every second night. He stands when she stands, and when she
// sits down anywhere on this shore, the lamp goes up and out to the eighth stone.
const out = (w) => night(w) % 2 === 0 && within(w.hour(), 20, 5.2)
const seated = (w) => !!w.lands.get('road').state.gathering
const strolls = (x) => x > -200 && x < 700
const lantern = lanternFar({
  on: 'shore',
  id: 'lantern:road',
  x: 330,
  from: { x: 0, y: 239 },
  hint: { x: 1090, y: 239 },
})
/** @type {any} */
const plain = lantern.act
lantern.act = {
  ...plain,
  start(it, w) {
    plain.start(it, w)
    it.x = it.homeX = 330 * it.layer.rate
  },
  step(it, w, dt) {
    if (!out(w) && !seated(w)) return void (it.held = false)
    const h = w.hero
    if (strolls(h.x)) it.from = { x: h.x, y: Math.abs(h.y - floorAt(h.x)) < 20 ? h.y : -9999 }
    const { x } = it
    plain.step(it, w, dt)
    if (Math.abs(h.vx) > 20 || it.held) return
    it.x = x
    it.v = 0
  },
  hold(it, w) {
    if (!out(w) && !seated(w)) return void (it.held = false)
    const h = w.hero
    if (strolls(h.x)) it.from = { x: h.x, y: h.y }
    // Three places to be in, one after the other as the night goes on.
    it.x = it.homeX + [-30, 0, 30][Math.floor(w.hour()) % 3]
    plain.hold(it, w)
  },
  paint(it, b, s) {
    if (!seated(s.w)) return plain.paint(it, b, s)
    // Tonight he sits as well, and has put the lantern beside him.
    const x = R(it.x)
    const foot = R(it.y) + 1
    const { shade, rim } = airs.dusk.near
    b.d(shade, x - 1, foot - 7, 3, 3)
    b.d(shade, x - 2, foot - 4, 4, 4)
    b.d(shade, x + 1, foot - 1, 4)
    b.d(rim, x - 1, foot - 7, 2)
    halo(b.ctx, x + 9, foot - 2, 9, '#ffc46f')
    b.d('#ffc46f', x + 8, foot - 3, 2, 3)
    s.shine(x + 9, foot - 2, 18, '#ffc46f', 0.7)
  },
}

// 5. The heron goes to the lake in the first light, past the arches, and nobody has made them high enough.
const heron = {
  on: 'ruins',
  ...stilt({ tall: 176, pace: 26, air: airs.dusk.near }),
  y: floorAt(2850) + 26,
  comes: {
    rooms: { left: 2560, right: 3160, top: floorAt(2850) - 260, bottom: floorAt(2850) + 120 },
    hour: [5, 7.5],
    weather: 'clear',
    after: 2,
    rest: 600,
  },
}

// 9. On every even hour of the night the train goes along the far shore, whose line is drawn on the picture
// itself and not in the world: its wheels keep to that line wherever she looks from.
const rails = { left: 7560, right: 8720, top: -1000, bottom: -560 }
const carriages = train({ way: -1, cars: 6, air: airs.high.near })
const express = {
  on: 'rail',
  act: {
    ...carriages.act,
    paint(it, b, s) {
      const y = R(s.top + (s.bottom - s.top) * 0.7) + 1
      carriages.act.paint.call(this, Object.create(it, { y: { value: y } }), b, s)
    },
  },
  comes: {
    rooms: rails,
    when: (w) => within(w.hour(), 18, 6) && Math.floor(w.hour()) % 2 === 0 && w.hour() % 1 < 0.4,
    rest: 80,
  },
}

// 10. Once a night something very large and slow comes up in the last bay. Who sits down sees that it has windows.
const swimmer = {
  on: 'bay',
  x: 8890,
  y: floorAt(9000) + 100,
  act: {
    name: 'swimmer',
    large: true,
    fade: 4,
    lasts: 24,
    begin(it) {
      it.x = it.homeX - 40
      it.rolled = 0
    },
    hold(it, w) {
      it.x = it.homeX
      it.rolled = w.quiet >= 1 ? 1 : 0
    },
    step(it, w, dt) {
      it.x += 3.4 * dt
      it.rolled = Math.max(0, Math.min(1, it.rolled + (w.quiet >= 1 ? dt : -dt) * 0.4))
      if (it.age > 34 && !it.rolled) it.over = true
    },
    paint: back,
  },
  comes: {
    rooms: { left: 8640, right: 9460, top: floorAt(9000) - 200, bottom: floorAt(9000) + 200 },
    when: (w) => w.on(null, 'harbour/whale') && within(w.hour(), 23, 3),
    rest: 1500,
  },
}
function back(it, b, s) {
  const { d } = b
  const [x, y] = [R(it.x), R(it.y)]
  const high = 13 + R(5 * it.rolled)
  for (let u = -74; u < 74; u++) {
    const h = R(high * (1 - (u / 74) ** 2) ** 0.7)
    d(ink, x + u, y - h - 1, 1, h + 1)
    d('#26345f', x + u, y - h, 1, h)
    d('#5b6d95', x + u, y - h)
  }
  // It lies in the water, so the water closes round it.
  for (let n = 0; n < 11; n++) {
    const at = R(((n * 17 + s.t * 3) % 176) - 88)
    d(n % 3 ? '#4f5f88' : '#8ca0bd', x + at, y + (n % 3) - 1, 9 + (n % 4) * 3)
  }
  if (it.rolled < 0.5) return
  for (let n = 0; n < 6; n++) {
    d(ink, x - 41 + n * 15, y - 11, 6, 6)
    d('#ffcc87', x - 40 + n * 15, y - 10, 4, 4)
    d('#fff3bb', x - 40 + n * 15, y - 10, 4)
  }
  s.shine(x, y - 8, 60, '#ffcc87', 0.6)
}

// 12. Deep in the pines somebody small lays a table, waits, and clears it away again. Not every night.
// He is so far in between the trunks that he stands on the edge of the road's own ground.
const tables = {
  start: (it) => Object.assign(it, { at: 0, night: null }),
  step(it, w, dt) {
    const tonight = night(w)
    const late = tonight % 3 === 1 && within(w.hour(), 0.6, 2)
    if (late && it.night !== tonight && Math.abs(w.hero.x - it.x) < 300)
      Object.assign(it, { at: 0, night: tonight })
    if (it.night !== null) it.at += dt
  },
  paint(it, b, w) {
    if (it.night === null || it.at > 64) return
    b.ctx.save()
    b.ctx.globalAlpha = Math.min(1, it.at / 2, (64 - it.at) / 2)
    lay(it, b, w)
    b.ctx.restore()
  },
}
function lay(it, { d, ctx }, w) {
  const { x, y } = it
  const at = w.reduced ? 30 : it.at
  const wood = '#4a3657'
  const cloth = '#a99db4'
  // The table is there from the first thing to the last.
  d(wood, x - 9, y - 8, 1, 8)
  d(wood, x + 8, y - 8, 1, 8)
  d(at > 6 && at < 56 ? cloth : wood, x - 11, y - 9, 22, 2)
  if (at > 6 && at < 56) for (let n = 0; n < 22; n += 3) d(cloth, x - 11 + n, y - 7, 2, 1 + (n % 2))
  if (at > 11 && at < 52) d('#e7dcc0', x - 7, y - 10, 4)
  if (at > 15 && at < 49) d('#e7dcc0', x + 4, y - 10, 4)
  if (at > 19 && at < 46) {
    d('#ffcc87', x, y - 13, 1, 3)
    halo(ctx, x, y - 12, 9, '#ffcc87')
    emit(ctx, x, y - 12, 20, '#ffcc87', 0.5)
  }
  for (const side of w.found.has('home:gold') ? [-1, 1] : [-1]) {
    d(wood, x + side * 16, y - 6, 1, 6)
    d(wood, x + side * 16 - side * 4, y - 6, 1, 6)
    d(wood, x + side * 16 - (side > 0 ? 4 : 0), y - 6, 5)
    d(wood, x + side * 17, y - 12, 1, 7)
  }
  // Sits and waits while everything is ready, and goes round the table before and after.
  const sits = at > 23 && at < 42
  const goes = sits ? 0 : R(13 * S(at * 0.7))
  const u = sits ? x - 14 : x + goes
  const foot = sits ? y - 5 : y
  d('#1b1c39', u - 2, foot - 7, 4, 6)
  d('#c98d6c', u - 1, foot - 10, 3, 3)
  d('#d9655a', u - 2, foot - 12, 4, 2)
  d('#1b1c39', u - 1, foot - 1)
}

const plan = backdrop({
  layers: [
    { name: 'shore', depth: 0.71, y: 380, shows: (w) => (seated(w) || out(w) ? 1 : 0) },
    { name: 'bay', depth: 0.45, y: 0 },
    { name: 'rail', depth: 0.9, y: 0 },
    { name: 'ruins', depth: 0.3, y: floorAt(2850) + 26 },
    { name: 'lake', depth: 0, y: 239 },
  ],
  actors: [lantern, swimmer, express, heron, legs],
})
/** All of it, for the definition of the road. */
export const behind = {
  start: plan.start,
  step(land,w,dt){
    market(land,w,dt)
    plan.step(land,w,dt)
  },
  look: {
    backdrop(ctx, frame) {
      clearing(ctx, frame)
      arcade(ctx, frame)
      plan.paint(ctx, frame)
    },
  },
}

// What happens on the walls of the cave and on the slopes belongs to them, so it stands on the road itself.
const scene = (id, x, w, h, own) => ({ kind: { layer: -2, ...own }, id, x, y: R(floorAt(x)), w, h })

// 6. Lamps go along the far wall of the cave, one after the other. There is always one more than there were.
const lamps = scene('far-lamps', 4340, 520, 100, {
  start: (it) => (it.up = 0),
  step(it, w, dt) {
    const h = w.hero
    const here = night(w) % 2 === 1 && Math.abs(h.x - it.x) < 700
    it.up = Math.max(0, Math.min(1, it.up + (here ? dt : -dt) / 3))
    // Something hangs from the rail and rolls past: they stand against the wall until it is gone.
    it.pressed = h.ride?.ride?.name === 'cart'
    if (here && !it.pressed && !w.reduced) it.gone = (it.gone ?? 0) + dt * 5
  },
  paint(it, b, w, t) {
    if (it.up <= 0) return
    const { ctx } = b
    ctx.save()
    ctx.globalAlpha = it.up
    const count = 5 + (w.sky.day() % 4)
    for (let n = 0; n < count; n++) {
      const gap = n === count - 1 ? 9 : 0
      const x = R(4130 + (((it.gone ?? 0) + n * 26 - gap) % 420))
      const y = R(floorAt(x) - 74 + 5 * S(x * 0.021))
      const bob = it.pressed || w.reduced ? 0 : R(S(t * 5 + n * 2) * 0.6)
      b.d('#0f1a35', x - 1, y - 5, 3, 6)
      b.d(it.pressed ? '#3d6f83' : '#ffc46f', x + 3, y - 3 + bob, 1, 2)
      if (!it.pressed) halo(ctx, x + 3, y - 2, 5, '#ffc46f')
    }
    ctx.restore()
  },
})

// 7. The violet ridge sleeps like a cat. Once in a while one of its ears hears something.
const ridge = scene('ridge', 5234, 60, 110, {
  start: (it) => (it.turned = 0),
  step(it, w, dt) {
    const sits = w.quiet >= 1 && Math.abs(w.hero.x - it.x) < 330
    const twitch = !w.reduced && w.time % 60 < 0.5
    it.turned = Math.max(0, Math.min(1, it.turned + (sits || twitch ? dt : -dt) * 3))
  },
  paint(it, { d }) {
    const y = it.y - 84
    const lean = R(it.turned * 4)
    for (let n = 0; n < 11; n++) {
      const wide = 11 - n
      const x = it.x - (wide >> 1) + R((lean * n) / 10)
      d(ink, x - 1, y - n, wide + 2)
      d(it.turned > 0.5 && n > 1 && n < 8 ? '#6a4a78' : '#4a4373', x, y - n, wide)
      d('#645a92', x, y - n)
    }
  },
})

// 8. Three on a rope in the falling snow, two steps up and one down. They have been nearly there for years.
const climbers = scene('climbers', 6985, 40, 160, {
  start: (it) => (it.up = 0),
  step(it, w, dt) {
    const snows = w.weather() === 'snow' && Math.abs(w.hero.x - it.x) < 700
    it.up = Math.max(0, Math.min(1, it.up + (snows ? dt : -dt) / 4))
    it.waves = w.gear.tools.stick.lit && Math.abs(w.hero.x - it.x) < 260
  },
  paint(it, b, w, t) {
    if (it.up <= 0) return
    b.ctx.save()
    b.ctx.globalAlpha = it.up
    const clock = w.reduced ? Math.floor(w.hour() % 3) * 20 : t
    const place = (n) => {
      const u = ((clock + n * 2.2) % 60) / 60
      const high = u < 0.9 ? u / 0.9 : (1 - u) / 0.1
      const step = Math.floor(high * 14)
      return [it.x - 14 + step * 2 - n * 11, floorAt(6985) - 66 - step * 4 + n * 17]
    }
    const [first, second, third] = [0, 1, 2].map(place)
    b.line('#8d86a8', first[0], first[1] - 4, second[0], second[1] - 4)
    b.line('#8d86a8', second[0], second[1] - 4, third[0], third[1] - 4)
    for (const [n, [x, y]] of [first, second, third].entries()) {
      b.d(ink, x - 2, y - 7, 4, 7)
      b.d(['#d9655a', '#4a9392', '#efa855'][n], x - 1, y - 5, 2, 3)
      b.d('#d9c0b0', x - 1, y - 7, 2)
      if (it.waves) b.d(ink, x + 2, y - 9 - (w.reduced ? 0 : (Math.floor(t * 4) + n) % 2), 1, 4)
    }
    b.ctx.restore()
  },
})

// 4. From six on the starlings are the coat of the tree at the flag. A bell, or somebody who runs, undresses it.
const tree = { x: 2217, wide: 31, high: 172 }
const coat = scene('starlings', tree.x, 60, 170, {
  start: (it) => (it.off = 1),
  hear(it, w, { name }) {
    if (/bell|thud|crack|horn/.test(name)) it.scared = w.time + 9
  },
  step(it, w, dt) {
    const h = w.hero
    if (Math.abs(h.x - it.x) < 120 && Math.abs(h.vx) > 150) it.scared = w.time + 9
    const on = within(w.hour(), 18, 19.5) && !(it.scared > w.time)
    const before = it.off
    it.off = w.reduced ? (on ? 0 : 1) : Math.max(0, Math.min(1, it.off + (on ? -dt / 5 : dt / 1.6)))
    if (before === 0 && it.off > 0) w.noise('bird', it.x, floorAt(it.x) - 80)
  },
  paint(it, { d }, w, t) {
    if (it.off >= 1) return
    const foot = R(floorAt(tree.x)) - 16
    for (let n = 0; n < 210; n++) {
      const high = speck(n, 1, 71)
      const side = speck(n, 2, 71) * 2 - 1
      const x = tree.x + side * tree.wide * (1 - high) * 0.95
      const y = foot - high * (tree.high - 22)
      const u = Math.max(0, Math.min(1, it.off * 1.6 - speck(n, 3, 71) * 0.6))
      if (u >= 1) continue
      const far = u * (90 + 130 * speck(n, 4, 71))
      const a = speck(n, 5, 71) * 2 + 3.6 + S(t * 2 + n) * 0.2 * u
      const [px, py] = [R(x + Math.cos(a) * far), R(y + S(a) * far * 0.7 - far * 0.35)]
      const beats = u && Math.floor(t * 9 + n) % 2
      d('#0b0e22', px - 1, py, 3, beats ? 1 : 2)
      if (n % 3 === 0) d(u ? '#0b0e22' : '#565079', px + (n % 2), py)
    }
  },
})

const table = scene('table', -2150, 40, 24, tables)

export const shows = [lamps, ridge, climbers, coat, table]
