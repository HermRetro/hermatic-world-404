import { blind } from './blinds.js'
import { cold, mail } from './cold.js'
import { engine, works } from './front.js'
import { handBrake, iceChest, stamper } from './handy.js'
import { dining, lane } from './lane.js'
import { baggage, sleeping } from './sleeping.js'
import { third, van } from './tail.js'

const blinds = [
  blind({ from: 65, to: 70, top: 30, sill: 33, floor: 34, view: 'noon', left: true }),
  blind({ from: 255, to: 259, top: 31, sill: 33, floor: 34, view: 'sea' }),
  blind({ from: 325, to: 331, top: 30, sill: 33, floor: 34, view: 'wall' }),
]

const handy = [handBrake(27), iceChest(90), stamper(147)]

/**
 * What makes the carriages rooms. Some of it answers, and nothing has a task; whoever gives one of them a task
 * takes it out here.
 */
export const furniture = [
  van,
  third,
  cold,
  mail,
  lane,
  dining,
  sleeping,
  baggage,
  works,
  engine,
  blinds,
  handy,
]
