import { earth, masonry, timber, backing } from '../kit/paint/matter.js'

/** Rock with a lit floor in the colours of the cave it lies above. */
const rock = (floor, side) =>
  earth({
    floor: [...floor, '#2b2f50', '#1b2143'],
    roof: [side, '#241f3c', '#191b36'],
    side: [side, '#241f3c', '#191b36'],
  })

const red = { 1: rock(['#d98a62', '#98544e'], '#5c3249') }
const teal = { 1: rock(['#7fd6cf', '#3d7c8a'], '#285069') }
const violet = { 1: rock(['#c9b8ff', '#7a5fc0'], '#4a3a72') }

export const look = {
  materials: { 1: earth(), 2: masonry(), 3: timber() },
  back: backing(),
  backs: {
    red: backing({ tones: ['#241a35', '#33213f', '#452a47', '#57344d'] }),
    teal: backing({ tones: ['#13203b', '#19304b', '#20415b', '#28536a'] }),
    violet: backing({ tones: ['#1d1a40', '#2a2255', '#39306e', '#4a3e85'] }),
    salt: backing({ tones: ['#2d3654', '#465173', '#6a7698', '#929dbb'] }),
    tiles: backing({ tones: ['#17323f', '#1e4550', '#275a63', '#317076'] }),
  },
  passes: [],
  air: false,
  soils: { red, teal, violet },
}
