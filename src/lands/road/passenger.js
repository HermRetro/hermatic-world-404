// The kingfisher of the bridge likes to sit on something. When it is frightened from its lamp post and the gold stone
// is about, that is what it takes for one, until it has been carried off once too often.
const home = 168
const [west, east] = [172, 640]
const patience = 16
const speed = 340
const post = 44

const birdOf = (w) =>
  w.game?.world?.animals?.flat().find((one) => one.kind === 'bird' && one.home === home) ?? null
const lies = ({ mode, move }) => !move && mode !== 'home' && mode !== 'leap' && mode !== 'away'

function invites(it, w) {
  const { stone, bird } = it
  if (bird.mode === 'sleep' || w.carried === stone || stone.mode === 'come' || stone.mode === 'home')
    return false
  return stone.x > west && stone.x < east && Math.abs(stone.x - bird.x) < 260
}

function board(it, w) {
  if (w.time < it.rested || Math.abs(w.hero.x - home) > 50 || !invites(it, w)) return
  Object.assign(it, { seat: 'flies', since: w.time, x: it.bird.x, at: it.bird.y })
  w.noise('bird', it.bird.x, it.bird.y)
}

function ride(it, w, dt) {
  const { stone, bird } = it
  if (!invites(it, w) || w.time - it.since > patience) {
    it.seat = null
    it.rested = w.time + 45
    return
  }
  const still = lies(stone)
  const goalX = Math.round(stone.x)
  // While the stone turns over under its feet it has to use its wings.
  const goalY = Math.round(stone.y) - 16 - (still ? 0 : 7)
  const far = Math.hypot(goalX - it.x, goalY - it.at)
  const part = w.reduced ? 1 : Math.min(1, (speed * dt) / Math.max(1, far))
  it.x += (goalX - it.x) * part
  it.at += (goalY - it.at) * part
  if (far < 5 && it.seat === 'flies') it.seat = 'sits'
  // Off again without having been asked.
  if (it.seat === 'sits' && it.carried !== !still) {
    it.carried = !still
    if (!still) w.noise('wings', it.x, it.at, { volume: 0.5 })
  }
  const sits = far < 5 && still
  const dir = goalX - bird.x || w.hero.x - it.x
  Object.assign(bird, { x: it.x, y: it.at, alarm: 0, mode: sits ? 'perch' : 'scatter' })
  if (Math.abs(dir) > 1) bird.dir = Math.sign(dir)
}

const kind = {
  start(it, w) {
    it.stone = it.land.things.find((one) => one.art === 'gold')
    Object.assign(it, { bird: birdOf(w), seat: null, since: 0, rested: 0, at: 0, carried: false })
  },
  step(it, w, dt) {
    if (!it.bird || !it.stone) return
    if (it.seat) ride(it, w, dt)
    else board(it, w)
  },
}

/** To be set down after the gold stone, which it has to follow in every step. */
export const passenger = { kind: { always: true, ...kind }, id: 'passenger', x: home, y: 239 - post }
