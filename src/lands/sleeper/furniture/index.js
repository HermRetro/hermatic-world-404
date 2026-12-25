import { cold, mail } from './cold.js'
import { engine, works } from './front.js'
import { dining, lane } from './lane.js'
import { baggage, sleeping } from './sleeping.js'
import { third, van } from './tail.js'

/** What makes the carriages rooms. Nothing of it has a task; whoever gives one of them a task takes it out here. */
export const furniture = [van, third, cold, mail, lane, dining, sleeping, baggage, works, engine]
