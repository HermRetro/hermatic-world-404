import { cellars } from './cellars.js'
import { lane } from './lane.js'
import { square } from './square.js'
import { street } from './street.js'
import { then } from './then.js'
import { tower } from './tower.js'

export const rooms = [...street, ...square, ...lane, ...tower, ...cellars].map((room) => ({
  ...room,
  then: then[String(room.at)],
}))
