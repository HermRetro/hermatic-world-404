// Native, offline, editor and headless hosts have the complete library locally.
// The hosted export substitutes browser.js here, before the bundle is traced.
import * as voyage from './voyage.js'
import * as coast from '../frontier/art/coast.js'
import * as valleys from '../frontier/art/valleys.js'
import * as highlands from '../frontier/art/highlands.js'
import * as rooms from '../interiors/render.js'

import * as paths from '../trails/branches/index.js'
import * as lake from '../trails/districts/lake.js'
import * as west from '../trails/districts/west.js'
import * as east from '../trails/districts/east.js'
import * as north from '../trails/districts/north.js'
import * as lands from './country.js'
import * as books from '../lands/books/index.js'
import * as satchel from '../lands/satchel.js'
const modules = {
  paths,
  lake,
  west,
  east,
  north,
  voyage,
  coast,
  valleys,
  highlands,
  rooms,
  lands,
  books,
  satchel,
}
export const pack = (id) => modules[id]

/** @returns {Promise<void> | undefined} */
export function prepare(game, width) {
  return undefined
}

/** Everything is here already. */
export const gather = () => Promise.resolve()
export const requestJournal = () => Promise.resolve()
export const requestSatchel = (ids, arrived) => Promise.resolve()
