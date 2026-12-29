import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { ink } from '../../art/brush.js'

const { sin, cos, round, abs, max, PI } = Math

// Pose sprites are cached by dye identity. Each local variety shares one palette.
const coats = {
  cat: [
    { P: '#984535', V: '#d97b43', g: '#ffc56f', s: '#fff1bc', Y: '#97dca1' },
    { P: '#494264', V: '#69628a', g: '#afa5b6', s: '#fff3df', Y: '#f8b05f' },
    { P: '#d3b7aa', V: '#fff0d1', g: '#a27b70', s: '#e5ded0', Y: '#6fb6ad' },
    { P: '#24243e', V: '#353d58', g: '#495974', s: '#d9d1c3', Y: '#f6d65b' },
  ],
  mouse: [
    { s: '#f2cb97', g: '#b8774c', V: '#854659' },
    { s: '#dddaf5', g: '#989cc5', V: '#59527b' },
    { s: '#ffc379', g: '#d07752', V: '#6d3b50' },
    { s: '#99dcc4', g: '#4c908c', V: '#31506b' },
  ],
  dog: [
    { w: '#e89349', s: '#a74c38', g: '#692f42', coat: ['#f0ac5e', '#ce7045', '#8b4841', '#592f44'] },
    { w: '#9890ae', s: '#696481', g: '#463b5e', coat: ['#a39cb8', '#77708c', '#544863', '#292239'] },
    { w: '#ffefd1', s: '#b79485', g: '#765564', coat: ['#fff6d9', '#dcccb6', '#9d8896', '#756680'] },
  ],
  sheep: [
    { wool: ['#fff6d7', '#e7d4bc', '#bfacac', '#938393'], f: '#403452', F: '#78607b' },
    { wool: ['#f4e6cf', '#d7b4a1', '#bb8e80', '#82546b'], f: '#4c3047', F: '#925557' },
    { wool: ['#bbc0d5', '#8687a9', '#696583', '#514867'], f: '#26243e', F: '#5f5a77' },
  ],
  goat: [
    { saddle: ['#c68655', '#99514c', '#843f49', '#56324a'] },
    { saddle: ['#a0a5b3', '#6b6883', '#524b6a', '#38344f'] },
  ],
  hare: [
    { h: '#cf7856', H: '#964749', q: '#f6bc77' },
    { h: '#997787', H: '#57415e', q: '#d7adb1' },
    { h: '#e3bf83', H: '#995652', q: '#ffe7ad' },
  ],
  frog: [
    { F: '#277679', f: '#56cea1', D: '#243d65', e: '#fbe4a5' },
    { F: '#919246', f: '#e0db75', D: '#3e5552', e: '#ffeeb0' },
    { F: '#4867a8', f: '#65afd4', D: '#2a3b65', e: '#a9fff0' },
  ],
  squirrel: [
    { h: '#ef9e51', H: '#a14340', q: '#ffd392' },
    { h: '#9a7382', H: '#61405b', q: '#e2be9b' },
  ],
  owl: [
    { L: '#8f4751', B: '#543044', Y: '#efaa69', R: '#c67348' },
    { L: '#69629a', B: '#433764', Y: '#cdc1df', R: '#928eba' },
    { L: '#597b86', B: '#35425d', Y: '#bbddd0', R: '#78a2a2' },
  ],
  crab: [
    { q: '#e97544', Q: '#973d48', u: '#ffb072' },
    { q: '#cea3ec', Q: '#8c5ca4', u: '#f7daff' },
  ],
}
const snow = {
  hare: { h: '#eaf2f2', H: '#929fbc', q: '#fff9e2' },
  owl: { L: '#839cc3', B: '#43517b', Y: '#fff9e2', R: '#cedcef' },
  dog: coats.dog[2],
}
export function markings(id, a) {
  const { kind, seed } = a
  if ((id === 'moonlit-heights' || id === 'frost') && snow[kind]) return snow[kind]
  if (kind === 'crab') return coats.crab[id === 'drowned' ? 1 : 0]
  if (id === 'cloud' && kind === 'sheep') return coats.sheep[0]
  if (id === 'clockwork' && kind === 'mouse') return coats.mouse[2]
  const family = coats[kind]
  return family?.[Math.floor(seed * family.length)]
}

// A scrap of the atlas folded into a shrew. Its tail creases as it turns.
export function paperMouse(b, x, y, t, r) {
  const { ctx, line, d } = b
  const { moving, gait, dir } = r
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir, 1)
  const lift = moving ? round(3 * abs(sin(gait * 0.26))) : 0
  const twitch = round(2 * sin(t * 3))
  line('#8aa6d1', -5, -4 - lift, -13, -3, 1)
  line('#8aa6d1', -13, -3, -19, -8 + twitch)
  for (const u of [-4, 4])
    line(ink, u, -5 - lift, u + (moving ? 3 * sin(gait * 0.23 + u) : 1), -1 - lift, 2)
  ctx.translate(0, -lift)
  hull(b, '#8ca5d5', [
    [-10, -3],
    [-6, -11],
    [1, -12],
    [11, -4],
    [3, -2],
  ])
  hull(b, '#d3ebf3', [
    [-10, -3],
    [-6, -11],
    [0, -8],
  ])
  hull(b, '#e5f6fa', [
    [1, -12],
    [11, -4],
    [-1, -3],
  ])
  hull(b, '#7e87b8', [
    [0, -9],
    [-2, -16 - twitch],
    [5, -12],
  ])
  line('#b3ddeb', -2, -16 - twitch, 4, -12)
  line('#5e609a', -9, -3, -1, -3)
  line('#617cb1', 0, -9, 4, -7)
  d('#fafde4', 1, -10, 2)
  d(ink, 5, -8, 2, 2)
  d('#f1a184', 10, -5, 2)
  ctx.restore()
}

// The prizes the animals play with are part of their poses. They stay in
// their paws or return to them, and never use the keepsake sparkle.
export function smallHabits(b, s, a, r, y, t) {
  const { d, line, disk } = b
  const { x, dir, moving, idle, alert, nap } = r
  switch (a.kind) {
    case 'mouse':
      if (s.id === 'clockwork' || s.id === 'rail') {
        const v = y - (moving ? 7 : 8),
          u = x - dir * 3
        line(ink, u, v, u, v - 8, 2)
        d('#e69951', u, v - 7, 1, 7)
        const spread = 1 + round(2 * abs(cos(t * (moving ? 8 : 2))))
        for (const q of [-1, 1]) {
          disk(ink, u + q * spread, v - 8, 3)
          disk('#ffcb73', u + q * spread, v - 8, 2)
          d('#9d5253', u + q * spread, v - 8)
        }
      } else if (!moving && !alert && idle > 0.33 && idle < 2.6) {
        const v = y - 4 + round(sin(t * 11))
        disk('#7e4040', x + dir * 6, v, 3, 2)
        d('#ffbb62', x + dir * 6 - 2, v - 1, 4, 2)
      }
      break
    case 'crab': {
      // One enormous signal claw. The cave population is left-handed.
      const q = s.id === 'drowned' ? -1 : 1
      const raise = alert ? 1 : max(0, sin(t * 1.6)) ** 6
      const u = x + q * round(12 - 2 * raise),
        v = y - 7 - round(8 * raise)
      const { q: shell, Q: shade, u: rim } = markings(s.id, a)
      line(ink, x + q * 6 - 1, y - 7, u - 1, v - 1, 4)
      line(shade, x + q * 6, y - 6, u, v, 2)
      disk(ink, u, v, 5, 4)
      disk(shade, u, v, 4, 3)
      disk(shell, u, v - 1, 4, 2)
      for (const j of [-1, 1]) {
        const tip = u + j * round(1 + 2 * raise)
        line(ink, u + 3 * j - 1, v - 3, tip - 1, v - 7, 3)
        line(shell, u + 3 * j, v - 2, tip, v - 6)
        d(rim, tip, v - 6)
      }
      d(rim, u - 2, v - 2, 3)
      break
    }
    case 'sheep':
      if (s.id === 'amber') {
        for (let i = 0; i < 3; i++) {
          const u = x + dir * (i * 5 - 4),
            v = y - 18 - (i % 2) * 2
          disk(i % 2 ? '#ea9342' : '#ffe692', u, v, 3, 2)
          disk('#99503c', u, v, 1)
        }
      }
      break
    case 'hare':
      if (!nap && !moving && s.id === 'burrows') {
        const u = x - dir * 4
        line('#46765a', u, y - 7, u - dir * 5, y - 14, 2)
        disk('#76b865', u - dir * 6, y - 14, 4, 2)
      }
      break
    case 'snail': {
      const u = x - dir * 4
      if (!r.flee) {
        const tip = x + dir * 11
        d('#fff2ba', tip, y - 13)
        d(ink, tip - 1, y - 7, 2)
      }
      if (s.id === 'glass' || s.id === 'crystal-caverns') {
        const h = round(sin(t * 2))
        hull(b, '#28375c', [
          [u - 6, y - 13],
          [u - 4, y - 23],
          [u + 1, y - 28],
          [u + 6, y - 14],
        ])
        hull(b, '#71acbf', [
          [u - 5, y - 14],
          [u - 3, y - 22],
          [u + 1, y - 26],
          [u, y - 13],
        ])
        line('#c2fcfc', u - 3, y - 21, u, y - 25)
        d('#ecfffb', u - 3, y - 19 + h, 2)
        d('#6bbad6', u - 5, y - 13, 9)
        d('#fff5cd', u + 3, y - 12, 2)
      } else {
        line('#3c7460', u, y - 14, u + dir * 2, y - 21, 2)
        disk('#82b362', u - dir * 2, y - 18, 4, 2)
        for (const k of [-1, 1]) disk('#f5b982', u + dir * 2, y - 22 + 2 * k, 2, 2)
        disk('#d57470', u + dir * 2, y - 22, 4, 2)
        disk('#ffe5a0', u + dir * 2, y - 22, 1)
      }
      break
    }
  }
}

// A marsh gnat circles within reach. A frog waits until it settles before striking.
export function gnat(b, it, elapsed) {
  const large = it.size === 2
  const f = (elapsed - 0.42) / 1.8
  if (f <= 0 || f >= 1) return
  const strike = 0.78
  const u = it.x + it.dir * ((large ? 33 : 23) + 9 * sin(PI * f * 2))
  const v = it.y - (large ? 22 : 16) - 12 * (1 - f) + 3 * sin(15 * f)
  if (f < strike) {
    b.disk('#ffde78', u, v, 1)
    b.d('#aff9ef', u - 2, v - 2, 4)
    halo(b.ctx, u, v, 10, '#ffe893')
  }
  const reach = 1 - abs(f - strike) * 15
  if (reach <= 0) return
  const jaw = it.x + it.dir * (large ? 11 : 6),
    lip = it.y - (large ? 10 : 6)
  it.tongue = { x: round(jaw + (u - jaw) * reach), y: round(lip + (v - lip) * reach) }
}
