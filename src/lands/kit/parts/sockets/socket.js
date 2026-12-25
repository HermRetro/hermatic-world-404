import { overhead, jack } from './flow.js'
import { looks } from './looks.js'

/**
 * Something the link cable goes into. E plugs in, E at a second one joins the two.
 *
 * gives  'power', 'sound' (whatever is heard near it), or 'water' (a knock every 1.4 s);
 *        only while `when` holds
 * takes  true for anything, 'power', 'sound', 'water', or the name of one sound: 'bell', 'tune:…'
 * sets   the signal that is on while it is fed; with `keeps: true` it stays on for good
 * holds  seconds a single sound or knock counts as fed (0.8 for sounds, 1.9 for water)
 * to     id, or ids, of sockets a brass pipe joins it to; current runs both ways
 * up     how high that pipe climbs above the higher of the two, 26 px
 * on     id of a thing it is bolted to and moves with; `dx`, `dy` from that thing's foot. With
 *        `hang: true` and `look: 'bare'` she can throw the plug up to it
 * look   'post' stands on the ground, 'plate' is screwed to the wall behind, 'bare' is a flange
 *        for the side of something, 'battery', 'generator' (turns while its `when` holds), 'eel'
 *        (falls asleep when she sits still beside it, wakes at any sound), 'bell', 'horn'
 * hang   out of the roof instead; she throws the plug up to 142 px and can swing from it
 *
 * Two sockets can be joined when they lie at most 144 px apart, nine squares.
 * @param {any} [options]
 */
export function socket({ look, hang = false, up = 26, ...more } = {}) {
  const chosen = looks[look ?? (hang ? 'hang' : 'post')]
  if (!chosen) throw Error('no socket looks like ' + look)
  const { w, h } = chosen
  const place = more.on ? { free: true } : {}
  return {
    kind: hang ? overhead : jack,
    w,
    h,
    ...(hang && { hang, reach: 150 }),
    ...place,
    look: chosen,
    mouth: chosen.mouth,
    up,
    ...more,
  }
}
