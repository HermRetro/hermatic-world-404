import { cold } from './cold.js'
import { lane } from './lane.js'
import { guests } from './dining.js'
import { sleepers } from './sleeping.js'
import { van } from './tail.js'
import { travellers } from '../parts/outing.js'
import { third } from './third.js'
import { works } from './works.js'

/** Whoever is on board. */
export const people = travellers([van, third, cold, lane, guests, sleepers, works])
