import { $, motion } from '../page/elements.js'
import { layoutFor } from '../scene/layout.js'
import { build } from './build.js'
import { draft } from './draft.js'

// No frame may stand for more than this, however long the browser was busy.
const longest = 0.25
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
  let layout, sheet, work, game, last
  let t = 0,
    b = 0,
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
  }
  function prepare() {
    const picture = game.picture()
    work = build(picture.sheets, { ...picture, draft: sheet, calm })
    if (b) sheet.settle(work.floor, work.from)
    avatar.clearRect(0, 0, avatar.canvas.width, avatar.canvas.height)
  }
  function paint() {
    const { width, height } = ctx.canvas
    ctx.clearRect(0, 0, width, height)
    if (b) {
      work.paint(ctx, b, t)
      work.girl(avatar, b)
      if (b > work.light) scene.classList.add('lit')
      return
    }
    sheet.paper(ctx, t)
    sheet.ring(ctx, t)
    sheet.sketches(ctx)
    sheet.land(ctx, () => true)
    sheet.title(ctx, t)
  }
  function finish() {
    over = true
    window.removeEventListener('keydown', hurry, true)
    window.removeEventListener('pointerdown', hurry, true)
    window.removeEventListener('resize', measure)
    scene.classList.remove('making', 'lit')
    scene.classList.add('made')
    setTimeout(() => scene.classList.remove('made'), 600)
    game.play()
  }
  function frame(ms) {
    if (over) return
    const dt = Math.min(longest, Math.max(0, ms - (last ?? ms)) / 1000) * pace
    last = ms
    t += dt
    sheet.step(t, dt, share)
    if (work && !b && sheet.closed && t > sheet.landed) sheet.settle(work.floor, work.from)
    if (sheet.settled) b += dt
    if (work && b > work.end) return finish()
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
    },
    /** Without the game the page is what every missing page is. */
    abandon() {
      over = true
      scene.classList.remove('making')
      scene.hidden = true
      $('#fallback').hidden = false
    },
  }
}
