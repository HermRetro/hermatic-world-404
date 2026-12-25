import { person } from '../kit/parts/folk/person.js'
import { people } from './texts.js'

// Who lives here. Maybe is only somebody for as long as there is ink: the drawing on the bench is an outline of
// `outlines/supper.js`, and this is who it turns into.
const lines = people.maybe
const bottle = 'item:ink'
const all = ['lamp', 'somebody', 'table', 'chair']
/** Three are there and this one is missing. */
const lacks = (name) => all.map((one) => (one === name ? '!' : '') + one)
const back = (w, it) => w.time - it.inked < 6
const thing = (it, name) => it.land.things.find((one) => one.name === name)
const catHere = (w, it) => thing(it, 'cat-lines').real
const eraserBy = (w, it) => {
  const one = thing(it, 'eraser')
  return !one.gone && Math.abs(one.x - it.x) < 190 && Math.abs(one.y - it.y) < 60
}

export const maybe = person({
  id: 'maybe',
  look: 'maybe',
  act: 'sit',
  seat: 16,
  face: 1,
  gone: true,
  lines,
  wears: { ink: 'somebody' },
  at: [
    { when: 'stall', to: [0, 0], face: 1, act: 'work' },
    { when: 'stays', to: [-2, 0], face: 1, act: 'work' },
  ],
  says: [
    // What gives something stands first: the save counts its place. Once by themselves when the evening is there,
    // and again for whoever got up too early.
    { line: 'supper', when: 'supper', found: '!' + bottle, gives: bottle, hail: true },
    { line: 'supper', when: 'supper', found: '!' + bottle, gives: bottle },

    { line: 'first', first: true, hail: true },
    { line: 'ready', when: [...all, '!supper'], hail: true },
    { line: 'stay', when: 'stays', hail: true, once: true },
    { line: 'baked', when: 'stall', hail: true, once: true },
    { line: 'again', first: false, when: '!stays', test: back, hail: true },
    { line: 'dark', when: 'unplugged', test: (w, it) => !catHere(w, it), hail: true, once: true },
    { line: 'eraser', test: eraserBy, once: true },
    { line: 'all', when: 'all', once: true },
    { line: 'checked', when: 'checked', once: true },
    { line: 'cat', test: catHere, once: true },
    { line: 'moth', carrying: 'pot', found: 'home:unfinished-1', once: true },

    { line: 'full', carrying: 'pot', test: (w) => w.carried?.n === 3 },
    { line: 'pot', carrying: 'pot', found: '!' + bottle },
    { line: 'withoutLamp', when: lacks('lamp') },
    { line: 'withoutTable', when: lacks('table') },
    { line: 'withoutChair', when: lacks('chair') },
    { line: 'ready', when: [...all, '!supper'] },
    { line: 'loft', when: 'loft', once: true },
    { line: 'dome', when: 'stall', found: 'road/home-unfinished', once: true },
    { line: 'letter', test: (w) => [...w.found].some((one) => one.startsWith('letter:')), once: true },
    { line: 'lyingDog', when: 'dog-lies', once: true },
    { line: 'shortDog', when: 'dog-short', once: true },
    { line: 'tallDog', when: 'dog-tall', once: true },
    { line: 'afterSupper', when: ['supper', '!stays'], found: bottle },
    { line: 'morning', when: 'stall', hour: [5, 11] },
    { line: 'night', when: 'stall', hour: [21, 5] },
    ...lines.later.map((say) => ({ say, when: 'stall' })),
    { line: 'hat', when: '!stays', found: '!' + bottle, first: false },
    { line: 'return', first: false },
  ],
})
