import { canvas as surface } from '@hermretro/hermatic-engine/core/pixels'
import { landscape } from './explore/view.js'
import { audio } from './explore/sound.js'
import { beside, chart } from './explore/map.js'
import { prompt, returnToPath, saveWalk, startOver, step, wander } from './explore/walk.js'
import { controls } from './native/input.mjs'
import { caption, key, paper, peach, text } from './native/ink.mjs'

export default function create({ canvas }) {
  const { width: W, height: H } = canvas
  const ctx = canvas.getContext('2d')
  const view = landscape(ctx, { W, H, phone: false })
  const sound = audio()
  const input = controls()
  const atlas = surface(546, 223)
  let game = wander(globalThis.localStorage)
  let panel = '',
    selected,
    again = false,
    event
  let label = '',
    until = 0
  const place = () => game.trail || game.site.name

  function show(name) {
    panel = name
    again = false
    selected = game.site
    if (panel) sound.stop()
    else if (game.started) sound.resume()
  }

  function menu(press) {
    if (panel === 'map') {
      for (const dir of ['up', 'down', 'left', 'right']) if (press[dir]) selected = beside(selected, dir)
      if (press.enter || press.use) show('')
      return
    }
    if (press.left || press.right) again = !again
    if (!press.enter && !press.use) return
    if (!again) return show('')
    if (panel !== 'confirm') return show('confirm')
    game = startOver(game)
    label = ''
    show('')
  }

  function advance(held, press) {
    if (panel || press.blur || press.pause || press.map || press.reset) input.clear(held)
    if (press.blur) {
      saveWalk(game)
      if (game.started && !panel) show('paused')
      return
    }
    if (press.pause || press.map) return show(panel ? '' : press.map ? 'map' : 'paused')
    if (panel) return menu(press)
    if (press.reset && game.started) return returnToPath(game)
    if (press.time) {
      game.night = !game.night
      saveWalk(game)
    }
    const started = game.started
    event = step(game, input.read(held, press)) ?? event
    if (!started && game.started) sound.resume()
  }

  function draw(dt) {
    view.paint(game, panel ? 0 : dt)
    const center = Math.round(W / 2)
    if (panel) {
      ctx.fillStyle = '#101429e8'
      ctx.fillRect(0, 0, W, H)
      if (panel === 'map') {
        chart(atlas.getContext('2d'), game, selected)
        ctx.drawImage(atlas, center - 273, 54)
        text(ctx, 'World map', center, 13, peach, true)
        text(ctx, selected === game.site ? place() : selected.name, center, 28, paper, true, true)
        text(ctx, 'Continue', center, H - 26, paper, true)
      } else {
        const confirm = panel === 'confirm'
        text(ctx, confirm ? 'Start over and erase this save?' : 'Paused', center, 101, paper, true, true)
        text(ctx, confirm ? 'Cancel' : 'Continue', center - 60, 178, again ? paper : peach, true)
        text(ctx, confirm ? 'Erase save' : 'Start over', center + 60, 178, again ? peach : paper, true)
      }
      return
    }
    sound.update(game, dt, event)
    event = undefined
    if (!game.started) {
      text(ctx, 'Level not found', center, 146, paper, true, true)
      key(ctx, center - 47, 288, 'A')
      key(ctx, center - 26, 288, 'D')
      key(ctx, center - 4, 288, 'SPACE')
      return
    }
    const title = game.climb || game.trip ? '' : place()
    if (label !== title) {
      label = title
      until = game.time + 4
    }
    if (game.warning) caption(ctx, 'Could not save.', center, 15, peach)
    else if (label && game.time < until) caption(ctx, label, center, 15)
    const stop = prompt(game)
    if (stop) {
      const action = stop.key.toUpperCase() + '  ' + stop.name
      key(ctx, center - 3 * action.length - 4, 288, action)
    }
  }

  function inspect() {
    return {
      region: game.site.id,
      trail: game.trail,
      ride: game.trip?.from.kind ?? null,
      action: prompt(game)?.name ?? null,
      phase: panel || 'playing',
      x: game.hero.x,
      y: game.hero.y,
      visited: game.seen.size,
      night: game.night,
      saved: game.saved,
    }
  }
  return { step: advance, draw, inspect }
}
