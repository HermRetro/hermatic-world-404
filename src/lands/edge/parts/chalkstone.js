import { load } from '../../kit/parts/loads/load.js'
import { plot } from '../../kit/parts/loads/pictures.js'

// What lies about here to be lifted. A block of chalk with one flat side, the kind the stranger hangs into his
// rope, and a lump of flint, which weighs as much and which nobody wants.
const block = [
  '..KKKKKKKKKKKK..',
  '.KLLLLLLLLLLLLK.',
  'KLLFFFFFFFLLFFFK',
  'KLFFFFFMMFFFFMMK',
  'KLFFMFFFFFFFFMSK',
  'KFFFMFSSSFFFFMSK',
  'KFFFFSFSFSFFFMSK',
  'KLFFFSFSFSFFMMSK',
  'KFFFFFSSSFFFFMSK',
  'KFFMFFFSFFFFMMSK',
  'KFMMFFFFFFMMMSSK',
  'KMMMMFFMMMMSSSSK',
  '.KSSSSSSSSSSSSK.',
  '..KKKKKKKKKKKK..',
]
const lump = [
  '......KKKK......',
  '...KKKPPPPKKK...',
  '..KPPPWWWPPPPK..',
  '.KPPDDDDDWPDDPK.',
  '.KPDDLLDDDDDDDK.',
  'KPDDLLDDDDDDDDPK',
  'KPDDLDDDDDEEDDPK',
  'KPDDDDDDDEEDDDPK',
  'KPDDDDEDDDDDDDDK',
  'KWDDDEEEDDDDDEPK',
  'KPDDDDDDDDDDEEPK',
  '.KPDDDDDDDEEEPK.',
  '.KKPPPDDEEPPPKK.',
  '...KKKKKKKKKK...',
]
const drawBlock = (b) =>
  plot(b, block, { K: '#2b2b48', L: '#fff3e2', F: '#ead9d3', M: '#cfbcc2', S: '#a998ab' })
const drawLump = (b) =>
  plot(b, lump, { K: '#2b2b48', P: '#cfbcc2', W: '#fff3e2', L: '#a998ab', D: '#524d6d', E: '#41395a' })

const heavy = { w: 16, h: 14, weight: 2, solid: true }

/** One of the six blocks he can use, by its `id`: `stone-horn`, `stone-keys` ... */
export const chalkstone = (more) => load({ name: 'chalkstone', ...heavy, paint: drawBlock, ...more })

/** A lump of flint. */
export const flint = (more) => load({ name: 'flint', ...heavy, paint: drawLump, ...more })
