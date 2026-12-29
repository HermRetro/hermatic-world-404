import { brush } from '../../src/art/brush.js'
import { paint, resize } from '../../src/scene/render.js'
import { newGame, advance, step } from '../../src/game/index.js'
import { equip } from '../../src/game/inventory.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { pack } from '../../src/stream/library.js'
import { setTime } from '../../src/nature/simulation.js'
import { patience } from '../../src/lands/kit/paint/patience.js'
import { foundOf, savedIn } from './gear.mjs'
import { arrived } from './keys.mjs'
import { setAt, setUnder, setUpon, thingIn } from './setting.mjs'
import bench from 'virtual:bench'

// The workshop page: the real game with a hand on the clock and the camera. In its pictures everything is finished.
patience.sight = Infinity
let game
// The land that is looked at.
let home
const scene = document.querySelector('#scene')

// Where she can stand in a room, as near to its middle as there is ground.
function standing(w, land, room) {
  const middle = (room.left + room.right) / 2
  for (let away = 0; away < 320; away += 16)
    for (const x of [middle + away + 8, middle - away - 8])
      for (const y of heights(room)) if (stands(w, land, x, y)) return { x, y }
  // Nothing but air: she would fall as soon as anything moves.
  return { x: middle, y: (room.top + room.bottom) / 2, falls: true }
}
const heights = ({ top, bottom }) => {
  const all = []
  for (let y = top + 48; y < bottom; y += 16) all.push(y)
  return all.sort((a, b) => Math.abs(a - bottom + 64) - Math.abs(b - bottom + 64))
}
const stands = ({ plane }, land, x, y) =>
  plane.landAt(x, y - 8) === land &&
  !plane.filled(x, y - 40, y - 2) &&
  (plane.filled(x, y, y + 1) || !!plane.boards(x, y))

function hollow({ plane }, land, { left, top, right, bottom }) {
  for (let y = top + 8; y < bottom; y += 16)
    for (let x = left + 8; x < right; x += 16)
      if (plane.landAt(x, y) === land && !plane.filled(x, y, y + 1)) return true
  return false
}

// A signal that is called found opens nothing, and nobody would know why.
function misnamed(land, found) {
  for (const name of found) {
    const [, id, short] = /^([^:/]+)\/(.+)$/.exec(name) ?? []
    if (id === land.id && !land.things.some((it) => it.id === name))
      console.error('No thing is called ' + name + '. If it is a signal: --on ' + short)
  }
}

window.studio = {
  patience,
  // Isolate an actor on a transparent canvas with the game's drawing operations.
  brush,
  open(options) {
    const { land, x, y, hour = 19.4, weather = 'auto', found = [], gear = [], on = [] } = options
    const { kept = {}, visits = 0, calm = false, change = null, upon = '', over = false } = options
    game = newGame()
    game.started = true
    game.world.reduced = calm || matchMedia('(prefers-reduced-motion: reduce)').matches
    setTime(game.world, { hour, weather })
    // The signals are on before the land is raised: nothing opens only now and draws the camera away.
    const known = [...found, ...foundOf(gear), ...on.map((name) => savedIn(land, name))]
    const w = lands().wake(game, { found: known, kept: { [land]: kept }, visits: { [land]: visits } })
    home = w.lands.get(land) ?? w.raise(bench?.id === land ? bench : landPack(land).default)
    misnamed(home, found)
    // What the page of the land answers by, before she is there to be in the way.
    if (change) w.change(home, change)
    const thing = upon && thingIn(home, upon)
    if (upon && !thing) throw Error(land + ' has nothing by the name of ' + upon)
    lands().visit(game, { land, x: thing?.x ?? x, y: thing?.y ?? y })
    if (options.tool && !equip(w,options.tool)) throw Error('Missing tool '+options.tool)
    if (thing) setUpon(w, game.hero, thing)
    // The same small tolerance as the field tests. An exact seat on a
    // moving floor should not sink through to the bottom of the map.
    else if (!over) setAt(w, game.hero, x, y)
    if (over) setUnder(w, game.hero, home)
    scene.hidden = false
    document.querySelector('#fallback').hidden = true
    scene.classList.add('playing')
    document.querySelector('#message').hidden = true
    document.querySelector('#area').textContent = ''
    resize(game, true)
    paint(game, 0, null)
  },
  // Runs held keys for a number of steps, drawing at sixty frames a second. With `still` they
  // were down before and are not pressed again. It ends early, and says so, when it is so far as `until` says.
  run(keys, ticks, still = false, until = null) {
    let event
    for (let i = 0; i < ticks; i++) {
      const first = i === 0 && !still
      const held = {
        left: keys.includes('left'),
        right: keys.includes('right'),
        up: keys.includes('up'),
        down: keys.includes('down'),
        held: keys.includes('jump'),
        holdUse: keys.includes('use'),
        holdTool:keys.includes('tool'),
      }
      const press = first
        ? { jump: held.held, use: held.holdUse, tool: held.holdTool, upTap: held.up, drop: held.down }
        : {}
      event = advance(game, { ...held, ...press }) ?? event
      // The last step is always shown, also when it is only one.
      if (i % 2 || i === ticks - 1) {
        paint(game, i % 2 ? 1 / 60 : step, event)
        event = undefined
      }
      if (until && arrived(until, game.wild, game.hero, home)) {
        paint(game, 0, event)
        return true
      }
    }
    return false
  },
  redraw: () => paint(game, 0, null),
  /** The rooms of a land on the grid that are not all rock, each with a place to stand in it. */
  rooms(id) {
    const w = game.wild
    const land = w.lands.get(id)
    const list = []
    for (let top = land.top; top < land.bottom; top += 320)
      for (let left = land.left; left < land.right; left += 640) {
        const room = { left, top, right: left + 640, bottom: top + 320 }
        const at = [(left - land.left) / 640, (top - land.top) / 320]
        if (hollow(w, land, room)) list.push({ at, ...room, ...standing(w, land, room) })
      }
    return list
  },
  /** From now on the camera stays with her, whatever moves elsewhere. */
  steady() {
    game.wild.glance = () => {}
    game.wild.gaze = null
  },
  /** Holds the camera over a place, wherever she is. */
  look(x, y) {
    game.wild.gaze = { x, y, until: Infinity }
    game.warp++
    paint(game, 0, null)
  },
  /** The running world itself, for a script that wants to change something and look again. */
  world: () => game.wild,
  where: () => ({ x: game.hero.x, y: game.hero.y, land: game.land, vx: game.hero.vx, vy: game.hero.vy }),
  /** The whole land on one sheet, without her in it. */
  sheet(id, scale = 0.5, area = null) {
    const land = game.wild.lands.get(id)
    const view = pack('lands').landView()
    const left = area ? area[0] : land.left
    const top = area ? area[1] : land.top
    const right = area ? area[2] : land.right
    const bottom = area ? area[3] : land.bottom
    const page = document.createElement('canvas')
    page.width = Math.round((right - left) * scale)
    page.height = Math.round((bottom - top) * scale)
    const out = page.getContext('2d')
    out.fillStyle = '#5b6c9c'
    out.fillRect(0, 0, page.width, page.height)
    const part = document.createElement('canvas')
    part.width = 640
    part.height = 320
    const ctx = part.getContext('2d')
    const w = game.wild
    w.dark = 0
    w.hero ??= game.hero
    w.wakeOnly(land.things.filter((it) => !it.gone))
    for (let y = top; y < bottom; y += 320)
      for (let x = left; x < right; x += 640) {
        ctx.clearRect(0, 0, 640, 320)
        view.paint(ctx, { ...game, land: null }, { ox: x, oy: y, W: 640, H: 320 }, 1.2)
        out.drawImage(part, (x - left) * scale, (y - top) * scale, 640 * scale, 320 * scale)
      }
    return page.toDataURL('image/png')
  },
  step,
}
