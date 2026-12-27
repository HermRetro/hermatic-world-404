// An offline, paused session. No input replay, live player, UI, or save data.
import { newGame } from '../../src/game/index.js'
import { lands, landPack } from '../../src/stream/rules.js'
import { landsNear } from '../../src/lands/places.js'
import { patience } from '../../src/lands/kit/paint/patience.js'
import { setTime } from '../../src/nature/simulation.js'
import { design } from '../../src/trails/design.js'
import { regionAt, spawnX, spawnY } from '../../src/trails/atlas.js'
import { places } from '../../src/interiors/places.js'
import { enter } from '../../src/interiors/visit.js'
import { sanctuaries } from '../../src/nature/secrets.js'
import { paint, paintMap, resize } from '../../src/scene/render.js'
import { width as seaWidth } from '../../src/frontier/routes.js'
import { study } from '../agent/frontier.mjs'
import { walkScene } from './walk-scene.mjs'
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

function outside({ group, x, y }, hour, draft) {
  if (!current || current.hour !== hour || draft) {
    current = { hour, game: begin(hour) }
  }
  const { game } = current
  const w = game.wild
  // Include neighbours within the ground painter’s 64px border even when a
  // room ends exactly on a seam.
  for (const { id } of landsNear(x, y, 320 + 64, 160 + 64)) {
    if (w.lands.has(id)) continue
    const def = committed.get(id) ?? landPack(id).default
    w.raise(draft && id === group ? variant(def, draft) : def)
  }
  if (draft) current = null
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
  mapReady = true
}

// The road map is read when its modules are initialized. Run the same
// already-built page in a fresh editor frame for a design.json candidate.
async function roadPreview(frame, hour, documentMap) {
  const page = document.createElement('iframe')
  page.width = '640'
  page.height = '320'
  page.worldPreview = { document: documentMap }
  const loaded = new Promise((resolve, reject) => {
    page.onload = resolve
    page.onerror = reject
  })
  page.src = location.href
  document.body.append(page)
  try {
    await loaded
    const studio = page.contentWindow.studio
    if (studio?.design !== documentMap) throw Error('The editor frame did not load its draft map')
    const result = studio.draw(frame, hour)
    ctx.drawImage(result, 0, 0)
    return image
  } finally {
    page.remove()
  }
}

function draw(frame, hour, draft) {
  if (frame.walk) return walkScene(frame, hour)
  if (draft?.document) return roadPreview(frame, hour, draft.document)
  // The first paint chooses the lighting backend for the page. Always use
  // the editor's software lighting, even when the first jump is indoors.
  if (!mapReady && (frame.floor || frame.zone)) outside({ group: 'road', x: spawnX, y: spawnY }, hour)
  const width = frame.panorama ? seaWidth : 640
  if (image.width !== width) {
    image.width = width
    scene.style.width = width + 'px'
    ctx.imageSmoothingEnabled = false
  }
  if (frame.floor || frame.zone) {
    current = null
    const game = begin(hour)
    if (frame.zone) study(game, { id: frame.zone, x: frame.x })
    else {
      const place = [...places, ...sanctuaries].find((p) => p.id === frame.place)
      const floor = place.floors.find((f) => f.id === frame.floor)
      for (const link of place.links) if (link.needs) game.discoveries.add(link.needs)
      enter(game, { ...place.doors[0], place, floor, x: frame.x })
      // The native room camera anchors a walking character at 69% height.
      if (frame.local) game.hero.lastFloor = frame.y + (0.69 - 0.5) * image.height
    }
    resize(game, true)
    paint(game, 0, null)
  } else outside(frame, hour, draft)
  ctx.fillStyle = '#111939'
  ctx.fillRect(0, 0, width, 320)
  for (const layer of scene.querySelectorAll('#F canvas, #game, canvas.optics, canvas.foreground'))
    if (!layer.hidden && layer.width && layer.height) ctx.drawImage(layer, 0, 0, width, 320)
  return image
}

window.studio = {
  draw,
  design,
  commit(change) {
    current = null
    const { group } = change
    committed.set(group, variant(committed.get(group) ?? landPack(group).default, change))
  },
}
