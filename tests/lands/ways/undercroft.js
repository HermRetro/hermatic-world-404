// What walking and trying alone never finds out in the Undercroft.

export default [
  { does: 'puzzle 2: two cords put the halves of the writing together', at: [138, 16], gives: ['lesson'] },
  { does: 'puzzle 5: six letters into the holes they belong in', at: [93, 35], gives: ['sorted', 'letter:toma', 'letter:fen', 'letter:una', 'letter:mott', 'letter:ren', 'letter:hob'] }, // prettier-ignore
  { does: 'puzzle 5: the second bag', at: [93, 35], needs: ['sent:toma', 'sent:fen'], gives: ['letter:osa', 'letter:ada', 'letter:bram', 'letter:ash', 'letter:ori'] }, // prettier-ignore
  { does: 'puzzle 5: the third bag', at: [93, 35], needs: ['sent:toma', 'sent:fen', 'sent:una', 'sent:mott', 'sent:ren', 'sent:hob'], gives: ['letter:calwyn', 'letter:luz', 'letter:sol', 'letter:arrow'] }, // prettier-ignore
  { does: 'puzzle 5: the last letter', at: [93, 35], needs: ['sent:osa', 'sent:ada', 'sent:bram', 'sent:ash', 'sent:ori', 'sent:calwyn', 'sent:luz', 'sent:sol', 'sent:arrow'], gives: ['letter:nell'] }, // prettier-ignore
  { does: 'puzzle 6: the bob is left alone and carries her to the open lid', at: [65, 13], gives: ['sundial'] },
  { does: 'puzzle 7: the crate is thrown into the mouth of the bell', at: [23, 72], gives: ['supper'] },
  // second half
]
