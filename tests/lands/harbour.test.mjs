import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/harbour/index.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// Until the puzzles are there, these signals have nobody who sets them.
const later = ['planks', 'hatch', 'bellrock', 'lid']
