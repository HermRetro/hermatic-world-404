// What walking and trying alone never finds out in the Undercroft.

export default [
  {
    does: 'puzzle 2: two cords put the halves of the writing together',
    at: [138, 16],
    gives: ['lesson'],
  },
  { does: 'puzzle 5: six letters into the holes they belong in', at: [93, 35], gives: ['sorted', 'letter:toma', 'letter:fen', 'letter:una', 'letter:mott', 'letter:ren', 'letter:hob'] }, // prettier-ignore
  { does: 'puzzle 5: the second bag', at: [93, 35], needs: ['sent:toma', 'sent:fen'], gives: ['letter:osa', 'letter:ada', 'letter:bram', 'letter:ash', 'letter:ori'] }, // prettier-ignore
  { does: 'puzzle 5: the third bag', at: [93, 35], needs: ['sent:toma', 'sent:fen', 'sent:una', 'sent:mott', 'sent:ren', 'sent:hob'], gives: ['letter:calwyn', 'letter:luz', 'letter:sol', 'letter:arrow'] }, // prettier-ignore
  { does: 'puzzle 5: the last letter', at: [93, 35], needs: ['sent:osa', 'sent:ada', 'sent:bram', 'sent:ash', 'sent:ori', 'sent:calwyn', 'sent:luz', 'sent:sol', 'sent:arrow'], gives: ['letter:nell'] }, // prettier-ignore
  {
    does: 'puzzle 6: the bob is left alone and carries her to the open lid',
    at: [65, 13],
    gives: ['sundial'],
  },
  { does: 'puzzle 7: the crate is thrown into the mouth of the bell', at: [23, 72], gives: ['supper'] },
  // second half
  {
    does: 'puzzle 8: the comedy in five moments',
    at: [145, 32],
    needs: ['gear:handheld'],
    gives: ['stage'],
  },
  { does: 'through the trap under the stage lies a page', at: [154, 36], needs: ['stage'], gives: ['page:crayon-3'] }, // prettier-ignore
  { does: 'puzzle 9: a wet book outweighs the stone', at: [94, 95], gives: ['lift'] },
  {
    does: 'puzzle 10: she hangs by the neckties until the floor is a wall',
    at: [94, 65],
    gives: ['den'],
  },
  { does: 'puzzle 11: a jump into the old page, and up its stair', at: [102, 55], needs: ['gear:handheld'], gives: ['kitchen'] }, // prettier-ignore
  { does: 'puzzle 12: the cable goes round by the old page', at: [60, 15], needs: ['gear:handheld', 'gear:cable', 'sundial'], gives: ['statue'] }, // prettier-ignore
  { does: 'puzzle 13: the round of the postman, two knocks and a wait', at: [116, 9], gives: ['four'] },
  { does: 'puzzle 14: the lift goes up empty, and the tin man has a free way', at: [124, 55], needs: ['item:key'], gives: ['tin'] }, // prettier-ignore
  // who lives here, and what there is to find
  {
    does: 'a letter for the postman himself',
    at: [105, 35],
    needs: ['letter:pim'],
    gives: ['sent:pim'],
  },
  { does: 'secret: moon, cloud, moon, and up to where the scenery sleeps', at: [140, 32], gives: ['scenery', 'square:undercroft-3'] }, // prettier-ignore
  { does: 'secret: three knocks at the warm door', at: [142, 95], gives: ['warm-door'] },
  { does: 'secret: the bell jar hums back', at: [108, 95], gives: ['glass'] },
  { does: 'secret: the duck comes along to the shore', at: [6, 46], gives: ['duck-ashore'] },
  { does: 'secret: a seat at the long table, then a look at supper', at: [133, 75], needs: ['gear:handheld', 'supper'], gives: ['toasted'] }, // prettier-ignore
]
