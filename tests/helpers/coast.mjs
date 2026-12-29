import assert from 'node:assert/strict'
import { newGame, present, advance } from '../../src/game/index.js'
import { equip } from '../../src/game/inventory.js'
import { study } from '../../tools/agent/frontier.mjs'

export function sail(id, x, calm = false) {
  const g = newGame()
  present(g)
  for (const name of [
    'item:flag',
    'gear:cable',
    'item:ink',
    'item:lens',
    'item:fork',
    'item:key',
    'gear:umbrella',
  ])
    g.wild.found.add(name)
  study(g, { id, x })
  g.world.reduced = calm
  function press(keys = '', ticks = 1, until = null) {
    const on = keys.split('+')
    let last
    for (let n = 0; n < ticks; n++) {
      const event = advance(g, {
        left: on.includes('left'),
        right: on.includes('right'),
        down: on.includes('down'),
        up: on.includes('up'),
        held: on.includes('jump'),
        holdUse: on.includes('use'),
        holdTool: on.includes('tool'),
        jump: !n && on.includes('jump'),
        use: !n && on.includes('use'),
        tool: !n && on.includes('tool'),
        upTap: !n && on.includes('up'),
        drop: !n && on.includes('down'),
      })
      if (event) last = event
      if (until?.(g.away.hero)) return true
    }
    return until ? false : last
  }
  function to(x) {
    const dir = Math.sign(x - g.away.hero.x)
    if (dir)
      assert.ok(
        press(
          (dir > 0 ? 'right' : 'left') + (g.away.ride ? '' : '+down'),
          1500,
          (h) => dir * (x - h.x) < 1.7,
        ),
        id + ' to ' + x,
      )
    if (!g.away.ride) press('down', 14)
  }
  function cast(tool = 'bobbin', keys = '') {
    assert.ok(equip(g.wild, tool))
    return press(keys ? keys + '+tool' : 'tool')
  }
  function station(i) {
    to(g.away.sites.find((s) => s.kind === 'puzzle' && s.index === i).x)
  }
  const read = () => g.journey.puzzles.save()[id] ?? g.journey.trials.save()[id]
  return { g, press, to, station, cast, read }
}
