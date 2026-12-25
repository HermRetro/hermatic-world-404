import { bottom } from './bottom.js'
import { cold } from './cold.js'
import { drums } from './drums.js'
import { face } from './face.js'
import { mott } from './mott.js'
import { shed } from './shed.js'
import { swing } from './swing.js'
import { then } from './then.js'
import { toys } from './toys.js'

// The mountain goes on to the right. Of the upper rooms only ten columns are ours, the Edge has the others.
const rock = '#'.repeat(40)
const shared = '#'.repeat(10) + '*'.repeat(30)
const right = (row, line) => ({ at: [5, row], map: Array(20).fill(line) })

const today = [
  ...shed,
  ...cold,
  ...drums,
  ...mott,
  ...face,
  ...swing,
  ...toys,
  ...bottom,
  right(0, shared),
  right(1, shared),
  right(2, shared),
  right(3, rock),
]

export const rooms = today.map((room) => {
  const old = then[room.at.join()]
  return old ? { ...room, then: old } : room
})
