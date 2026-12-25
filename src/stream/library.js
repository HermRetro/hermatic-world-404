// Native, offline, editor and headless hosts have the complete library locally.
// The hosted export substitutes browser.js here, before the bundle is traced.
import * as voyage from './voyage.js'
import * as coast from '../frontier/art/coast.js'
import * as valleys from '../frontier/art/valleys.js'
import * as highlands from '../frontier/art/highlands.js'
import * as rooms from '../interiors/render.js'

import * as paths from '../branches.js'
import * as lake from '../districts/lake.js'
import * as west from '../districts/west.js'
import * as east from '../districts/east.js'
import * as north from '../districts/north.js'
import * as lands from './country.js'
const modules = { paths, lake, west, east, north, voyage, coast, valleys, highlands, rooms, lands }
export const pack = (id) => modules[id]

/** @returns {Promise<void> | undefined} */
export function prepare(game, width) {
  return undefined
}

export const requestJournal = () => Promise.resolve()
