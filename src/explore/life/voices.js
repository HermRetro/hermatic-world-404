// The travellers are on their own journeys. The same hiker elsewhere
// remembers a different stretch of the road.
export const encounters = {
  deadair: ['There was a voice in that static.', 'Sounded like me, a little older.'],
  sleeper: ['A parcel for the last carriage.', 'There used to be one more carriage.'],
  rail: ['I saw a train arrive without its shadow.', 'The shadow came in on foot.'],
  frost: ['We keep the windows lit for stragglers.', 'Snow buries the tracks by morning.'],
  thumbnail: ['Every time I turn around the hill gets smaller.', 'I think I brought the wrong boots.'],
  canopy: ['Tea tastes different this high up.', 'A leaf fell in. That usually costs extra.'],
  cloud: ['She knits these clouds from the edges in.', 'I am waiting for a scarf.'],
  'moonlit-heights': ['Follow the smoke to the Snow Lantern.', 'The chimney is warmer than the beds.'],
  observatory: ['This clock keeps time for a distant sun.', 'It just struck last Thursday.'],
  edge: ['I walked to the edge to watch the day bend.', 'My shadow kept right on walking.'],
  samehill: ['Fourth time past that crooked postbox.', 'No, fifth.'],
  'whispering-pines': ['A silver stag sleeps under the inn.', 'The boards there sound like a bell.'],
  'sunset-lake': [
    'The pump rattles when the fair is dry.',
    'Hear it? There is a way in by the two brass pins.',
  ],
  'twilight-ruins': ['The abbey is folded under its own map.', 'Listen to the floor of the Map Room.'],
  'crystal-caverns': ['Quartz grows toward the quietest sound.', 'Try the horn further along.'],
  burrows: ['We pay the bees in sugar.', 'They still prefer the lamps.'],
  undercroft: ['The curtains are woven from old costumes.', 'Even the moths applaud.'],
  still: ['I waited for the water to move.', 'By dawn the mountain had moved instead.'],
  root: ['The orchard dreams beneath the farm.', 'Water the shoots upstairs first.'],
  seam: ['A letter fell right through the last chapter.', 'Try a little light between the shelves.'],
  rainwell: ['Something warm swims under the baths.', 'The boards lift by moonlight.'],
  shore: ['My stall opens at low tide.', 'All the prices are in shells.'],
  coast: ['I lost a second light below the first.', 'Glass will find it.'],
  drowned: ['I keep pulling up door handles.', 'There must be a whole street down there.'],
  amber: ['Ever hear the bees go quiet together?', 'That is when the comb is full.'],
  ember: ['The swarm is warm enough to melt the frost.', 'I always leave the hive a little honey.'],
  glass: ['My reflection keeps taking the high road.', 'It gets there before me.'],
  basin: ['Down here the echoes arrive first.', 'I heard you coming yesterday.'],
}

// Keep local clues with the person who knows them. A second speaker in the
// same stretch of road should have their own reason for being there.
export const neighbours = {
  cloud: { una: ['Hold this end a minute.', 'I dropped a stitch over the valley.'] },
  root: { beekeeper: ['I keep the bees up top.', 'Down here I listen for their feet.'] },
  seam: { mender: ['A loose thread came all this way.', 'It goes back through the spine.'] },
  harbour: { postman: ['The gulls know that envelope.', 'One rode in on it last winter.'] },
  'sunset-lake': {
    postman: ['I can tell who wrote it by the fold.', 'She always tucks the corner in.'],
  },
}

// A single local repair or planting can turn into a conversation in each district.
export const afterWork = {
  rail: 'Hear that? Steam all the way to the last car.',
  canopy: 'First flower is yours. The bees get the rest.',
  harbour: 'You hauled up my good boot!',
  unfinished: 'You gave me pockets. Look, two of them!',
  marsh: 'I put a seed here once. A frog sat on it all spring.',
  'whispering-pines': 'That knot will hold through the thaw.',
  'sunset-lake': 'I’ll save you the heel of the first loaf.',
  burrows: 'The roots will make a fine ceiling downstairs.',
  waterworks: 'That little cough means the pump is happy.',
  clockwork: 'There. Both hands are speaking again.',
  root: 'Feel that? The whole bed is breathing.',
  overflow: 'I can finally hear myself think. Drip. Drip.',
  underside: 'My other half just waved from the wrong side.',
  rainwell: 'A hot bath for the seeds. They’ll be up early.',
  coast: 'A whole net of empty shells. Someone ate well.',
  amber: 'Leave that stalk for the field mice.',
  ember: 'Smell the pine? I missed that.',
}

export const secrets = {
  bread: 'The sacks rustle when I step on the loose boards.',
  inn: 'A bell for the sleeping stag, under the boards.',
  garden: 'Water wakes the seed beneath these roots.',
  books: 'A beam of light can part those pages.',
  lens: 'Turn the lamp first. Then shine your glass east.',
  clock: 'Wind the mouse. Ring for the missing minute.',
  paint: 'Finish the drawing. Moonlight erases the floor.',
  maps: 'Wake the tower. Its echo sleeps under this map.',
  post: 'The old chute knows the mark of the red boat.',
  bath: 'The moon calls the little ones up for air.',
}

// News travels along the same routes as the player. Keep the ordinary
// introduction until the traveller has heard it or changed the place.
const news = {
  'visit-sunset-lake-3824': [
    ['missing-star', 'It’s back. That little light on our way home.'],
    ['first-batch', 'The baker came out in a cloud of flour.'],
    ['grist-sack', 'Take it west. Past the lake, to the red oven.'],
    ['mill-delivery', 'I found flour on the bakery steps again.'],
    ['head-water', 'The flour run goes west, under the bakery.'],
    ['imprint-flour', 'A little flour on every paw. Right up to the pines.'],
    ['bell', 'Hear that rattle? The mice ring back under the bakery.'],
  ],
  'out-whispering-pines-351': [
    ['imprint-flour', 'I smell bread through the roots again.'],
    ['bell', 'The mill wheels are still turning under those last trees.'],
  ],
  'visit-marsh-429': [
    ['feed-chick', 'They sleep under the wing when the moon is up.'],
    ['imprint-rookery', 'One shell cracked. I’ll leave an extra fish.'],
    ['bird', 'Those great footprints go deeper than you think.'],
    ['kite', 'Stand still on the western knoll. Let her come to you.'],
  ],
  'out-silent-254': [
    ['homecoming', 'She hung out the little red socks again.'],
    ['house', 'I saw a train go by under her front step.'],
    ['prism', 'My washing stays dry there. Hold your glass up to the rain.'],
  ],
  'visit-silent-772': [
    ['homecoming', 'The letters have addresses again.'],
    ['zero', 'The last address is on the way to the basin.'],
    ['seal-hush', 'A square, a circle and a triangle. All on one envelope.'],
  ],
  'round-twilight-ruins-2816': [
    ['seal-choir', 'One note travelled all the way to the city.'],
    ['imprint-choir', 'There’s a note missing. Try your bell under the pipes.'],
  ],
  'visit-unfinished-1132': [
    ['addressed', 'They drew the first number in moonlight.'],
    ['letterpress', 'The old postmark will show through the crossing.'],
    ['seal-margin', 'That circle used to be a full stop.'],
    ['ink-bridge', 'Hold the paper below us to the light. See the watermark?'],
  ],
  'visit-drowned-399': [
    ['low-bell', 'The presses under the laundry are still running.'],
    ['empty-tide', 'A second bell is dry now. Further down the stacks.'],
    ['imprint-tide', 'When the pipes hum, the water drops.'],
  ],
  'visit-burrows-1169': [['imprint-nursery', 'We followed that root all the way to the pumps.']],
  'visit-clockwork-1148': [['imprint-lung', 'The whole mountain breathes in time with this wheel.']],
  'visit-frames-398': [
    ['negative-print', 'One pinhole rings first. Three ring last.'],
    ['splice', 'There you are. In the frame I lost.'],
    ['prism', 'The bench is sharp. It’s the film that’s out of focus.'],
  ],
}

export function localNews(g, key) {
  return news[key]?.find(([change]) => g.finds.has(change))?.[1]
}
