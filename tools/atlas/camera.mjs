import { mapViews } from '../../src/lands/kit/map-view.js'
import { revisions } from './preview.mjs'
// An offline, paused session. No input replay, live player, UI, or save data.
import { newGame } from '../../src/game/index.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { neighborhood } from './neighborhood.mjs'
import { landView } from '../../src/lands/scene.js'
import { work, unfinished } from '../../src/lands/thumbnail/look/pieces.js'
import { patience } from '../../src/lands/kit/paint/patience.js'
import { setTime } from '../../src/nature/simulation.js'
import { design } from '../../src/trails/design.js'
import { regionAt, spawnX, spawnY } from '../../src/trails/atlas.js'
import { places } from '../../src/interiors/places.js'
import { enter } from '../../src/interiors/visit.js'
import { sanctuaries } from '../../src/nature/secrets.js'
import { paint, paintMap, paintRoomMap, resize } from '../../src/scene/render.js'
import { width as seaWidth } from '../../src/frontier/routes.js'
import { study } from '../agent/frontier.mjs'
import { roomAnchor, roomCenter, voyageCenter } from './local-camera.mjs'
import { districtProfile } from './walk-profile.mjs'
import { walkScene, routes } from './walk-scene.mjs'
import { variant } from './variant.mjs'

patience.sight = Infinity
const scene = document.querySelector('#scene')
scene.hidden = false
scene.classList.add('playing')
document.querySelector('#fallback').hidden = true
document.querySelector('#message').hidden = true
const image = document.createElement('canvas')
image.width = 640
image.height = 320
const ctx = image.getContext('2d')
ctx.imageSmoothingEnabled = false
let current,
  mapReady = false
const committed = new Map()

function begin(hour) {
  const game = newGame()
  game.started = true
  setTime(game.world, { hour })
  lands().wake(game)
  return game
}

function landscape(hour, near, draft) {
  const game = begin(hour)
  for (const { id } of near) {
    const def = committed.get(id) ?? landPack(id).default
    game.wild.raise(draft?.group === id ? variant(def, draft) : def)
  }
  mapViews.set(game.wild, landView())
  return game
}

function outside({ group, x, y }, hour, draft) {
  const near = neighborhood({ group, x, y })
  const key = near.map((land) => land.id).join(',')
  if (!draft && (current?.hour !== hour || current.key !== key))
    current = { hour, key, game: landscape(hour, near) }
  const game = draft ? landscape(hour, near, draft) : current.game
  const w = game.wild
  game.region = regionAt(x)
  game.trail = 'editor'
  game.land = w.lands.has(group) && group !== 'road' ? group : null
  Object.assign(game.hero, { x, y, lastFloor: y, ground: null })
  w.hero = game.hero
  w.gaze = { x, y, until: Infinity }
  w.sky.settle()
  w.waken(game.hero)
  w.gather()
  w.kindle()
  paintMap(game, x - 320, y - 160, 640, 320, { hour })
  // This backdrop normally refines a few columns on each live frame.
  // A paused camera needs the same finished view on every visit.
  if (unfinished()) {
    while (unfinished()) work()
    paintMap(game, x - 320, y - 160, 640, 320, { hour })
  }
  mapReady = true
}

function draw(frame, hour, draft, studio = false) {
  if (frame.walk) return walkScene(frame, hour)
  // The first paint chooses the lighting backend for the page. Always use
  // the editor's software lighting, even when the first jump is indoors.
  if (!mapReady && (frame.floor || frame.zone)) outside({ group: 'road', x: spawnX, y: spawnY }, hour)
  const width = frame.panorama ? seaWidth : 640
  if (image.width !== width) {
    image.width = width
    scene.style.width = width + 'px'
    ctx.imageSmoothingEnabled = false
  }
  let center
  if (frame.floor || frame.zone) {
    const game = begin(hour)
    if (frame.zone) {
      study(game, { id: frame.zone, x: frame.x })
      if (studio) center = voyageCenter(game.away.hero.x)
    } else {
      const place = [...places, ...sanctuaries].find((p) => p.id === frame.place)
      const floor = place.floors.find((f) => f.id === frame.floor)
      for (const link of place.links) if (link.needs) game.discoveries.add(link.needs)
      enter(game, { ...place.doors[0], place, floor, x: frame.x })
      if (frame.local) game.hero.lastFloor = roomAnchor(frame.y)
      if (studio) center = roomCenter(place, game.hero.x, game.hero.lastFloor)
    }
    if (frame.floor) paintRoomMap(game)
    else {
      resize(game, true)
      paint(game, 0, null)
    }
  } else outside(frame, hour, draft)
  ctx.fillStyle = '#111939'
  ctx.fillRect(0, 0, width, 320)
  for (const layer of scene.querySelectorAll('#F canvas, #game, canvas.optics, canvas.foreground'))
    if (!layer.hidden && layer.width && layer.height) ctx.drawImage(layer, 0, 0, width, 320)
  return center ? { canvas: image, center } : image
}

window.studio = revisions({
  draw,
  explore: (frame, hour) => draw(frame, hour, undefined, true),
  profile: (id, reach) => districtProfile(routes.districts.get(id), reach),
  design,
  commit(change) {
    current = null
    const { group } = change
    committed.set(group, variant(committed.get(group) ?? landPack(group).default, change))
  },
})
