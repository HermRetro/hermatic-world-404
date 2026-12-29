import { at } from '../kit/place.js'
import { pair } from './parts/touch.js'
import * as cellar from './toys/cellar.js'
import * as chairs from './toys/chairs.js'
import * as desk from './toys/desk.js'
import * as large from './toys/large.js'
import * as sea from './toys/sea.js'

// What answers when she touches it and is no riddle: in the library on the left, in the sea on the same square
// on the right. Rooms from west to east, storeys from above to below.
const both = (toy, more) => pair(toy, toy, more)
const free = { free: true }

export const touch = [
  // The Returns, the Hem, and the floor below it.
  at(18, 14, pair(large.slide)),
  at(22, 17, pair(desk.stampMachine('TUESDAY'))),
  at(36, 17, pair(desk.counter)),
  at(31, 36, pair(large.hollow)),
  at(33, 30, both(large.looseEnd, { free: true, place: (w, it) => [it.homeX, large.endOfThread(it)] })),
  at(31, 43, pair(chairs.armchair)),
  at(22, 57, both(large.bucket)),
  at(36, 57, pair(cellar.coatstand, sea.coral)),

  // Both galleries.
  at(43, 17, pair(chairs.bust, sea.sunkenHead(chairs.bust))),
  at(48, 17, pair(chairs.globe, sea.horse, free)),
  at(52, 17, pair(desk.telescope)),
  at(56, 17, pair(chairs.armchair)),
  at(86, 17, pair(cellar.piano, sea.horse, free)),
  at(99, 17, pair(desk.bottle)),
  at(115, 17, pair(cellar.gramophone, sea.conch)),

  // The Reading Room and its tables.
  at(77, 37, pair(cellar.coatstand)),
  at(88, 37, pair(null, sea.starfish)),
  at(101, 34, pair(desk.typewriter, sea.squirts)),
  at(113, 34, pair(chairs.lamp, sea.anemone)),

  // The Low Stacks, the cellar and the tunnel.
  at(49, 55, pair(desk.tube)),
  at(92, 56, pair(cellar.jars, sea.squirts)),
  at(109, 56, pair(chairs.armchair)),
  at(111, 56, pair(chairs.lampOnBooks)),
  at(124, 57, pair(desk.tube, sea.urchin)),
  at(131, 57, pair(cellar.coatstand, sea.coral)),

  // The Rim. What lies here belongs to somebody who has bigger pockets.
  at(144, 4, both(large.match, { dx: 3, reach: 3 })),
  at(156, 4, both(large.thimble, { touchedBy: { fork: true } })),

  // The Narrows.
  at(128, 34, pair(chairs.globe, sea.urchin)),
  at(126, 35, pair(large.drawer, null, free)),
  at(150, 37, pair(cellar.knight, sea.horse)),
  at(148, 28, pair(desk.rollmap)),
  at(157, 37, pair(desk.typewriterOnTable, sea.crab)),

  // The attic of the Lamp, the ledge, the castle, the Bottom.
  at(175, 17, pair(desk.sheeted, sea.clam)),
  at(179, 17, pair(large.clip, null, { touchedBy: { fork: true } })),
  at(186, 17, pair(chairs.clock, sea.starfish)),
  at(194, 29, pair(large.paintedDoor, null, { dx: 4 })),
  at(191, 3, both(large.sugar)),
  at(195, 3, both(large.button)),
  at(171, 37, pair(large.thermometer, null, { reach: 3, touchedBy: { umbrella: true } })),
  at(186, 37, pair(cellar.armour, sea.diver)),
  at(188, 37, pair(chairs.bust, sea.sunkenHead(chairs.bust))),
  at(162, 57, pair(chairs.lampOnBooks, sea.anemone)),
  at(170, 57, pair(desk.typewriterOnTable, sea.crab)),
]
