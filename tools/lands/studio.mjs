import { paint, resize } from '../../src/scene/render.js'
import { newGame, advance, step } from '../../src/game/index.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { pack } from '../../src/stream/library.js'
import { setTime } from '../../src/nature/simulation.js'
import bench from 'virtual:bench'

// The workshop page: the real game with a hand on the clock and the camera.
let game
const scene = document.querySelector('#scene')

window.studio = {
  open({ land, x, y, hour = 19.4, found = [], gear = [], width, height }) {
    game = newGame()
    game.started = true
    game.world.reduced = false
    setTime(game.world, { hour })
    const w = lands().wake(game, { found: [...found, ...gear.map((one) => 'gear:' + one)] })
    if (!w.lands.has(land)) w.raise(bench?.id === land ? bench : landPack(land).default)
    lands().visit(game, { land, x, y })
    scene.hidden = false
    document.querySelector('#fallback').hidden = true
    scene.classList.add('playing')
    document.querySelector('#message').hidden = true
    document.querySelector('#area').textContent = ''
    resize(game, true)
    paint(game, 0, null)
  },
  // Runs held keys for a number of steps, drawing at sixty frames a second. With `still` they
  // were down before and are not pressed again.
  run(keys, ticks, still = false) {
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
      }
      const press = first
        ? { jump: held.held, use: keys.includes('use'), upTap: held.up, drop: held.down }
        : {}
      event = advance(game, { ...held, ...press }) ?? event
      if (i % 2) {
        paint(game, 1 / 60, event)
        event = undefined
      }
    }
  },
  redraw: () => paint(game, 0, null),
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
    w.awake = land.things.filter((it) => !it.gone)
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
