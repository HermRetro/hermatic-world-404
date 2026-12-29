// A route belongs to a particular floor even where two streets overlap.
// Keep the very remote ends of the world empty of human settlements.
// prettier-ignore
const patrols = [
  ['harbour','Undelivered',4378,4568,'luz',null,'I sort the ones with no address.'],
  ['burrows','The Mother Bed',4580,4730,'ori',null,'We plant the lamps upside down.'],
  ['rail','Signal Box',685,833,'mender','case','The last train blinks twice before it leaves.'],
  ['sleeper','Mail Coach',1194,1394,'postman','parcel','I have a parcel for someone still asleep.'],
  ['deadair','Relay Mast',1023,1217,'mender',null,'The birds have started imitating the static.'],
  ['canopy','Bough Walk',498,717,'beekeeper',null,'The high hives make a much lighter honey.'],
  ['observatory','Star Rail',1007,1208,'cal',null,'The long lens has a town inside it.'],
  ['samehill','Survey Roof',2751,2941,'cal',null,'I drew this hill once. It keeps coming back.'],
  ['sunset-lake','Sunken Wharf',736,1042,'netboy',null,'The ferry used to stop under the fair.'],
  ['sunset-lake','Millrace',6488,6656,'postman','parcel','Ink dries slowly down here.'],
  ['twilight-ruins','East Choir',2816,3062,'una',null,'The roof still remembers the choir.'],
  ['waterworks','Pressure Line',3120,3328,'mender','case','The lake is right above your head.'],
  ['mines','Echo Fault',944,1180,'ash','crate','Count the knocks after the cart goes by.'],
  ['undercroft','Slate Mile',2835,3080,'luz','tray','The soup stays warm by the chimneys.'],
  ['root','Seed Loft',2622,2821,'beekeeper',null,'You can grow a lamp from a single spore.'],
  ['clockwork','Winding Floor',2734,2954,'mott',null,'It takes a whole shift to wind one minute.'],
  ['shore','Drying Yard',2568,2752,'fen',null,'The wind puts salt in all our clothes.'],
  ['coast','Storm Rigging',2634,2877,'netboy',null,'There are two lights on a clear night.'],
  ['silent','Minstrel Row',2474,2718,'una',null,'Watch the pipes. They sing without a sound.'],
]
// prettier-ignore
const habitats=[
  ['drowned','Low Street',6411,'crab',29],
  ['amber','Badger Drain',4642,'mouse',43],
  ['blank','Dog Ear',2790,'mouse',85],
  ['frames','Projection Bridge',1206,'cat',66],
  ['frost','Glacier Lip',2879,'goat',31],
  ['thumbnail','Crop Marks',3304,'hare',51],
  ['canopy','Crown Crossing',1249,'squirrel',92],
  ['harbour','Gasbag Loft',3005,'cat',37],
  ['cloud','Cloud Pier',638,'sheep',33],
  ['moonlit-heights','Snow Line',1272,'hare',23],
  ['edge','The Spine',3152,'goat',34],
  ['unfinished','The Paper Sea',2592,'mouse',81],
  ['marsh','Reed Walk',1082,'frog',52],
  ['marsh','Listening Post',2630,'sandpiper',48],
  ['whispering-pines','Pine Crown',728,'squirrel',62],
  ['sunset-lake','Mill Trestle',5218,'mouse',62],
  ['sunset-lake','Millrace',4045,'otter',58],
  ['crystal-caverns','Mirror Grotto',559,'bat',52],
  ['burrows','Woven Dam',2586,'hare',57],
  ['waterworks','Lockside',1579,'newt',46],
  ['still','Drying Rack',2900,'bat',57],
  ['overflow','The Head Race',2782,'newt',56],
  ['seam','Recto',3193,'mouse',51],
  ['rainwell','Basalt Pools',986,'frog',58],
  ['drowned','Bell Quay',1133,'crab',54],
  ['amber','Hay Loft',2655,'cat',46],
  ['ember','Charred Reach',2837,'hare',53],
  ['glass','Sundial',2691,'snail',40],
  ['basin','Sting Point',3423,'goat',24],
]

export function settle(districts) {
  const deck = (s, name) => s.walks.find((w) => w.trail === name)
  for (const s of districts.values()) {
    s.locals = [...(s.town?.people ?? [])]
    s.habitats = s.town?.animals?.slice() ?? []
    for (const r of s.locals) {
      const gate = s.town.houses.find((p) => p.street === r.ground)?.doors[1]
      if (!gate || gate.x < r.start + 80 || gate.x > r.ground.right - 25) continue
      r.destination = gate
      r.end = gate.x
    }
    // Sharing a station with the mail lift would prevent a deliberate
    // boarding. Keep the last stretch leading to either landing clear.
    for (const r of s.locals)
      for (const stop of s.stops) {
        if (stop.ground !== r.ground) continue
        if (stop.x <= r.start) r.start = Math.max(r.start, stop.x + 61)
        if (stop.x >= r.end) r.end = Math.min(r.end, stop.x - 61)
      }
  }
  for (const [id, name, a, z, who, holds, text] of patrols) {
    const s = districts.get(id)
    s.locals.push({
      ground: deck(s, name),
      start: s.left + a,
      end: s.left + z,
      who,
      holds,
      text,
      key: 'round-' + id + '-' + a,
    })
  }
  for (const [id, name, at, kind, radius] of habitats) {
    const s = districts.get(id)
    s.habitats.push({ ground: deck(s, name), at, kind, radius })
  }
}
