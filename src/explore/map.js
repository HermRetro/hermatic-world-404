import { chamber, level as landing, unlocked } from './hollows/travel.js'
import { hull } from '../lands/kit/behind/marks.js'
import { brush } from '../art/brush.js'
import { ascents, crossings, districts, lake, roads, width } from './routes.js'
import { blend, palette } from './scenery/palettes.js'

// The two shafts between the old road and the highlands have fixed
// ends. Share the difference between them across the harbour and
// clouds. The pump caverns follow the footprint of the lake above.
const coast = districts.get('shore').path
const workings = districts.get('still').path
const harbour = districts.get('harbour')
const cloud = districts.get('cloud')
const canopy = ascents.find((a) => a.top.site.id === 'canopy')
const prism = ascents.find((a) => a.top.site.id === 'moonlit-heights')
const stretches = new Map()
function project(first, last, extra) {
  stretches.set(first.path, { left: first.left, right: last.right, extra })
}
project(harbour, cloud, canopy.dx - prism.dx)
for (const id of ['waterworks', 'overflow']) {
  const s = districts.get(id)
  project(s, s, lake.right - lake.left - (s.right - s.left))
}
function longitude(path, x) {
  const reach = stretches.get(path)
  if (!reach) return x
  const { left, right, extra } = reach
  return x + extra * Math.min(1, Math.max(0, (x - left) / (right - left)))
}

// Each road has its own frame. Tie them together at the climbing shafts.
const origins = new Map()
function align(path, origin) {
  if (origins.has(path)) return
  origins.set(path, origin)
  for (const { bottom, top } of ascents) {
    const dx = longitude(top.site.path, top.x) - longitude(bottom.site.path, bottom.x)
    if (bottom.site.path === path) align(top.site.path, origin - dx)
    if (top.site.path === path) align(bottom.site.path, origin + dx)
  }
}
align(lake.path, 0)
// Leave open sea between the two disconnected surface roads.
align(coast, lake.path.right + width - coast.left)
for (const path of roads) align(path, 0)
const west = Math.min(...roads.map((path) => longitude(path, path.left) + origins.get(path)))
const east = Math.max(...roads.map((path) => longitude(path, path.right) + origins.get(path)))
const cell = Math.floor((520 * width) / (east - west))
const X = (s, x) =>
  Math.round(273 + (cell * (origins.get(s.path) + longitude(s.path, x) - (west + east) / 2)) / width)
const step = 42
const level = (path) => 111 + path.row * step
// Leave enough vertical resolution to see a summit above a high plateau.
// Fourteen pixels each way keeps the routes out of the adjacent row.
const Y = (site, y = 0) =>
  level(site.path) + Math.round(3 * Math.tanh(y / 250) + Math.max(-11, Math.min(11, y / 60)))
// Rounding a position just inside the boundary must not move the pin
// into the neighbouring district.
const localX = (site, x) => Math.min(X(site, x), X(site, site.right) - 1)
const port = (s) => ({ x: localX(s.site, s.x), y: Y(s.site, s.y) })
const links = [
  ...crossings.filter(([a, b]) => a.site !== b.site),
  ...ascents.map((r) => [r.bottom, r.top]),
]
const middle = (site) => (site.left + site.right) / 2
const center = (site) => X(site, middle(site))
const span = (site) => X(site, site.right) - X(site, site.left)
const ink = '#101429',
  gold = '#ffcf86',
  paper = '#fff6d8'

export function onChart(x, y) {
  const path = roads.find(
    (r) => Math.abs(y - level(r)) < 20 && x >= X(r.sites[0], r.left) && x < X(r.sites[0], r.right),
  )
  return path?.sites.find((s) => x >= X(s, s.left) && x < X(s, s.right))
}

export function beside(site, dir) {
  const x = center(site),
    y = Y(site)
  const horizontal = dir === 'left' || dir === 'right'
  const sign = dir === 'left' || dir === 'up' ? -1 : 1
  if (!horizontal) {
    const vertical = site.stops.filter((a) => a.to.site !== site && Math.sign(Y(a.to.site) - y) === sign)
    const next =
      vertical.find((a) => a.climb) ??
      vertical.sort((a, b) => Math.abs(Y(a.to.site) - y) - Math.abs(Y(b.to.site) - y))[0]
    if (next) return next.to.site
  }
  const choices = [...districts.values()].filter((s) =>
    horizontal
      ? s.path === site.path && Math.sign(center(s) - x) === sign
      : Math.sign(Y(s) - y) === sign,
  )
  const distance = (s) => 2 * Math.abs(Y(s) - y) + Math.abs(center(s) - x)
  return choices.sort((a, b) => distance(a) - distance(b))[0] ?? site
}

// The two cave passages sit inside the same cliff. Open sea wraps around
// its foot and separates the old road from the distant eastern shore.
function atlas(b, night) {
  const { ctx, d, disk, pine, between } = b
  const { width: w, height: h } = ctx.canvas
  const horizon = 114
  for (let y = 0; y < h; y++) {
    const c =
      y < horizon
        ? blend('#0d142b', night ? '#344374' : '#894f65', (y / horizon) ** 1.55)
        : blend(night ? '#294469' : '#49547d', '#10192f', (y - horizon) / (h - horizon))
    d(c, 0, y, w)
  }
  for (let i = 0; i < 110; i++) {
    const x = between(1, w - 2),
      y = between(2, 66)
    if (i % 13 === 0) {
      d('#6a688b', x - 1, y, 3)
      d('#6a688b', x, y - 1, 1, 3)
    }
    d(i % 3 ? '#535275' : '#9f92a1', x, y)
  }
  disk(night ? '#89a2c8' : '#c89e9b', w - 48, 22, 11)
  disk('#171d37', w - 44, 18, 10)
  for (let i = 0; i < 30; i++) {
    const x = between(0, w),
      y = between(32, 76)
    d(blend('#28243e', night ? '#485486' : '#845575', y / 100), x, y, between(10, 46))
  }
  for (let x = 0; x < w; x++) {
    const ridge = 94 + Math.sin(0.053 * x) * 7 + Math.sin(0.13 * x) * 3 + Math.sin(0.029 * x) * 6
    d('#34304d', x, ridge, 1, horizon - ridge)
    if (x % 4 === 0) pine(x, 113, between(6, 14), '#222640')
  }
  for (let i = 0; i < 370; i++) {
    const y = between(horizon, h - 1)
    d(blend('#7d7596', '#223054', (y - horizon) / (h - horizon)), between(0, w), y, between(2, 10))
  }
  const start = X(coast.sites[0], coast.left)
  const end = X(coast.sites[0], coast.right)
  const edge = X(lake, lake.path.right)
  const left = X(lake, lake.path.left)
  const east = X(workings.sites[0], workings.right)
  // Keep a band of open sea between the two coasts. Sparse horizontal
  // ripples avoid suggesting a climb in this narrow strait.
  for (let i = 0; i < 9; i++)
    d(night ? '#44688f' : '#71688a', between(edge + 2, start - 9), horizon + i * 2, between(3, 7))
  for (let x = 0; x < w; x++) {
    const rise = Math.sin(x * 0.11) * 4 + Math.sin(x * 0.22) * 2
    const lip = Math.max(0, left - x, x - edge)
    const beach = Math.max(0, start - x, x - end)
    const deep = Math.max(0, x - east)
    if (lip < 7) {
      const top = 108 + lip * 1.5 + rise
      d('#191930', x, top, 1, h - top)
      d(ink, x, top + 5, 1, h - top - 5)
    } else if (x >= left && deep < 14) {
      const top = 141 + deep * 2 + rise
      d('#242642', x, top, 1, h - top)
      d(ink, x, top + 4, 1, h - top - 4)
    }
    if (beach < 5) {
      const top = 108 + beach + rise
      const bottom = 130 + Math.sin(0.052 * x) * 3 + Math.sin(x * 0.29) - beach
      d('#262540', x, top, 1, bottom - top)
      d('#1a1e39', x, top + 4, 1, bottom - top - 6)
    }
    const shelf = h - 7 - Math.sin(x * 0.078) * 4 - Math.sin(x * 0.18) * 2
    d('#131831', x, shelf, 1, h - shelf)
    if (x > left && x < edge) {
      const tooth = Math.sin(0.13 * x) ** 2 * 7 + between(0, 4)
      d('#191930', x, 116, 1, tooth)
      d('#191930', x, 169, 1, tooth * 0.55)
    }
  }

  pod(b)
  for (let i = 0; i < 75; i++) d('#323654', between(left, edge), between(123, h - 6), i % 3 ? 1 : 2)
  for (let i = 0; i < 8; i++) {
    const x = left + 5 + i * 6
    const peak = between(159, 204)
    hull(b, '#202343', [
      [x - 10, h],
      [x, peak],
      [x + 6, peak + 7],
      [x + 10, h],
    ])
    hull(b, '#2c3053', [
      [x - 10, h],
      [x, peak],
      [x + 2, peak + 7],
      [x, h],
    ])
  }
}

// The family on the ferry crossing leaves a trace on the sea chart.
function pod(b) {
  for (const [x, y, k] of [
    [394, 170, 1],
    [471, 152, 0.53],
    [488, 181, 0.43],
  ]) {
    const shape = (c, points) =>
      hull(
        b,
        c,
        points.map(([u, v]) => [x + k * u, y + k * v]),
      )
    // prettier-ignore
    shape('#17223f', [
      [-31, 0], [-28, -5], [-17, -9], [-5, -10], [8, -9], [16, -12], [16, -8],
      [28, -4], [37, -5], [45, -12], [52, -13], [49, -7], [44, -4], [52, -2], [55, 2], [47, 2],
      [37, -1], [24, 2], [8, 8], [-10, 9], [-21, 7], [-28, 4],
    ])
    // prettier-ignore
    shape('#354869', [
      [-30, 0], [-20, 5], [4, 6], [18, 3], [8, 8], [-10, 9], [-21, 7], [-28, 4],
    ])
    // prettier-ignore
    shape(ink, [
      [-6, 3], [1, 5], [13, 16], [4, 14], [-3, 9],
    ])
    b.d('#76899d', x - k * 12, y + k, 2 * k, 1)
  }
}

// Small landmarks are inked as each district is explored. The relief and
// junctions underneath them come from the actual paths.
function landmark({ d, disk, line, pine }, s, p, lit) {
  // Keep the old silhouette on its side of the district. The buildings
  // farther along the same road need space for their own cross sections.
  const at = s.buildings.length ? s.left + width : middle(s)
  const x = X(s, at)
  const y = Y(s, s.floor.surface(at))
  const a = lit ? blend(p.far, p.rim, 0.33) : '#444461'
  const b = lit ? p.mid : '#2d304e'
  const light = lit ? p.light : a
  const id = s.id
  if (['moonlit-heights', 'frost', 'glass', 'crystal-caverns', 'mines'].includes(id)) {
    for (const [dx, h] of [
      [-10, 7],
      [7, 8],
      [-1, 12],
    ]) {
      for (let i = 0; i < h; i++) {
        const w = Math.floor(i * 0.7)
        d(b, x + dx - w, y + i - h, 2 * w + 1)
        d(i < 3 ? light : a, x + dx - w, y + i - h, w + 1)
      }
    }
  } else if (id === 'deadair') {
    d(a, x, y - 14, 1, 16)
    for (const side of [-1, 1]) {
      line(b, x, y - 12, x + side * 5, y)
      d(a, x - 4, y - 10, 9)
      d(a, x - 6, y - 6, 13)
      d(a, x + side * 4, y - 15, 1, 3)
    }
    disk(light, x, y - 14, 1)
  } else if (id === 'underside') {
    // Two inverted boats with their masts hanging from the keel.
    for (const dx of [-6, 7]) {
      disk(a, x + dx, y - 12, 6, 2)
      d(b, x + dx, y - 11, 1, 10)
      for (let i = 0; i < 5; i++) d(a, x + dx + 1, y - 9 + i, 5 - i)
    }
  } else if (id === 'sleeper') {
    for (const side of [-1, 1]) {
      d(b, x + side * 10 - 1, y - 11, 3, 13)
      for (let i = 0; i < 7; i++) d(a, x + side * (10 - i), y - 11, 1, 8 - i)
    }
    d(a, x - 12, y - 12, 25)
    disk(light, x, y - 9, 2)
  } else if (id === 'coast') {
    d(a, x - 2, y - 12, 5, 13)
    d(b, x, y - 11, 3, 12)
    d(ink, x - 4, y - 9, 9)
    d(light, x - 2, y - 12, 5, 3)
    d(b, x - 3, y - 13, 7)
    line(a, x - 3, y - 13, x, y - 16)
    line(a, x, y - 16, x + 3, y - 13)
    d(a, x + 4, y - 11, 9)
  } else if (id === 'observatory') {
    // The armillary stands west of the dome.
    disk(a, x, y - 8, 6)
    disk(ink, x, y - 8, 5)
    line(a, x - 6, y - 5, x + 6, y - 11)
    disk(light, x, y - 8, 1)
    d(b, x - 1, y - 2, 3, 4)
  } else if (['clockwork', 'still', 'basin', 'waterworks', 'frames'].includes(id)) {
    disk(a, x, y - 6, 7)
    disk(ink, x, y - 6, 5)
    for (let i = -1; i <= 1; i += 2) line(a, x - 4, y - 6 - 4 * i, x + 4, y - 6 + 4 * i)
    disk(light, x, y - 6, 1)
    if (id === 'frames') for (let i = 0; i < 6; i++) d(a, x + 6 + i * 2, y - 9, 1, 4)
  } else if (['rail', 'twilight-ruins', 'edge', 'silent', 'drowned', 'undercroft'].includes(id)) {
    d(a, x - 14, y - 8, 29, 10)
    d(b, x - 15, y - 9, 31, 2)
    for (const dx of [-9, 0, 9]) {
      disk(ink, x + dx, y - 3, 3)
      d(ink, x + dx - 3, y - 3, 7, 6)
      d(b, x + dx + 4, y - 6, 1, 7)
    }
  } else if (s === lake) {
    // A sail on the broad inlet, west of the working waterfront.
    const pier = X(s, s.left + 2690)
    const tide = Y(s, s.floor.surface(s.left + 2690))
    d(b, pier - 7, tide - 2, 15, 3)
    d(light, pier - 5, tide - 1, 11)
    for (let j = 0; j < 9; j++) {
      d(a, pier - 1 - (j >> 1), tide - 12 + j, 1 + (j >> 1))
      if (j > 2) d(light, pier + 1, tide - 12 + j, j - 2)
    }
    pine(x - 7, y + 1, 12, b)
    pine(x - 3, y + 2, 8, a)
  } else if (id === 'shore' || id === 'marsh') {
    disk(a, x + 8, y - 7, 5)
    for (const dx of [-15, -11, -6, 15]) pine(x + dx, y + 1, 9 + (dx % 5), b)
    d(light, x + 4, y - 4, 7)
  } else if (['downs', 'forest'].includes(p.country) || id === 'root') {
    for (let dx = -16; dx <= 16; dx += 4)
      pine(x + dx, y + 2, 8 + 7 * Math.sin(dx * 0.37 + p.seed) ** 2, Math.abs(dx) % 8 ? a : b)
  } else if (id === 'blank') {
    for (let i = 0; i < 24; i++) {
      const fold = Math.abs(4 - (i % 8))
      const h = 6 + fold + Math.floor(i / 6)
      d(i % 8 < 4 ? a : b, x + i - 12, y - h, 1, h + 1)
      d(light, x + i - 12, y - h)
    }
  } else if (id === 'unfinished') {
    // Keep the gable on the blueprint and the beacon across its bay.
    const house = X(s, s.left + 1012)
    const tower = X(s, s.left + 3320)
    const base = Y(s, s.floor.surface(s.left + 3320))
    for (const side of [-1, 1]) {
      const end = house + 7 * side
      line(a, house, y - 14, end, y - 8)
      d(a, end, y - 8, 1, 11)
      d(light, end, y - 8)
    }
    d(b, house - 7, y - 8, 15)
    d(light, house, y - 14)
    d(a, tower - 2, base - 10, 5, 11)
    d(ink, tower - 1, base - 10, 3, 4)
    d(b, tower - 3, base - 12, 7, 2)
    d(light, tower - 1, base - 9, 3, 2)
    line(a, tower - 2, base - 9, tower - 9, base - 6)
  } else if (id === 'rainwell' || id === 'overflow') {
    d(b, x - 11, y - 13, 23, 3)
    for (const dx of [-8, -2, 4]) {
      d(a, x + dx, y - 11, 4, 13)
      d(light, x + dx, y - 11, 1, 5)
    }
  } else if (p.country === 'clouds') {
    for (const [dx, h] of [
      [-12, 4],
      [1, 8],
      [9, 5],
    ]) {
      disk(a, x + dx, y - h, 7, 4)
      d(a, x + dx - 7, y - h, 15, h)
    }
  } else {
    for (const dx of [-9, 3]) {
      disk(a, x + dx, y - 4, 7)
      d(b, x + dx - 7, y - 4, 15, 5)
      d(light, x + dx - 2, y - 7, 1, 3)
      d(light, x + dx + 1, y - 7, 1, 3)
    }
  }
}

// A cutaway is part of the road. Its upper landings follow their real
// coordinates and the same relief projection as the traveller's pin.
function cutaway({ d, disk, line }, s, house, p, lit) {
  const centre = middle(house)
  const x = X(s, centre)
  const y = Y(s, s.floor.surface(centre))
  const wall = lit ? p.mid : '#2d304e'
  const trim = lit ? blend(p.far, p.rim, 0.4) : '#444461'
  const light = lit ? p.light : trim
  if (house.id === 'lodge') {
    d(wall, x - 3, y - 6, 7, 7)
    d(trim, x + 1, y - 10, 1, 4)
    for (let i = 0; i < 4; i++) d(trim, x - 4 + i, y - 6 - i, 9 - i * 2)
    d(light, x - 2, y - 4, 1, 2)
  } else if (house.id === 'mill') {
    d(wall, x - 2, y - 10, 5, 12)
    for (const sign of [-1, 1]) {
      line(trim, x, y - 10, x + sign * 4, y - 10 - sign * 2)
      line(trim, x, y - 10, x + sign * 2, y - 10 + sign * 4)
    }
    disk(light, x, y - 10, 1)
  } else if (house.id === 'hollow') {
    d(wall, x - 3, y - 14, 7, 15)
    disk(trim, x, y - 14, 6, 3)
    disk(trim, x - 4, y - 10, 4, 2)
    disk(light, x + 2, y - 12, 1)
  } else if (house.id === 'tide') {
    d(wall, x - 4, y - 15, 9, 16)
    for (let i = 0; i < 5; i++) d(trim, x - i, y - 18 + i, i * 2 + 1)
    d(light, x - 1, y - 13, 3, 3)
    d(trim, x - 5, y - 10, 11)
  } else if (house.id === 'dome') {
    disk(trim, x, y - 7, 6)
    d(wall, x - 6, y - 7, 13, 8)
    line(ink, x - 1, y - 9, x + 4, y - 14, 3)
    line(light, x, y - 9, x + 5, y - 14, 2)
  } else if (house.id === 'cinema') {
    d(wall, x - 6, y - 12, 13, 14)
    d(trim, x - 6, y - 12, 13)
    disk(light, x, y - 9, 2)
  } else if (house.id === 'echo') {
    disk(wall, x, y - 6, 7)
    disk(trim, x, y - 8, 5)
    disk(wall, x + 1, y - 8, 4)
    disk(light, x, y - 8, 1)
  }
}

function relief({ d, line }, s, p, rim, lit, finds) {
  const branches = s.town
    ? [
        ...s.walks,
        ...s.highways.filter((w) => !w.secret || finds?.has(w.secret)),
        ...s.passages.filter((c) => finds?.has('imprint-' + c.id)).map((c) => c.bed),
        ...[...s.town.decks, ...(s.journey?.decks ?? [])].filter(
          (w) => !w.secret || finds?.has(w.secret),
        ),
      ]
    : s.walks
  const start = X(s, s.left)
  const rock = lit ? blend(p.near, p.mid, 0.55) : '#252941'
  const soil = lit ? p.mid : '#333750'
  const n = span(s)
  const length = s.right - s.left
  const contour = []
  for (let i = 0; i < n; i++) {
    const u = s.left + (i * length) / n
    const obstacle = s.obstacles.find((o) => u >= o.left && u <= o.right)
    const block = obstacle?.pieces.find((w) => w.solid && u >= w.left && u <= w.right)
    const z = Y(s, block?.top ?? s.floor.surface(u))
    const x = start + i
    const b = Math.round(4 + 2 * Math.sin(x * 0.18) + Math.sin(x * 0.47))
    const edge = Math.min(u - s.path.left, s.path.right - u)
    const depth = Math.min(b + 2, 2 + Math.floor((edge * n) / length))
    d(ink, x, z - 1, 1, depth + 2)
    d(rock, x, z + 1, 1, depth)
    d(soil, x, z + 1, 1, Math.min(2, depth))
    contour.push(z)
  }
  for (let i = 0; i < n; i++) {
    const u = s.left + (i * length) / n
    const z = contour[i]
    const x = start + i
    line(rim, x, z, x, contour[i + 1] ?? z)
    if (lit)
      for (const branch of branches)
        if (u >= branch.left && u < branch.right) d(rim, x, Y(s, branch.surface(u)))
  }
  if (lit) {
    for (const house of s.buildings) {
      for (const floor of house.floors.slice(1)) {
        const x = X(s, floor.left)
        const y = Y(s, floor.top)
        d(rim, x, y, Math.max(1, X(s, floor.right) - x))
      }
    }
    for (const a of s.stops) {
      if (a.site !== a.to.site) continue
      const { x, y } = port(a),
        to = port(a.to)
      line(rim, x, y, to.x, to.y)
    }
  }
}

// Keep an earned glint at the height of the discovery. Until the player
// has actually stood there, the landscape gives the only hint.
function glint({ d, disk }, site) {
  const x = site.left + site.reach.left + site.reach.focus
  const path = site.walks.find((w) => w.trail === site.reach.trail) ?? site.floor
  const u = localX(site, x)
  const v = Y(site, path.surface(x)) - 5
  disk(ink, u, v, 3, 4)
  d(gold, u - 2, v, 5)
  d(gold, u - 1, v - 1, 3, 3)
  d(gold, u, v - 3, 1, 7)
  d(paper, u, v)
}

// Keep long journeys in the open water and the gaps between paths. Both
// the plotted dots and the passenger use this one line in either direction.
function itinerary(a) {
  const b = a.to
  const start = port(a),
    end = port(b)
  const high = level(a.site.path)
  const low = level(b.site.path)
  if (high > low || (high === low && start.x > end.x)) return itinerary(b).reverse()
  const via = []
  if (high === low) {
    const y = high - step / 2
    via.push({ x: start.x + 16, y }, { x: end.x - 16, y })
  } else if (low - high > step) {
    // The roots descend west of the workings. The drowned ferry
    // rounds their eastern end before turning back into the well.
    const west = X(workings.sites[0], workings.left)
    const east = X(workings.sites[0], workings.right)
    const x = start.x + end.x < west + east ? west - 14 : east + 14
    const upper = high + step / 2,
      lower = low - step / 2
    via.push({ x: start.x, y: upper }, { x, y: upper }, { x, y: lower }, { x: end.x, y: lower })
  } else if (Math.abs(end.x - start.x) > cell) {
    const y = (high + low) / 2
    via.push({ x: start.x, y }, { x: end.x, y })
  }
  return [start, ...via, end]
}

function distance(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function travel(from, progress) {
  const points = itinerary(from)
  const lengths = points.slice(1).map((b, i) => distance(points[i], b))
  let t = progress * lengths.reduce((sum, n) => sum + n, 0)
  for (let i = 0; i < lengths.length; i++) {
    const n = lengths[i]
    if (t <= n && n > 0) {
      const a = points[i],
        b = points[i + 1]
      return { x: Math.round(a.x + ((b.x - a.x) * t) / n), y: Math.round(a.y + ((b.y - a.y) * t) / n) }
    }
    t -= n
  }
  return points.at(-1)
}

function connection({ line, d, disk }, a, lit) {
  const start = port(a),
    end = port(a.to)
  const { x, y } = start
  const color = lit ? gold : '#7884a4'
  if (a.climb) {
    line(ink, x - 1, y, end.x - 1, end.y, 3)
    line(color, x, y, end.x, end.y)
    const { bottom, height, lookout } = a.climb
    const f = (bottom.y - lookout.resting.top) / height
    const branchY = Math.round(y + (end.y - y) * f)
    line(color, x, branchY, X(a.site, lookout.end), branchY)
  } else {
    const path = itinerary(a)
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1],
        q = path[i]
      const n = Math.max(1, Math.round(distance(p, q) / 5))
      for (let j = 0; j < n; j++) {
        const u = p.x + ((q.x - p.x) * j) / n,
          v = p.y + ((q.y - p.y) * j) / n
        disk(ink, u, v, 1)
        d(color, u, v)
      }
    }
  }
  for (const p of [start, end]) {
    disk(ink, p.x, p.y, lit ? 3 : 2)
    disk(color, p.x, p.y, lit ? 2 : 1)
    if (lit) d(ink, p.x, p.y)
  }
}

// A single vehicle marks a connection. Platforms and local lifts
// remain part of the road's own profile.
function token({ d, disk, line }, kind, { x, y }, tint) {
  disk(ink, x, y, 6)
  if (kind === 'balloon') {
    disk(tint, x, y - 2, 3)
    d(ink, x, y - 4, 1, 5)
    d(tint, x - 1, y + 3, 3, 2)
  } else if (kind === 'ferry') {
    d(tint, x - 4, y + 2, 9)
    d(tint, x - 3, y + 3, 7)
    for (let i = 0; i < 5; i++) d(tint, x - i * 0.65, y - 4 + i, 1 + i * 0.65)
    line(tint, x + 2, y - 2, x + 3, y)
  } else if (kind === 'lift') {
    d(tint, x, y - 5, 1, 3)
    d(tint, x - 3, y - 2, 7, 6)
    d(ink, x - 2, y - 1, 5, 3)
    d(tint, x, y - 1, 1, 3)
  } else {
    if (kind === 'train') d(tint, x - 3, y - 4, 4, 4)
    d(tint, x - 4, y - 1, 9, 3)
    d(tint, x - 3, y + 3, 2)
    d(tint, x + 2, y + 3, 2)
  }
}

export function chart(ctx, g, select = g.site) {
  const b = brush(ctx)
  const { d, line, disk } = b
  atlas(b, g.night)
  const ride = g.trip?.from
  const edges = links.filter(
    ([a, z]) =>
      a.site === select ||
      z.site === select ||
      a === ride ||
      z === ride ||
      (a.climb && a.climb === g.climb),
  )
  const connected = new Set(edges.flat().map((s) => s.site))
  const places = [...districts.values()].map((s) => {
    const p = palette(s, g.night)
    const focus = s === select
    const contact = connected.has(s)
    const seen = g.seen.has(s.id)
    const lit = seen || focus || contact
    const rim = focus ? gold : contact ? paper : seen ? p.rim : '#777996'
    return { s, p, lit, rim }
  })
  for (const { s, p, lit } of places) {
    landmark(b, s, p, lit)
    for (const house of s.buildings) cutaway(b, s, house, p, lit)
  }
  for (const { s, p, lit, rim } of places) {
    relief(b, s, p, rim, lit, g.finds)
    if (s.reach?.discovery && g.finds?.has(s.id)) glint(b, s)
    if (lit)
      for (const a of s.stops) {
        if (a.to.site === s) continue
        const { x, y } = port(a)
        disk(ink, x, y, 2)
        disk(rim, x, y, 1)
      }
  }
  // A dotted journey crossing a shaft would look like a transfer.
  // Keep discovered climbs visible outside the highlighted corridor.
  const paths = edges.map(([a]) => itinerary(a))
  for (const { bottom, top } of ascents) {
    if (!g.seen.has(bottom.site.id) || !g.seen.has(top.site.id)) continue
    const { x, y } = port(bottom)
    const high = port(top).y
    const covered = paths.some(
      (path) =>
        path.some((p) => p.y >= high) &&
        path.some((p) => p.y <= y) &&
        path.some((p) => p.x <= x + 6) &&
        path.some((p) => p.x >= x - 6),
    )
    if (!covered) connection(b, bottom, false)
  }
  for (const [a] of edges) connection(b, a, true)
  for (const [a, z] of edges) {
    if (!a.climb && a !== ride && z !== ride) token(b, a.kind, travel(a, 0.5), gold)
  }
  const left = X(select, select.left),
    right = X(select, select.right) - 1
  for (const [u, dx] of [
    [left, 1],
    [right, -1],
  ])
    for (const side of [-1, 1]) {
      const v = Y(select) + side * 16
      line(gold, u, v, u + dx * 5, v)
      line(gold, u, v, u, v - side * 4)
    }
  for (const s of districts.values()) {
    for (const home of s.homes ?? []) {
      if (!home.cave || !g.finds?.has(home.cave.open)) continue
      const u = localX(s, home.hatch),
        v = Y(s, home.y) + 3
      d(ink, u - 2, v - 2, 5, 5)
      disk(g.finds.has(home.cave.mark) ? gold : paper, u, v, 1)
    }
    if (s.hidden && g.finds?.has(s.hidden.key)) {
      const goal = s.hidden.goal
      const u = localX(s, (goal.left + goal.right) / 2),
        v = Y(s, goal.top) - 3
      d(gold, u - 1, v, 3)
      d(gold, u, v - 1, 1, 3)
    }
  }
  const { x, y } = marker(g)
  line(ink, x - 1, y - 6, x - 1, y - 1, 3)
  if (ride && ride.site !== ride.to.site) {
    token(b, ride.kind, { x, y: y - 7 }, paper)
    d(paper, x, y - 2, 1, 3)
  } else {
    disk(ink, x, y - 6, 5)
    disk(paper, x, y - 6, 3)
    d(ink, x - 1, y - 7, 3, 3)
    d(paper, x, y - 4, 1, 5)
  }
}

export function marker(g) {
  if (g.hollow) {
    const r = chamber(g)
    const distance = (p) => Math.hypot(p.x - g.hero.x, landing(r, p.foot).surface(p.x) - g.hero.y)
    const known = r.doors.filter((p) => unlocked(g, p) && g.seen.has(p.site.id))
    const gate = (known.length ? known : [r.doors[0]]).reduce((a, b) =>
      distance(a) < distance(b) ? a : b,
    )
    return { x: localX(gate.site, gate.at), y: Y(gate.site, gate.outside.surface(gate.at)) }
  }
  const h = g.hero
  if (g.climb) {
    const x = X(g.site, h.x)
    const { bottom, top, height, lookout } = g.climb
    const y = h.ground === lookout ? lookout.resting.top : h.y
    const u = Math.min(1, Math.max(0, (bottom.y - y) / height))
    const a = Y(bottom.site, bottom.y),
      z = Y(top.site, top.y)
    return { x, y: Math.round(a + (z - a) * u) }
  }
  if (g.trip?.progress > 0 && g.trip.from.site !== g.trip.from.to.site)
    return travel(g.trip.from, g.trip.progress)
  return { x: localX(g.site, h.x), y: Y(g.site, h.y) }
}
