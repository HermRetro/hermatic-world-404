import assert from 'node:assert/strict'
import test from 'node:test'
import { find } from '../../src/lands/kit/parts/finds/find.js'
import { gift } from '../../src/lands/kit/parts/finds/gift.js'
import { skySquare } from '../../src/lands/kit/parts/finds/skysquare.js'
import { handOver, letterFor, person } from '../../src/lands/kit/parts/folk/person.js'
import { hole } from '../../src/lands/kit/parts/squares/hole.js'
import { square } from '../../src/lands/kit/parts/squares/square.js'
import { tape } from '../../src/lands/kit/parts/tapes/tape.js'
import { spoken } from '../../src/lands/kit/text/front.js'
import { aloud } from '../../src/page/aloud.js'
import { open } from '../helpers/land.mjs'
import { look } from '../helpers/look.js'

const [left, top] = [52000, 6404]
const row = (text) => '#' + text.padEnd(38, '.') + '#\n'
const room = (text) =>
  '#'.repeat(40) + '\n' + row('').repeat(14) + row(text) + ('#'.repeat(40) + '\n').repeat(4)

/** Puts one thing before her and hears what the page says while she walks to it and presses E. */
function hears(things, { found = [], ticks = 200 } = {}) {
  const def = {
    id: 'try',
    at: [left, top],
    look,
    rooms: [{ at: [0, 0], map: room(things.b ? '...a...b' : '...a'), things }],
  }
  const it = open(def, { x: left + 4 * 16 + 5, y: top + 256, found })
  const told = []
  const voice = aloud({
    set textContent(text) {
      if (text) told.push(text)
    },
  })
  const hear = (keys, ticks) => {
    for (let i = 0; i < ticks; i++) {
      it.run(i && keys === 'use' ? '' : keys)
      voice.tell(it.w, spoken)
    }
  }
  hear('', 20)
  hear('use', ticks)
  return { ...it, told, hear }
}

test('Whatever she gets is told once, by its name', () => {
  for (const [thing, text] of [
    [find({ id: 'spoon', name: 'a soup spoon', way: 'take' }), 'She has a soup spoon.'],
    [find({ id: 'acorn', way: 'take' }), 'She has an acorn.'],
    [skySquare({ sky: 'rain' }), 'She has a square of rain.'],
    [tape({ tune: 'homeward' }), 'She has a tape, Homeward.'],
    [gift({ gear: 'cable' }), 'She has the cable. Press E at a socket or a ring.'],
  ])
    assert.deepEqual(hears({ a: thing }).told, [text])
})

test('Letters are told when she gets them and when she gives them, also while somebody speaks', () => {
  const it = hears({ a: find({ id: 'spoon' }) })
  it.told.length = 0
  it.w.say('Six letters. Off you go.')
  handOver(it.w)
  it.hear('', 60)
  assert.deepEqual(it.told, [
    'Six letters. Off you go. She has a letter for Toma, a letter for Fen, a letter for Una, ' +
      'a letter for Mott, a letter for Ren and a letter for Hob.',
  ])
  const { told, w } = hears(
    {
      a: person({ id: 'fen', look: 'fen', says: ['Hm.'] }),
      b: letterFor({ who: 'fen', says: 'From her?', reward: 'item:key' }),
    },
    { found: ['letter:fen'], ticks: 1500 },
  )
  assert.ok(w.found.has('sent:fen'))
  assert.deepEqual(told, ['From her? Fen has the letter. She has the key.'])
})

test('A square that comes home is told', () => {
  const { told, hear, h, w, thing } = hears(
    { a: square({ id: 'moss', home: 'gap', tame: true }), b: hole({ id: 'gap' }) },
    { ticks: 60 },
  )
  for (let i = 0; i < 40 && !thing('gap').filled; i++) hear(h.x < left + 8 * 16 ? 'right' : '', 30)
  assert.ok(thing('gap').filled && w.found.has('try/moss'))
  assert.equal(told.at(-1), 'The square is in its place.')
})
