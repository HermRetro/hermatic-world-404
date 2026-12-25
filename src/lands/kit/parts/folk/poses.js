import { cream, ink } from '../../../../art/brush.js'
import { arm, dyes, legs, skins } from './figure.js'
import { jobs } from './jobs.js'
import { burdens } from './burdens.js'

// What everybody can do in the same way: sit, lie, doze, wave, point, carry, climb and every kind of work.
// A body comes in `parts` and is put together anew for each of them:
//
// - `body(b, dx, dy, upTo)` a pattern without arms and legs, `face(b, p)` a head
// - `sleeve`, `skin`, `cuff` for the arms, `shoulders` where they begin, the far one first, `reach` how long
//   they are compared to others
// - `legs` as for `legs()`, `hip` where they begin, `long: true` when a coat hides them down to the ground
// - `lap` two colours of what lies over the knees, otherwise the cloth of the legs
// - `behind(b, p)` what is on the back, `over(b, p)` what lies over the coat
// - `work` the name of a job or a function like one: what they do when nobody says what

/** Room for every pose: a rod to one side, a pillow to the other. */
export const roomy = [112, 84]

const plain = (at, [ex, ey, x, y]) => [at(ex, ey), at(x, y)]

// Two arms by what is done: `near` and `far` are elbow and hand, counted from the near shoulder.
const acts = {
  idle: (p) =>
    p.seat === undefined
      ? { near: [4, 6, 2, 10], far: [-12, 6, -10, 10] }
      : { near: [4, 6, 6, 8], far: [-8, 7, 2, 9] },
  walk: (p) => {
    const swing = [3, 0, -3, 0][p.step ?? 1]
    return { near: [3 - swing, 6, 2 - 2 * swing, 10], far: [-12 + swing, 6, -11 + 2 * swing, 9] }
  },
  ask: () => ({ near: [6, 4, 13, 2] }),
  wave: (p) => ({ near: [7, -4, p.n % 2 ? 12 : 8, -13] }),
  point: (p, at) => {
    const rise = -9 * (p.up ?? 0)
    return {
      near: [6, 2 + rise * 0.4, 13, 1 + rise],
      front(b, skin) {
        const [x, y] = at(13, 1 + rise)
        b.line(ink, x + 1, y - 1, x + 5, y - 1 - 3 * (p.up ?? 0), 3)
        b.line(skin.F, x + 1, y, x + 5, y - 3 * (p.up ?? 0))
      },
    }
  },
  carry: (p, at) => {
    const load = burdens[p.holds] ?? burdens.parcel
    const [x, y] = at(8, 8)
    // On one small hand before the belly.
    return {
      near: [4, 7, 9, 10],
      far: acts.walk(p).far,
      prop: (b) => load(b, x + 3, y),
    }
  },
  climb: (p) =>
    (p.step ?? 0) % 2
      ? { near: [8, -3, 8, -11], far: [0, 3, 7, -1], gaze: 1 }
      : { near: [6, 5, 8, 0], far: [4, -3, 7, -11], gaze: 1 },
}
acts.sit = acts.doze = acts.idle

function deedOf(p, me, at, ground) {
  if (p.act !== 'work' && !p.job) return (acts[p.act] ?? acts.idle)(p, at)
  const job = p.job ?? me.work
  const does = typeof job === 'function' ? job : jobs[job]?.does
  if (!does) throw Error('Nobody knows how to do "' + job + '"')
  return does(p.act === 'idle' ? 0 : p.n, at, ground, p)
}

// Over the edge of whatever they sit on, or straight out along the ground.
function lap(b, me, seat) {
  const { cloth = ['#3a3656', '#22243f'], boot = ['#98544e', '#603449'] } = me.legs ?? {}
  const [light, dark] = me.lap ?? cloth
  const y = -seat
  if (seat < 5) {
    b.d(ink, -5, y - 6, 18, 6)
    b.d(dark, -4, y - 4, 16, 3)
    b.d(light, -4, y - 5, 16, 2)
    b.d(ink, 12, y - 9, 6, 9)
    b.d(boot[1], 13, y - 8, 4, 7)
    b.d(boot[0], 13, y - 8, 2, 7)
    return
  }
  b.d(ink, -5, y - 5, 16, 7)
  for (const [x, tone] of [
    [3, dark],
    [6, light],
  ]) {
    b.d(ink, x - 1, y, 6, seat)
    b.d(tone, x, y - 1, 4, seat - 2)
    b.d(ink, x - 1, -4, 8, 4)
    b.d(boot[1], x, -3, 6, 2)
    b.d(boot[0], x, -3, 5, 1)
  }
  b.d(dark, -4, y - 2, 14, 3)
  b.d(light, -4, y - 4, 14, 3)
}

// On the back, the head on something soft, hands on the belly. The hat stays on: it belongs to the head.
function lying(b, p, me) {
  const [light, dark] = me.blanket ?? me.sleeve
  const { boot = ['#98544e', '#603449'] } = me.legs ?? {}
  const breath = p.n % 2
  b.d(ink, -24, -6, 17, 6)
  b.d(dyes.s, -23, -5, 15, 4)
  b.d(cream, -23, -5, 15, 2)
  if (!me.blanket) {
    b.d(ink, 17, -9, 6, 9)
    b.d(boot[1], 18, -8, 4, 7)
    b.d(boot[0], 18, -8, 4, 2)
  }
  for (let x = -9; x < 19; x++) {
    const u = (x + 9) / 27
    const tall = Math.round(8 + 3 * Math.sin(u * Math.PI) - 2 * u) + (u > 0.2 && u < 0.7 ? breath : 0)
    b.d(ink, x, -tall - 1, 1, tall + 1)
    if (x === -9 || x === 18) continue
    b.d(dark, x, -tall, 1, tall - 1)
    b.d(light, x, -tall, 1, x % 9 === 4 ? 2 : Math.round(tall * 0.55))
    b.d(me.rim ?? '#ffcc87', x, -tall)
  }
  const { ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(-roomy[0], -roomy[1], 2 * roomy[0], roomy[1])
  ctx.clip()
  ctx.translate(-14, -3 - (me.chin ?? me.face.chin))
  me.face(b, { ...p, gaze: 0, turn: false })
  ctx.restore()
  const y = -10 - breath
  if (!me.armless) arm(b, [-4, -8], [0, y + 1], [5, y], me.sleeve, me.skin ?? skins.tan, me.cuff)
}

// Under a coat that goes down to the ground only the tips of the shoes come and go.
function tips(b, p, dx, { boot = ['#98544e', '#603449'] } = {}) {
  const step = p.act === 'walk' || p.act === 'carry' ? [-2, 0, 2, 0][p.step ?? 1] : 0
  for (const i of [0, 1]) {
    const x = dx + (i ? 1 + step : -6 - step)
    b.d(ink, x, -5, 8, 5)
    b.d(boot[1 - i], x + 1, -4, 6, 3)
  }
}

/** Puts a body together for what it does just now. It stands on 0, 0. */
export function shape(b, p, me) {
  if (p.act === 'lie') return lying(b, p, me)
  const {
    hip = -9,
    skin = skins.tan,
    sleeve,
    cuff,
    reach = 1,
    shoulders: [[farX, farY], [x, y]] = [
      [-5, -17],
      [4, -17],
    ],
  } = me
  const sits = p.seat !== undefined
  // Sitting brings the hips down to the seat, walking bobs a little.
  const dy = sits ? -hip - p.seat : p.step % 2 ? -1 : 0
  // On the ground itself there is no room below the hips for hands.
  const high = p.seat < 5 ? 4 : 0
  const at = (u, v) => [x + Math.round(u * reach), y + Math.round(v * reach) - high]
  const deed = deedOf(p, me, at, -dy)
  const { ctx } = b
  // Nothing that hangs from a body goes into the floor it sits on.
  const above = (draw) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(-roomy[0], -roomy[1], 2 * roomy[0], roomy[1])
    ctx.clip()
    moved(draw)
    ctx.restore()
  }
  // Whoever climbs has the rope before them, not through them.
  const dx = p.act === 'climb' ? -x - 8 : 0
  const moved = (draw) => {
    if (!draw) return
    ctx.save()
    ctx.translate(dx, dy)
    draw()
    ctx.restore()
  }
  const reachFor = (from, joints) => {
    if (!joints || me.armless) return
    const [elbow, hand] = plain(at, joints)
    arm(b, from, elbow, hand, sleeve, skin, cuff)
  }
  const crosses = deed.far && deed.far[2] > -6
  above(() => {
    me.behind?.(b, p)
    if (!crosses) reachFor([farX, farY], deed.far ?? acts.idle(p).far)
  })
  if (!sits && me.long) tips(b, p, dx, me.legs)
  else if (!sits) legs(b, p, { ...me.legs, x: dx + (me.legs?.x ?? 0) })
  above(() => {
    me.body(b, 0, 0, sits ? hip : Infinity)
    me.over?.(b, p)
  })
  if (sits) lap(b, me, p.seat)
  // Only a line or a jet of water goes further down than the floor.
  const free = deed.deep ? moved : above
  free(() => {
    if (crosses) reachFor([farX, farY], deed.far)
    me.face(b, {
      ...p,
      gaze: p.act === 'doze' ? -2 : p.seen ? p.gaze : (deed.gaze ?? p.gaze),
      blink: p.blink || p.act === 'doze',
    })
    deed.prop?.(b)
    reachFor([x, y], deed.near)
    deed.front?.(b, skin)
  })
}
