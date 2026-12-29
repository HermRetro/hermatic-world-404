import { offer, studying, tag } from './postcard.js'
import { ring } from '../../kit/ring.js'
import { done } from '../../kit/parts/finds/done.js'
import { caseOf, exchange, hisOwn, show, swallow } from './case.js'

// The case beside somebody's seat. He keeps an eye on it, and nobody gives his away: but while he looks at his
// piece of the country another one may stand there. When he turns round and it is the right one, that is that.
const words = { hodge: 'Offer', burl: 'Offer', delve: 'Offer', amble: 'Offer' }

const ownerOf = (it) =>
  it.land.things.find((one) => one.name === it.who && !one.away && !one.gone) ?? null
const near = (it, w) => Math.abs(w.hero.x - it.x) < 260 && Math.abs(w.hero.y - it.y) < 150

function refuse(it, w) {
  it.tug = 1
  const owner = ownerOf(it)
  w.noise('creak', it.x, it.y - 8, { soft: true })
  if (owner && !w.line) w.say(it.lines.guarding, owner)
  return 'locked'
}

const kind = {
  layer: 1,
  touchedBy: { ink:offer },
  acceptsTool: (it)=>!it.mine,
  reach: 8,
  sign: { x: 0, y: -26 },
  start(it, w) {
    it.tug = 0
    it.turned = false
    it.swapped = null
    it.mine = w.kept(it)
  },
  step(it, w, dt) {
    it.tug = Math.max(0, it.tug - dt * 2.5)
    it.follow?.(it, w)
    const away = it.looksAway(it, w)
    const back = it.turned && !away
    it.turned = away
    if (away || it.mine) return
    const right = caseOf(it.land, it.who) === hisOwn[it.who]
    if (right) {
      it.mine = true
      done(w, it, { y: it.y - 8 })
      const owner = ownerOf(it)
      if (owner && near(it, w)) w.say(it.lines.caseHome, owner)
    } else if (back && it.swapped) {
      w.noise('sigh', it.x, it.y - 24)
      it.tug = 1
    }
    it.swapped = null
  },
  prompt: (it) => (it.mine ? null : 'Take'),
  wants(it, w, load) {
    if (it.mine || load.what !== 'case') return null
    return it.turned ? 'Swap' : words[it.who]
  },
  // A case that lies loose right beside it is taken first.
  first: (it, w) => (w.carried ? 14 : -1),
  use(it, w) {
    if (!w.carried || !it.turned) return refuse(it, w)
    exchange(it.land, it.who)
    it.swapped = w.time
    it.tug = 1
    w.save()
    w.call('knock', it.x, it.y - 6, it, 120)
    ring(w, it.land, it.x, it.y - 8, { to: 22, lasts: 0.6 })
    return 'operate'
  },
  light: (it) => (caseOf(it.land, it.who) === 'b' ? { x: it.x, y: it.y - 8, radius: 60 } : null),
  shade(it, lights, view) {
    if (caseOf(it.land, it.who) === 'd' && !it.mine) swallow(lights, view, it.x, it.y - 8)
  },
  paint(it, b, w, t) {
    const lift = Math.round(3 * Math.sin(it.tug * Math.PI))
    // In the right hands it is a case like any other.
    const letter = it.mine ? 'q' : caseOf(it.land, it.who)
    show(b, letter, Math.round(it.x), Math.round(it.y) - lift, w.reduced ? 1.3 : t)
    it.around?.(b, it, w, w.reduced ? 1.3 : t, letter)
    if(!it.mine && w.time<it.unfold) tag(b,Math.round(it.x),Math.round(it.y)-15-lift,it.view,studying(w,it.land,it.who))
  },
}

/**
 * The case of one of the four.
 *
 * - `who` whose place it is, by the name of the person; `lines` what he says: `guarding`, `caseHome`
 * - `looksAway(it, w)` whether his back is turned
 * - `follow(it, w)` where he sits just now, if that moves
 * - `around(b, it, w, t, letter)` what the wrong one does to him; `letter` is `q` once he has his own
 * @param {any} options
 */
export const belonging = (options) => ({
  kind,
  id: 'case-' + options.who,
  sets: 'case-' + options.who,
  w: 16,
  h: 16,
  free: true,
  ...options,
})
