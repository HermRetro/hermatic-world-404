import { at } from '../../kit/place.js'
import { dog } from '../parts/dog.js'
import { eraser } from '../parts/eraser.js'
import { doodle } from '../parts/pencil.js'
import { pencilStub } from '../parts/stub.js'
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
]
