import { mapViews } from '../lands/kit/map-view.js'
import { crossings, passing } from './crossing.js'
import { onOldTrails } from './gestures.js'
import { threshold, veil } from './threshold.js'
import { landing } from '../frontier/landing.js'
import { pack } from '../stream/library.js'
import { province } from '../stream/regions.js'
import { skyFor } from '../nature/sky.js'
import { setTime, forecastAt } from '../nature/simulation.js'
import { lighting } from '../lighting/index.js'
import { decorations } from '../trails/scenery/props.js'
import { underLake } from '../trails/hollow/life.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../art/brush.js'
import { doorway, cutaway } from '@hermretro/hermatic-engine/physics/doorway'
import { trailDoors } from '../interiors/trail.js'
import { $, motion } from '../page/elements.js'
import { idleFrame, idleUpdate } from '../character/girl.js'
import { stances } from '../lands/kit/stance.js'
import { sunset, shiftSky } from './sunset.js'
import { floorAt, camps, sceneryLocations, spawnX, regionAt, span } from '../trails/atlas.js'
import { roadAction } from '../game/index.js'
import { title as figures } from './title.js'
import { buttonsOver } from './buttons.js'
import { layoutFor } from './layout.js'
import { handOver, rejoin, takeApart } from './sheets.js'
import { effects } from './effects.js'
import { landscape } from '../trails/scenery/landscape.js'
import { patience } from '../lands/kit/paint/patience.js'
import { campfire } from '../trails/scenery/campfire.js'
import { air, objects } from '../trails/scenery/objects.js'
import { follow, followLand, ladderX, opening } from './camera.js'

const scene = $('#scene'),
  layer = $('#game'),
  ctx = layer.getContext('2d')
const avatar = $('#avatar'),
  ink = avatar.getContext('2d')
const lakeDepths = underLake()
export const crossing = crossings()
export let facing = 1
// Below zero where the world has turned over and she walks along the roof.
export let upright = 1
const stance = stances()
const crossDoor = doorway(floorAt)
const view = { x: 0, y: 239, warp: -1 }
let layout, title, background, frame, spark
// Whether the zero has its last stone.
let whole = false
// Arrives with the lands.
let country
let clearVeil = false,
  activeGame,
  submerged = false
const optics = lighting(ctx, avatar, () => {
  if (activeGame && !scene.dataset?.stream) paint(activeGame, 0, null)
})
// Her own time, and that of everything around her, which may stand still.
let time = 0,
  outside = 0,
  still = 0
// Half of the moon lies in another land, and on its last evening it takes a while to rise.
const halfMoon = ({ wild }) =>
  !!wild && (!wild.on(null, 'road/home-deadair') || [...wild.company].some((one) => one.rise))
const mended = (game) => !!game.wild?.found.has('home:gold')
export function resize(game, reset = false) {
  crossing.reset()
  if (reset) idleUpdate(0, 1, false, time, false)
  layout = { ...layoutFor(scene), night: game.world.zones[game.region].night > 0.5 }
  const { W, H, phone } = layout
  scene.classList.toggle('phone', phone)
  scene.classList.toggle('night', layout.night)
  layer.width = W
  layer.height = H
  ctx.imageSmoothingEnabled = false
  sunset({ phone, pad: 0, rise: 0, stage: { width: W, height: H } }, Number(layout.night))
  background ??= landscape()
  whole = mended(game)
  title = figures(layout, whole)
  avatar.width = avatar.height = 104
  const size = ((phone ? 0.42 : 0.5) * 104 * scene.clientHeight) / H
  avatar.style.width = avatar.style.height = size + 'px'
  frame = spark = null
  view.warp = -1
}
export function paint(game, dt, event) {
  activeGame = game
  const exit = crossing.frame(game, dt, motion.matches)
  const g = exit?.scene ?? game
  layout.night = g.world.zones[g.region].night > 0.5
  scene.classList.toggle('night', layout.night)
  const { W, H, phone } = layout
  const h = g.away?.hero ?? g.hero,
    reduced = motion.matches
  time += dt
  const passed = game.wild?.stopped ? 0 : dt
  outside += passed
  const t = reduced ? 0 : outside
  const moving = Math.abs(h.vx) > 1 || !h.ground
  still = moving ? 0 : still + passed
  avatar.hidden = (!!g.room && g.room.scope !== null) || !!h.ride?.hidden
  if (g.away) {
    scene.classList.remove('at-bridge')
    ctx.clearRect(0, 0, W, H)
    shiftSky(
      0,
      t,
      h.x,
      skyFor(
        g.world.zones[g.region],
        reduced,
        ['silent', 'shore', 'basin'].includes(g.away.zone.id) ? 65 : 24,
        halfMoon(g),
      ),
    )
    if (view.warp !== g.warp || exit || clearVeil) {
      optics.clear(layout)
      clearVeil = !!exit
      view.warp = g.warp
    }
    prepareHero(g, h, dt, moving, event, t, exit)
    const area = province(g.away.zone.id)
    const pos = pack('voyage').paintFrontier(ctx, g, layout, t, reduced, pack(area)[area])
    present(h, pos, exit, t)
    return
  }
  const baseline = phone ? 248 : 239
  // Anchor a cutaway to the actual exit, even when the player has started
  // walking during the first destination frame.
  const doorScene =
    exit?.cutaway && !exit.departing && !g.room ? { ...g, hero: { ...h, x: exit.anchor.x } } : g
  const edge = crossDoor(
    doorScene,
    view,
    baseline,
    exit?.delta ?? dt,
    reduced || !!(exit && !exit.cutaway),
    exit?.cutaway ? 'leave' : event,
  )
  ctx.clearRect(0, 0, W, H)
  prepareHero(g, h, dt, moving, event, t, exit)
  let pos,
    clip = null
  if (g.room) {
    scene.classList.remove('at-bridge')
    pack('rooms').followRoom(view, g, dt, layout, reduced)
    if (edge) {
      const outside = { ...g, room: null, hero: { ...h, x: h.x + edge.dx, y: h.y + edge.dy } }
      paintOutside(
        outside,
        { x: view.x + edge.dx, y: view.y + edge.dy + baseline },
        t,
        null,
        reduced,
        false,
      )
      scene.classList.remove('at-bridge')
      clip = cutaway(ctx, layout, edge, view)
    } else {
      const sky = skyFor(g.world.zones[g.region], reduced, 0, halfMoon(g))
      shiftSky(0, t, g.room.outside - opening(W), sky)
    }
    pos = paintInside(view, g, t, reduced, true, clip)
  } else {
    if (g.land) {
      // The outdoor camera counts from the ground line. Keep that one meaning.
      view.y -= baseline
      followLand(view, g, dt, layout, reduced)
      view.y += baseline
    } else follow(view, g, dt, layout, reduced, baseline)
    pos = paintOutside(g, view, t, event, reduced, true, exit)
    if (edge) {
      const local = { x: view.x - edge.dx, y: view.y - baseline - edge.dy }
      const inside = { ...g, room: edge.room, hero: { ...h, x: h.x - edge.dx, y: h.y - edge.dy } }
      clip = cutaway(ctx, layout, edge, local)
      paintInside(local, inside, t, reduced, false, clip)
    }
  }
  if (edge) ctx.restore()
  if (pos) present(h, pos, exit, t)
}
function paintInside(view, g, t, reduced, visible, clip) {
  optics.begin()
  const pos = pack('rooms').paintInterior(ctx, view, g, layout, t)
  optics.finish(
    g,
    layout,
    Math.round(view.x),
    Math.round(view.y),
    t,
    reduced,
    visible ? pos : null,
    frame,
    clip,
  )
  return pos
}
/** The first picture layer by layer, what stands under it and where she stands in it. */
export function layers(game) {
  // The gold stone is on its way into the grass all the while.
  const gold = game.wild && pack('lands').fallen(game)
  const draw = () => paint(game, 0, null)
  const sheets = takeApart(gold ? () => gold.without(draw) : draw)
  // The lamps come on when it is down, and it shines among them.
  if (gold) draw()
  const ox = Math.round(view.x),
    oy = Math.round(view.y - (layout.phone ? 248 : 239))
  const picture = canvas(avatar.width, avatar.height)
  picture.getContext('2d').drawImage(avatar, 0, 0)
  return {
    layout,
    sheets,
    floor: (x) => floorAt(x + ox) - oy,
    girl: { x: game.hero.x - ox, y: game.hero.y - oy, picture },
    block: gold && { x: Math.round(gold.x) - ox, y: Math.round(gold.y) - oy, picture: lying(gold) },
  }
}
function lying({ x, y, paint }) {
  const picture = canvas(48, 48)
  const ctx = picture.getContext('2d')
  ctx.translate(24 - x, 32 - y)
  paint(brush(ctx), 0)
  return picture
}
// A still interior in the editor shares the room painter with play, but
// there is no travelling character to reflect or light.
export function paintRoomMap(game) {
  resize(game, true)
  const { W, H } = layout
  const camera = { x: 0, y: 0, warp: -1 }
  pack('rooms').followRoom(camera, game, 0, layout, true)
  const sky = skyFor(game.world.zones[game.region], true, 0, halfMoon(game))
  shiftSky(0, 0, game.room.outside - opening(W), sky)
  ctx.clearRect(0, 0, W, H)
  paintInside(camera, game, 0, true, false, null)
}
// The development map frame shares the outdoor painter, with a free camera.
export function paintMap(g, ox, oy, W, H, settings) {
  // A draft and the unchanged map can alternate on the same canvas. Each
  // needs its own ground cache and seams, even at the same coordinates.
  const view = mapViews.get(g.wild)
  if (view) country = view
  setTime(g.world, settings)
  g.region = regionAt(ox + W / 2)
  const night = g.world.zones[g.region].night > 0.5
  if (!layout?.map || layout.W !== W || layout.H !== H || layout.night !== night) {
    layout = { W, H, phone: false, night, map: true }
    layer.width = W
    layer.height = H
    ctx.imageSmoothingEnabled = false
    sunset({ phone: false, pad: 0, rise: 0, stage: { width: W, height: H } }, Number(night))
    background = landscape()
  }
  ctx.clearRect(0, 0, W, H)
  paintOutside(g, { x: ox, y: oy + 239 }, 1.2, null, true, false)
}

function paintOutside(g, view, t, event, reduced, visible = true, exit = null) {
  optics.begin()
  const { W, H, phone } = layout
  const h = g.hero
  const ox = Math.round(view.x),
    oy = Math.round(view.y - (phone ? 248 : 239))
  const X = (x) => Math.round(x) - ox,
    Y = (y) => Math.round(y) - oy
  const x = X(ladderX(h, reduced)),
    y = Y(h.y)
  // Where she was moved to a place that looks the same, the sky has not moved.
  const slid = g.wild?.shifted ?? 0
  const sky = skyFor(forecastAt(g.world, ox + W / 2), reduced && !layout.map, 0, halfMoon(g))
  // Inside a land there may be nothing to see of the road, or not even of the sky.
  if (g.wild) country ??= pack('lands').landView()
  const seen = g.wild ? country.past(g, { ox, oy, W, H }) : { road: true, sky: true }
  if (seen.sky) shiftSky(0, t, ox - slid - opening(W), sky)
  const offset = Math.round((opening(W) - view.x) * 1.55 + (spawnX - h.x) * 1.44)
  // Far above the bridge it stays behind like everything else down there, and in the lands below it is gone.
  const drop = Math.max(0, -oy - 120)
  const atBridge = !g.trail && !h.climbing && Math.abs(offset) < W && drop < H && oy < H
  scene.classList.toggle('at-bridge', atBridge && Math.abs(offset) < W * 0.52)
  if (title && whole !== mended(g)) title = figures(layout, (whole = !whole))
  if (atBridge && title) ctx.drawImage(title, offset, drop)
  handOver('title', ctx)
  $('#message').style.left = 50 + (offset * 100) / W + '%'
  $('#message').style.translate = '0 ' + (drop * 100) / H + 'cqh'
  // The lake stays under the bridge as the camera descends below the horizon.
  if ((oy > 0 || layout.map) && oy < 304 && ox < 345 && ox + W > 157) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(157 - ox, 239 - oy, 188, 65)
    ctx.clip()
    if (layout.map) {
      const waterY = Math.round(H * 0.72)
      ctx.drawImage($('#F canvas'), 0, waterY, W, H - waterY, 0, 239 - oy, W, 65)
    } else ctx.drawImage($('#F canvas'), 0, -oy)
    ctx.restore()
  }
  // Its country is painted before she comes where it is to be seen. A picture that stays has to have all of it.
  const near = { ox: ox - span, oy, W: W + 2 * span, H }
  const stays = !visible || !g.started
  const time = stays ? Infinity : seen.road ? patience.sight : patience.ahead
  if (seen.road || country.past(g, near).road) background.soon(ox, W, time)
  if (seen.road) {
    const behind = g.wild && (() => country.behind(ctx, g, { ox, oy, W, H }, t))
    background.paint(ctx, g, t, ox, oy, W, H, behind)
    lakeDepths(ctx, g, t, ox, oy, W, H)
  }
  handOver('ground', ctx)
  if (seen.road) {
    decorations(ctx, ox, oy, W, H, t)
    trailDoors(ctx, g, t, ox, oy, W)
    landing(ctx, ox, oy, floorAt, t)
  }
  if (g.wild) country.paint(ctx, g, { ox, oy, W, H }, t)
  const trip = exit ?? passing(h.ride)
  let flag
  for (const s of sceneryLocations(ox - 188, ox + W + 188)) {
    if (
      s.shaft ||
      X(s.x) < -188 ||
      X(s.x) > W + 188 ||
      Y(s.y) < -30 ||
      Y(s.y) > H + Math.max(s.door !== null ? 256 : 225, s.ascent + 20)
    )
      continue
    const p = { source: s, x: X(s.x), left: X(s.left), w: s.right - s.left, y: Y(s.y) }
    objects(ctx, p, g, t, !reduced, trip)
    if (s.flag) flag = { x: X(s.right - 22), y: Y(floorAt(s.right - 22, s.trail)) }
  }
  for (const camp of camps) {
    const { x, y } = camp.fire
    if (x >= ox - 100 && x <= ox + W + 100 && y >= oy - 100 && y <= oy + H + 100)
      campfire(ctx, camp, g, t, !reduced, ox, oy)
  }
  if (g.wild) country.atop(ctx, g, { ox, oy, W, H }, t)
  handOver('things', ctx)
  if ((event === 'cart' || event === 'relic') && !reduced) spark = { x: h.x, y: h.y - 25, at: time }
  const burst = spark ? { x: X(spark.x), y: Y(spark.y) } : null
  const since = spark ? time - spark.at : 0
  const sees = (u, v) => g.wild?.starry(u + ox, v + oy) ?? true
  effects(ctx, layout, flag, t, burst, since, g.restored, sees)
  if (visible) air(ctx, t, { x, y }, reduced, still)
  handOver('life', ctx)
  rejoin(ctx, 'title', 'ground', 'things', 'life')
  optics.finish(g, layout, ox, oy, t, reduced, visible ? { x, y } : null, frame)
  const buttons = () => buttonsOver(scene, layout)
  if (g.wild && visible) country.front(optics.overlay, g, { ox, oy, W, H, buttons }, t, roadAction(g))
  return { x, y }
}
function prepareHero(g, h, dt, moving, event, t, exit) {
  const walk = (moving && h.climbing?.access !== 'lift') || event === 'win' ? 1 : 0
  idleUpdate(dt, walk, event === 'win', time, false)
  const away = !!(g.away || g.room || exit)
  const trail = onOldTrails(g, h, event, t, exit)
  const image = stance(idleFrame(time), g, h, event, { dt, time, still: motion.matches, away, trail })
  if (frame !== image || submerged || h.swimming) {
    ink.clearRect(0, 0, 104, 104)
    ink.drawImage(image, 0, 0)
    frame = image
    submerged = !!h.swimming
    if (submerged && !g.away) {
      const surface = g.wild.surface(h) ?? h.y
      const depth = Math.abs(h.y - surface)
      const top = Math.max(0, Math.round(94 - depth / (layout.phone ? 0.42 : 0.5)))
      ink.save()
      ink.globalCompositeOperation = 'source-atop'
      ink.fillStyle = '#218db547'
      ink.fillRect(0, top, 104, 104 - top)
      ink.fillStyle = '#94ffe745'
      for (let y = top; y < 104; y += 14)
        ink.fillRect(42 + Math.round(20 * Math.sin(t * 2 + y)), y, 22, 2)
      ink.restore()
    }
  }
}
function present(h, pos, exit, t) {
  facing = h.dir
  upright = h.turned ? -1 : 1
  let { x, y } = pos
  if (exit) {
    const u = Math.round(x + exit.anchor.x - h.x)
    const v = Math.round(y + exit.anchor.y - h.y)
    threshold(ctx, exit, u, v)
    veil(optics.overlay, layout, exit, u, v, t)
    if (exit.departing || exit.cutaway) {
      const weight = exit.departing ? exit.reach : Math.max(0, 1 - (exit.p - 0.32) / 0.18)
      x = Math.round(x + (u - x) * weight)
      y = Math.round(y + (v - y) * weight)
    }
  }
  const { W, H } = layout
  avatar.style.left = (x / W) * 100 + '%'
  avatar.style.top = (y / H) * 100 + '%'
  // Her soles are at 94 of the 104 rows, counted from below once she is turned over.
  const soles = upright > 0 ? '-90.385%' : '-9.615%'
  avatar.style.transform = 'translate(-50%,' + soles + ') scale(' + -h.dir + ',' + upright + ')'
}
