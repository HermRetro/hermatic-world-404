// What nobody finds out in the Unfinished by walking and trying: its numbered puzzles, each from where it is done.
// Room 5,0 is the sky over the last line. Nothing leads up there and nothing is in it: she only sees it.
export default [
  { does: 'puzzle 1: a pot on the head of the duck, and get it back from it', at: [8, 54], gives: [] }, // prettier-ignore
  { does: 'puzzle 2: a pot into the stair, up it, and take the pot out again from the edge above', at: [59, 31], gives: ['unfinished/over-the-step'] }, // prettier-ignore
  { does: 'puzzle 3: a pot into the mouse hole, and crawl in', at: [54, 54], gives: ['unfinished/mouse-house'] }, // prettier-ignore
  { does: 'puzzle 4: sit down in the gap of the shelves, so that the dog lies in it, then pour', at: [98, 54], gives: ['unfinished/draught'] }, // prettier-ignore
  { does: 'puzzle 5: a pot into the manhole one stands on', at: [164, 36], gives: ['unfinished/minded'] }, // prettier-ignore
  { does: 'puzzle 6: wait until the eraser has been at the side of the cupboard, then pour', at: [126, 54], gives: ['unfinished/forgotten-ring', 'odd:unfinished'] }, // prettier-ignore
  { does: 'puzzle 7: the dog into the gap of the broad tower, up it, over the kitchen steps to the pin', at: [121, 36], gives: ['tower-b', 'pin', 'unfinished/pin', 'on:road/home-unfinished', 'great square:unfinished'] }, // prettier-ignore
  { does: 'puzzle 8: all four pots into the four rings of the street, and sit down on the chair', at: [174, 36], gives: ['supper', 'item:ink'] }, // prettier-ignore
  { does: 'puzzle 9: ink for the dog from the step, looking up the cliff, so that it is over the lower floor', at: [65, 34], gives: ['unfinished/hound', 'dog-tall'] }, // prettier-ignore
  { does: 'puzzle 9: ink for the dog on level ground, where it can only lie', at: [92, 54], gives: ['dog-lies'] }, // prettier-ignore
  { does: 'puzzle 9: ink for the dog from the book, so that its legs are one square long', at: [87, 54], gives: ['dog-short'] }, // prettier-ignore
  { does: 'puzzle 10: sit still with a pot until the compasses have been, and ride the moon', at: [212, 34], gives: ['unfinished/compasses', 'square:unfinished-2'] }, // prettier-ignore
  { does: 'puzzle 11: bring the wing its square', at: [28, 31], needs: ['square:edge-3'], gives: ['home:edge-3'] }, // prettier-ignore
  { does: 'puzzle 12: a pot into the can, the dog into the gap, and one pot for both towers', at: [113, 36], gives: ['loft', 'unfinished/loft'] }, // prettier-ignore
  { does: 'puzzle 13: throw a pot up at the ring, and climb', at: [24, 56], gives: ['page:unfinished-folded'] }, // prettier-ignore
  { does: 'secret: the square leaf falls out of the tree once it has ink, and comes to whoever sits', at: [70, 36], gives: ['square:unfinished-1'] }, // prettier-ignore
  { does: 'secret: the square goes home into the front of the stuck drawer', at: [59, 48], needs: ['square:unfinished-1'], gives: ['hole:unfinished-1', 'home:unfinished-1'] }, // prettier-ignore
  { does: 'secret: through the screen into the hill along the old line, and let go inside', at: [66, 34], needs: ['gear:handheld'], gives: ['unfinished/white-line', 'first-sheet'] }, // prettier-ignore
  { does: 'secret: through the screen past the end of the paper', at: [222, 34], needs: ['gear:handheld'], gives: ['girl:unfinished'] }, // prettier-ignore
  { does: 'secret: sit down in the place that has been left free, until the country is there', at: [222, 34], gives: ['country'] }, // prettier-ignore
  { does: 'secret: ink for the house, and from its roof up to the book', at: [183, 34], gives: ['page:visitors-8'] }, // prettier-ignore
  { does: 'secret: a pot for whoever sits in the upper window', at: [183, 34], gives: ['cat-lines'] },
  { does: 'secret: ink for the tree, and from its crown to the stamp', at: [70, 36], gives: ['unfinished/stamp'] }, // prettier-ignore
  { does: 'secret: a cable from one socket to the other', at: [70, 54], needs: ['gear:cable'], gives: ['unplugged'] }, // prettier-ignore
  { does: 'secret: with the bottle, everything filled for good', at: [160, 36], needs: ['item:ink'], gives: ['stays', 'stall', 'all', 'unfinished/fireside'] }, // prettier-ignore
  { enters: 'up the cliff over the stair', at: [50, 25], needs: ['unfinished/over-the-step'] },
]
