import { at } from '../../kit/place.js'
import { keepsakeFor, person } from '../../kit/parts/folk/person.js'
import { afloat, iceOf } from '../parts/ice.js'
import { people } from '../texts.js'

// Hodge sits in the Cold Van and reads last winter's paper. The ice lifts him, his chair and his case.
const { hodge: his } = people
const short = (w, it) => iceOf(it.land) > 6 && iceOf(it.land) < 76
const long = (w, it) => iceOf(it.land) >= 76

const hodge = person({
  id: 'hodge',
  look: 'hodge',
  act: 'sit',
  on: 'hodge-chair',
  lines: his,
  wears: { scarf: 'given-scarf' },
  // To the window by the stove, when the Moon goes by.
  // With something warm round his neck he goes up and looks at it from the ridge of the yellow house.
  at: [
    { when: ['given-scarf', 'ridge-moon'], to: [78, -17], face: 1, act: 'stand' },
    { when: 'moonlit', to: [9, 0], face: 1, act: 'stand' },
  ],
  says: [
    { line: 'dry', first: true, when: 'case-hodge' },
    { line: 'first', first: true },
    { line: 'longDrink', test: long },
    { line: 'shortDrink', test: short },
    { line: 'moon', when: ['moonlit', '!given-scarf'] },
    { line: 'roof', when: ['given-scarf', '!case-hodge'] },
    { line: 'carrot', when: 'carrot', once: true },
    { line: 'complaint', when: '!case-hodge' },
    { line: 'shelf', when: '!cold' },
    { line: 'key', found: 'square:sleeper-2' },
    { line: 'afterScarf', when: 'given-scarf' },
    { line: 'thaw', when: '!cold', test: (w, it) => !!it.land.state.short },
    { line: 'stick', carrying: 'stick' },
    { line: 'knitting', when: '!given-scarf', again: 1 },
    { line: 'arrival', when: 'arrival' },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...his.later,
  ],
  mutters: [
    { line: 'longDrink', test: long },
    { line: 'shortDrink', test: short },
  ],
})
hodge.kind = afloat(hodge.kind)

// What Wyn has finished for him. He says nothing about it.
const scarf = keepsakeFor({ who: 'hodge', item: 'scarf' })

export const cold = [at(101, 33, hodge, scarf)]
