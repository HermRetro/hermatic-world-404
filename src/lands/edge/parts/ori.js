import { person } from '../../kit/parts/folk/person.js'

// Ori lives in a house that may leave, so he belongs to the house and not to a place: where it goes he goes, with
// his tea. While his glider stands somewhere else he stands beside it.
const beside = 42

/** What the clock on his wall says, from 0 to 1 within the hour. */
const minutes = (w) => w.sky.clock() % 1

/** Things he goes by, for `when` and `at`. None of them is worth keeping. */
function signs(it, w) {
  const { land, glider, host } = it
  const part = minutes(w)
  w.set(land, 'ori-hour', part < 0.34)
  w.set(land, 'ori-tea', part > 0.62 && part < 0.86)
  w.set(land, 'ori-away', glider.at === 'landing' || glider.at === 'step')
  w.set(land, 'ori-moving', !host.stays && host.mode !== 'home')
  // Whoever has been round the block and is home again.
  if (host.mode === 'homing') it.round = true
  if (host.mode === 'home' && it.round) {
    it.round = false
    it.rounds++
  }
}

function wrap(it) {
  const base = it.kind
  const kind = {
    ...base,
    // The house may be far from her with him on it.
    always: true,
    start(one, w) {
      const find = (name) => one.land.things.find((thing) => thing.name === name)
      const link = (name, value) => Object.defineProperty(one, name, { value, configurable: true })
      link('host', find('house'))
      link('glider', find('glider'))
      base.start(one, w)
      const [x, y] = one.host.first ?? [one.host.homeX, one.host.homeY]
      one.off = [one.homeX - x, one.homeY - y]
      Object.assign(one, { round: false, rounds: 0, out: false })
      follow(one, w)
    },
    step(one, w, dt) {
      signs(one, w)
      follow(one, w)
      base.step(one, w, dt)
    },
  }
  return { ...it, kind }
}

function follow(it, w) {
  const { host, glider } = it
  const out = w.on(it.land, 'ori-away')
  const [x, y] = out
    ? [glider.x + beside * (glider.at === 'landing' ? -1 : 1), glider.y]
    : [Math.round(host.x) + it.off[0], Math.round(host.y) + it.off[1]]
  const [dx, dy] = [x - it.homeX, y - it.homeY]
  it.homeX = x
  it.homeY = y
  if (!dx && !dy) return
  // Only one step of the house takes him along. Anything else is another place, and there he simply is.
  const steps = Math.abs(dx) < 12 && Math.abs(dy) < 12
  const carried = it.x > host.x - dx - host.w / 2
  if (!steps) [it.x, it.y] = [x, y]
  else if (carried) {
    it.x += dx
    // All of his places there lie on one floor.
    it.y = y
    it.vy = 0
  }
}

/** Like `person`. His square is one of the house, and so are the places of `at`. */
export const oriOf = (options) => wrap(person(options))
