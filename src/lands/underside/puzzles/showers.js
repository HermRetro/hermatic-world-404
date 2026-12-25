import { at } from '../../kit/place.js'
import { note } from '../../kit/parts/notes/note.js'
import { write } from '../../kit/text/write.js'
import { twice } from '../look/pair.js'
import { boardShape, boardTall, boardTop, iron, ironer, scorch } from '../parts/iron.js'
import { drips } from '../parts/drips.js'
import { pulls } from '../parts/pulls.js'
import { prints } from '../texts.js'

// The wrong iron. A shelf is five squares high and she jumps three. A load of the other side bears her up, and the
// only iron there is stands on the floor of the bath house: she has to become somebody else without it. The shower
// turns her over each time she passes, so on either side of it she is always the same one, until it is dry.
const land = { at: [1200, 2564] }

/** Where the iron stands, and where another one was forgotten for a moment. */
const [board, burnt] = [147.6, 142]

// The number is printed one way up and the duck over it the other.
function ticket(pen, width) {
  pen.from(width >> 1)
  pen.ruler().box(-36, 3, 72, 60)
  for (let y = 8; y < 60; y += 6) pen.use('faint').disk(-36, y, 2).disk(36, y, 2)
  // On its back, with its feet in the air.
  pen.use('second').fill([-14, 20, 11, 20, 15, 15, 13, 27, 5, 31, -9, 31, -14, 27])
  pen.disk(-15, 30, 4).use().dot(-16, 31).line(-20, 31, -24, 32).line(-20, 32, -23, 33)
  pen.line(-3, 20, -4, 13).line(4, 20, 5, 13).line(-7, 12, -3, 13).line(2, 12, 6, 13)
  pen.glue(-17, 36, (b) => {
    b.ctx.imageSmoothingEnabled = false
    b.ctx.scale(2, 2)
    write(b, prints.ticket, 0, 0, { color: '#5c344a', font: 'bold' })
  })
  pen.glue(26, 12, (b) => {
    b.ctx.scale(-1, -1)
    write(b, prints.ticketFine, 0, 0, { color: '#8f4d63', font: 'small' })
  })
}

export const showers = [
  twice({ id: 'ironing-boards', land, col: board, floor: 15, face: 5, ...boardShape }),
  at(147, 14, { ...boardTop, id: 'board-top', dx: 10 }),
  at(147, 14, iron({ dx: 10, dy: -boardTall, free: true })),
  scorch({ land, col: burnt, row: 18 }),
  ironer({ land, col: burnt, row: 18 }),

  pulls({
    id: 'shower-chain',
    land,
    cols: [
      [146, 35],
      [152, 34],
    ],
    floor: 34,
    face: 18,
    pours: 149,
    sets: 'shower-off',
  }),
  at(149, 33, drips({ w: 64, h: 240 })),

  at(
    122,
    28,
    note({
      id: 'ticket',
      look: 'torn',
      leaves: { text: prints.ticket, art: ticket, tall: 66, shows: prints.ticketShows },
    }),
  ),
]
