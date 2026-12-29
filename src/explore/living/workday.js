import { brush } from '../../art/brush.js'
import { giveRoom } from '../life/actions.js'
import { keeperAt } from '../life/household.js'
import { jobFor } from '../life/rounds.js'
import { costume } from '../life/shopkeepers.js'
import { blink, reply } from '../life/greetings.js'
import { loaf } from '../life/bakehouse.js'
import { fixtureOffset } from '../life/neighbours.js'
import { sack, batch } from '../life/grist.js'

export const keys = [sack, batch]
const { round, floor } = Math

function onRounds(g, p, shift, t) {
  if (g.speech?.speaker === p.id) return reply(g, 'wave')
  if (shift.away) {
    const n = floor(shift.work * 4) % 8
    if (shift.job.act === 'wave') return { act: 'wave', n, seen: true, gaze: -1 }
    return { act: 'work', job: shift.job.act, n, gaze: -1 }
  }
  const holds = shift.carrying
  return { act: holds ? 'carry' : 'walk', holds, n: shift.step, step: shift.step, blink: blink(t, p.x) }
}

export function draw(ctx, g, site, ox, oy, W, t) {
  let baker
  for (const p of site.homes ?? []) {
    if (p.x < ox - 250 || p.x > ox + W + 250 || !jobFor(g, p)) continue
    const shift = keeperAt(g, p)
    if (!shift.outside) continue
    if (p.plan === 'kiln') baker = shift
    const at = p.x + shift.x
    const x = at + giveRoom(g, at, at, shift.facing)
    const facing = g.speech?.speaker === p.id ? Math.sign(g.hero.x - x) || shift.facing : shift.facing
    const pose = onRounds(g, p, shift, t)
    costume(p.plan).show(ctx, x - ox, round(site.floor.surface(x)) - oy, pose, facing)
  }
  if (site.id !== 'sunset-lake' || !g.finds.has(batch)) return
  // Set Ash's heel on top of the cart's crate rather than on the sloping road.
  // The other loaves cool in a basket at the foot of the letterbox.
  const post = 722
  const cart = 4376 + fixtureOffset('ash')
  for (const u of [post, cart]) {
    const at = site.left + u
    if (at < ox - 20 || at > ox + W + 20) continue
    const b = brush(ctx)
    const x = at - ox,
      y = round(site.floor.surface(at)) - oy
    if (u === cart) {
      loaf(b, x - 12, y - 42, 10)
      continue
    }
    b.d('#291c31', x - 13, y - 14, 27, 15)
    b.d('#91504b', x - 11, y - 11, 23, 10)
    b.d('#dda85c', x - 11, y - 10, 22, 2)
    b.d('#dda85c', x - 10, y - 5, 21, 1)
    // While the baker is en route the fresh loaf is in her hands. A short
    // underhand toss brings it down behind the rim before she waves.
    if (!baker || baker.returning) loaf(b, x, y - 13, 10)
    else if (baker.away) {
      const f = Math.min(1, baker.work / 0.48)
      loaf(b, x - round(15 * (1 - f)), y - 13 - round((1 - f) * (5 + 18 * f)), 10)
    }
    b.d('#eba258', x - 13, y - 14, 27, 2)
  }
}
