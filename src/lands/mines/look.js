import { backing } from '../kit/paint/matter.js'
import { passes } from './look/growth.js'
import { materials } from './look/matter.js'
import { walls } from './look/walls.js'
import { waveOf } from './parts/voices.js'

const { rock, ...backs } = walls

// Black and still. What moves is a line of light that goes out from whatever was touched.
export const look = {
  materials,
  back: rock,
  backs,
  passes,
  wave: waveOf,
  water: { skin: '#8fd8e0', glint: '#4fb8c9', shallow: '#1d4a66', deep: '#101c40' },
  // Then it was the end of a shift, and every lamp hung on its hook.
  pages: { then: { back: backing({ tones: ['#221c38', '#2a2242', '#33294b', '#3e3155'] }) } },
}
