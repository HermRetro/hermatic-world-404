// The Hooks, behind the fold, where every round begins.
import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { cloak } from '../parts/cloak.js'
import { signs } from '../texts.js'

export const hooks = [
  at(95, 36, cloak({ id: 'cloak' })),
  at(97, 36, label({ id: 'rounds', text: signs.firstHook, look: 'stake', up: 12 })),
]
