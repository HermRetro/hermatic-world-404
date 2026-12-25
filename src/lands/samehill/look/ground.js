import { earth, masonry, plate, timber } from '../../kit/paint/matter.js'
import { deep, grass, snail, wood } from './colours.js'
import { layered, sunk } from './strata.js'

export const materials = {
  // Turf that has not seen the sun for a long time.
  1: layered(
    earth({
      floor: [grass[5], grass[4], grass[3], grass[2], grass[1]],
      floorDepths: [2, 5, 10, 17, 25],
      roof: [grass[3], grass[2], grass[1]],
      side: [grass[4], grass[3], grass[2], grass[1]],
      sideDepths: [2, 5, 10, 17],
      deep,
      joint: grass[1],
      every: 21,
      fleck: '#dfe8dc',
    }),
  ),
  // The walls somebody once put into the banks, so that the hill keeps its shape.
  2: sunk(
    masonry({
      face: '#34405f',
      light: '#4d6078',
      rim: '#7b91a0',
      mortar: '#171e3a',
      worn: '#2a3352',
      cap: [grass[5], grass[4]],
      deep,
      course: 8,
      brick: 16,
      fade: 30,
    }),
  ),
  3: timber({
    face: wood[2],
    light: wood[3],
    rim: wood[4],
    gap: wood[0],
    dark: wood[1],
    nail: '#d8c3b4',
    deep,
    fade: 26,
  }),
  // What the soft way is the underside of.
  4: layered(
    earth({
      floor: [snail[3], snail[2], snail[1], snail[0]],
      floorDepths: [2, 5, 10, 17],
      roof: [snail[4], snail[3], '#c0a7a3', snail[2], '#87697a', snail[1], snail[0], '#2a1f40'],
      roofDepths: [2, 5, 9, 13, 18, 24, 30, 35],
      side: [snail[3], snail[2], snail[1], snail[0]],
      sideDepths: [2, 6, 12, 20],
      deep,
      joint: snail[1],
      fleck: snail[5],
    }),
  ),
  // The silver slope: something wide has gone down here, and it is still wet.
  5: layered(
    earth({
      floor: [snail[4], snail[5], '#8fc9d3', '#8ea3bd', '#62769a', '#415173', '#2b3756'],
      floorDepths: [2, 4, 7, 12, 17, 23, 29],
      roof: [grass[3], grass[2], grass[1]],
      side: ['#8ea3bd', '#62769a', '#2b3756'],
      deep,
      joint: '#d8c3b4',
      every: 34,
      fleck: '#ffffff',
    }),
  ),
  6: plate({
    face: '#4d5f7f',
    light: '#7b91a0',
    rim: '#bccbd6',
    seam: '#22294a',
    dark: '#3a4866',
    deep,
    across: 16,
  }),
}
