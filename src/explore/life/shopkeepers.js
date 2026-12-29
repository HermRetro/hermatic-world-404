import { batch, flourBag } from './grist.js'
import { uniforms } from '../towns/keepers.js'
import { tailoredLegs } from './travellers.js'
import { benchWork } from './handiwork.js'
import { blink, reply } from './greetings.js'
import { keeperAt } from './household.js'
import { giveRoom } from './actions.js'
import { folk } from '../../lands/kit/parts/folk/folk.js'
import { sewn, shouldersOf, sleeveOf } from '../../lands/kit/parts/folk/clothes.js'
import { head, hairs, skins } from '../../lands/kit/parts/folk/figure.js'
import { jobs } from '../../lands/kit/parts/folk/jobs.js'
import { ink, cream } from '../../art/brush.js'
import { blend } from '../scenery/palettes.js'
import { halo } from '../scenery/light.js'

// Work clothes, headdress, tool and face belong to the shop, including
// when two households practice different branches of the same trade.
const costumes = {
  ...uniforms,
  kiln: ['apron', '#f1cf9d', '#bd5143', 'toque', 'knead', 'umber', 'copper'],
  lodge: ['stout', '#55876c', '#cf7952', 'antler', 'drinks', 'pale', 'rust'],
  fishtrap: ['dress', '#2d8588', '#f2b363', 'reed', 'knits', 'dark', 'silver'],
  pond: ['jacket', '#da9249', '#366c9b', 'sailor', 'sews', 'tan', 'raven'],
  archive: ['cardigan', '#b76a4d', '#f5cb75', 'quill', 'writes', 'tan', 'straw'],
  bazaar: ['stout', '#c15d63', '#f4af5f', 'cap', 'reads', 'umber', 'silver'],
  well: ['coat', '#478293', '#d2894f', 'helmet', 'hammers', 'pale', 'copper'],
  loft: ['apron', '#8b4c55', '#d99c58', 'loupe', 'polishes', 'dark', 'silver'],
  mycelium: ['robe', '#529879', '#96dca0', 'sprout', 'waters', 'tan', 'rust'],
  stacks: ['dress', '#77517f', '#ff9c58', 'buns', 'reads', 'umber', 'raven'],
  steam: ['robe', '#628aaf', '#fae1a7', 'towel', 'drinks', 'dark', 'silver'],
  sorting: ['jacket', '#4466a3', '#d45e48', 'wing', 'writes', 'pale', 'raven'],
  chimney: ['coat', '#a24d58', '#ffe0b1', 'wool', 'knits', 'tan', 'straw'],
  rubber: ['cardigan', '#4777ae', '#b4e5fe', 'pencil', 'writes', 'umber', 'silver'],
  gantry: ['coat', '#324869', '#f6bc64', 'visor', 'opens', 'dark', 'rust'],
  negative: ['jacket', '#923951', '#d6b594', 'film', 'polishes', 'pale', 'raven'],
  tower: ['stout', '#ce843f', '#25406a', 'oilskin', 'glass', 'tan', 'silver'],
  keel: ['coat', '#477779', '#dc8441', 'diver', 'hammers', 'umber', 'copper'],
  garden: ['apron', '#dc9447', '#fff3bb', 'veil', 'stirs', 'pale', 'rust'],
  terrarium: ['dress', '#498f97', '#f89473', 'flower', 'waters', 'dark', 'raven'],
  organ: ['robe', '#683b75', '#dabdeb', 'ear', 'tunes', 'tan', 'silver'],
}
const { floor, abs, cos, sin, PI, round } = Math
const cache = new Map()
const workbench = {
  knead(n, at) {
    const roll = round(sin((n * PI) / 4) * 2)
    const grip = 7 + roll
    return {
      near: [grip, 1],
      far: [grip - 2, 1],
      gaze: -1,
      prop(b) {
        const [x, y] = at(grip, 1)
        b.disk('#d58d61', 20, -15, 10 + roll, 4)
        b.disk(cream, 20, -16, 9 + roll, 3)
        b.d(ink, x, y - 2, 19, 4)
        b.d('#d4864a', x + 1, y - 1, 17, 2)
      },
    }
  },
  glass(n, at) {
    const u = round(3 * cos((n * PI) / 4)),
      v = round(4 * sin((n * PI) / 4))
    const grip = 8 + round(u / 2)
    return {
      near: [grip, v - 1],
      far: [8, 6],
      gaze: -1,
      front(b) {
        const [x, y] = at(grip, v - 1)
        b.disk('#e7ffc2', x + 3, y, 3, 2)
      },
    }
  },
}

export function costume(plan) {
  if (cache.has(plan)) return cache.get(plan)
  const [cut, color, trim, hat, job, tone, hue] = costumes[plan]
  const hair = hairs[hue],
    skin = skins[tone]
  const hi = blend(color, cream, 0.48),
    dark = blend(color, ink, 0.48)
  const cloth = [color, hi, dark, trim, blend(trim, ink, 0.42)]
  const high = cut === 'cardigan' ? 26 : 20
  const face = head({
    skin,
    hair,
    top: -high - 10,
    worn(b) {
      const { d, disk } = b
      if (['oilskin', 'antler', 'loupe', 'diver'].includes(hat)) {
        disk(ink, 2, 12, 6, 5)
        disk(hair.h, 2, 12, 5, 4)
        disk(hair.H, 2, 11, 5, 3)
        d(hair.h, 0, 10, 5)
        d(hair.H, 1, 13, 2, 3)
        d(hair.h, -1, 13, 1, 2)
      }
      if (hat === 'loupe' || hat === 'quill' || hat === 'buns' || hat === 'film') {
        for (const i of hat === 'loupe' ? [5] : [0, 6]) {
          disk(ink, i, 6, 3)
          disk('#568fa3', i, 6, 2)
          d('#27405c', i - 1, 7, 3)
          d(cream, i - 1, 5, 2)
        }
        d(ink, -5, 5, hat === 'loupe' ? 8 : 5)
      }
      if (hat === 'ear') {
        disk(ink, -6, 7, 5)
        disk(trim, -6, 7, 4)
        disk(dark, -6, 7, 2)
      }
      if (hat === 'veil' || hat === 'diver') {
        for (const side of [-1, 1]) d(hat === 'veil' ? hi : trim, side * 9, 1, 2, 12)
        d(dark, -9, 12, 20, 2)
        if (hat === 'veil') for (let x = -8; x < 10; x += 3) d('#ffffbd55', x, 2, 1, 10)
      }
      if (hat === 'reed' || hat === 'flower' || hat === 'towel')
        for (let j = 0; j < 5; j++) {
          const x = -8 - (j % 2),
            y = 7 + j * 3
          disk(ink, x, y, 3)
          disk(hair.h, x, y, 2)
          d(j === 4 ? trim : hair.H, x - 2, y - 1, 3, 2)
        }
    },
    hat(b) {
      const { d, line, disk } = b
      if (hat === 'toque') {
        d(ink, -8, -7, 16, 10)
        d('#c2a29b', -7, -7, 14, 9)
        for (const x of [-6, 6, 0]) {
          const y = x ? -6 : -9
          disk(ink, x, y, 6)
          disk('#ffecca', x, y, 5)
          disk('#fff9dc', x - 1, y - 1, 3)
        }
        d('#fff9dc', -6, -3, 10, 4)
        d('#a9533d', -6, 1, 13)
      } else if (hat === 'cap' || hat === 'reed' || hat === 'veil') {
        const straw = hat !== 'cap'
        for (let j = 0; j < 11; j++) {
          const w = straw ? j * 1.45 : 14 * Math.sqrt(1 - ((10 - j) / 10) ** 2)
          d(ink, -w - 1, j - 9, 2 * w + 3, 2)
          d(dark, -w, j - 9, 2 * w + 1)
          d(j % 3 === 0 ? hi : color, -w, j - 9, 1.6 * w + 1)
        }
        if (!straw) for (const i of [-8, 1, 7]) disk(cream, i, i === 1 ? -6 : -3, 2)
        else d(trim, -14, 0, 29, 2)
      } else if (hat === 'quill' || hat === 'pencil' || hat === 'film') {
        disk(ink, -2, -3, 10, 5)
        disk(color, -2, -3, 9, 4)
        d(hi, -7, -6, 6)
        d(trim, -9, 0, 17, 2)
        if (hat === 'film') for (let x = -9; x <= 6; x += 4) d(ink, x, -1, 2, 2)
        else {
          line(ink, -7, 6, -14, -9, 3)
          line(trim, -6, 6, -13, -9, 2)
          if (hat === 'quill') for (let i = 0; i < 6; i++) line(cream, -13 + i, -9 + i, -14 + i, -5 + i)
        }
      } else if (hat === 'sprout' || hat === 'flower' || hat === 'buns' || hat === 'ear') {
        for (const x of [-7, 6]) {
          disk(ink, x, -1, 5)
          disk(hair.H, x, -1, 4)
          disk(hair.h, x + 1, 0, 3)
          d(hi, x - 2, -4, 3)
          d(hair.H, x, -1, 2)
        }
        if (hat === 'sprout') {
          line('#9cdc83', 0, -1, 0, -8, 2)
          disk(trim, 4, -9, 4, 2)
          disk(hi, -3, -7, 3, 2)
        }
        if (hat === 'flower' || hat === 'buns') {
          for (let j = 0; j < 5; j++)
            disk(trim, -7 + 3 * sin((2 * PI * j) / 5), 1 + 3 * cos((2 * PI * j) / 5), 2)
          disk(cream, -7, 1, 2)
        }
      } else {
        for (let v = -9; v <= 0; v++) {
          const r = round(9 * Math.sqrt(1 - (v * v) / 81))
          d(ink, -r - 1, v, 2 * r + 3)
          d(hat === 'towel' ? trim : color, -r, v, 2 * r + 1)
        }
        d(dark, 6, -5, 2, 4)
        d(hi, -5, -7, 5)
        d(hi, -7, -6, 4, 2)
        if (hat === 'wool') for (let x = -6; x <= 6; x += 3) d(dark, x, -4, 1, 3)
        if (hat === 'towel') {
          line(color, -8, -1, 3, -7, 2)
          line(hi, -7, -1, 4, -7)
        }
        d(dark, -8, -2, 17, 4)
        const wide = hat === 'oilskin' || hat === 'helmet'
        if (hat === 'visor' || hat === 'wing' || wide || hat === 'sailor') {
          d(ink, wide ? -11 : -5, 0, wide ? 25 : 19, 3)
          d(wide ? hi : trim, wide ? -11 : -4, 0, wide ? 24 : 15, 1)
        }
        if (hat === 'oilskin') d('#ffe68b', -9, -1, 20, 2)
        if (hat === 'helmet' || hat === 'diver' || hat === 'loupe') {
          disk(ink, 4, -3, 5)
          disk(trim, 4, -3, 4)
          disk(cream, 5, -4, 2)
        }
        if (hat === 'wool' || hat === 'towel') {
          disk(ink, -5, -9, 5)
          disk(trim, -5, -9, 4)
          disk(cream, -6, -10, 2)
        }
        if (hat === 'antler')
          for (const q of [-1, 1]) {
            line(ink, 5 * q - 1, -5, 10 * q - 1, -12, 4)
            line(ink, 8 * q - 1, -8, 13 * q - 1, -8, 4)
            line(trim, 5 * q, -4, 10 * q, -11, 2)
            d(cream, 10 * q, -11, 2)
            line(trim, 8 * q, -7, 13 * q, -7, 2)
          }
        if (hat === 'sailor' || hat === 'wing')
          for (let j = 0; j < 3; j++) line(cream, -6, -1, -14 + j * 2, -6 + j * 3, 2)
        if (hat === 'visor') {
          d(trim, -8, -5, 17, 2)
          d(cream, -6, -5, 4)
        }
      }
    },
  })
  const actor = folk({
    pace: jobs[job]?.pace ?? 5,
    parts: {
      body: sewn(cut, cloth),
      sleeve: sleeveOf(cloth),
      shoulders: shouldersOf(cut, 3 - high),
      hip: cut === 'cardigan' ? -12 : -9,
      legs: tailoredLegs(cut, color, trim),
      reach: workbench[job] ? 1 : 0.86,
      work: benchWork[plan] ?? workbench[job] ?? job,
      face,
      skin,
      long: cut === 'robe',
      cuff: trim,
      over(b) {
        b.d(trim, -5, -high, 11, 2)
        b.d(hi, -4, -high, 4)
        if (cut === 'apron') {
          b.d(dark, -2, -12, 5, 3)
          b.d(hi, -2, -12, 4)
          b.d(color, -1, -11, 4, 2)
        }
      },
    },
  })
  cache.set(plan, actor)
  return actor
}

// What leaves the bench, what happens at the other end of the shop,
// and what is brought back. Both stops can be interrupted for a chat.
const errands = {
  kiln: ['loaf', 'sweeps', null, 'wave'],
  lodge: ['tray', 'drinks', 'tray', 'wave'],
  fishtrap: ['box', 'sews', null, 'point'],
  pond: [null, 'sews', 'crate', 'ask'],
  archive: ['book', 'reads', 'book', 'point'],
  bazaar: ['crate', 'opens', 'box', 'wave'],
  well: ['case', 'polishes', 'case', 'point'],
  loft: ['box', 'opens', 'case', 'ask'],
  mycelium: ['bucket', 'waters', null, 'wave'],
  stacks: ['book', 'writes', 'book', 'point'],
  steam: ['tray', 'stirs', 'bucket', 'wave'],
  sorting: ['parcel', 'reads', 'parcel', 'wave'],
  chimney: [null, 'drinks', 'tray', 'wave'],
  rubber: ['book', 'writes', null, 'point'],
  gantry: ['case', 'opens', null, 'point'],
  negative: ['box', 'polishes', 'case', 'ask'],
  tower: [null, 'writes', 'book', 'point'],
  keel: ['bucket', 'hammers', 'crate', 'ask'],
  garden: ['tray', 'stirs', 'tray', 'wave'],
  terrarium: ['bucket', 'polishes', null, 'wave'],
  organ: ['book', 'reads', null, 'point'],
}
function onDuty(g, p, shift, t, actor, close, talks) {
  const [out, job, back, greeting] = p.town
    ? ['case', uniforms[p.plan][4], null, 'point']
    : errands[p.plan]
  if (talks) return reply(g, greeting)
  if (shift.job)
    return {
      act: shift.carrying ? 'carry' : 'walk',
      holds: shift.carrying,
      n: shift.step,
      step: shift.step,
      blink: blink(t, p.x),
    }
  const worked = g.finds.has('open-' + p.id)
  const gaze = close ? 0 : -1
  const expression = { blink: blink(t, p.keeper), gaze, seen: close }
  const clock = t + abs(p.keeper) * 0.57
  if (close) {
    const greet = worked && clock % 7 < 0.9
    return { ...expression, n: floor(clock * 4) % 8, act: greet ? greeting : 'idle' }
  }
  if (shift.motion) {
    const holds = shift.returning ? back : out
    return {
      ...expression,
      n: shift.step,
      step: shift.step,
      act: holds ? 'carry' : 'walk',
      holds,
      gaze: 0,
    }
  }
  if (shift.away) {
    return { ...expression, act: 'work', job, n: floor(shift.work * jobs[job].pace) % 8 }
  }
  const n = floor(shift.work * actor.pace) % 8
  // A quick glance up between jobs, while the tools stay in hand.
  const glance = n === 6 && !g.reduced
  return { ...expression, n, act: 'work', seen: glance, gaze: glance ? 1 : gaze }
}

export function shopkeeper(b, c, p, g, t) {
  const actor = costume(p.plan)
  const shift = keeperAt(g, p)
  const { x, motion, away } = shift
  const close = abs(g.hero.x - p.x - x) < 52 && abs(g.hero.y - p.y) < 47
  const talks = g.speech?.at === p.x + x
  const attending = talks || close
  const pose = onDuty(g, p, shift, t, actor, close, talks)
  const { n } = pose
  const { d, disk, ctx } = b
  const table = p.plan === 'kiln' || p.plan === 'tower'
  if (table) {
    const u = p.keeper + 21
    d(c.ink, u - 14, -13, 4, 13)
    d(c.ink, u + 12, -13, 4, 13)
    d(c.ink, u - 18, -14, 38, 6)
    d(c.wood, u - 17, -13, 36, 3)
    d(c.rope, u - 17, -13, 36)
    if (p.plan === 'tower') {
      disk(ink, u, -21, 9)
      disk(c.grain, u, -21, 8)
      disk(c.pine, u, -21, 6)
      disk(c.ice, u - 2, -23, 3)
      d(cream, u - 2, -25, 2)
      if (!attending && n === 1) halo(ctx, u, -21, 18, c.ice)
    } else if (pose.act !== 'work' || away) {
      disk(c.grain, u, -17, 11, 3)
      disk(cream, u, -18, 10, 3)
    }
  }
  if (p.plan === 'kiln' && g.finds.has(batch)) flourBag(b, 170, -1)
  if (shift.outside) return
  const step = giveRoom(g, p.x + x, p.x + x, -1)
  const dir = attending
    ? g.hero.x < p.x + x + step
      ? -1
      : 1
    : motion || (away ? Math.sign(p.keeper - x) : p.station < x ? -1 : 1)
  actor.show(ctx, x + step, 0, pose, dir)
}
