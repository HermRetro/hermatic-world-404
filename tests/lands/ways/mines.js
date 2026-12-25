// What a sound has to do in the Echo Mines, and when. Nobody finds that by walking and trying.
export default [
  // The slab comes down with the ring of the stump beside it, and the rubble after it.
  { does: 'What You Are Standing On', at: [85, 15], gives: ['slab'] },
  // The singing stone thrown against the stump, so that two voices reach the stone with two halves at once.
  { does: 'Both at Once', at: [58, 55], gives: ['canon'] },
  // The lamp that goes dark at the ring of the needle, brought to Una.
  { does: 'One Too Many', at: [60, 13], gives: ['item:fork'] },
  // Her own bell turns the points behind her, and the next trip goes up to the ledge of the night watch.
  { enters: 'Behind You, the cart to the Night Watch', at: [142, 13], needs: ['slab'] },
  // One leap at the dip, and over its back to the empty bed.
  { does: 'Out of Bed', at: [26, 74], gives: ['hatch'] },
  // Four stones on the trestle, struck as the ring of the first goes by, so that all reach the heart together.
  { does: 'the Work Song', at: [78, 43], gives: ['heart'] },
  // The low stone, and the other one when the mouth sings the first part again.
  { does: 'the Canon', at: [20, 55], needs: ['on:mines/canon'], gives: ['plug'] },
  // The needle on the shore, and the stump in the pool as the slow ring crosses the white one.
  { does: 'Quicker Wet', at: [127, 45], gives: ['grate'] },
  { does: 'A Touch Late, over her cable', at: [128, 35], needs: ['gear:cable'], gives: ['wire'] },
  // The bell set down just right of the low stone.
  { does: 'Where Would You Have to Stand', at: [138, 73], gives: ['ledger'] },
  // As the four far lamps stand to their song: the low stone under felt, the bell on the shelf.
  {
    does: 'The Second Row',
    at: [144, 67],
    needs: ['gear:handheld', 'tape:nightwatch'],
    gives: ['cup'],
  },
  // Long, short, long.
  { does: "Tuesday's Knock", at: [13, 29], gives: ['tuesday'] },
  // ---- what nobody is sent to
  { does: 'the folding chair of the lift man', at: [13, 15], gives: ['sat'] },
  // Her hand bell in both arms, over to Una.
  { does: 'the bell shown to Una', at: [53, 13], gives: ['belled'] },
  { does: 'a fall that counts on the board', at: [60, 13], gives: ['bumped'] },
  { does: 'the tape in the cabin', at: [149, 13], gives: ['tape:nightwatch'] },
  { does: 'the lens in the ring of the cabin', at: [153, 13], needs: ['item:lens'], gives: ['beam'] },
  { does: 'the fork on the bell jar', at: [118, 35], needs: ['item:fork'], gives: ['jar'] },
  { does: 'the fifth place at the table', at: [142, 78], needs: ['cup'], gives: ['fifth'] },
  { does: "Una's letter", at: [53, 13], needs: ['letter:una'], gives: ['sent:una'] },
  // Up the shadow of a ladder, as long as the lamp over the hall burns.
  { does: 'the shelf under the lamp', at: [55, 39], needs: ['home:mines-2'], gives: ['page:nell-10'] },
  { does: 'the drawing leaning in Three for People', at: [24, 4], gives: ['page:kit-5'] },
  { does: 'the paper on the cabin wall', at: [149, 13], gives: ['page:visitors-3'] },
  // Its bed is empty after one leap at the dip.
  { does: 'what lies under the Old One', at: [5, 73], needs: ['hatch'], gives: ['odd:mines'] },
  // Sat down beside for a while on the last of the four stones.
  { does: 'the girl on the trestle', at: [97, 43], gives: ['girl:mines'] },
]
