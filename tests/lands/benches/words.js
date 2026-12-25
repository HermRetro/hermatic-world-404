import { look } from '../../../src/lands/burrows/look.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { sign } from '../../../src/lands/kit/parts/notes/sign.js'
import { note } from '../../../src/lands/kit/parts/notes/note.js'
import { book } from '../../../src/lands/kit/parts/notes/book.js'
import { carving } from '../../../src/lands/kit/parts/notes/carving.js'
import { poster } from '../../../src/lands/kit/parts/notes/poster.js'
import { blackboard } from '../../../src/lands/kit/parts/notes/blackboard.js'
import { label } from '../../../src/lands/kit/parts/notes/label.js'
import { person } from '../../../src/lands/kit/parts/people.js'
import { broken } from '../../../src/lands/kit/text/write.js'
import { journal } from '../../../src/lands/kit/text/pages.js'

export const daybook = journal('daybook', {
  title: 'Day Book',
  look: 'torn',
  pages: {
    cellar: {
      text: 'Find the piece. Find the hole. Turn it till the grain runs true. Then use the thing, or it sulks.',
      art: (pen, w) =>
        pen
          .box(10, 8, 34, 34)
          .use('second')
          .box(50, 12, 24, 24)
          .use('ink')
          .arrow(76, 24, w - 4, 24),
      tall: 50,
      shows: 'A gap, and the square that belongs in it.',
    },
    fire: { text: 'Any fire will keep your place. It is a good listener and it can’t write.' },
  },
})

const crum = {
  title: 'MY CRUM',
  text: 'He runs when I run and stops when I stop. I am 7.',
  art: (pen, w, h) => pen.girl(26, h).use('second').crumb(60, h, 16).use('faint').water(76, h, 24),
  tall: 40,
  shows: 'A girl and a square with two legs, which it does not have.',
}

// A street, a station, a quay and a loft, with everybody in them who has something to say.
export default {
  id: 'words',
  at: [44000, 6404],
  look,
  rooms: [
    {
      at: [0, 0],
      map: `
################################################################################
################################################################################
##......................................########################################
#...........................................H............=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#........................................................=.....................=
#..............................................................................=
#..............................................................................=
#......a.........t....c.....n....m......k.....s.....P......x..l...o...y...f....=
#################################################===============================
#################################################===============================
################################################################################
################################################################################
      `,
      things: {
        a: sign({ text: 'Lower Street\n(was Upper)', points: 1 }),
        t: label({ text: 'Tree, but listen' }),
        c: person({
          id: 'counter',
          look: 'counter',
          says: [
            { first: true, say: ['Four hundred and two. Hold still.', 'Four hundred and three.'] },
            { saw: 'jump', say: 'You went up one and came down one. That’s nothing, then.' },
            { carrying: 'crate', say: 'Is that a new one, or one of mine?' },
            { hour: [22, 6], say: 'Nights are easier. Things hold still, or they think I can’t see.' },
            'I had a system. It’s on the list.',
            'There are more chairs than on Monday. Nobody is to sit until I know why.',
          ],
          mutters: ['…six, seven, the short one…', '…did I do the gate…'],
        }),
        n: note({
          id: 'glove',
          leaves: { text: 'Lost: one glove, right, thrown away in temper.', by: 'N.' },
          look: 'cookery',
        }),
        m: person({
          id: 'mender',
          look: 'mender',
          face: -1,
          strolls: [0, 3],
          says: [
            'Mind the third plank. We’re not on speaking terms.',
            { quiet: true, say: 'Sit as long as you like. The knot’s in no hurry.' },
            { has: 'lantern', say: 'It’s a good lamp. I’ve hung it where I keep walking into it.' },
          ],
          wants: { lantern: { say: 'Oh, that’s where the evening went.', feels: 'glad', sets: 'glad' } },
        }),
        k: person({
          id: 'netboy',
          look: 'netboy',
          says: [
            { first: true, say: 'Shh. It was here. It had corners.' },
            { saw: ['fall', 'splash'], say: 'Do that again but slower.' },
            'If you sit down they come. I can’t sit down. I’ve tried.',
          ],
        }),
        s: sign({ text: 'Ferry', look: 'board', points: -1, stuff: 'pale' }),
        H: sign({ text: 'Lamps & String', look: 'hung', stuff: 'teal', lit: true }),
        P: poster({ look: 'lost', title: 'Lost', text: 'One left. It waves' }),
        x: note({ id: 'crum', leaves: crum, look: 'child', lies: 'pinned' }),
        l: person({
          id: 'station',
          look: 'station',
          says: [
            { first: true, say: 'You’re not on the timetable. Few are.' },
            { carrying: true, say: 'Luggage goes in the van. The van is late.' },
            'The 4:04 has been announced. I don’t like to go further than that.',
            [{ postman: 'Anything for me?' }, 'Nothing for you, Tom. As ever.'],
          ],
          mutters: ['Stand clear. Somebody ought to.'],
        }),
        o: sign({ text: 'NOWHERE', look: 'panel', font: 'bold', stuff: 'blue', lit: true, up: 58 }),
        y: person({
          id: 'postman',
          look: 'postman',
          at: [{ when: 'post', to: [7, 0], face: -1 }],
          says: [
            {
              first: true,
              say: ['You’re “The Occupier”? You don’t look it.', 'Sign nowhere. That’s it.'],
              gives: {
                id: 'occupier',
                look: 'postcard',
                leaves: {
                  text: 'Weather fine. Hill has not moved, whatever they say. Wish you were.',
                  by: 'O.',
                },
              },
              sets: 'post',
            },
            'No street, no number, just “the one with the light on”. I found it in a night.',
          ],
        }),
        f: note({ ...daybook.fire, lies: 'crack' }),
      },
    },
    {
      at: [0, 1],
      map: `
################################################################################
################################################################################
#.....................................==========================================
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#.......................................=......................................=
#..............................................................................=
#..............................................................................=
#..a..b...e....f..n...................d...i...v..g...w...k...t...u...p...q...s.=
###################~~~~~~~~~~~~~~#####==========================================
###################~~~~~~~~~~~~~~#####==========================================
################################################################################
################################################################################
      `,
      things: {
        a: sign({ text: 'Quay 2\nof 1', look: 'stone' }),
        b: person({
          id: 'beekeeper',
          look: 'beekeeper',
          says: [
            { saw: 'fall', say: 'They felt that.' },
            'They only sting what’s in a hurry.',
            { weather: ['rain', 'storm'], say: 'All home. I counted them by the sighing.' },
          ],
          wants: { jar: 'Ah. They were asking after that one.' },
        }),
        e: note({
          id: 'boat',
          leaves: {
            text: 'Dearest W, I knit badly and think of you well. Come halfway. I will bring the other half of the scarf.',
            by: 'C.',
          },
          lies: 'boat',
        }),
        f: person({
          id: 'ferryman',
          look: 'ferryman',
          says: [
            { first: true, say: ['Deep, here. Further along it’s only wide.'] },
            { saw: 'swim', say: 'You’re wet. That’s the fare paid, then.' },
            'I’ve been across. It’s much like this, but they have the good bench.',
          ],
          mutters: ['Two fathoms and a boot.'],
        }),
        n: note({
          id: 'bottle',
          leaves: 'Two short, one long. If you see it, do it back.',
          look: 'slate',
          lies: 'bottle',
        }),
        d: person({
          id: 'diver',
          look: 'diver',
          face: -1,
          says: [
            'It’s dry. I noticed on the way up.',
            'There’s a street down there with the lamps on. Tidy. Nobody about but the grocer.',
          ],
        }),
        i: label({ text: 'Umbrellas. One careful owner', look: 'brass' }),
        v: person({
          id: 'vane',
          look: 'vane',
          says: [
            [{ vane: 'Rain by six.' }, { gauge: 'It’s dry.' }, { vane: 'I said by six.' }],
            { saw: 'jump', say: 'Did you feel it, up there? South.' },
          ],
        }),
        g: person({ id: 'gauge', look: 'gauge', face: -1, says: ['Four drops. One of them was tea.'] }),
        w: poster({ look: 'show', title: 'One night', text: 'Doors at dusk. Bring a chair' }),
        k: poster({ look: 'tea', text: 'Boiling, in fact' }),
        t: poster({ look: 'sea', title: 'Far shore', text: 'Still there' }),
        u: person({
          id: 'clockmaker',
          look: 'clockmaker',
          says: [
            'It isn’t slow. It’s thorough.',
            { saw: 'bell', say: 'That was eleven. I was at nine. One of us is being rude.' },
          ],
          sleeps: [2, 5],
        }),
        p: label({ text: 'Belongs here', look: 'tag', up: 34 }),
        q: label({ text: 'Fig. 31. Found on a stair. Warm.', look: 'card' }),
        s: lamp({ look: 'storm' }),
      },
    },
    {
      at: [0, 2],
      map: `
################################################################################
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..a...b..c...j.......B.........p............g.....M....q.........r......T.....#
################################################################################
################################################################################
################################################################################
################################################################################
      `,
      things: {
        a: crate({ id: 'crate' }),
        g: blackboard({
          text: 'Soup:\nyesterday’s\n(improved)',
          leaves: { title: 'Also', text: 'Bread. Butter if you brought some. The spoon is shared.' },
          id: 'soup',
        }),
        j: jar({ id: 'jar', filled: 'honey' }),
        q: person({
          id: 'keeper',
          look: 'keeper',
          era: 'then',
          says: [
            'Oh! Mind the wet. I’ve only just done here.',
            'You’re early. Or I’m late. Is there still a door?',
          ],
        }),
        M: book({
          id: 'visitors',
          title: 'Visitors',
          cover: 'red',
          leaves: [
            'Looked for a shop. Found a lake. No complaints.',
            'Day trip, party of forty.\nParty of nine.\nTwo of us.\nJust me. Hello.',
          ],
        }),
        B: carving({ text: broken('mind the gap'), glows: 'boxed' }),
        T: poster({ look: 'rail', title: 'The Night Line', text: 'Everywhere, eventually' }),
        b: lantern({ id: 'lantern' }),
        c: loaf({ id: 'loaf' }),
        p: person({
          id: 'giver',
          look: 'mender',
          strolls: [0, 6],
          says: [
            { say: 'Here. It’s heavier than it looks.', gives: jar({ id: 'gift' }) },
            { say: 'Again?', again: 1 },
          ],
          wants: { crate: { say: 'That’s the one.', sets: 'boxed' } },
        }),
        r: note({ id: 'long', leaves: 'Mind the step. '.repeat(90), lies: 'pinned' }),
      },
    },
  ],
}
