import { homeAddress } from './address.js'
import { bar } from './bar.js'
import { counter } from './counter.js'
import { fields, wordsAbout } from './fields.js'
import { numbers } from './numbers.js'
import { round } from './round.js'
import { told } from './told.js'
import { window } from './window.js'
import { wrong } from './wrong.js'

/** What makes up the puzzles, one file for each. */
export const puzzles = [
  numbers,
  bar,
  fields,
  wordsAbout,
  wrong,
  told,
  round,
  homeAddress,
  counter,
  window,
]
