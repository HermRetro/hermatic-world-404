import { brush } from '../../art/brush.js'
import { smooth } from '../../lands/kit/behind/marks.js'
import { body, head, neck, shank, thigh } from '../../lands/marsh/parts/stiltlook.js'
import { halo } from './light.js'
import { districts } from '../routes.js'

const { abs, cos, sin, PI } = Math
const marsh = districts.get('marsh')
const knoll = 675

// She crosses the shallows behind the knoll. Move one shin at a time,
// then shift her weight back before lifting the trailing foot.
export function stride(t) {
  const step = (t % 16) / 4
  const feet = [0, 1].map((i) => {
    const phase = smooth((step - i - 0.1) / 0.76) - smooth((step - (3 - i) - 0.1) / 0.76)
    return { x: 362 + i * 344 + 176 * phase, lift: 52 * sin(PI * phase) }
  })
  return { feet, hip: 534 + 176 * (smooth(step / 2) - smooth((step - 2) / 2)) }
}

// The breeze she brings with her stirs the low fog. Keep it down
// among the shins and above the branches, clear of the curious face.
function fog(b, t, night) {
  const color = night ? '#7f9ec4' : '#c6dcbf'
  for (let i = 0; i < 12; i++) {
    const x = 300 + ((i * 139) % 646) + 39 * sin(0.29 * t + i * 4)
    const y = (i % 3 ? 16 + ((i * 19) % 76) : -214 + ((i * 17) % 64)) + 4 * cos(0.56 * t + i)
    for (let j = -6; j <= 6; j++) {
      const u = 1 - (j * j) / 49
      const half = 103 * u + 21 * sin(i * 11 + j) + 7 * cos(i + j * 3)
      const shift = j * 4 + 9 * sin(0.33 * t + i + j)
      b.d(color + (i % 3 ? '19' : '20'), x + shift - half, y + j * 3, half * 2, 3)
    }
  }
}

function fireflies(b, t, x, y, amount) {
  if (!amount) return
  for (let i = 0; i < 3; i++) {
    const age = t * 1.9 - 2 * i
    const u = x - 10 + 21 * i + 6 * sin(age * 0.76)
    const v = y - 53 - 10 * sin(age) - 4 * i
    b.ctx.globalAlpha = amount * (0.65 + 0.34 * cos(age))
    halo(b.ctx, u, v, 18, '#ffeda2')
    b.d('#afffc0', u - 1, v - 1, 3, 3)
    b.d('#ffffc6', u, v)
  }
}

// A visitor can hurry past her legs, or wait on the high ground. The
// beak stops a few pixels short of the visitor, even at either lip.
export function giant() {
  let curiosity = 0,
    pace = 0,
    previous = -1
  return (ctx, g, ox, oy, t) => {
    if (g.site.path !== marsh.path || ox > marsh.left + 1100 || ox + ctx.canvas.width < marsh.left + 260)
      return
    const h = g.hero
    const x = h.x - marsh.left
    const near = smooth((230 - abs(x - knoll)) / 135)
    const waiting = h.ground === marsh.floor && abs(h.vx) < 5
    const dt = t - previous
    previous = t
    if (g.reduced || dt < 0 || dt > 0.25) {
      pace = 5
      curiosity = g.reduced ? near : 0
    } else {
      curiosity += ((waiting ? near : 0) - curiosity) * -Math.expm1(-dt * (waiting ? 1.6 : 3))
      pace += dt * (1 - smooth(curiosity * 1.4))
    }
    const { feet, hip } = stride(pace)
    const bow = smooth(curiosity)
    const base = -308 + 7 * cos((PI * pace) / 2) + bow * 24
    const glance = 0.55 * near + 0.45 * bow
    const rest = hip + 36 + 18 * sin(t * 0.7)
    const target = Math.min(790, Math.max(566, x))
    const eye = {
      x: rest + (target + 69 - rest) * glance + 2 * sin(1.8 * t),
      y: -205 + 83 * near + (marsh.floor.surface(marsh.left + target) + 83) * bow + 3 * sin(1.67 * t),
    }

    ctx.save()
    ctx.translate(marsh.left - ox, -oy)
    const b = brush(ctx)
    for (const [i, foot] of feet.entries()) {
      const knee = { x: foot.x, y: -10 - foot.lift + 5 * i }
      ctx.globalAlpha = i ? 0.84 : 0.57
      shank(b, knee.x, knee.y, 132 - foot.lift, null)
      thigh(b, knee, { x: hip + (i ? 30 : -30), y: base }, i ? 1 : -1)
    }
    ctx.globalAlpha = 1
    fog(b, t, g.night)
    ctx.globalAlpha = 0.91
    body(b, hip, base, -1)
    if (g.finds.has('bird')) {
      const beat = 0.5 + 0.5 * cos(t * 1.8)
      for (let i = 0; i < 10; i++) {
        const x = hip + 42 + 12 * i,
          y = base + 39 + 46 * beat - 3 * i
        b.line('#243949', hip + 17, base + 8, x + 4, y + 5, 10)
        b.line(i % 2 ? '#40595d' : '#496668', hip + 18, base + 6, x + 5, y + 2, 7)
        b.line('#658078', x - 5, y - 2, x + 6, y + 3, 2)
      }
    }
    neck(b, { x: hip - 58, y: base }, eye, -1)
    ctx.globalAlpha = 1
    const blink = t % 4.9 > 4.72 || (g.night && g.finds.has('feed-chick') && curiosity < 0.25)
    const lid = blink ? 'shut' : !h.ground || curiosity < 0.55 ? 'wide' : 'calm'
    head(b, eye.x, eye.y, -1, {
      lid,
      look: [Math.tanh((eye.x - x) / 50), Math.tanh((h.y - 23 - eye.y) / 50)],
    })
    // A strand caught in her bill explains the fresh hole in the bank.
    if (g.finds.has('bird') && bow > 0.59) {
      const x = eye.x - 59,
        y = eye.y + 22
      if (g.finds.has('feed-chick')) {
        b.disk('#c0dcd0', x, y + 5, 8, 3)
        b.disk('#64858f', x + 8, y + 5, 3, 5)
        b.d('#23233a', x - 5, y + 4, 2, 2)
      } else {
        b.line('#b3ab6f', x, y, x + 8, y + 7, 2)
        b.line('#b3ab6f', x + 8, y + 7, x + 14 + 3 * sin(t * 2), y + 17)
        b.disk('#819759', x + 12, y + 5, 5, 2)
      }
    }
    fireflies(b, t, target, marsh.floor.surface(marsh.left + target), bow)
    ctx.restore()
  }
}
