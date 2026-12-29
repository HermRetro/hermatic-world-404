import { surroundings } from './living/index.js'
import { interiors, iris } from './hollows/view.js'
import { farWall, reservoir } from './hollows/travel.js'
import { wilds } from './wilds/view.js'
import { current, insideWater } from './wilds/under.js'
import { doorway as walkThrough } from '../lands/kit/her/doorway.js'
import { crossings } from '../scene/crossing.js'
import { threshold } from '../scene/threshold.js'
import { cutaway } from '@hermretro/hermatic-engine/physics/doorway'
import { ledger } from './life/journal.js'
import { pastimes } from './life/pastimes.js'
import { inside } from './life/houses.js'
import { speech } from './life/dialogue.js'
import { street, streetLife } from './life/street.js'
import { traces } from './adventure/pocket.js'
import { afloat } from './adventure/grounds.js'
import { adventure, pockets } from './adventure/view.js'
import { postcard } from './inside/postcard.js'
import { facades } from './inside/view.js'
import { lakeside } from './lakeside.js'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { follower, gaze } from './tracking.js'
import { brush } from '../art/brush.js'
import { figure, picture } from '../character/figure.js'
import { idleFrame, idleUpdate } from '../character/girl.js'
import { landing, leaping, running } from '../character/movement.js'
import { hanging, laddering, pull } from '../character/climbing.js'
import { title } from '../scene/title.js'
import { handOver, takeApart } from '../scene/sheets.js'
import { smooth } from '../lands/kit/behind/marks.js'
import { districtAt } from './routes.js'
import { passage, wake } from './voyage.js'
import { course } from './course.js'
import { clouds } from './scenery/vistas.js'
import { palette } from './scenery/palettes.js'
import { crossingSky } from './scenery/sky.js'
import { giant } from './scenery/giant.js'
import { scenery } from './scenery/index.js'
import { impressions } from './scenery/impressions.js'
import { sidings } from './scenery/railway.js'
import { terrain } from './terrain.js'
import { mechanisms } from './climbs.js'
import { platforms, suspension, vehicle } from './transport.js'
import { vertical } from './scenery/vertical.js'
import { onCeiling } from './walk.js'

const { sin, round } = Math
const entries = new Map()
function doorPose(exit) {
  const key = exit.pace + '-' + round(exit.progress * 27) + '-' + exit.departing
  if (!entries.has(key)) entries.set(key, picture(figure(walkThrough(exit))))
  return entries.get(key)
}
const poses = new Map()
function drawn(pose) {
  if (!poses.has(pose)) poses.set(pose, picture(figure(pose)))
  return poses.get(pose)
}
// The near side of a cart covers the traveller's boots. Clip only the
// seated sprites so the desktop overlay and native player agree.
const seated = new WeakMap()
function passenger(pic) {
  if (!seated.has(pic)) {
    const crop = canvas(pic.width, pic.height)
    const ctx = crop.getContext('2d')
    // The seat is raised above the axle. Keep her chin above the lip.
    ctx.drawImage(pic, 0, -16)
    ctx.clearRect(0, 54, pic.width, pic.height - 54)
    seated.set(pic, crop)
  }
  return seated.get(pic)
}

const climb = Array.from({ length: 24 }, (_, n) => laddering(n / 24))
const suspended = [-1, 0, 1].map(hanging)

// A tucked half-turn at the waterline. Rasterise in the portrait grid so
// the native player and desktop overlay share exactly the same pixels.
const roll = []
function turnover(fraction) {
  const index = round(fraction * 16)
  if (!roll[index]) {
    const source = figure(leaping(0, 0))
    const cells = new Uint8Array(source.length)
    const side = Math.sqrt(source.length)
    const middle = (side - 1) / 2
    const c = Math.cos((Math.PI * index) / 16),
      s = sin((Math.PI * index) / 16)
    for (let i = 0; i < source.length; i++) {
      const x = (i % side) - middle,
        y = Math.floor(i / side) - middle
      const u = round(middle + x * c + y * s),
        v = round(middle + y * c - x * s)
      if (u >= 0 && u < side && v >= 0 && v < side) cells[i] = source[v * side + u]
    }
    roll[index] = picture(cells)
  }
  return roll[index]
}

function orientation(g) {
  const from = g.trip?.from
  if (!from?.ground.inverted && !from?.to.ground.inverted) return onCeiling(g) ? 1 : 0
  const u = g.trip.progress
  const phase = g.reduced ? Number(u >= 0.5) : smooth((u - 0.21) / 0.58)
  return from.ground.inverted ? 1 - phase : phase
}

function traveller(g, dt) {
  const h = g.hero
  const moving = Math.abs(h.vx) > 1 || (g.trip && g.trip.age < g.trip.approach)
  idleUpdate(dt, moving || !h.ground || g.trip, false, g.time, false)
  if (g.flying || g.swing) return drawn(suspended[1])
  if (g.shaft) return idleFrame(g.reduced ? 0 : g.time)
  if (reservoir(g) || insideWater(g) || afloat(g))
    return drawn(climb[g.reduced ? 5 : Math.floor(g.time * 20) % 24])
  if (g.cable) return drawn(suspended[1 + (g.reduced ? 0 : round(sin(g.time * 7)))])
  const ride = g.trip?.from.kind
  if (g.activity?.kind === 'haul' || (ride === 'cart' && g.trip.progress > 0))
    return passenger(idleFrame(g.time))
  if (ride === 'wind' && g.trip.progress > 0)
    return drawn(leaping(g.trip.from.y > g.trip.from.to.y ? -84 : 84, Math.floor(g.time * 8)))
  if ((ride === 'ladder' || ride === 'vine' || ride === 'chain') && g.trip.progress > 0)
    return drawn(climb[((round((h.y / pull) * 24) % 24) + 24) % 24])
  if (!h.ground) return drawn(leaping(onCeiling(g) ? -h.vy : h.vy, Math.floor(g.time * 9)))
  if (h.landing > 0) return drawn(landing)
  if (moving) return drawn(running(Math.floor(g.stride / 14)))
  return idleFrame(g.reduced ? 0 : g.time)
}

export function landscape(ctx, layout, ground = terrain()) {
  const { W, H } = layout
  const back = scenery(W, H)
  const wader = giant()
  const focus = round(H * 0.7)
  const camera = { x: 0, y: 0, warp: -1 }
  const track = follower(34)
  const boom = follower(10.8)
  const crossing = passage(W, H)
  const column = vertical()
  const day = title({ ...layout, night: false }, true)
  const night = title({ ...layout, night: true }, true)
  ctx.imageSmoothingEnabled = false

  // Use the part of a ride where neither dock is visible to prepare
  // the destination a strip at a time. A stop by a district boundary
  // needs the neighbouring stretch of road at the same time.
  let arrival
  function prepare(stop, night) {
    ground.prepare(stop, night, W / 2 + 120)
    if (arrival?.stop !== stop || arrival.night !== night)
      arrival = { stop, night, work: back.prepare(stop, night) }
    if (arrival.work?.next().done) arrival.work = null
  }

  // The last stretch of a pier and the crossing share one camera.
  // Keep the complete inland side, including a distant slope or
  // winch on a panoramic display. Nothing can block the channel ahead.
  function wharf(g, stop, ox, oy, t, aboard, opening = false) {
    const { site, x, exit } = stop
    const path = site.path
    const edge = x - ox
    // The first stretch of open water at the lake is still under the
    // lodge headland. Keep that rock overhead as the boat leaves.
    const channel = site.id === 'sunset-lake' ? edge - 184 : edge
    if (exit > 0 ? channel <= 0 : channel >= W) return
    sidings(ctx, path, ox, oy, W, g.night, stop, false)
    ground.paint(ctx, path, ox, oy, W, g.night, t, { aboard: stop })
    facades(ctx, { ...g, site }, ox, oy, W, true)
    mechanisms(ctx, { ...g, site, trail: stop.ground.trail }, ox, oy, W, t)
    if (opening) {
      ctx.clearRect(channel, 0, exit * W, H)
      handOver('ground', ctx)
    }
    platforms(ctx, path, ox, oy, W, t, g.night, stop)
    if (opening) ctx.clearRect(channel, 0, exit * W, H)
    else crossing.channel(ctx, channel, exit)
    if (!aboard) {
      // The Spring shares its landing with a deep winch. Keep the
      // hatch and car visible while the ferry is still in frame.
      wilds(ctx, g, ox, oy, W, H, t, stop.ground)
      ctx.save()
      ctx.translate(edge, round(stop.y) - oy)
      vehicle(brush(ctx), 'ferry', palette(site, g.night), t)
      ctx.restore()
    }
  }

  function ride(g, u, t) {
    const { from, age, approach } = g.trip
    const { kind } = from
    const route = course(from, u, W, H)
    const { stop, along, dx, dy, side, height } = route
    const flight = kind === 'balloon'
    const ferry = kind === 'ferry'
    const lift = kind === 'lift'
    // Ease out of the actual boarding camera, including a running start.
    // On arrival the deck ends at precisely the ordinary walking focus.
    const align = camera.warp === g.warp ? 1 - smooth((age - approach) / 0.65) : 0
    const driftX = (camera.x - from.x) * align
    const driftY = (camera.y - from.y) * align
    const x = Math.ceil(W / 2) - round(driftX)
    const tide = smooth(along / 142)
    const bob = flight ? (35 + 2 * sin(t * 0.78)) * height : ferry ? sin(t * 1.65) * 1.7 * tide : 0
    const deck = focus - round(driftY)
    const y = deck - round(bob)
    const ox = round(stop.x) - x - dx
    const oy = round(stop.y) - deck - dy
    const p = crossingSky(from, g.night, u, driftX)
    if (ferry) {
      crossing.draw(ctx, x, deck, p, route, t, g.trip)
      if (along < W / 2 + (stop.site.id === 'sunset-lake' ? 188 : 54)) wharf(g, stop, ox, oy, t, true)
      else prepare(from.to, g.night)
      wake(ctx, x, y, p, t, tide, from.exit)
    } else if (flight || route.extent < (lift ? H : W)) {
      const path = stop.site.path
      const eye = stop.x - dx + driftX
      const level = stop.y + driftY - (flight ? 0 : dy)
      back(ctx, path, eye, level, t, g.night, false, { light: p, distance: height ?? 0 })
      if (flight) clouds(ctx, W, H, p, route.u, t, height, from.vista)
      if (!flight || height < 1) {
        column(ctx, path, ox, oy, W, g.night, t)
        crossing.inlets(ctx, path, ox, oy, g.night, t)
        const track = flight || lift ? null : crossing.tracks(x, deck, p, route)
        sidings(ctx, path, ox, oy, W, g.night, stop, false)
        lakeside(ctx, { ...g, site: stop.site }, ox, oy, W)
        facades(ctx, { ...g, site: stop.site }, ox, oy, W)
        ground.paint(ctx, path, ox, oy, W, g.night, t, { aboard: stop, track })
        facades(ctx, { ...g, site: stop.site }, ox, oy, W, true)
        mechanisms(ctx, { ...g, site: stop.site, trail: stop.ground.trail ?? '' }, ox, oy, W, t)
        platforms(ctx, path, ox, oy, W, t, g.night, stop)
      } else prepare(from.to, g.night)
    } else prepare(from.to, g.night)
    if (!flight && !ferry) crossing.draw(ctx, x, deck, p, route, t)
    ctx.save()
    ctx.translate(x, y)
    const b = brush(ctx)
    if (lift) suspension(b, 0, p, side < 0 ? Math.min(y, along) : y)
    vehicle(b, kind, p, t, route.at)
    ctx.restore()
    return { x, y }
  }

  const doors = crossings()
  function world(g, dt, opening, exit = null) {
    const h = g.hero
    const t = g.reduced ? 0 : g.time
    const trip = g.trip
    if (trip?.progress > 0 && trip.from.site !== trip.from.to.site && !g.reduced)
      return ride(g, trip.progress, t)
    arrival = null
    // Reduced motion follows the feet horizontally without drift. Keep
    // the vertical follow continuous: snapping to each new floor shifts
    // an entire ledge's height in one frame.
    const snap = camera.warp !== g.warp && !exit?.cutaway
    camera.warp = g.warp
    // Translate the camera with the traveller when switching coordinate
    // systems at a bridge. Crossing a lip never resets the follow spring.
    const r = g.climb
    if (!snap && r && camera.path === r.top.site.path) {
      track.translate(-r.dx)
      boom.translate(-r.dy)
    }
    if (!snap && camera.climb && g.site.path === camera.climb.top.site.path) {
      track.translate(camera.climb.dx)
      boom.translate(camera.climb.dy)
    }
    // Keep the last few pixels of the follow spring in the same frame as
    // the climb. A fall or a jump can land before the camera does.
    if (snap || r) camera.exit = null
    else if (camera.climb) camera.exit = camera.climb
    camera.path = g.site.path
    camera.climb = r
    const turn = orientation(g)
    const framing = round((focus * 2 - H) * turn)
    // The title and first step share one viewpoint. Following position
    // keeps a release or a change of direction from tugging the view back.
    const cave = g.room?.lower
    const room = g.room?.place
    let center = h.x
    let aim = gaze(g)
    const vault = current(g)
    if (vault) {
      // Keep the street centred until it slips overhead. A shaft at
      // either end opens the frame toward the next playable ledge.
      const mouth = g.shaft && vault.mouths[g.shaft.index]
      const margin = Math.min(W * 0.36, (vault.right - vault.left) / 2)
      const interior = Math.max(vault.left + margin, Math.min(vault.right - margin, h.x))
      const depth = mouth ? (h.y - mouth.y) / (vault.bed.surface(mouth.x) - mouth.y) : 1
      center += (interior - h.x) * smooth((depth - 0.28) / 0.72)
    }
    if (g.hollow) {
      // Spend the view on the next landing, not the void past a wall.
      const end = farWall(g)
      const margin = Math.min(end / 2, W * 0.38)
      center = Math.max(margin, Math.min(end - margin, h.x))
    }
    // Let the starting road enter the frame as the last catwalk turns back.
    if (g.hollow === 'sign' && g.finds.has('lit-zero'))
      aim +=
        65 *
        smooth(Math.min(1, Math.max(0, (573 - h.x) / 277))) *
        smooth(Math.min(1, Math.max(0, (88 - h.y) / 105)))
    // Keep both ends of the room in view when possible. Follow the
    // threshold until the door has finished opening at street scale.
    if (room && !exit) {
      const { left, right } = cave ?? room
      const margin = Math.min(W * 0.43, (right - left) / 2)
      const target = Math.max(left + margin, Math.min(right - margin, h.x))
      if (cave) {
        const depth = h.y - room.y
        const approach = smooth(Math.max(0, Math.min(1, depth / 160)))
        const lip = Math.min(W * 0.43, (room.right - room.left) / 2)
        const edge = Math.max(room.left + lip, Math.min(room.right - lip, h.x))
        center = edge + (target - edge) * approach
      } else {
        center = target
        const ceiling = room.ceiling
        const spare = H - (room.y - ceiling)
        aim =
          spare > 52
            ? ceiling + focus - round(spare * 0.5)
            : Math.max(ceiling + focus - 12, Math.min(aim, room.y - H + focus + 38))
      }
    }
    camera.x = track.follow(center, dt, snap || g.reduced)
    // In a low vault keep the floor and the next landing in view.
    const low = cave
      ? Math.max(0, Math.min(82, (h.y - g.room.place.y) * 0.9, (cave.bed.surface(h.x) - h.y) * 0.53))
      : 0
    camera.y = boom.follow(aim + low, dt, snap)
    let path = g.site.path,
      moving = null
    let x = camera.x,
      y = camera.y + framing,
      anchor = focus
    if (camera.exit) {
      const { top, bottom } = camera.exit
      const upper = g.site.path === top.site.path
      const offset = upper ? y - top.y : bottom.y - y
      if (offset < 0.5 || Math.abs(h.x - (upper ? top : bottom).x) > 145) camera.exit = null
    }
    const ascent = r ?? camera.exit
    if (ascent) {
      const { top, bottom, height } = ascent
      const above = !r && path === top.site.path
      const altitude = above ? height - (y - top.y) : bottom.y - y
      const driftX = x - (above ? top : bottom).x
      const offset = Math.max(0, Math.min(altitude, height - altitude))
      const distance = smooth(offset / 475)
      const inset = H * 0.15 * smooth(offset / 390)
      anchor -= inset
      if (r && altitude > height / 2) {
        path = top.site.path
        x += ascent.dx
        y += ascent.dy
      }
      const light = crossingSky(bottom, g.night, altitude / height, driftX)
      moving = { distance, light, ascent, altitude, inset, driftX }
    }
    const ox = round(x - W / 2),
      oy = round(y - anchor)
    const where = { x: round(h.x) - ox, y: round(h.y) - oy, turn }
    if (g.hollow) {
      interiors(ctx, g, ox, oy, W, H, t)
      if (opening)
        for (const layer of ['sky', 'far', 'near', 'water', 'title', 'ground', 'things', 'life'])
          handOver(layer, ctx)
      return where
    }
    if (g.room && !exit) {
      inside(ctx, g, g.room.place, ox, oy, W, H, t)
      ctx.save()
      ctx.translate(-ox, -oy)
      traces(brush(ctx), g, t)
      ctx.restore()
      if (opening) handOver('ground', ctx)
      return where
    }
    if (g.under && !g.shaft && !opening) {
      wilds(ctx, g, ox, oy, W, H, t)
      return where
    }
    const pier = g.site.stops.find(
      (s) =>
        s.kind === 'ferry' && g.trail === s.ground.trail && Math.abs(x - s.x) <= 405 && s.y - oy < 260,
    )
    if (pier) {
      const route = course(pier, 0, W, H)
      const at = Math.ceil(W / 2) + ox - pier.x
      crossing.draw(
        ctx,
        Math.ceil(W / 2) - at,
        round(pier.y) - oy,
        crossingSky(pier, g.night, 0),
        route,
        t,
      )
      // The hidden entrance can reopen on a saved pier. The water
      // already contains the sky and its reflected islands.
      if (opening) for (const layer of ['sky', 'far', 'near', 'water', 'title']) handOver(layer, ctx)
      wharf(g, pier, ox, oy, t, false, opening)
      handOver('things', ctx)
      handOver('life', ctx)
      return { x: round(h.x) - ox, y: round(h.y) - oy, turn }
    }
    back(
      ctx,
      path,
      x,
      y,
      t,
      g.night,
      opening,
      moving,
      g.reduced ? null : g.landing,
      g.reduced || trip || r ? null : h,
      g.finds,
      g.reduced ? null : g.foundAt,
    )
    if (!g.started) ctx.drawImage(g.night ? night : day, 0, 0)
    handOver('title', ctx)
    column(ctx, path, x - W / 2, y - anchor, W, g.night, t, r, g.reduced ? null : g.landing)
    const onRoad = !r || moving.distance < 1
    // An ascent is simulated in the lower road's coordinates until the
    // last landing. Paint only the buildings on the road in view.
    const shown = r && path === r.top.site.path ? { ...g, site: r.top.site } : g
    if (onRoad) impressions(ctx, shown, ox, oy, W)
    if (onRoad) {
      crossing.inlets(ctx, path, ox, oy, g.night, t)
      wader(ctx, shown, ox, oy, t)
      // Pilings on the far bank pass behind the shops, including the glasshouses.
      sidings(ctx, path, ox, oy, W, g.night, null, false)
      surroundings('back', ctx, shown, ox, oy, W, t)
      lakeside(ctx, shown, ox, oy, W)
      facades(ctx, shown, ox, oy, W)
      street(ctx, shown, ox, oy, W, t)
      ground.paint(ctx, path, ox, oy, W, g.night, t, {
        touch: g.reduced ? null : g.landing,
        finds: g.finds,
      })
      facades(ctx, shown, ox, oy, W, true)
      adventure(ctx, shown, ox, oy, W, t)
      surroundings('draw', ctx, shown, ox, oy, W, t)
      // The ray, breath and bell wave must be visible over the rooms
      // cut into solid ground, just as they are over the open road.
      if (!shown.trip && !shown.cable && !shown.climb) {
        ctx.save()
        ctx.translate(-ox, -oy)
        traces(brush(ctx), shown, t)
        ctx.restore()
      }
    } else ground.prepare(moving.altitude > r.height / 2 ? r.top : r.bottom, g.night)
    if (onRoad) mechanisms(ctx, shown, ox, oy, W, t)
    handOver('ground', ctx)
    if (onRoad) platforms(ctx, path, ox, oy, W, t, g.night)
    if (onRoad) streetLife(ctx, shown, ox, oy, W, t)
    if (onRoad && !r) wilds(ctx, shown, ox, oy, W, H, t)
    handOver('things', ctx)
    if (exit?.cutaway) {
      const room = g.room ?? exit.scene.room
      const a = exit.anchor
      const p =
        room?.place ?? g.site.homes?.find((p) => p.doors.some((q) => q.x === a.x && q.floor.y === a.y))
      if (p) {
        const gate = p.doors.find((q) => q.x === a.x)
        const u = Math.min(1, Math.max(0, (exit.p - 0.32) / 0.43))
        const k = u * u * (3 - 2 * u)
        const amount = g.room ? k : 1 - k
        if (amount > 0) {
          cutaway(ctx, layout, { gate, amount }, { x: ox, y: oy })
          inside(ctx, g.room ? g : { ...g, room }, p, ox, oy, W, H, t)
          ctx.restore()
        }
        threshold(ctx, exit, a.x - ox, round(a.y) - oy)
      }
    }
    handOver('life', ctx)
    return {
      x: round(h.x) - round(camera.x - W / 2),
      y: round(h.y) - round(camera.y - anchor) - framing,
      turn,
    }
  }

  let journal
  function paint(g, dt, avatar = null) {
    const exit = doors.frame(g, dt, g.reduced)
    // Time stops while reading. Let a moving camera settle before reusing
    // the backdrop, and always composite a turned page onto clean scenery.
    const reading = g.page != null && !exit && !camera.exit
    if (!reading) journal = null
    const cached =
      journal?.game === g &&
      journal.time === g.time &&
      journal.night === g.night &&
      journal.warp === g.warp &&
      journal.reduced === g.reduced
    if (cached && avatar && journal.page === g.page) return
    const pos = cached ? null : world(g, dt, false, exit)
    if (g.page != null) {
      if (cached) {
        ctx.clearRect(0, 0, W, H)
        ctx.drawImage(journal.image, 0, 0)
      } else if (reading && track.settled() && boom.settled()) {
        const image = canvas(W, H)
        image.getContext('2d').drawImage(ctx.canvas, 0, 0)
        journal = { game: g, time: g.time, night: g.night, reduced: g.reduced, warp: g.warp, image }
      } else journal = null
      if (journal) journal.page = g.page
      ledger(ctx, g, W, H)
      if (avatar) avatar(traveller(g, 0), { x: -100, y: -100, turn: 0 }, g.hero.dir)
      return
    }
    if (g.reading) {
      ctx.fillStyle = '#0a0c24c9'
      ctx.fillRect(0, 0, W, H)
      postcard(ctx, W, H)
      if (avatar) avatar(traveller(g, dt), { x: -100, y: -100, turn: 0 }, g.hero.dir)
      return
    }
    pastimes(ctx, g, pos, W, H)
    pockets(ctx, g, H)
    const rolling = pos.turn > 0 && pos.turn < 1
    const pic = exit ? doorPose(exit) : rolling ? turnover(pos.turn) : traveller(g, dt)
    speech(ctx, g, pos, W, H)
    if (rolling) pos.y += round(42 * pos.turn)
    const turned = g.trip && !!g.trip.from.ground.inverted !== (pos.turn === 1)
    const dir = turned ? -g.hero.dir : g.hero.dir
    if (avatar) avatar(pic, pos, dir)
    else {
      ctx.save()
      ctx.translate(pos.x, pos.y)
      ctx.scale(-dir, pos.turn === 1 ? -1 : 1)
      ctx.drawImage(pic, -26, -47, 52, 52)
      ctx.restore()
    }
    iris(ctx, g, pos, W, H)
  }

  function pictureOf(g, avatar) {
    let loc = { x: 0, y: 0 }
    const sheets = takeApart(() => {
      loc = world(g, 0, true)
    })
    const pic = traveller(g, 0)
    avatar(pic, loc, g.hero.dir)
    const ox = round(camera.x - W / 2),
      oy = round(camera.y - focus)
    return {
      sheets,
      layout,
      block: null,
      girl: { ...loc, picture: pic },
      floor:
        g.climb || g.trail
          ? () => loc.y
          : (x) => districtAt(g.site.path, x + ox).floor.surface(x + ox) - oy,
    }
  }
  return { paint, pictureOf }
}
