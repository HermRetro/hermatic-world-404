// Keep simulations and the MCP adapter independent of the rendering library.
import * as voyage from '../frontier/journey.js'
import * as country from '../lands/index.js'
import * as books from '../lands/books/index.js'
import * as blank from '../lands/blank/index.js'
import * as burrows from '../lands/burrows/index.js'
import * as canopy from '../lands/canopy/index.js'
import * as clockwork from '../lands/clockwork/index.js'
import * as deadair from '../lands/deadair/index.js'
import * as edge from '../lands/edge/index.js'
import * as harbour from '../lands/harbour/index.js'
import * as marsh from '../lands/marsh/index.js'
import * as mines from '../lands/mines/index.js'
import * as overflow from '../lands/overflow/index.js'
import * as samehill from '../lands/samehill/index.js'
import * as seam from '../lands/seam/index.js'
import * as sleeper from '../lands/sleeper/index.js'
import * as still from '../lands/still/index.js'
import * as thumbnail from '../lands/thumbnail/index.js'
import * as undercroft from '../lands/undercroft/index.js'
import * as underside from '../lands/underside/index.js'
import * as unfinished from '../lands/unfinished/index.js'
import * as waterworks from '../lands/waterworks/index.js'

const content = {
  books,
  blank,
  burrows,
  canopy,
  clockwork,
  deadair,
  edge,
  harbour,
  marsh,
  mines,
  overflow,
  samehill,
  seam,
  sleeper,
  still,
  thumbnail,
  undercroft,
  underside,
  unfinished,
  waterworks,
}
export const rules = () => voyage
export const lands = () => country
export const landPack = (id) => content[id]
