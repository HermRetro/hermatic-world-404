import { at } from '../../kit/place.js'
import { onlooker } from '../parts/onlooker.js'
import { smallLight } from '../parts/smalllight.js'

// The small lights one meets on the road. The first is very friendly and leads into the pool. The second has a
// picture in the water, and goes on to the hall of the frogs from one good pad to the next.
const first = [
  smallLight({
    id: 'nice-light',
    nature: 'liar',
    path: [
      [333, 26],
      [328, 26],
      [326, 26.6],
      [325, 29],
    ],
  }),
  smallLight({
    id: 'other-light',
    path: [
      [321, 26],
      [318, 25.4],
      [313, 26.6],
      [310, 25.6],
      [307, 26.6],
      [300, 24],
      [295, 25.6],
    ],
  }),
  at(339, 27, onlooker({ id: 'audience', from: 334, to: 317 })),
]

// Three over the Long Water. From wherever one comes, all of them end over the same place.
const liars = [
  smallLight({
    id: 'liar-west',
    nature: 'liar',
    path: [
      [161, 25.6],
      [168, 26.2],
      [171, 28.7],
    ],
  }),
  smallLight({
    id: 'liar-east',
    nature: 'liar',
    path: [
      [182, 25.8],
      [174, 25.4],
      [172, 28.9],
    ],
  }),
  smallLight({
    id: 'liar-middle',
    nature: 'liar',
    path: [
      [166, 25],
      [172, 27],
      [173, 28.8],
    ],
  }),
]

// One that nobody ever sees who looks for it. It goes home behind whoever walks to the hill.
// Should she never turn round, it moves into the lamp up there: see life/lampguest.js.
const company = smallLight({
  id: 'light-of-the-road',
  nature: 'shy',
  home: [51, 25.8],
  room: [42, 58],
  into: 'lamp-guest',
})

export const roadLights = [first, liars, company].flat(3)
