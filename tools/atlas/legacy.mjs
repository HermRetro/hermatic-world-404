import './camera.mjs'
import { advance, newGame } from '../../src/game/index.js'
import { hourOf, setTime } from '../../src/nature/simulation.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { places } from '../../src/interiors/places.js'
import { sanctuaries } from '../../src/nature/secrets.js'
import { enter } from '../../src/interiors/visit.js'
import { paint, resize, facing, upright } from '../../src/scene/render.js'
import { floorAt, left, right, nearest, regionAt } from '../../src/trails/atlas.js'
import { study } from '../agent/frontier.mjs'
import { foundOf } from '../lands/gear.mjs'
import { setAt } from '../lands/setting.mjs'

function begin(frame, camera, settings) {
  const game = newGame()
  game.started = true
  const w = lands().wake(game, { found: [...settings.flags, ...foundOf(settings.items)] })
  if (settings.mode === 'beginning') return game
  setTime(game.world, { hour: camera.hour, weather: camera.weather })
  const x = Math.round(camera.x) - (settings.mode === 'approach' ? 100 : 0)
  const y = Math.round(camera.y)
  if (frame.zone) study(game, { id: frame.zone, x: Math.max(1, Math.min(1439, x)) })
  else if (frame.floor) {
    const place = [...places, ...sanctuaries].find((p) => p.id === frame.place)
    const floor = place.floors.find((f) => f.id === frame.floor)
    enter(game, { ...place.doors[0], place, floor, x: Math.max(floor.left, Math.min(floor.right, x)) })
  } else if (frame.group === 'road') {
    const u = Math.max(left + 10, Math.min(right - 10, x))
    game.region = regionAt(u)
    const v = floorAt(u)
    Object.assign(game.hero, { x: u, y: v, lastFloor: v, ground: nearest(u) })
    game.warp++
  } else {
    const land = frame.group === 'paths' ? 'between' : frame.group
    if (!w.lands.has(land)) w.raise(landPack(land).default)
    lands().visit(game, { land, x, y })
    setAt(w, game.hero, x, y)
  }
  return game
}

function composite() {
  const image = document.createElement('canvas')
  image.width = 640
  image.height = 320
  const ctx = image.getContext('2d')
  ctx.imageSmoothingEnabled = false
  const selector = '#F canvas, #game, #avatar, canvas.optics, canvas.foreground'
  return () => {
    ctx.fillStyle = '#111939'
    ctx.fillRect(0, 0, 640, 320)
    for (const layer of document.querySelectorAll(selector)) {
      if (layer.hidden || !layer.width || !layer.height) continue
      if (layer.id === 'avatar') {
        ctx.save()
        ctx.translate(parseFloat(layer.style.left) * 6.4, parseFloat(layer.style.top) * 3.2)
        ctx.scale(-facing, upright)
        ctx.drawImage(layer, -26, -47, 52, 52)
        ctx.restore()
      } else ctx.drawImage(layer, 0, 0, 640, 320)
    }
    return image
  }
}

const keys = [
  'left',
  'right',
  'held',
  'up',
  'down',
  'jump',
  'use',
  'cast',
  'next',
  'holdUse',
  'holdTool',
]
const bits = (input) => keys.reduce((mask, k, i) => (input[k] ? mask | (1 << i) : mask), 0)
const buttons = (mask) => Object.fromEntries(keys.map((k, i) => [k, !!(mask & (1 << i))]))

// The road simulation predates the serializable walking map. Retain a
// run-length encoded sequence of inputs, never the player's journal.
window.studio.play = (frame, camera, settings) => {
  let game, previous, event, runs
  const image = composite()
  function reset() {
    game = begin(frame, camera, settings)
    previous = {}
    event = null
    runs = []
    resize(game, true)
  }
  function tick(input) {
    const next = {
      ...input,
      tool: input.cast,
      upTap: input.up && !previous.up,
      drop: input.down && !previous.down,
    }
    previous = next
    event = advance(game, next) ?? event
  }
  reset()
  return {
    rate: 120,
    climbs: () => true,
    hasTools: true,
    save: () => ({ runs: runs.slice() }),
    load(state) {
      let count = 0
      if (!Array.isArray(state.runs) || state.runs.length % 2) throw Error('Invalid route')
      for (let n = 0; n < state.runs.length; n += 2) {
        const [length, mask] = [state.runs[n], state.runs[n + 1]]
        if (
          !Number.isSafeInteger(length) ||
          length < 1 ||
          !Number.isInteger(mask) ||
          mask < 0 ||
          mask >= 2 ** keys.length ||
          (count += length) > 432000
        )
          throw Error('Invalid route or more than one hour of road history')
      }
      reset()
      runs = state.runs.slice()
      for (let n = 0; n < runs.length; n += 2) {
        const input = buttons(runs[n + 1])
        for (let j = 0; j < runs[n]; j++) tick(input)
      }
    },
    step(input) {
      const mask = bits(input)
      if (runs.at(-1) === mask) runs[runs.length - 2]++
      else runs.push(1, mask)
      tick(input)
    },
    draw(dt) {
      paint(game, dt, event)
      event = null
      return image()
    },
    location() {
      const { x, y } = game.away?.hero ?? game.hero
      const place = { x, y, hour: hourOf(game.world) }
      if (game.away) return { ...place, at: 'voyage/' + game.away.zone.id }
      if (game.room) return { ...place, at: 'inside/' + game.room.floor.id }
      return { ...place, group: game.land === 'between' ? 'paths' : game.land || 'road' }
    },
    prompt: () => ({ text: game.duration ? game.notice : '' }),
  }
}
