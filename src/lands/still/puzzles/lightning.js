import { at } from '../../kit/place.js'
import { carving } from '../../kit/parts/notes/carving.js'
import { lightning } from '../parts/lightning.js'
import { model } from '../parts/model.js'
import { prints } from '../texts.js'

// The stone that stops the storm. The lightning is a ladder that hangs for less than a second. A thing of hers in the
// seventh dent stops the seventh stone, and with it the whole land, while it stands there.
export const storm = [
  lightning(),
  at(101, 4, model()),
  at(110, 4, carving({ text: prints.attic, up: 30, width: 70 })),
]
