// Every word of the interface: what stands on the use button, what is told to whoever cannot see the picture,
// and the headings of the journal. The writer goes over them here. What people say and what is written in the
// lands stands in the `texts.js` of each land and in `books/`.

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
  climbIn: 'Climb in',
  climbOn: 'Climb on',
  crawlIn: 'Crawl in',
  lieDown: 'Lie down', // on a leaf
  sitOn: 'Sit on',
  sitOnIt: 'Sit on it', // a great square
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
  raiseFlag: 'Raise the flag',
  raiseSignal: 'Raise the signal',
}

/** What is told to whoever does not see it. */
export const described = {
  side: (n, many) => 'Side ' + n + ' of ' + many + '.',
  drawing: (shows) => 'A drawing. ' + shows,
  lampFar: (left) => 'Far away somebody lifts a lamp, to the ' + (left ? 'left' : 'right') + '.',
  cup: 'An empty cup.',
  warmCup: 'A cup, still warm.',
  tableForTwo: 'A table for two. Two cups, both warm. One chair is still empty.',
  tableLeft: 'A cup, still warm. A chair pushed back. Nobody there.',
  tableKept: 'A place that has been laid for somebody, a cup and a chair.',
  tableCard: (name) => ' The card says ' + name + '.',
  girl: 'Another girl, looking at something in her hands.',
  girlAgain: 'The other girl. She knows you now.',
  heights: (from, to) => 'Pencil marks on the door post, from ' + from + ' to ' + to + '.',
  heightNow: (last) => ' The last one, ' + last + ', is fresh, and as tall as you are.',
  envelope: (name) => 'A sealed envelope for ' + name + '.',
  tape: (name) => 'A tape, ' + name + '.',
}

/** Whose letters are addressed to more than the name they are known by. */
export const addressed = { calwyn: 'Cal and Wyn', arrow: 'The Arrow' }

/** What people say, and what a board says, as long as their land gives them nothing better. */
export const unsaid = {
  excuse: 'Excuse me.', // she stands in somebody's way
  board: 'THIS WAY',
}

/** The journal on the page and in the game for the desktop: its heading and the two choices at its foot. */
export const journalWords = {
  paused: 'Paused',
  map: 'World map',
  won: 'Level found!',
  wonAll: 'All stars found!',
  confirm: 'Reset adventure?',
  goOn: 'Continue',
  cancel: 'Cancel',
  again: 'New game',
  reset: 'Reset',
}
