import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as routes from '../../src/explore/routes.js'
import * as traversal from '../../src/explore/traversal.js'
import { wander, step, saveWalk, returnToPath } from '../../src/explore/walk.js'
import { carrier, platformAt } from '../../src/explore/journeys/motion.js'
import { shoal } from '../../src/explore/journeys/river.js'
import { returnLight } from '../../src/explore/journeys/inverted.js'
import { walkInputs } from '../../tools/walk-world.mjs'
import { checkpoint, restore } from '../../tools/atlas/walk-state.mjs'

const { districts } = routes
function start(site, x, w = site.floor, finds = []) {
  let data = JSON.stringify({ id: site.id, x: x - site.left, trail: w.trail, foot: w.id, finds })
  return wander({
    getItem: () => data,
    setItem: (_, value) => {
      data = value
    },
  })
}
function wait(g, n, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
function land(g, target, to) {
  const h = g.hero
  const from = h.ground
  for (let i = 0; i < 220; i++) {
    const dx = to - h.x
    step(g, { jump: i === 0, held: true, left: dx < -4, right: dx > 4 })
    if (h.ground) break
  }
  const where = (from.trail ?? from.id) + ' to ' + target.trail
  assert.equal(h.ground?.trail, target.trail, where)
  assert.equal(h.ground.id, target.id, where)
  wait(g, 16)
}
function checkSave(g) {
  saveWalk(g)
  for (const copy of [
    wander(g.storage),
    restore(routes, JSON.parse(JSON.stringify(checkpoint(routes, g, {}))), traversal),
  ]) {
    assert.equal(copy.hero.ground.id, g.hero.ground.id)
    assert.equal(copy.hero.ground.trail, g.hero.ground.trail)
    assert.ok(Math.abs(copy.hero.y - g.hero.y) < 0.001)
    assert.deepEqual(copy.finds, g.finds)
  }
}

// Route order includes the return trip and every junction in the city.
// Start on the ordinary road, with all secret spans still closed.
// prettier-ignore
const courses=[
 ['blank',245,'Ink Blot','Hatching','Lit Paper','Quick Sketch','Paper Wind','Rabbit Ears','Long Shadow'],
 ['frames',290,'Torn Print','Car Seven','Splice','Station Before','Negative','Station After','Return Print'],
 ['rail',466,'Shunting Engine','Signal Gantry','Turntable','Overhead Return','All Clear','Sidetrack','Buffer'],
 ['frost',655,'Moraine','Wind Crust','Switchback','Goat Track','Blue Run','Snow Eddy','Cloud Shelf','Snow Blind','White Silence','First Descent','Needle','Second Descent'],
 ['thumbnail',313,'Picture Rail','Inside Edge','Magnifier','Little Houses','Weathercock','Top of the Frame','Outside Edge'],
 ['canopy',143,'Seed Boat','Nurse Tree','Honeycomb','Inner Ring','Wing Seed','Crown Steps','Split Twig','The Long Nest','High Hives','Bee Line','Lower Comb','Bark Window','Heartwood'],
 ['harbour',454,'Ballast','Bowsprit','Foremast','Double Reef','Crow’s Nest','Slack Halyard','Capstan'],
 ['unfinished',350,'Wet Ink','The Author’s Crossing','Far Margin','Finis','Postscript'],
 ['marsh',223,'The Creel','Cut Loose','Empty Nets','Bittern Post','Stilt House','The Reed Curtain','Fish Ladder','Reef Knot'],
 ['crystal-caverns',543,'First Note','Fifth','Octave','Singing Gallery','Harmonic','Standing Wave'],
 ['waterworks',545,'Pressure Tank','Header Pipe','Water Hammer','Bypass','Waste Weir'],
 ['mines',567,'Ore Skip','West Brake','Cage Tender','Bucket Chain','Roof Bolt','Blind Seam','Cable Drum','The Old Incline'],
 ['root',149,'Sapling','Violet Gill','Toadstool','Mycelium','Bonnets','Spore Print','Ring of Ink','Cup'],
 ['drowned',582,'Sunken Belfry','Rain Tiles','Gutter','The Dry Bell','Flood Mark','Breakwater','Tide Gauge','Stoop'],
 ['amber',263,'First Cut','Sheaf Elevator','Chaff House','Vane','Grindstone','Flour Run','Straw Bale','Barley Stoop'],
 ['glass',517,'Sun Catcher','Refraction','Light Well','Second Sun','Parhelion','Afterimage'],
 ['silent',300,'Tenement Stoops','The Arcade','Marquee','Window Washers','The Conservatory','Open Window','Pigeon Loft'],
 ['silent',300,'Tenement Stoops','The Arcade','Marquee','Window Washers','Radio Row','Gargoyle','Clockless Tower','Laundry Day','The Viaduct','Late Editions','Back Stoop'],
 ['silent',3064,'Parcel Belt','The Sorting Loft'],
 ['deadair',265,'Ground Wire','Test Tone','Coil','Short Wave','Listening Dish','Lost Broadcast','The Weather Balloon'],
 ['sleeper',1508,'Left Luggage','Dining Car','Pillow Express','Upper Berth','Reading Lamp','Night Light','Dreaming Spires'],
 ['cloud',263,'Wind Kite','Vapour Trail','Thunderhead','Weather Vane','The Eye','Silver Lining','Rain Shadow'],
 ['moonlit-heights',1400,'Snowshoe','Hare Tracks','Waxing Moon','Lunar Ridge','Moonstone','Moonbow','Dark Side'],
 ['observatory',258,'Lens Polisher','Tripod','Equatorial Mount','Orrery','Eyepiece','Red Shift','Blue Shift','North Star'],
 ['edge',602,'Survey Peg','Fraying Road','Dead Pixel','End of File','Carry Bit','Negative Space','Continuation'],
 ['samehill',533,'Yesterday','West Shadow'],
 ['samehill',1384,'Tomorrow','East Shadow'],
 ['whispering-pines',613,'Sap Cut','Twisted Bough','Red Squirrel','Sycamore','The Lookout','First Smoke','Fire Watch'],
 ['sunset-lake',283,'East Jetty','The Tender','Boat House','Main Topsail','Topgallant','High Tide'],
 ['twilight-ruins',815,'Choir Stall','Chancel','Fallen Vault','Rose Window','Clerestory','Resonance','Evening Hymn'],
 ['burrows',911,'Nut Store','Puffball','Moss Bed','Seed Pocket','Granary','Catkins','Nursery'],
 ['undercroft',328,'Stone Basin','Ash Pan','Smoke Shelf','Flue','Incense','Votive Loft','Night Vigil','Saints’ Row'],
 ['clockwork',480,'Winding Key','Long Pendulum','Minute Hand','High Noon','One O’Clock','Quarter Past','Half Past'],
 ['still',688,'Exposure','Fixer','Silver Bath','Contact Sheet','Flashbulb','Family Portrait'],
 ['overflow',1006,'Float Valve','Air Lock','Siphon','Blowhole','Steam Chest','Back Pressure','Condensation'],
 ['underside',944,'Right Side Up','Inverted Sill','Falling Up','Hanging Square','Reflected Street','Inside Out'],
 ['seam',915,'Pin Cushion','Eyelet','Flying Shuttle','Selvedge','Backstitch','Hem'],
 ['rainwell',552,'Reverse Rain','Tufa Shelf','Dripstone','Rain Catcher','The Deluge','Walking Rain'],
 ['shore',330,'Salt Flats','Island Turtle','Conch','Mother of Pearl','Breaker'],
 ['coast',1458,'Keel','Anchor Chain','Gun Deck','Figurehead','Storm Petrel','Beacon Room','Sea Light','Safe Passage'],
 ['ember',1118,'Fire Ring','Phoenix Leaf','Green Shoot','New Bark','Fire Cone','Second Spring','First Leaves'],
 ['basin',702,'Crater Lake','Impact Glass','Falling Star','Perihelion','Comet Tail','Aphelion'],
]
const aim = (w, x) => Math.min(w.right - 14, Math.max(w.left + 14, x))
function jumpTo(g, target) {
  const foot = g.hero.ground
  if (foot !== g.site.floor) walkInputs(g, aim(foot, (target.left + target.right) / 2))
  assert.ok(g.hero.ground === foot, foot.trail)
  land(g, target, aim(target, g.hero.x))
}

for (const [id, x, ...course] of courses) {
  const s = districts.get(id)
  const j = s.journey
  test(s.name + ' • road to ' + course.at(-1) + ' in both motion modes', () => {
    for (const reduced of [false, true]) {
      const g = start(s, j.left + x)
      g.reduced = reduced
      for (const name of course) {
        const ride = j.rides.find((q) => q.name === name)
        const target = ride ? carrier(ride, 0) : j.decks.find((w) => w.trail === name)
        if (target.secret === 'ink-bridge') wait(g, 545)
        if (target.secret && target.secret === j.device?.key && !g.finds.has(target.secret)) {
          assert.ok(g.hero.ground === j.device.ground)
          walkInputs(g, j.device.x)
          step(g, { use: true })
          checkSave(g)
        }
        if (target.secret) assert.ok(g.finds.has(target.secret), target.trail)
        jumpTo(g, target)
        checkSave(g)
        if (ride) {
          const copy = wander(g.storage)
          for (const game of [copy, g]) {
            wait(game, Math.ceil(ride.seconds * 120) + 2)
            assert.equal(game.hero.ground?.time, 1, name)
            assert.equal(game.hero.y, ride.v, name)
          }
          checkSave(g)
        }
      }
    }
  })
}

test('The Root River has two banks, a submerged secret and a permanent high crossing in both directions', () => {
  const s = districts.get('marsh'),
    p = districts.get('whispering-pines')
  const pool = s.pool
  const bed = s.walks.find((w) => w.pool)
  const hut = s.journey.decks.find((w) => w.trail === 'Stilt House')
  const crown = p.walks.find((w) => w.trail === 'Pine Crown')
  const [west, rise] = s.journey.decks.slice(-2)
  const [east, head] = p.journey.decks
  const closed = start(s, west.left + 17, west)
  assert.ok(closed.hero.ground !== west)
  for (const dir of [-1, 1]) {
    const bank = dir === 1 ? bed : bed.east
    const g = start(bank.site, pool.seam - dir * 78, bank)
    const side = dir === 1 ? { right: true } : { left: true }
    step(g, { drop: true, down: true })
    wait(g, 138, { down: true })
    wait(g, 124, { down: true, ...side })
    assert.equal(g.site.id, dir === 1 ? p.id : s.id)
    assert.ok(g.finds.has(shoal))
    saveWalk(g)
    assert.ok(wander(g.storage).hero.ground === bank)
    wait(g, 240, { up: true, held: true })
    assert.ok(g.hero.ground?.pool === pool)
    checkSave(g)
    const w = dir === 1 ? hut : crown
    const run = start(w.site, dir === 1 ? hut.right - 17 : crown.left + 17, w, [...g.finds])
    jumpTo(run, dir === 1 ? west : head)
    jumpTo(run, dir === 1 ? rise : east)
    const next = dir === 1 ? east : rise
    walkInputs(run, (next.left + next.right) / 2)
    assert.ok(run.hero.ground === next)
    checkSave(run)
    jumpTo(run, dir === 1 ? head : west)
    jumpTo(run, dir === 1 ? crown : hut)
  }
})

test('Restoring the missing roof adds a reversed climb with a deliberate drop back to Ceiling Road', () => {
  const s = districts.get('underside')
  const { deck, roofs } = s.ceiling
  const g = start(s, s.left + 731, deck, [s.town.gate])
  for (const target of roofs) {
    jumpTo(g, target)
    assert.ok(wander(g.storage).hero.ground === target)
    checkSave(g)
  }
  assert.ok(g.finds.has(returnLight))
  for (let i = 0; i < 4 && g.hero.ground !== deck; i++) {
    step(g, { drop: true })
    wait(g, 155)
  }
  assert.ok(g.hero.ground === deck)
})

test('Leaving a loaded platform early, resetting and retrying never loses its original track', () => {
  for (const site of districts.values())
    for (const q of site.journey?.rides ?? []) {
      let data = JSON.stringify({
        id: site.id,
        x: carrier(q, 0.45).x - site.left,
        foot: 'carrier',
        index: q.index,
        rotation: 0.45,
        trail: q.name,
      })
      const g = wander({
        getItem: () => data,
        setItem: (_, v) => {
          data = v
        },
      })
      step(g, { drop: true })
      assert.ok(!g.hero.ground)
      wait(g, 640)
      assert.ok(g.hero.ground && g.hero.ground.trail !== q.name, q.name)
      assert.equal(platformAt(g, q).time, 0)
      const w = carrier(q, 0.31)
      g.checkpoint = { x: w.x, ground: w }
      returnToPath(g)
      checkSave(g)
      wait(g, Math.ceil(q.seconds * 120))
      assert.equal(g.hero.ground?.time, 1, q.name)
    }
})

test('Throwing the points opens an eastbound walk independent of the returning crane', () => {
  const site = districts.get('rail')
  const { points, decks } = site.journey
  const g = start(site, points.x, points.ground)
  const track = decks.find((w) => w.trail === 'East Points')
  const roof = decks.find((w) => w.trail === 'The Night Mail')
  assert.ok(!g.finds.has(track.secret))
  assert.equal(step(g, { use: true }), 'metal')
  assert.ok(g.finds.has(track.secret))
  checkSave(g)
  jumpTo(g, track)
  jumpTo(g, roof)
  jumpTo(g, track)
  jumpTo(g, points.ground)
})

test('The glacier holds on either side of a fracture, and opens only on a deliberate press', () => {
  const s = districts.get('frost')
  const cave = s.walks.find((w) => w.fracture)
  const g = start(s, cave.fracture - 61)
  step(g, { drop: true })
  assert.ok(g.hero.ground === s.floor)
  walkInputs(g, cave.fracture + 54)
  step(g, { drop: true })
  assert.ok(g.hero.ground === s.floor)
  walkInputs(g, cave.fracture)
  step(g, { drop: true })
  wait(g, 216)
  assert.ok(g.hero.ground === cave)
  assert.ok(g.finds.has('frost-fissure'))
  checkSave(g)
})

test('A carrier and its passenger clear every fixed surface throughout the stroke', () => {
  for (const s of districts.values())
    for (const q of s.journey?.rides ?? []) {
      const staticDecks = [s.floor, ...s.journey.decks, ...s.obstacles.flatMap((o) => o.pieces)]
      for (let i = 0; i <= 100; i++) {
        const load = carrier(q, i / 100)
        for (const other of staticDecks) {
          for (let x = Math.max(other.left, load.left); x <= Math.min(other.right, load.right); x += 2)
            assert.ok(Math.abs(load.top - other.surface(x)) > 42, q.name + ' near ' + other.id)
        }
      }
    }
})

test('Either hill can be first, but only the pair casts a solid path', () => {
  const s = districts.get('samehill')
  const j = s.journey
  const [west, east, left, right, both] = j.decks
  for (const [a, b, shadow] of [
    [west, east, right],
    [east, west, left],
  ]) {
    const g = start(s, (a.left + a.right) / 2)
    jumpTo(g, a)
    assert.ok(g.finds.has(a.opens))
    assert.ok(!g.finds.has(both.secret))
    step(g, { drop: true })
    wait(g, 150)
    walkInputs(g, (b.left + b.right) / 2)
    jumpTo(g, b)
    assert.ok(g.finds.has(both.secret))
    jumpTo(g, shadow)
    jumpTo(g, both)
    checkSave(g)
  }
})

test('The upper instruments ignore a traveller below them, even after the first activation', () => {
  for (const site of districts.values()) {
    const p = site.journey?.device
    if (!p) continue
    const lower = start(site, p.x)
    step(lower, { use: true })
    assert.ok(!lower.finds.has(p.key))
    const g = start(site, p.x, p.ground)
    step(g, { use: true })
    assert.ok(g.finds.has(p.key))
    const again = wander(g.storage)
    assert.ok(again.finds.has(p.key))
    step(again, { use: true })
    assert.ok(again.finds.has(p.key))
    checkSave(again)
  }
})

test('The pendulum, planet and censer stay attached to their pivots all the way across', () => {
  for (const id of ['clockwork', 'observatory', 'undercroft']) {
    const [track] = districts.get(id).journey.rides
    const cx = (track.x + track.u) / 2
    const length = ((cx - track.x) ** 2 + track.bow ** 2) / (2 * track.bow)
    const pivot = track.y + track.bow - length
    for (let i = 0; i <= 64; i++) {
      const { x, top } = carrier(track, i / 64)
      assert.ok(Math.abs(Math.hypot(x - cx, top - pivot) - Math.abs(length)) < 0.001)
    }
  }
})

test('Low expedition ledges leave space for a walking traveller all the way underneath', () => {
  for (const site of districts.values()) {
    for (const w of site.journey.decks) {
      if (w.skin === 'drift') continue
      assert.ok(w.fascia >= 6, w.trail)
      for (let x = w.left; x <= w.right; x++) {
        const headroom = Math.round(site.floor.surface(x)) - Math.round(w.surface(x)) - w.fascia
        assert.ok(headroom >= 37, w.trail + ' over ' + site.name)
      }
    }
  }
})
