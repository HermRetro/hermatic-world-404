// The Hooks, behind the fold, where every round begins.
import { at } from '../../kit/place.js'
import { label } from '../../kit/parts/notes/label.js'
import { cloak, inHand } from '../parts/cloak.js'
import { signs } from '../texts.js'

export const hooks = [
  at(95, 36, cloak({ id: 'cloak' }), inHand()),
  // On top of the post, where it hides neither the hooks nor her.
  at(95, 36, label({ id: 'rounds', text: signs.firstHook, look: 'stake', width: 130, up: 58 })),
]
