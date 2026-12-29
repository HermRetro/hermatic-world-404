import { cream, ink } from '../../../../art/brush.js'
import { arm, dyes, legs, skins } from './figure.js'
import { jobs } from './jobs.js'
import { burdens } from './burdens.js'

// What everybody can do in the same way: sit, lie, doze, wave, point, carry, climb and every kind of work.
// A body comes in `parts` and is put together anew for each of them:
//
// - `body(b, dx, dy, upTo)` a pattern without arms and legs, `face(b, p)` a head
// - `sleeve`, `skin`, `cuff` for the arms, `shoulders` where they begin, the far one first, `reach` how long
//   they are compared to others. `gestureShoulder` clears a wide collar, beard or veil.
// - `legs` as for `legs()`, `hip` where they begin, `long: true` when a coat hides them down to the ground
// - `lap` the seated cloth colours, `hem` its half-width for a custom garment
// - `behind(b, p)` what is on the back, `over(b, p)` what lies over the coat
// - `work` the name of a job or a function like one: what they do when nobody says what

/** Room for every pose: a rod to one side, a pillow to the other. */
export const roomy = [112, 84]

// A free hand hangs at the hip, comes forward to rest by the hem, or
// counter-swings with the opposite boot. Held tools keep their own grip.
function loose(p, shoulder, hip, reach, trailing) {
  const [x, y] = shoulder
  const drop = Math.round(7 * reach)
  if (p.seat !== undefined) {
    const forward = trailing ? 1 : 2
    // Allow for the two-pixel hand outline even on the shortest coat.
    return [x + forward, Math.min(y + drop, hip - 3)]
  }
  const walking = p.act === 'walk' || p.act === 'carry'
  const stride = walking ? [-1, 0, 1, 0][p.step ?? 1] : 0
  const swing = stride * Math.round(3 * reach)
  const offset = trailing ? -2 - swing : 1 + swing
  return [x + offset, y + drop - (Math.abs(offset) > 2 ? 1 : 0)]
}

const acts = {
  lift: () => ({ gesture: [6, 3] }),
  ask: (p) => ({ gesture: [8, p.mouth ? 0 : 2] }),
  wave: (p) => ({
    gesture: [
      [9, 0],
      [8, -5],
      [9, -3],
      [9, 0],
    ][p.n % 4],
  }),
  point: (p) => ({ gesture: [8, -1 - 4 * (p.up ?? 0)] }),
  carry: (p, at) => {
    const load = burdens[p.holds] ?? burdens.parcel
    // The hand and the base of the load share one anchor through the stride.
    const [x, y] = at(6, 6)
    return {
      near: [6, 6],
      prop: (b) => load(b, x + 3, y),
    }
  },
  climb: (p) =>
    (p.step ?? 0) % 2
      ? { near: [8, -7], far: [7, -1], gaze: 1 }
      : { near: [8, 0], far: [7, -7], gaze: 1 },
}

// A greeting takes place entirely beyond the coat, including a pointing finger.
function gesture(b, p, shoulder, [u, v], reach, sleeve, skin, cuff) {
  const x = shoulder[0] + Math.round(u * reach)
  const y = shoulder[1] + Math.round(v * reach)
  arm(b, shoulder, null, [x, y], sleeve, skin, cuff, true)
  if (p.act === 'point') {
    const tip = y - 2 * (p.up ?? 0)
    b.line(ink, x + 1, y - 1, x + 4, tip - 1, 3)
    b.line(skin.f, x + 1, y, x + 4, tip)
  }
}

function deedOf(p, me, at, ground) {
  if (p.act !== 'work') return acts[p.act]?.(p, at) ?? {}
  const job = p.job ?? me.work
  const does = typeof job === 'function' ? job : jobs[job]?.does
  if (!does) throw Error('Nobody knows how to do "' + job + '"')
  return does(p.n, at, ground, p)
}

// Show just the toes past the hem. The same straight legs fit the ground,
// a bench or a high log. Neither the seat nor the slope stretches them.
function lap({ d }, me, seat) {
  const { cloth = ['#3a3656', '#22243f'], boot = ['#98544e', '#603449'] } = me.legs ?? {}
  const [light, dark] = me.lap ?? cloth
  const y = -seat
  const drop = seat > 0 ? 1 : 0
  const inset = me.reach < 0.8 ? 2 : 0
  // The back of the coat and the nearer boot share one outline along the seat.
  const back = me.hem ?? me.body.hem ?? 6
  d(ink, 1 - back, y - 3, back + 1)
  d(ink, -back, y - 2, back * 2 + 1)
  d(ink, 1 - back, y - 1, back * 2 - 1)
  if (drop) d(ink, 2 - back, y, back + 1)
  d(dark, 1 - back, y - 2, back + 2)
  if (drop) d(dark, 2 - back, y - 1, back + 1)
  for (const far of [true, false]) {
    const x = (far ? 6 : 3) - inset
    const heel = y + drop - Number(far)
    d(ink, x - 4, heel - 4, 5, 4)
    d(far ? dark : light, x - 4, heel - 3, 4, 2)
    d(ink, x, heel - 4, 4, 4)
    d(ink, x + 1, heel - 5, 2)
    d(boot[1], x + 1, heel - 4, 2, 3)
    d(boot[0], x + 1, heel - 4, far ? 1 : 2)
  }
}

// On the back, the head on something soft. The hat stays on: it belongs to the head.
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
  if (!me.armless) arm(b, [-6, -7], null, [1, -8 - breath], me.sleeve, me.skin ?? skins.tan, me.cuff)
  const { ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(-roomy[0], -roomy[1], 2 * roomy[0], roomy[1])
  ctx.clip()
  ctx.translate(-14, -3 - (me.chin ?? me.face.chin))
  me.face(b, { ...p, gaze: 0, turn: false })
  ctx.restore()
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

// The last two rows of the lap lie across the bench. Live accessories
// follow this offset too, so their anchors never bob free of the coat.
export function bodyRise(p, waist = -9) {
  if (p.seat !== undefined) return -waist - 2 - p.seat
  return p.step % 2 ? -1 : 0
}

/** Puts a body together for what it does just now. It stands on 0, 0. */
export function shape(b, p, me) {
  if (p.act === 'lie') return lying(b, p, me)
  const {
    hip: waist = -9,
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
  // The two rows between waist and seat belong to the folded hem.
  const hip = waist + 2
  const dy = bodyRise(p, waist)
  // On the ground itself there is no room below the hips for hands.
  const high = p.seat < 5 ? 4 : 0
  const at = (u, v) => [x + Math.round(u * reach), y + Math.round(v * reach) - high]
  const deed = deedOf(p, me, at, -dy)
  // In profile the leading shoulder is on the far side. To hold a tool
  // the worker turns, bringing the grip forward and the supporting arm behind it.
  const working = Boolean(deed.near || deed.far)
  const lead = working ? [x, y] : [x + 2, y]
  const trail = deed.far ? [farX, farY] : [farX + 1, farY]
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
  // Earlier jobs also supplied an elbow. Only the final pair is the grip.
  const drawArm = (shadow) => {
    if (me.armless) return
    const trailing = shadow === working
    const from = trailing ? trail : lead
    const grip = trailing ? deed.far : deed.near
    const hand = grip ? at(grip.at(-2), grip.at(-1)) : loose(p, from, hip, reach, trailing)
    arm(b, from, null, hand, sleeve, skin, cuff, shadow)
  }
  above(() => {
    deed.behind?.(b)
    me.behind?.(b, p)
    if (deed.gesture) {
      // Raise the greeting clear of the lap, especially on a child's short coat.
      const shoulder = me.gestureShoulder ?? [x + 1, sits ? Math.min(hip - 8, y) : y + 2]
      if (!me.armless) gesture(b, p, shoulder, deed.gesture, reach, sleeve, skin, cuff)
    } else drawArm(true)
  })
  if (!sits && me.long) tips(b, p, dx, me.legs)
  else if (!sits) legs(b, p, { ...me.legs, x: dx + (me.legs?.x ?? 0) })
  above(() => {
    me.body(b, 0, 0, sits ? waist : Infinity)
    me.over?.(b, p)
  })
  if (sits) lap(b, me, p.seat)
  // Only a line or a jet of water goes further down than the floor.
  const free = deed.deep ? moved : above
  free(() => {
    deed.prop?.(b)
    drawArm(false)
    deed.front?.(b, skin)
    // Keep the face and everything worn on it clear of both sleeves.
    me.face(b, {
      ...p,
      gaze: p.act === 'doze' ? -2 : p.seen ? p.gaze : (deed.gaze ?? p.gaze),
      blink: p.blink || p.act === 'doze',
    })
  })
}
