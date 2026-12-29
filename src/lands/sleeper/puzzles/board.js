import { cream, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { slats } from '../country/slats.js'
import { printed } from '../line.js'
import { board, hangAll } from '../parts/board.js'
import { people, talks } from '../texts.js'

// The Works: the board that orders the country, the timetable as it was once printed, and the small bell that
// hangs everything back as it says. Puzzle 12 is the board itself.
const named = (land, name) => land.things.find((one) => one.name === name && !one.away && !one.gone)
const speech = (land, lines) => lines.map(([id, text]) => ({ text, it: named(land, id) }))
const hears = (it, w) => Math.abs(w.hero.x - it.x) < 320

// Cal has something to say about the first one she moves, and then no longer.
function onHang(it, w) {
  const cal = named(it.land, 'cal')
  if (w.on(it.land, 'exchanged')) return
  w.set(it.land, 'exchanged', true, true)
  if (cal) w.say(people.cal.firstExchange, cal)
}

function onFits(it, w) {
  const [cal, wyn] = [named(it.land, 'cal'), named(it.land, 'wyn')]
  if (cal && wyn)
    w.say(
      [
        { text: people.cal.fits, it: cal },
        { text: people.wyn.fits, it: wyn },
      ],
      cal,
    )
}

const bell = {
  touchedBy:{bobbin:true, key:true},
  toolPoint:it=>({x:it.x+36,y:it.y-19}),
  layer: 0,
  reach: 5,
  start: (it) => (it.rung = 9),
  step: (it, w, dt) => void (it.rung += dt),
  prompt: () => 'Ring',
  first: () => 6,
  use(it, w) {
    it.rung = 0
    w.call('bell', it.x, it.y, it, 260, { sound: 'ting' })
    const main = named(it.land, 'board')
    if (!hangAll(main, w) || !hears(it, w)) return 'operate'
    const [cal, wyn] = [named(it.land, 'cal'), named(it.land, 'wyn')]
    if (cal && wyn) w.say(speech(it.land, talks.asPrinted), cal)
    return 'operate'
  },
  // The timetable: twelve stamps in two rows, and a brass bell on the frame.
  paint(it, b, w, t) {
    const { d, disk, ctx } = b
    const [x, y] = [Math.round(it.x) - 38, Math.round(it.y) - 30]
    d(ink, x, y, 66, 27)
    d('#a85c50', x + 1, y + 1, 64, 25)
    d('#e8c99a', x + 3, y + 3, 60, 21)
    ctx.save()
    for (const [n, letter] of [...printed].entries()) {
      if (letter === 'x') continue
      const [u, v] = [x + 4 + (n % 6) * 10, y + 4 + Math.floor(n / 6) * 10]
      d(ink, u, v, 9, 9)
      slats[letter].small(ctx, u + 1, v + 1, 7)
    }
    ctx.restore()
    const swing = it.rung < 1 && !w.reduced ? Math.round(2 * Math.sin(t * 16) * (1 - it.rung)) : 0
    const u = x + 74 + swing
    d(ink, x + 66, y + 3, 9, 3)
    d(peach, x + 66, y + 4, 8, 1)
    disk(ink, u, y + 11, 5, 6)
    disk('#ed965b', u, y + 11, 4, 5)
    d(cream, u - 2, y + 7, 2, 4)
    d(ink, u - 5, y + 16, 11, 2)
    d('#ffcc87', u - 4, y + 16, 9, 1)
    d(ink, u - 1, y + 18, 3, 3)
  },
}

export const works = [
  at(334, 27, board({ id: 'board', sets: 'fits', onHang, onFits })),
  at(347, 27, { id: 'printed', kind: bell, w: 60, h: 34, free: true }),
]
