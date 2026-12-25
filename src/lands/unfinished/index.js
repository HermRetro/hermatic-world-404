import { withBackdrop } from '../kit/behind/index.js'
import { behind } from './behind.js'
import { finds } from './finds.js'
import { furniture } from './furniture.js'
import { inks } from './ink.js'
import { life } from './life.js'
import { look } from './look.js'
import { col, row } from './look/place.js'
import { notes } from './notes.js'
import { outlines } from './outlines/index.js'
import { dims, gloom } from './parts/lamp-behind.js'
import { passages } from './passages.js'
import { puzzles } from './puzzles/index.js'
import { rooms } from './rooms/index.js'
import { music, sound } from './sound.js'

// The long side of the set square, from the ruler down to the wall that holds its foot.
const [left, right, top, foot] = [col(132), col(149), row(10), row(28)]

/** Holes that ink has made are there before she is, or she would fall in when a game is loaded. */
function ground(land, w) {
  for (const it of outlines) {
    if (!it.opens || !land.kept.fills.some((one) => one.startsWith(it.id + '<'))) continue
    w.plane.put(land, { at: it.opens.at, map: it.opens.hole })
  }
}

// Blue paper on which everything is only drawn, until somebody pours ink into it.
export default withBackdrop(
  {
    id: 'unfinished',
    at: [13520, -1180],
    // What is remembered of the ink: where each pot is, which shelf is home, what is real through which ring,
    // what the bottle has filled for good, and how long the legs of the dog are. The rest is what she has done
    // by the way: on which visit she has stamped, how often she has pulled at the line and when last, since when Maybe
    // stays, how much the pencil has drawn on the wall, and her dots at the very end.
    fresh: {
      ...{ pots: ['', '', '', ''], shelf: 'ink-shelf', fills: [], good: [], legs: 0 },
      ...{ stamped: 0, line: 0, lined: 0, stayed: 0, deeds: 0, dots: 0 },
    },
    rooms,
    look,
    things: [passages, inks, outlines, notes, furniture, puzzles, finds, life],
    ground,
    step: (land, w, dt) => dims(w, land, dt),
    // Only when the big lamp behind everything goes out.
    dark: gloom,
    sound,
    music,
    // Whatever weather is outside, it does not fall on paper.
    sky: () => ({ rain: 0, snow: 0, fog: 0, wind: 0 }),
    grip: (x, y) => (x > left && x < right && y > top && y < foot ? { grip: 0, slide: 300 } : null),
  },
  behind,
)
