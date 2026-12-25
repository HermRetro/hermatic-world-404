import { hanging, night } from './look/far.js'
import { fireStars } from './look/firemap.js'

// What lies behind the land: far down another water with the evening in it, and along the top of everything
// another shore that hangs as this one does. `actors` and `front` are for whoever brings life.
const [water, hills] = [3440, 2700]

export const behind = {
  layers: [
    { name: 'stars', depth: 0.6, y: water, art: { ...night(), live: fireStars } },
    {
      name: 'deep',
      depth: 0.5,
      y: hills - 30,
      art: hanging({
        tones: ['#2a6b85', '#286380', '#4f8fa0'],
        high: 46,
        tall: 44,
        seed: 4,
        long: 1600,
      }),
    },
    {
      name: 'shore',
      depth: 0.28,
      y: hills,
      art: hanging({
        tones: ['#1d4a63', '#1a4259', '#3f7f8f'],
        high: 40,
        tall: 82,
        seed: 9,
        long: 1920,
      }),
    },
  ],
}
