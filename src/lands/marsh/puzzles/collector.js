import { at } from '../../kit/place.js'
import { square } from '../../kit/parts/squares/square.js'
import { stilt } from '../parts/stilt.js'
import { bundle, collection, scraper } from '../parts/tidythings.js'

// Puzzle 4. She does not hunt, she tidies. What is in her nest she knows by heart, and whoever wants something
// out of it for good has to leave her something for its place.
const nest = collection.flatMap(({ col, dx, thing, dent }) => [
  at(col, 8, { ...dent, dx }),
  thing ? at(col, 8, { ...thing, dx }) : [],
])

// Cut reeds stand ready on both sides of the lake: with one of them on her head she is a tussock. And there is
// something at the slip that has never belonged anywhere.
const beside = [
  at(239, 27, bundle({ id: 'reeds-east' })),
  at(141, 27, bundle({ id: 'reeds-west' })),
  at(229, 27, scraper({ id: 'boot-scraper' })),
]

export const collector = [stilt, nest, at(216, 7, square({ art: 'marsh-3', roam: 0 })), beside].flat(2)
