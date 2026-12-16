import { soundtrack } from './frontier/audio.js'
import { fixedClock } from '@hermretro/hermatic-engine/core/clock'
import { setTime } from './nature/simulation.js'
import { sunsetHour } from './nature/climate.js'
import { preview } from './design.js'
import { hollow, chamber } from './regions/lantern-hollow.js'
import { roomName } from './interiors/visit.js'
import { $, all, motion } from './shared.js'
import { newGame, advance, action, respawn, step, nearbyLadder } from './game.js'
import { regions, totalCoins } from './atlas.js'
import { controls } from './controls.js'
import { paint, resize } from './render.js'
import { chart } from './map.js'
import { clearProgress, loadProgress, recordEvent } from './progress.js'

// Relative builds run outside the website. The host root may even be file:///.
if (import.meta.env.BASE_URL === './') $('#home').removeAttribute('href')
else document.title = 'Page not found – HermRetro'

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
  if (panel) close()
  else show('paused')
}
function map() {
  if (panel) close()
  else show('map')
}
function reset() {
  if (panel || !game.started) return
  input.clear()
  respawn(game)
  clock.reset()
  refresh()
}
function update() {
  const h = game.hero
  const status = panel || game.phase
  if (scene.dataset.phase !== status) scene.dataset.phase = status
  const region = game.away?.zone.name ?? regions[game.region].name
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
  const label = game.started && !panel && !atBridge ? text : ''
  if ($('#area').textContent !== label) $('#area').textContent = label
  const count = game.coins.size + '/' + totalCoins
  if ($('#counter').textContent !== count) $('#counter').textContent = count
  const use = panel ? null : action(game)
  const button = $('[data-key="use"]')
  scene.classList.toggle('expedition', !!game.away || use === 'Voyage')
  button.hidden = !use
  if (use && button.textContent !== use) button.textContent = use
  $('.climb').hidden = game.away
    ? game.away.zone.id !== 'drowned'
    : !!game.room || !nearbyLadder(h) || !h.ground?.ladder
  const night = $('#night')
  const title = scene.classList.contains('night') ? 'Sunset' : 'Moonlight'
  if (night.title !== title) {
    night.title = title
    night.setAttribute('aria-label', title)
  }
}
function refresh(resetView = false) {
  resize(game, resetView)
  paint(game, 0, null)
  update()
}
function loop(ms) {
  if (!document.hidden && (!panel || panel === 'won')) {
    game.world.reduced = motion.matches
    let event
    const steps = clock.advance(ms)
    for (let i = 0; i < steps; i++) {
      const result = advance(game, input.read())
      recordEvent(game, result, storage)
      event = result ?? event
    }
    if (!motion.matches || game.started || event) paint(game, clock.elapsed, event)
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
window.addEventListener('resize', () => refresh())
motion.addEventListener('change', () => refresh())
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
scene.hidden = false
try {
  refresh(true)
  $('#fallback').hidden = true
  requestAnimationFrame(loop)
} catch (error) {
  scene.hidden = true
  throw error
}
