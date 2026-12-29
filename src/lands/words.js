// Every word of the interface: what stands on the use button, what is told to whoever cannot see the picture,
// and the headings of the journal. The writer goes over them here. Spoken lines and signs in the
// lands are in the `texts.js` of each land and in `books/`.

/** What E does, by the name the kit has for it. Short: it stands on a button under a thumb. */
export const prompts = {
  use: 'Use', // whatever says nothing else about itself
  // Loads and places for them
  take: 'Take',
  lift: 'Lift',
  setDown: 'Set down',
  throw: 'Throw',
  stack: 'Stack', // a pot onto the pots on her head
  full: 'Full', // no more of them fit
  place: 'Place', // on a shelf, into a niche, onto a pedestal
  hang: 'Hang', // on a hook
  give: 'Give', // into somebody's hands, also a letter
  post: 'Post', // a letter into a box or onto a nail
  // Reading and looking
  read: 'Read',
  turn: 'Turn', // a leaf, a dial, a valve, a ring with lenses
  look: 'Look',
  scroll: 'Scroll',
  listen: 'Listen',
  record: 'Record',
  // People and doors
  talk: 'Talk',
  wake: 'Wake',
  knock: 'Knock',
  open: 'Open',
  close: 'Close',
  // What stands about
  pull: 'Pull',
  push: 'Push',
  hold: 'Hold',
  drag: 'Drag',
  letGo: 'Let go',
  poke: 'Poke',
  tap: 'Tap',
  touch: 'Touch',
  press: 'Press',
  kick: 'Kick',
  crank: 'Crank',
  wind: 'Wind', // a music box, or a lock with the great key
  blow: 'Blow',
  ring: 'Ring', // a bell, also the one that calls a ride
  whistle: 'Whistle',
  swap: 'Swap',
  // Fire and light
  light: 'Light',
  putOut: 'Put out',
  takeFire: 'Take fire',
  plant: 'Plant', // the burning stick, into the ground
  // Her tools
  plugIn: 'Plug in',
  unplug: 'Unplug',
  join: 'Join', // one socket with another
  swing: 'Swing', // on the cable
  try: 'Try', // a lock without having the key
  strike: 'Strike', // with the tuning fork
  pour: 'Pour',
  takeBack: 'Take back', // ink that has become a thing
  setLens: 'Set lens',
  takeLens: 'Take lens',
  // Rides
  ride: 'Ride',
  call: 'Call',
  stuck: 'Stuck', // it cannot come or go right now
  climb: 'Climb',
  down: 'Down', // into the ground, at an old flight of steps
  climbIn: 'Climb in',
  climbOn: 'Climb on',
  crawlIn: 'Crawl in',
  lieDown: 'Lie down', // on a leaf
  sitOn: 'Sit down',
  sitOnIt: 'Sit down', // a great square
  slide: 'Slide',
  row: 'Row',
  grab: 'Grab',
  wave: 'Wave', // to call the balloon
  shake: 'Shake', // to call the leaf
  tug: 'Tug', // to call the rope back
  // Travelling
  getIn: 'Get in',
  getOut: 'Get out',
  go: 'Go', // to the stop she has chosen
  straightThere: 'Straight there', // past the rest of the way
  raiseFlag: 'Raise flag',
  raiseSignal: 'Raise signal',
}

export const inventoryWords = {
  title: 'Inventory',
  close: 'Put away',
  tools: {
    bobbin: 'Red bobbin',
    handheld: 'Handheld',
    cable: 'Link cable',
    umbrella: 'Star umbrella',
    fork: 'Tuning fork',
    key: 'Wind-up key',
    lens: 'Pocket lens',
    ink: 'Ink bottle',
    flag: "Ada’s flag",
  },
}

/** What is told to whoever does not see it. */
export const described = {
  side: (n, many) => 'Side ' + n + ' of ' + many + '.',
  drawing: (shows) => 'A drawing. ' + shows,
  lampFar: (left) => 'In the distance, someone lifts a lamp on the ' + (left ? 'left' : 'right') + '.',
  cup: 'An empty cup.',
  warmCup: 'A cup, still warm.',
  tableForTwo: 'A table for two. Two cups, both warm. One chair is still empty.',
  tableLeft: 'A cup, still warm. A chair pushed back. Nobody there.',
  tableKept: 'A cup and a chair. One place set.',
  tableCard: (name) => ' The card says ' + name + '.',
  girl: 'Another girl looks down at her hands.',
  girlAgain: 'The other girl recognises her.',
  heights: (from, to) => 'Pencil marks on the doorpost, from ' + from + ' to ' + to + '.',
  heightNow: (last) => ' The last one, ' + last + ', is fresh. It reaches the top of her head.',
  envelope: (name) => 'A sealed envelope for ' + name + '.',
  tape: (name) => 'A tape marked ' + tapeName(name) + '.',
  // What she has just got or handed over. `things` are the words of `held`, or what is written over a find.
  letters: (names) =>
    'She has letters for ' + names.slice(0, -1).join(', ') + ' and ' + names.at(-1) + '.',
  gets: (things) => {
    const last = things.at(-1)
    const others = things.slice(0, -1).join(', ')
    return 'She has ' + (others ? others + ' and ' : '') + last + '.'
  },
  one: (look) => (/^[aeiou]/.test(look) ? 'an ' : 'a ') + look, // a find without a name of its own
  letterGiven: (who) => who + (who === addressed.calwyn ? ' have' : ' has') + ' the letter.',
  thingGiven: (what, who) => (who ? who + ' has ' : 'She gave away ') + (what || 'it') + '.',
  squareHome: 'The square is back in place.',
  stop: (name, n, many) => name + ', ' + n + ' of ' + many + '.', // where a ride could go
  noStop: 'She knows only this stop.',
}

/** What a name in the save is called when she gets it, by what stands before its colon. */
export const held = {
  gear: (name) => tools[name] ?? 'the ' + name,
  tape: (name) => 'a tape marked ' + tapeName(name),
  letter: (name) => 'a letter for ' + name,
  sky: (name) => 'a square of ' + (name === 'stars' ? 'falling stars' : name),
  odd: () => 'something odd',
  square: () => 'a loose square',
  item: (name) => 'the ' + name,
}
const tapeName = (name) => (name === 'Nightwatch' ? 'Night Watch' : name)
const tools = {
  'burrows/fenlamp': "Fen's lamp",
  handheld: 'the handheld. Press E to play. Hold E to look',
  cable: 'the cable. Press E at a socket or a ring',
  umbrella: 'the umbrella. Hold Up to open it',
}

/** Whose letters are addressed to more than the name they are known by. */
export const addressed = { calwyn: 'Cal and Wyn', arrow: 'The Arrow' }

/** What people say, and what a board says, as long as their land gives them nothing better. */
export const unsaid = {
  excuse: 'Excuse me.', // she stands in somebody's way
  board: 'THIS WAY',
}

/** The journal on the page and in the game for the desktop: its heading and the choices at its foot. */
export const journalWords = {
  paused: 'Paused',
  map: 'World map',
  trail: 'Trail & voyage',
  confirm: 'Start over and erase this save?',
  goOn: 'Continue',
  cancel: 'Cancel',
  again: 'Start over',
  reset: 'Erase save',
}

// The loose sheets she adds to her own journal.
export const fieldWords = {
  title: 'Field notes',
  new: 'New note',
  save: 'Pin note',
  edit: 'Edit',
  cancel: 'Cancel',
  back: 'Back',
  done: 'Done',
  undo: 'Undo',
  move: 'Move pin',
  place: 'Set pin',
  link: 'Thread',
  tie: 'Tie thread',
  untie: 'Cut thread',
  remove: 'Remove',
  confirm: 'Remove pin?',
  erase: 'Eraser',
  paper: 'Attach a page',
  read: 'Read',
  note: 'Observation',
  prev: 'Previous note',
  next: 'Next note',
  sketch: 'Sketch',
  space: 'Space',
  eraseLetter: 'Delete',
  drawKey: 'E / Space  ·  Draw',
  doneKey: 'Enter  ·  Done',
  setKey: 'Enter  ·  Set pin',
  zoomKey: 'E  +     Space  -',
  colors: ['Eraser', 'Graphite', 'Red pencil', 'Teal pencil'],
  nib: 'Sketch. Arrows move the pencil. Hold Space to draw.',
  locate: 'Pin position. Move with the arrows.',
  map: 'Your pins. Use left and right to select a note.',
  closer: 'Closer',
  farther: 'Farther',
  center: 'Centre on pin',
  weather: {
    clear: 'Clear',
    rain: 'Rain',
    storm: 'Storm',
    fog: 'Fog',
    snow: 'Snow',
    wind: 'Wind',
    stars: 'Stars',
  },
}
