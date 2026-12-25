// What walking and trying alone never finds out in the marsh: see README.md.
export default [
  { does: 'waiting at the turf until fog comes over it', at: [334, 27], gives: ['lid'] },
  { does: 'waiting at the drain until it rains', at: [287, 27], gives: ['drain'] },
  { does: 'puzzle 4: standing about on the pier in fog', at: [209, 27], gives: ['nest'] },
  { enters: 'the beak of the heron', at: [227, 8], needs: ['marsh/nest'] },
  { does: 'puzzle 4: a boot scraper for the clapper', at: [221, 8], needs: ['nest'], gives: ['trade'] },
  { does: 'puzzle 6: going away from the shy light', at: [133, 55], gives: ['train'] },
  { does: 'puzzle 7: putting the lamp of the boat out', at: [236, 27], gives: ['towed'] },
  { does: 'puzzle 8: knocking on nothing', at: [92, 27], gives: ['house'] },
  {
    does: 'puzzle 9: air into the bell, and the clapper into it',
    at: [169, 27],
    needs: ['trade'],
    gives: ['bell'],
  },
  { does: 'puzzle 10: down with a seat at night, to the lever', at: [215, 53], gives: ['wheel'] },
  { enters: 'puzzle 11: sinking through the empty plank', at: [97, 46] },
  { does: 'puzzle 12: the song of seven', at: [320, 27], gives: ['low'] },
  {
    does: 'puzzle 12: a flame for the stove of the fair',
    at: [219, 53],
    needs: ['low'],
    gives: ['fair'],
  },
  { does: 'puzzle 13: winding the carousel up', at: [70, 26], needs: ['item:key'], gives: ['carousel'] },
  { does: 'puzzle 13: the third time round', at: [77, 26], needs: ['carousel'], gives: ['horse'] },
  {
    enters: 'puzzle 15: the great wheel of the old page, and a glide from it to the Needle',
    at: [177, 13],
    needs: ['gear:handheld', 'gear:umbrella'],
  },
]
