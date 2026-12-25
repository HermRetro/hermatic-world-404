import { at } from '../../kit/place.js'
import { dog } from '../parts/dog.js'
import { eraser } from '../parts/eraser.js'
import { doodle } from '../parts/pencil.js'
import { scrap } from '../parts/scrap.js'
import { pencilStub } from '../parts/stub.js'
import { thought } from '../parts/thought.js'
import { ideas } from '../look/ideas.js'
import { sketches } from '../look/sketches.js'

// The three who live by lines. The dog closes gaps, the eraser opens lines, the pencil puts them right again.
export const companions = [
  at(94, 53, dog({ id: 'dog' })),
  at(130, 53, eraser({ id: 'eraser' })),
  at(130, 53, pencilStub({ id: 'pencil', after: 'eraser' })),

  // What the pencil has drawn along its way. Each time it comes by it has thought of something else.
  at(123, 53, doodle(sketches.hatches)),
  at(133, 53, doodle(sketches.bird)),
  at(127, 35, doodle(sketches.dog)),
  at(134, 35, doodle(sketches.girl)),
  at(140, 35, doodle(sketches.house)),
  at(150, 35, doodle(sketches.snail)),

  // And farther off somebody else, who is never there.
  at(139, 33, thought({ ideas: [ideas.hills, ideas.ship, ideas.bird] })),
  at(81, 29, thought({ ideas: [ideas.bird, ideas.hills], after: 11 })),
  at(113, 52, thought({ ideas: [ideas.fish, ideas.hills], after: 5 })),

  // What did not turn out well lies on the floor of the Hall, and answers when she walks by.
  at(98, 35, scrap({ look: 'slip' })),
  at(123, 35, scrap({ look: 'ball' })),
  at(129, 35, scrap({ look: 'slip' })),
  at(137, 35, scrap({ look: 'boat' })),
  at(142, 35, scrap({ look: 'ball' })),
  at(116, 53, scrap({ look: 'slip' })),
]
