import * as far from '../kit/behind/index.js'
import { arcade, drownedAir } from './look/depth.js'

// What lies behind the windows and the Nave: rows of arches like the ones she stands in, and pipes. Nothing
// happens there yet: `actors` and `front` are for whoever brings life.
const upper = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
]
const hall = [
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [2, 3],
  [3, 3],
]
// Her feet upstairs, and on the mosaic of the Nave.
const [above, floor] = [1220, 1924]

export const behind = {
  layers: [
    {
      name: 'hollow',
      depth: 0.9,
      y: floor,
      art: drownedAir({
        tones: ['#0c1c33', '#0f2440', '#122e4b', '#163a56', '#1b4761', '#21556b', '#286474'],
      }),
    },
    {
      name: 'works',
      depth: 0.6,
      y: above - 30,
      rooms: upper,
      art: far.works({
        air: {
          back: '#163a56',
          body: '#143049',
          shade: '#10263d',
          rim: '#2c6474',
          mist: '#1b4761',
          lamp: '#ffcc87',
        },
        tanks: 5,
        pipes: 9,
      }),
    },
    {
      name: 'arches',
      depth: 0.72,
      y: floor - 40,
      rooms: hall,
      art: arcade({
        tones: { body: '#173950', shade: '#133047', rim: '#2b6072' },
        bay: 128,
        thick: 22,
        storeys: [240, 150, 200],
        long: 1280,
        seed: 2,
      }),
    },
    {
      name: 'nave',
      depth: 0.5,
      y: floor - 14,
      rooms: hall,
      art: arcade({
        tones: { body: '#11293e', shade: '#0d2034', rim: '#24505f' },
        bay: 256,
        thick: 40,
        storeys: [330, 190, 260],
        long: 1280,
        lamps: 0.5,
        seed: 5,
      }),
    },
  ],
}
