import { pose } from '../../kit/parts/creatures/art.js'

// Tibb is the oldest puffin of the harbour: grey, heavy, with a pencil behind the ear.
const colors = { N: '#6f7690', n: '#8d93ab', P: '#4a5478', F: '#ffcc87', S: '#7f434a', D: '#5b2f45' }
/** In the air he looks like any other of them, only grey. */
export const grey = { N: '#6f7690', P: '#4a5478', S: '#7f434a', D: '#5b2f45' }
const drawing = (rows, foot = 7) => pose(rows, { foot, colors })

/** How he sits on his bench. He is awake in steps: one eye, both, and then he is up. */
export const sitting = {
  // The chin on his chest, a drop of sleep at the beak.
  asleep: drawing([
    '.............',
    '.............',
    '...KKKKKK....',
    '..KnnnnnnK...',
    '.KNnwwwwnKFF.',
    '.KNwwwwwoGK..',
    '.KNwKKKwoGrK.',
    'KNNwwwwoGrrK.',
    'KNNSSSSKKKK..',
    'KNNNSSDwwwK..',
    'KNPNNKwwwwwK.',
    'KNPNNKwwwwwK.',
    'KNNPNKwwwwwK.',
    '.KNNKwwwwwK..',
    '.KKKKKKKKKK..',
  ]),
  // One eye, over the edge of his feathers.
  eye: drawing([
    '.............',
    '...KKKKKK....',
    '..KnnnnnnK...',
    '.KNnwwwwnKFF.',
    '.KNwwKwwoGK..',
    '.KNwwwwwoGrK.',
    '.KNwwwwoGrrK.',
    'KNNwwwwKKKK..',
    'KNNSSSSSK....',
    'KNNNSSDwwwK..',
    'KNPNNKwwwwwK.',
    'KNPNNKwwwwwK.',
    'KNNPNKwwwwwK.',
    '.KNNKwwwwwK..',
    '.KKKKKKKKKK..',
  ]),
  // Upright, both eyes on her.
  awake: drawing([
    '...KKKKKK....',
    '..KnnnnnnK...',
    '.KNnwwwwnKFF.',
    '.KNwKwKwoGK..',
    '.KNwKwKwoGrK.',
    '.KNwwwwoGrrK.',
    '.KNNwwwKKKK..',
    '.KNNwwwK.....',
    'KNSSSSSSK....',
    'KNNSSDDwwwK..',
    'KNPNNKwwwwK..',
    'KNPNNKwwwwK..',
    'KNNPNKwwwwK..',
    '.KNNKwwwwK...',
    '.KKKKKKKKK...',
  ]),
}
/** On his feet, which are drawn apart. */
export const upright = drawing([
  '...KKKKKK....',
  '..KnnnnnnK...',
  '.KNnwwwwnKFF.',
  '.KNwwKwwoGK..',
  '.KNwwwwwoGrK.',
  '.KNwwwwoGrrK.',
  '.KNNwwwKKKK..',
  '.KSSSSSSK....',
  'KNNSSDDwwK...',
  'KNNNNKwwwwK..',
  'KNPNNKwwwwK..',
  'KNPNNKwwwwK..',
  'KNNPNKwwwwK..',
  '.KNNNKwwwK...',
  '..KNNKwwK....',
  '..KKKKKKK....',
])
