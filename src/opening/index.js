import { $, motion } from '../page/elements.js'
import { layoutFor } from '../scene/layout.js'
import { build } from './build.js'
import { draft } from './draft.js'
import { drawingTime, duration } from './time.js'

// No frame may stand for more than this, however long the browser was busy.
const longest = 250
// Whoever has been here before knows how it goes. Whoever presses a key is in a hurry.
const again = 1.7,
  hurried = 4.5

/**
 * The page opens on squared paper, and the world is made on it while the game is still on its way.
 * What can be drawn without the game is in draft.js. Once the game is there it hands over its first
 * picture in layers, and build.js puts them together, so that the last frame of the opening is the first
 * of the game.
 */
export function opening() {
  const scene = $('#scene')
  const ctx = $('#game').getContext('2d')
  const avatar = $('#avatar').getContext('2d')
  const calm = motion.matches
  const hold = calm ? 0.85 : 1.7
  let layout, sheet, work, game, last
  let elapsedMs = 0,
    waiting = 0,
    progress = 0,
    pace = 1,
    share = 0.12,
    over = false

  function measure() {
    layout = layoutFor(scene)
    scene.classList.toggle('phone', layout.phone)
    ctx.canvas.width = layout.W
    ctx.canvas.height = layout.H
    ctx.imageSmoothingEnabled = false
    sheet = draft(layout, calm)
    if (game) prepare()
    paint()
  }
  function prepare() {
    const picture = game.picture()
    // Keep the lamps and reflections with the drawing. WebKit can discard the
    // hidden WebGL canvas before the light reaches the shore.
    const lights = $('.optics:not([hidden])')
    if (lights) picture.sheets.life.getContext('2d').drawImage(lights, 0, 0)
    work = build(picture.sheets, { ...picture, draft: sheet, calm })
    avatar.clearRect(0, 0, avatar.canvas.width, avatar.canvas.height)
  }
  function paint() {
    const elapsed = elapsedMs / 1000
    const t = drawingTime(elapsed)
    if (!work || elapsed < hold) {
      sheet.paper(ctx, t, progress, waiting, work?.floor)
      sheet.title(ctx, t)
      return
    }
    const age = work.still ? elapsed - hold : t
    work.paint(ctx, avatar, age, progress, waiting)
    if (age >= work.light) scene.classList.add('lit')
  }
  function stop() {
    over = true
    window.removeEventListener('keydown', hurry, true)
    window.removeEventListener('pointerdown', hurry, true)
    window.removeEventListener('resize', measure)
    scene.classList.remove('making', 'lit')
  }
  function finish() {
    stop()
    scene.classList.add('made')
    setTimeout(() => scene.classList.remove('made'), 600)
    game.play()
  }
  function frame(ms) {
    if (over) return
    const dt = Math.min(longest, Math.max(0, ms - (last ?? ms))) * pace
    last = ms
    progress = Math.min(share, progress + dt / 400)
    elapsedMs += dt
    // Leave the last part of the dial for the actual landscape. A slow download
    // can lengthen the sketch, but never eats into the reveal.
    if (!work && elapsedMs > hold * 1000) {
      waiting += (elapsedMs - hold * 1000) / 1000
      elapsedMs = hold * 1000
    }
    const end = work?.still ? hold + 1.9 : duration
    if (work && elapsedMs >= end * 1000) return finish()
    paint()
    requestAnimationFrame(frame)
  }
  function hurry() {
    pace = hurried
  }

  scene.hidden = false
  scene.classList.add('making')
  $('#fallback').hidden = true
  // Should it be needed after all, it has waited long enough.
  $('#fallback').style.animation = 'none'
  window.addEventListener('keydown', hurry, true)
  window.addEventListener('pointerdown', hurry, true)
  window.addEventListener('resize', measure)
  measure()
  requestAnimationFrame(frame)

  return {
    /** The game has arrived. It still fetches what the first minutes need. */
    async build(arrived) {
      share = 0.6
      if (arrived.known) pace = Math.max(pace, again)
      await arrived.gather((part) => (share = 0.6 + 0.4 * part))
      share = 1
      game = arrived
      prepare()
      paint()
    },
    /** Without the game the page is what every missing page is. */
    abandon() {
      stop()
      scene.hidden = true
      $('#fallback').hidden = false
    },
  }
}
