import { buildingAt } from '../explore/inside/rooms.js'
import { fixedClock } from '@hermretro/hermatic-engine/core/clock'
import { $, all, motion } from './elements.js'
import { keyboard } from './explore-keys.js'
import { plate } from './plate.js'
import { layoutFor } from '../scene/layout.js'
import { terrain } from '../explore/terrain.js'
import { landscape } from '../explore/view.js'
import { parkPlatforms } from '../explore/traversal.js'
import { audio } from '../explore/sound.js'
import { chart, beside, onChart } from '../explore/map.js'
import {
  prompt as crossingPrompt,
  rate,
  returnToPath,
  saveWalk,
  startOver,
  step,
  wander,
} from '../explore/walk.js'

const scene = $('#scene')
const screen = $('#game')
const avatar = $('#avatar')
const ink = avatar.getContext('2d')
const prompt = $('#crossing')
const map = $('#chart')
const dialog = $('#journal')
const sign = plate($('#area'))
const clock = fixedClock(rate, 250)
const sound = audio()

function storage() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

let game = wander(storage())
let open = false,
  panel = '',
  selected = game.site
let view, layout, previous
const input = keyboard()
const ground = terrain()

function resize(reset = false) {
  const next = layoutFor(scene)
  const resized = reset || layout?.W !== next.W || layout.H !== next.H
  const changed = game.reduced !== motion.matches
  game.reduced = motion.matches
  const size = (52 * scene.clientHeight) / next.H
  avatar.style.width = avatar.style.height = size + 'px'
  if (!resized) {
    if (changed) parkPlatforms(game)
    return changed
  }
  layout = next
  screen.width = layout.W
  screen.height = layout.H
  avatar.width = avatar.height = 104
  previous = null
  view = landscape(screen.getContext('2d'), layout, ground)
  parkPlatforms(game)
  return true
}

function figure(pic, pos, dir) {
  if (previous !== pic) {
    ink.clearRect(0, 0, 104, 104)
    ink.drawImage(pic, 0, 0)
    previous = pic
  }
  avatar.style.left = (pos.x * 100) / layout.W + '%'
  avatar.style.top = (pos.y * 100) / layout.H + '%'
  avatar.style.transform =
    pos.turn === 1
      ? 'translate(-50%,-9.615%) scale(' + -dir + ',-1)'
      : 'translate(-50%,-90.385%) scaleX(' + -dir + ')'
}

function update() {
  const r = game.site.reach
  const inReach =
    r && game.hero.x - game.site.left >= r.left && game.hero.x - game.site.left < r.left + 1920
  const place =
    game.room?.lower?.name ||
    game.room?.place.name ||
    (game.hero.ground?.secret && game.trail) ||
    buildingAt(game)?.name ||
    game.trail ||
    (inReach ? r.name : game.site.name)
  scene.dataset.phase = panel || 'playing'
  scene.dataset.region = game.site.name
  scene.dataset.trail = game.trail
  scene.classList.toggle('playing', game.started)
  scene.classList.toggle('night', game.night)
  const name = game.night ? 'Sunset' : 'Moonlight'
  const night = $('#night')
  if (night.title !== name) {
    night.title = name
    night.setAttribute('aria-label', name)
  }
  $('#message').hidden = game.started || !!panel
  $('#keys').hidden = game.started || !!panel
  const stop = panel ? null : crossingPrompt(game)
  prompt.hidden = !stop
  if (stop) {
    const target = $('#crossing span')
    const key = $('#crossing kbd')
    if (target.textContent !== stop.name) target.textContent = stop.name
    if (key.textContent !== stop.key) key.textContent = stop.key
    prompt.dataset.way = stop.up ? 'up' : 'down'
  }
  sign.show(
    game.started && !panel && !game.trip && !game.climb ? place : '',
    game.warning ? 'Could not save. Keep this tab open.' : '',
  )
}

let refreshPending = false
function frame(ms) {
  const refreshed = refreshPending && resize()
  refreshPending = false
  if (!document.hidden && !panel) {
    let event
    const n = clock.advance(ms)
    for (let j = 0; j < n; j++) event = step(game, input.read()) ?? event
    view.paint(game, clock.elapsed, figure)
    sound.update(game, clock.elapsed, event)
    update()
  } else if (refreshed) {
    view.paint(game, 0, figure)
    update()
  }
  requestAnimationFrame(frame)
}

function inspect(site) {
  if (!site) return
  selected = site
  $('#location').textContent = selected === game.site && game.trail ? game.trail : selected.name
  chart(map.getContext('2d'), game, site)
}

function show(mode) {
  if (!open) return
  panel = mode
  clock.reset()
  input.clear()
  if (!mode) {
    dialog.close()
    if (game.started) sound.resume()
  } else {
    sound.stop()
    const confirm = panel === 'confirm'
    $('#heading').textContent = confirm
      ? 'Start over and erase this save?'
      : panel === 'map'
        ? 'World map'
        : 'Paused'
    $('#resume').textContent = confirm ? 'Cancel' : 'Continue'
    $('#again').hidden = panel === 'map'
    $('#again').textContent = confirm ? 'Erase save' : 'Start over'
    map.hidden = panel !== 'map'
    if (panel === 'map') inspect(game.site)
    else $('#location').textContent = confirm ? '' : game.trail || game.site.name
    if (!dialog.open) dialog.showModal()
    $('#resume').focus({ preventScroll: true })
  }
  update()
}

function pause() {
  show(panel ? '' : 'paused')
}
function reset() {
  if (!open || !game.started || panel) return
  input.clear()
  returnToPath(game)
  clock.reset()
  view.paint(game, 0, figure)
  update()
}

function time() {
  if (!open || panel) return
  game.night = !game.night
  saveWalk(game)
  view.paint(game, 0, figure)
  update()
}

function leave() {
  if (!open) return
  saveWalk(game)
  input.clear()
  if (!panel && game.started) show('paused')
  else sound.stop()
}

for (const button of all('#hud button')) button.onpointerdown = (e) => e.preventDefault()
$('#map').onclick = () => show('map')
$('#pause').onclick = pause
$('#reset').onclick = reset
$('#night').onclick = time
$('#resume').onclick = () => show('')
$('#again').onclick = () => {
  if (panel !== 'confirm') return show('confirm')
  game = startOver(game)
  resize(true)
  view.paint(game, 0, figure)
  show('')
}
dialog.oncancel = (e) => {
  e.preventDefault()
  show('')
}
map.onpointermove = (e) => {
  const r = map.getBoundingClientRect()
  const site = onChart(
    ((e.clientX - r.left) * map.width) / r.width,
    ((e.clientY - r.top) * map.height) / r.height,
  )
  if (site !== selected) inspect(site)
}
map.onpointerleave = () => inspect(game.site)
window.addEventListener('keydown', (e) => {
  if (!open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.code === 'Escape' || e.code === 'KeyM') {
    e.preventDefault()
    if (!e.repeat) show(panel ? '' : e.code === 'KeyM' ? 'map' : 'paused')
    return
  }
  if (!panel) {
    if (!e.repeat && e.code === 'KeyR') reset()
    if (!e.repeat && e.code === 'KeyN') time()
    input.press(e)
    return
  }
  if (panel === 'map') {
    const key = {
      ArrowLeft: 'left',
      KeyA: 'left',
      ArrowRight: 'right',
      KeyD: 'right',
      ArrowUp: 'up',
      KeyW: 'up',
      ArrowDown: 'down',
      KeyS: 'down',
    }[e.code]
    if (key) {
      e.preventDefault()
      inspect(beside(selected, key))
    }
    if (e.code === 'Home') {
      e.preventDefault()
      inspect(game.site)
    }
    if (e.code === 'KeyE' && !e.repeat) show('')
  }
})
const unlock = () => {
  if (open && !panel) sound.resume()
}
window.addEventListener('pointerdown', unlock, { capture: true })
window.addEventListener('keydown', unlock, { capture: true })
window.addEventListener('blur', leave)
window.addEventListener('pagehide', leave)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave()
})
function refresh() {
  if (open) refreshPending = true
}
window.addEventListener('resize', refresh)
motion.addEventListener('change', refresh)

export const known = game.started
export async function gather(report) {
  report(1)
}
export function picture() {
  resize()
  update()
  return view.pictureOf(game, figure)
}
export function play() {
  input.clear()
  clock.reset()
  open = true
  previous = null
  view.paint(game, 0, figure)
  update()
  requestAnimationFrame(frame)
}
