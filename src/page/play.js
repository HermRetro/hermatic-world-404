import { gather, requestJournal } from '../stream/library.js'
import { readJournal } from '../stream/crossing.js'
import { trueEnding } from '../game/completion.js'
import { sceneGate } from '../stream/gate.js'
import { soundtrack } from '../frontier/audio.js'
import { fixedClock } from '@hermretro/hermatic-engine/core/clock'
import { setTime } from '../nature/simulation.js'
import { sunsetHour } from '../nature/sun.js'
import { preview } from '../trails/design.js'
import { hollow, chamber } from '../trails/regions/lantern-hollow.js'
import { roomName } from '../interiors/visit.js'
import { $, all, motion } from './elements.js'
import { newGame, advance, action, respawn, step, nearbyAccess } from '../game/index.js'
import { regions, totalCoins } from '../trails/atlas.js'
import { landNamed } from '../lands/places.js'
import { controls } from './controls.js'
import { paint, resize, crossing, layers } from '../scene/render.js'
import { chart } from './chart.js'
import { clearProgress, loadProgress, recordEvent } from '../game/progress.js'

const sound = soundtrack()
function activate() {
  if (!panel) sound.resume()
}
window.addEventListener('pointerdown', activate, { capture: true })
window.addEventListener('keydown', activate, { capture: true })
const scene = $('#scene'),
  dialog = $('#journal')
const input = controls(reset, pause, map)
const storage = preview?.storage
const clock = fixedClock(1 / step, 250)
let deferredResize = false
// Nothing listens before the world in front of her is finished.
let open = false
const gate = sceneGate(scene, clock, () => {
  // Keep held directions across a crossing. A tap made while loading must
  // never confirm a retry, reload the page or activate the next doorway.
  input.discardTaps()
  if (!scene.dataset.stream) {
    if (deferredResize) {
      deferredResize = false
      resize(game)
    }
    if (game.sailing && !panel) {
      const event = advance(game, {})
      recordEvent(game, event, storage)
      sound.update(game, 0, event)
    }
    if (ready()) paint(game, 0, null)
  }
  update()
})
const ready = () => gate.check(game, $('#game').width)
let game = preview?.game ?? loadProgress(storage),
  panel = ''
function show(mode) {
  if (mode !== 'won') sound.stop()
  panel = mode
  input.clear()
  clock.reset()
  const won = mode === 'won',
    confirm = mode === 'confirm'
  scene.classList.toggle('won', won)
  $('#heading').textContent = confirm
    ? 'Reset adventure?'
    : won
      ? game.secret
        ? 'All stars found!'
        : 'Level found!'
      : mode === 'map'
        ? 'World map'
        : 'Paused'
  $('#chart').hidden = won || confirm
  $('#resume').textContent = confirm ? 'Cancel' : 'Continue'
  $('#again').textContent = confirm ? 'Reset' : 'New game'
  chart(game)
  // Old journals are validated only once their rules arrive. A late response
  // must never replace a new game or a journal already opened at the jetty.
  if (game.logbook) {
    const journal = game.logbook
    requestJournal().then(
      () => {
        if (game.logbook !== journal) return
        readJournal(game, journal)
        game.logbook = undefined
        game.secret = trueEnding(game)
        if (panel) chart(game)
      },
      () => {},
    ) // Keep the original save intact for retry on the next visit.
  }
  if (!dialog.open) dialog.showModal()
  $('#resume').focus({ preventScroll: true })
  update()
}
function close() {
  if (game.phase === 'won') game.phase = 'playing'
  panel = ''
  dialog.close()
  if (game.started) sound.resume()
  scene.classList.remove('won')
  input.clear()
  clock.reset()
  update()
}
function pause() {
  if (!open) return
  if (panel) close()
  else show('paused')
}
function map() {
  if (!open) return
  if (panel) close()
  else show('map')
}
function reset() {
  if (panel || !game.started) return
  input.clear()
  gate.clear()
  crossing.reset()
  respawn(game)
  clock.reset()
  refresh()
}
function update() {
  const h = game.hero
  const status = panel || game.phase
  if (scene.dataset.phase !== status) scene.dataset.phase = status
  const region = game.away?.zone.name ?? landNamed(game.land)?.name ?? regions[game.region].name
  if (scene.dataset.region !== region) scene.dataset.region = region
  scene.classList.toggle('voyage', !!game.away)
  scene.classList.toggle('playing', game.started)
  const atBridge = scene.classList.contains('at-bridge')
  $('#message').hidden = !atBridge || !!panel
  const text = game.room
    ? roomName(game.room)
    : game.duration > 0
      ? game.notice
      : game.trail === hollow
        ? (chamber(h)?.name ?? hollow)
        : game.trail || region
  const waiting = scene.dataset.stream
  const label = panel
    ? ''
    : waiting === 'reload'
      ? 'Reload from last save?'
      : waiting === 'failed'
        ? 'Download failed · Retry'
        : waiting
          ? 'Loading…'
          : game.started && !atBridge
            ? text
            : ''
  if ($('#area').textContent !== label) $('#area').textContent = label
  const count = game.coins.size + '/' + totalCoins
  if ($('#counter').textContent !== count) $('#counter').textContent = count
  const use = panel
    ? null
    : waiting === 'reload'
      ? 'Reload'
      : waiting === 'failed'
        ? 'Retry'
        : waiting
          ? null
          : action(game)
  const button = $('[data-key="use"]')
  scene.classList.toggle('expedition', !!game.away || use === 'Voyage')
  button.hidden = !use
  if (use && button.textContent !== use) button.textContent = use
  $('.climb').hidden = game.away
    ? game.away.zone.id !== 'drowned'
    : !!game.room || !nearbyAccess(h) || !h.ground?.ascent
  const night = $('#night')
  const title = scene.classList.contains('night') ? 'Sunset' : 'Moonlight'
  if (night.title !== title) {
    night.title = title
    night.setAttribute('aria-label', title)
  }
}
function refresh(resetView = false) {
  if (scene.dataset.stream) {
    deferredResize = true
    return
  }
  deferredResize = false
  resize(game, resetView)
  if (ready()) paint(game, 0, null)
  update()
}
function loop(ms) {
  if (!document.hidden && (!panel || panel === 'won')) {
    if (scene.dataset.stream) {
      if (scene.dataset.stream !== 'loading' && input.read().use) {
        if (scene.dataset.stream === 'reload') return window.location.reload()
        gate.clear(true)
        if (ready()) paint(game, 0, null)
        update()
      }
      requestAnimationFrame(loop)
      return
    }
    game.world.reduced = motion.matches
    let event
    const steps = clock.advance(ms)
    for (let i = 0; i < steps; i++) {
      const result = advance(game, crossing.filter(input.read()))
      recordEvent(game, result, storage)
      event = result ?? event
      if (game.sailing) break
    }
    if (ready() && (!motion.matches || game.started || event)) paint(game, clock.elapsed, event)
    sound.update(game, clock.elapsed, event)
    if (event === 'win') show('won')
    update()
  }
  requestAnimationFrame(loop)
}
function leave() {
  sound.stop()
  input.clear()
  if (game.started && !panel) show('paused')
  clock.reset()
}
window.addEventListener('blur', leave)
// History navigation can restore the entire running page from the back/forward cache.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) restart(loadProgress(storage))
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave()
})
window.addEventListener('resize', () => open && refresh())
motion.addEventListener('change', () => open && refresh())
$('#night').onclick = () => {
  setTime(game.world, {
    ...game.world.preview,
    hour: scene.classList.contains('night') ? sunsetHour : 23.5,
  })
  refresh()
}
$('#pause').onclick = pause
$('#map').onclick = map
$('#reset').onclick = reset
$('#resume').onclick = close
dialog.oncancel = (e) => {
  e.preventDefault()
  close()
}
$('#again').onclick = () => {
  if (panel !== 'confirm') return show('confirm')
  clearProgress(storage)
  restart(newGame())
}
function restart(next) {
  gate.clear()
  game = next
  close()
  refresh(true)
}
// Keep keyboard movement focused after a mouse click. Cancelling a touch
// pointerdown suppresses the subsequent button click in mobile WebKit.
for (const button of all('#hud button'))
  button.onpointerdown = (e) => {
    if (e.pointerType === 'mouse') e.preventDefault()
  }

export { gather }
/** Somebody rested here before. */
export const known = game.fires.size > 1 || game.coins.size > 0
/** What the opening puts together: the first picture in layers. */
export function picture() {
  resize(game, true)
  return layers(game)
}
/** From now on it is hers. */
export function play() {
  open = true
  input.discardTaps()
  clock.reset()
  refresh(true)
  requestAnimationFrame(loop)
}
