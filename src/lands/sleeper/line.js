// The country is thirteen pieces on a ring, each as wide as a room. It comes in at the front, goes past every
// carriage and leaves at the tail; then it runs back below the train. Everything that has to do with it asks
// here, and nothing keeps a clock of its own.

export const wide = 640
export const around = 13 * wide
/** Pixels a second as it goes by itself. */
export const usual = 120
/** The country only ever stops where another ten squares have gone by. */
export const mark = 160
const long = 6400
/** How far beyond the train the country still shows, going down over its roller (`country/fold.js`). */
export const over = 300
const braking = 1.2

/** Every piece by the letter the save knows it by, in the order it was printed; `x` is the gap. */
export const printed = 'hswpatomrcgfx'

export const nameOf = {
  h: 'halt',
  s: 'sheep',
  w: 'wood',
  p: 'poles',
  a: 'water',
  t: 'tunnel',
  o: 'pond',
  m: 'moon',
  r: 'stones',
  c: 'crossing',
  g: 'gorse',
  f: 'fence',
  x: 'gap',
}

/**
 * What the save keeps: the order, whether the rain is off, which case is with whom (`parts/case.js`), how many
 * birds she has painted into the evening (`parts/wet.js`), in which column the walking suitcase has sat down
 * (`parts/suitcase.js`) and how often she has jumped over the rail of the sheep (`parts/counting.js`).
 * `phi`, how far the country has gone, is not kept.
 */
export const fresh = {
  order: printed,
  dry: false,
  express: false,
  cases: 'wdbcn',
  birds: 0,
  caseAt: 58,
  jumps: 0,
}

/** How fast it goes by, by the lever in the cab. */
export const paceOf = (land) => (land.kept.express ? 2 : 1) * usual

/** The line of a land. The first piece hangs over the roller already, or the country would end there in a cut. */
export const lineOf = (land) =>
  (land.state.line ??= {
    phi: long + 2 * mark,
    part: 0,
    speed: paceOf(land),
    pace: paceOf(land),
    // How many times faster it goes for a while, and where it will come to rest.
    rush: 1,
    hailed: 0,
    rest: null,
    slow: usual / braking,
    // What hangs on every hook as it goes by now. An exchange on the board shows at the front first.
    hooks: [...(land.kept.order ?? printed)],
  })

const turned = (n) => ((n % around) + around) % around

/** How far the left edge of the piece on a hook (0 to 12) has come from the front, 0 to 8319. */
const goneOf = (line, hook) => hook < 0 ? around : turned(line.phi - wide * hook)

/** The left edge of the piece on a hook, in world pixels. */
export const leftOf = (land, hook) => land.left + long - goneOf(lineOf(land), hook)

/** Whether the piece on a hook is on its way back below the train. */
export const below = (land, hook) => goneOf(lineOf(land), hook) >= long + wide

/** Whether nothing of it is to be seen any more on the roller at the tail either. */
export const gone = (land, hook) => goneOf(lineOf(land), hook) >= long + wide + over

/** The hook of a piece as it goes by now, by its letter. */
export const hookOf = (land, letter) => lineOf(land).hooks.indexOf(letter)

/** Where column `col` of a piece is now: the world x of its left edge. */
export const xOf = (land, letter, col = 0) => leftOf(land, hookOf(land, letter)) + col * 16

/** The piece beside the train at a place: `{ letter, hook, left }`, or null in front of the train and behind. */
export function pieceAt(land, x) {
  const { hooks } = lineOf(land)
  for (let hook = 0; hook < hooks.length; hook++) {
    const left = leftOf(land, hook)
    if (x >= left && x < left + wide) return { letter: hooks[hook] || 'x', hook, left }
  }
  return null
}

export const standing = (land) => lineOf(land).speed === 0

const middleOf = (room) => room * wide + wide / 2

/** Whether a piece covers the middle of a carriage: 0 is the van at the tail, 9 the engine. */
export const beside = (land, letter, room) => passing(land, letter, room, 0)

/** The same, and for `after` seconds more: whoever goes by the country needs a moment to notice. */
export function passing(land, letter, room, after = 2) {
  const middle = land.left + middleOf(room)
  const left = xOf(land, letter)
  return left <= middle && left + wide + after * usual > middle
}

/**
 * Brakes the country, so that it stands exactly on the next mark. `by` is the cord that was pulled,
 * `{ id, col, carriage, at }`; as long as it stands because of that, it is `land.state.stop`.
 */
export function stop(land, by = null) {
  const line = lineOf(land)
  if (line.rest !== null || !line.speed) return
  land.state.stop = by
  const way = (line.speed * braking) / 2
  line.rest = Math.ceil((line.phi + way) / mark) * mark
  line.slow = line.speed / braking
}

/** Lets it go on. */
export function go(land) {
  const line = lineOf(land)
  line.rest = null
  land.state.stop = null
}

// A hook can come round before the piece that belongs on it. Leave the back
// showing for this pass. Otherwise two identical platforms can cross the sky,
// only one of them solid. The slat carrying a passenger must come out intact.
function rehang(land, {hooks}) {
  const order = land.kept.order ?? printed
  const occupied = land.state.round?.part?.hook
  for (let hook = 0; hook < hooks.length; hook++) {
    if (hook === occupied || hooks[hook] === order[hook] || !gone(land,hook)) continue
    const other = hooks.indexOf(order[hook])
    if (other >= 0 && (other === occupied || !gone(land, other))) {
      hooks[hook]=''
    } else {
      if (other>=0) hooks[other]=''
      hooks[hook]=order[hook]
    }
  }
}

export function stepLine(land, dt) {
  const line = lineOf(land)
  line.hailed = Math.max(0, line.hailed - dt)
  if (line.rest === null) {
    const full = line.hailed > 0 && !land.state.round ? 42 : line.pace * line.rush
    line.speed = Math.min(full, line.speed + (full * dt) / braking)
    if (line.speed > full * 0.999) line.speed = full
  } else {
    const left = line.rest - line.phi - line.part
    // The last stretch takes as long as its speed says; it never comes to rest beside a mark.
    const slow = Math.sqrt(Math.max(0, 2 * left * line.slow))
    line.speed = left <= 0.5 ? 0 : Math.max(4, Math.min(line.speed, slow))
    if (!line.speed) Object.assign(line, { phi: line.rest, part: 0 })
  }
  line.part += line.speed * dt
  const whole = Math.floor(line.part + 1e-6)
  if (line.rest !== null && line.phi + whole >= line.rest)
    Object.assign(line, { phi: line.rest, part: 0 })
  else Object.assign(line, { phi: line.phi + whole, part: line.part - whole })
  // Pieces beside the train and on the roller stay what they are. Below they are hung in their new order.
  rehang(land, line)
  if (line.phi >= 8 * around && line.rest === null) line.phi -= around
}
