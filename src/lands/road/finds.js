import { archFinds } from './secrets/arch.js'
import { catFinds } from './secrets/cat.js'
import { caveFinds } from './secrets/cave.js'
import { heightFinds } from './secrets/heights.js'
import { hornFinds } from './secrets/horn.js'
import { postFinds } from './secrets/post.js'
import { ruinFinds } from './secrets/ruins.js'
import { shoreFinds } from './secrets/shore.js'
import { tollFinds } from './secrets/toll.js'
import { waterFinds } from './secrets/water.js'

// The secrets of the road itself. Those in the hollows beside its rides stand in `pockets/`, the dry room behind the
// falls with its puzzle, and the back of a head in the telescope.
export const finds = [
  hornFinds,
  shoreFinds,
  catFinds,
  archFinds,
  postFinds,
  waterFinds,
  tollFinds,
  ruinFinds,
  caveFinds,
  heightFinds,
]
