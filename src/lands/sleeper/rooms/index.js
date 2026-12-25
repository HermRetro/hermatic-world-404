import { carriage } from '../sound.js'
import { cold } from './cold.js'
import { front } from './front.js'
import { lane } from './lane.js'
import { sleeping } from './sleeping.js'
import { tail } from './tail.js'
import { then } from './then.js'

// What is heard in them besides whoever talks. Over the snow and on the ridge of the yellow house it is quiet.
const airs = [
  ['cliff', 'cliff', 'white', 'cliff', 'hush', 'cliff', 'cliff', 'heap', 'cliff', 'cliff'],
  ['station', carriage, 'white', 'station', 'parlour', carriage, 'den', 'heap', 'works', 'den'],
]

/** Ten carriages from the tail to the front, and the air over each of them. */
export const rooms = [...tail, ...cold, ...lane, ...sleeping, ...front].map((room) => ({
  ...room,
  air: airs[room.at[1]][room.at[0]],
  then: then[room.at.join()],
}))
