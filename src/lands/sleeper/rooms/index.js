import { cold } from './cold.js'
import { front } from './front.js'
import { lane } from './lane.js'
import { sleeping } from './sleeping.js'
import { tail } from './tail.js'
import { then } from './then.js'

/** Ten carriages from the tail to the front, and the air over each of them. */
export const rooms = [...tail, ...cold, ...lane, ...sleeping, ...front].map((room) => ({
  ...room,
  then: then[room.at.join()],
}))
