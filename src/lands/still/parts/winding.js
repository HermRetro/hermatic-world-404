// Her hands on a crank: she holds E and it turns, for as long as her feet have something to stand on.

/**
 * Takes hold of it. `turn(input, dt)` is called every step and answers how far round the crank has come, or null when
 * there is nothing left to turn.
 */
export function wind(it, w, h, turn) {
  h.vx = 0
  h.hold = {
    kind: 'winding',
    stance: 'crank',
    turn: 0,
    step(her, input, dt) {
      her.vx = her.vy = 0
      if (!w.footing(her) || input.jump || input.drop || !input.holdUse) return void (her.hold = null)
      her.dir = it.x < her.x ? -1 : 1
      const round = turn(input, dt)
      if (round === null) her.hold = null
      else her.hold.turn = round
    },
  }
  return 'operate'
}
