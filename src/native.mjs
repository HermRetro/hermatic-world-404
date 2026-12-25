// Scene modules cache their drawing surfaces at import time.
import { compose, scene } from './native/layers.mjs'
import { paint, resize, crossing, facing, upright } from './scene/render.js'
import { action, advance, newGame, percent, respawn } from './game/index.js'
import { clearProgress, loadProgress, recordEvent } from './game/progress.js'
import { setTime } from './nature/simulation.js'
import { sunsetHour } from './nature/sun.js'
import { regions } from './trails/atlas.js'
import { hud, journal } from './native/hud.mjs'
import { controls } from './native/input.mjs'
import { soundtrack } from './frontier/audio.js'

export default function create({ canvas }) {
  const ctx = canvas.getContext('2d')
  const sound = soundtrack()
  const input = controls()
  const storage = globalThis.localStorage
  let game = loadProgress(storage)
  let panel = ''
  let choice = 0
  let event
  let dirty = true
  scene.clientWidth = canvas.width
  scene.clientHeight = canvas.height
  resize(game, true)

  function show(next) {
    panel = next
    choice = 0
    dirty = true
    if (!panel && game.phase === 'won') game.phase = 'playing'
    if (panel && panel !== 'won') sound.stop()
    if (!panel && game.started) sound.resume()
  }

  function choose(press) {
    if (press.left || press.up) choice = 0
    if (press.right || press.down) choice = 1
    if (press.left || press.right || press.up || press.down) dirty = true
    if (!(press.enter || press.jump || press.use)) return
    if (!choice) return show('')
    if (panel !== 'confirm') return show('confirm')
    clearProgress(storage)
    game = newGame()
    resize(game, true)
    show('')
  }

  function step(held, press) {
    if (panel || press.blur || press.pause || press.map || press.reset) input.clear(held)
    if (press.blur) {
      if (game.started && !panel) show('paused')
      else sound.stop()
      return
    }
    if (press.pause || press.map) return show(panel ? '' : press.map ? 'map' : 'paused')
    if (panel) return choose(press)
    if (press.reset && game.started) {
      crossing.reset()
      respawn(game)
      return
    }
    if (press.time) {
      const night = game.world.zones[game.region].night > 0.5
      setTime(game.world, { ...game.world.preview, hour: night ? sunsetHour : 23.5 })
      resize(game)
    }
    const started = game.started
    const result = advance(game, crossing.filter(input.read(held, press)))
    if (!started && game.started) sound.resume()
    recordEvent(game, result, storage)
    if (result === 'win') show('won')
    event = result ?? event
  }

  function draw(dt) {
    if (panel && !dirty && panel !== 'won') return
    if (!panel || panel === 'won') {
      sound.update(game, dt, event)
      paint(game, dt, event)
    } else if (!game.started) paint(game, 0, null)
    event = undefined
    compose(ctx, facing, upright)
    if (panel) journal(ctx, game, panel, choice, dirty)
    else hud(ctx, game)
    dirty = false
  }

  function inspect() {
    const hero = game.away?.hero ?? game.hero
    return {
      region: game.away?.zone.id ?? regions[game.region].id,
      trail: game.trail,
      room: game.room?.place.id ?? null,
      ride: game.away?.ride || null,
      errands: game.errands.size,
      visited: game.journey?.seen.size ?? 0,
      star: game.away
        ? game.journey.puzzles.solved(game.away.zone.id) || game.journey.trials.solved(game.away.zone.id)
        : false,
      story: game.away ? game.journey.tales.state(game.away.zone.id) : null,
      notice: game.duration > 0 ? game.notice : null,
      x: hero.x,
      y: hero.y,
      action: action(game),
      phase: panel || game.phase,
      hour: game.world.zones[game.region].hour,
      coins: game.coins.size,
      cartridges: game.carts.size,
      fires: game.fires.size,
      camp: game.checkpoint.key,
      progress: percent(game),
      saved: game.away ? !!game.journey.saved : Number.isFinite(game.saveAge),
    }
  }
  return { step, draw, inspect }
}
