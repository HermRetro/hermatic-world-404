import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { applauseCord, applauseSign } from '../parts/applause.js'
import { flock } from '../parts/starlings.js'
import { valve } from '../parts/valve.js'
import { people } from '../texts.js'

// 7, Sunny Spells. In the bank of the Weather lies a hollow without a door. The gangway of the Quiz goes right
// through that place, and a wall only keeps out whoever is outside when it comes.
const { weatherMan: his } = people
const valveLies = (w) => {
  const it = w.lands.get('deadair').things.find((one) => one.name === 'valve-w')
  return !it.moved
}

export const sunnySpells = [
  at(
    85,
    53,
    person({
      id: 'weather-man',
      look: 'forecaster',
      page: 'now',
      clears: 40,
      act: 'point',
      up: 0.1,
      face: 1,
      says: [
        { say: his.first, first: true, hail: true, once: true },
        { say: his.noSun, when: 'sun-gone' },
        { say: his.carrier, when: 'carrier', once: true },
        { say: his.cloudNine, when: 'cloud-nine', once: true },
        { say: his.moon, found: 'road/home-deadair', hour: [20, 5] },
        { say: his.sunnySpells, test: valveLies },
        { say: his.cloud, when: '!colour' },
        his.return,
        ...his.later,
      ],
      mutters: [{ say: his.sunnySpells, test: valveLies }, his.return, his.later[1]],
    }),
  ),
  at(98, 53, valve({ id: 'valve-w', from: 1 })),
  at(86, 43, applauseCord({ id: 'applause', hang: true, long: 9, page: 'quiz' })),
  at(83, 48, applauseSign({ id: 'applause-sign', page: 'quiz' })),
  // They sit over the roof of the house, where nobody has to go by.
  at(
    67,
    48,
    flock({
      id: 'birds-hall',
      arms: [
        [20, 34, 40],
        [38, 24, 22],
      ],
      under: [62, 46.5, 73, 50.3],
      hangs: 64,
      whirl: [104, 20, 0],
    }),
  ),
]
