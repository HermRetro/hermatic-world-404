import { chart } from './folk/chart.js'
import { ears } from './folk/heard.js'
import { keepers } from './folk/keepers.js'
import { oldPort } from './folk/oldport.js'
import { household } from './folk/row.js'
import { tea } from './folk/tea.js'
import { at } from '../kit/place.js'

/** Everybody who lives in the harbour, now and on the old page. The crews stand with their masts. */
const now = [at(124, 20, ears), keepers, chart, tea, household]
  .flat(3)
  .map((one) => ({ era: 'now', ...one }))
export const people = [...now, ...oldPort]
