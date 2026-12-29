import { gather, pack, requestJournal } from '../stream/library.js'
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
import { advance, action, pads, present, respawn, step } from '../game/index.js'
import { regions } from '../trails/atlas.js'
import { landNamed } from '../lands/places.js'
import { journalWords } from '../lands/words.js'
import { controls } from './controls.js'
import { inventory } from './inventory.js'
import { paint, resize, crossing, layers } from '../scene/render.js'
import { chart } from './chart.js'
import { journal } from './journal.js'
import { plate } from './plate.js'
import { aloud } from './aloud.js'
import {
  loadProgress,
  noticeOf,
  noticeSeen,
  recordEvent,
  saveUnseen,
  startOver,
} from '../game/progress.js'

const sound = soundtrack()
function activate() {
  if (panel) return
  sound.resume()
  if (!open) sound.making()
}
window.addEventListener('pointerdown', activate, { capture: true })
window.addEventListener('keydown', activate, { capture: true })
const scene = $('#scene'),
  dialog = $('#journal')
const inside = journal(preview?.storage)
const voice = aloud($('#words'))
const sign = plate($('#area'))
// What is said while a part of the world is on its way.
const held = {
  loading: 'Loading...',
  failed: 'Could not load. Retry?',
  reload: 'Reload the last save?',
}
const bag = inventory(toggleBag)
const input = controls(reset, pause, map, toggleBag)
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
  sound.stop()
  panel = mode
  input.clear()
  clock.reset()
  const confirm = mode === 'confirm'
  $('#heading').textContent = journalWords[mode]
  $('#inside').hidden = confirm
  if (confirm) $('#field').hidden = true
  $('#resume').textContent = confirm ? journalWords.cancel : journalWords.goOn
  $('#again').textContent = confirm ? journalWords.reset : journalWords.again
  if (!dialog.open) dialog.showModal()
  if (confirm) chart(game)
  else inside.open(game)
  // Old journals are validated only once their rules arrive. A late response
  // must never replace a new game or a journal already opened at the jetty.
  if (game.logbook) {
    const old = game.logbook
    requestJournal().then(
      () => {
        if (game.logbook !== old) return
        readJournal(game, old)
        game.logbook = undefined
        game.secret = trueEnding(game)
        if (panel) chart(game)
      },
      () => {},
    ) // Keep the original save intact for retry on the next visit.
  }
  $('#resume').focus({ preventScroll: true })
  update()
}
function toggleBag() {
  if (panel === 'inventory') return close()
  if (!open || panel || scene.dataset.stream || !game.wild) return
  sound.stop()
  input.clear()
  clock.reset()
  panel = 'inventory'
  bag.open(game.wild)
  update()
}
function close() {
  if (panel === 'inventory') bag.close()
  else inside.close()
  panel = ''
  dialog.close()
  if (game.started) sound.resume()
  input.clear()
  clock.reset()
  update()
}
function pause() {
  if (!open || inside.back()) return
  if (panel) close()
  else show('paused')
}
function map() {
  if (!open || inside.back()) return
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
// At the bridge the opening still has the picture, and a room only says its name.
const legible = () => game.started && !panel && !game.room && !scene.classList.contains('at-bridge')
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
  const place = game.room
    ? roomName(game.room)
    : game.trail === hollow
      ? (chamber(h)?.name ?? hollow)
      : game.trail || region
  const waiting = scene.dataset.stream
  const notice = held[waiting] ?? (game.room ? '' : noticeOf(game))
  if (panel || (!waiting && (!game.started || atBridge))) sign.show('')
  else sign.show(place, notice)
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
  // In the lands every hand keeps its place: nothing moves under a thumb, and what does not answer is pale.
  const { up, down, all } = pads(game)
  scene.classList.toggle('lands', all)
  scene.classList.toggle('stoops', down && !all)
  button.hidden = !use && !all
  button.classList.toggle('pale', !use)
  const word = use ?? 'E'
  if (button.textContent !== word) {
    button.textContent = word
    button.setAttribute('aria-disabled', String(!use))
  }
  bag.update(game, !!panel || !!waiting || !!game.wild?.paper)
  $('.climb').hidden = !up
  $('[data-key="up"]').classList.toggle('ready', !!pack('lands')?.canLearnToWait(game))
  if (!panel && game.wild && pack('lands')) voice.tell(game.wild, pack('lands').spoken)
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
  if (!document.hidden && !panel) {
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
    update()
    if (legible()) noticeSeen(game, clock.elapsed)
  }
  if (inside.reading) inside.frame(ms)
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
// Nobody knows whether a page that is out of sight ever comes back.
function keep() {
  if (open) saveUnseen(game, storage)
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return
  keep()
  leave()
})
window.addEventListener('pagehide', keep)
window.addEventListener('resize', () => {
  if (!open) return
  refresh()
  inside.resize()
})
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
  if (!inside.back()) close()
}
$('#again').onclick = () => {
  if (panel !== 'confirm') return show('confirm')
  restart(startOver(game, storage))
}
function restart(next) {
  gate.clear()
  voice.hush()
  game = next
  present(game)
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
export const known =
  game.fires.size > 1 ||
  game.carts.size > 0 ||
  game.discoveries.size > 0 ||
  game.notes.entries.length > 0 ||
  !!game.country?.seen?.length
/** What the opening puts together: the first picture in layers. */
export function picture() {
  present(game)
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
