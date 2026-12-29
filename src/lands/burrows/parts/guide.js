import { mouse } from '../../kit/parts/creatures/mouse.js'
import { stand, walkTo, face } from '../../kit/steer.js'

const usual = mouse().kind
// So long it looks at her from close by before it makes up its mind.
const sniffs = 1.1
const pace = 70
const waitsAt = 146

// The visitor can follow the mouse, or wait where it sniffed her shoes.
// Once it has made introductions the square ventures back the way it came.
export function introduced(w, it) {
  const mouse = it.land.things.find(one => one.name === 'guide')
  return w.hero.x > it.homeX - 40 || !!(mouse?.leads && mouse.shown > 0 && Math.abs(w.hero.x-mouse.homeX)<60)
}

// It is only afraid of feet. Whoever sits still is looked at, and then shown the way.
const kind = {
  ...usual,
  start(it, w) {
    usual.start(it, w)
    it.near = 0
    it.leads = false
    it.shown = 0
  },
  step(it, w, dt) {
    const goal = it.homeX + it.to
    if (!it.leads) {
      const sits = w.quiet === 1 && Math.abs(w.hero.x - it.x) < 34 && Math.abs(w.hero.y - it.y) < 24
      it.near = sits ? it.near + dt : 0
      if (it.near > sniffs) {
        it.leads = true
        it.shown = 0
        w.noise('mouse', it.x, it.y)
      }
      return usual.step(it, w, dt)
    }
    it.clock += dt
    it.fear = 0
    if (!stand(w, it, dt)) return
    const gone = Math.abs(goal - it.x) < 5
    // It looks back whether she comes, and in there it is at home.
    if (gone || Math.abs(w.hero.x - it.x) > waitsAt) {
      it.pace = 0
      face(it, w.hero.x)
      if (gone && !it.shown) w.call('mouse',it.x,it.y,it,100)
      if (gone && (it.shown += dt) > 20) it.leads = false
      return
    }
    it.pace = pace
    walkTo(w, it, goal, pace, dt, 4, 60)
    if(w.ticks%22===0 && !w.reduced) w.puff({x:it.x-4,y:it.y-1, count:2,wide:4,spread:3,vy:-10,gravity:48,life:0.28,colors:['#c57351','#ffcc87']})
  },
}

/**
 * A mouse that shows her something: when she sits still beside it, it sniffs at her and goes ahead, `to` pixels
 * from home, and waits for her on the way.
 * @param {{ to: number, [more: string]: any }} options
 */
export const guide = ({ to, ...more }) => ({ ...mouse(more), kind, to })
