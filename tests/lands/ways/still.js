// What the Still gives only to whoever thinks of its time. Columns and rows of the land, a row is that of the floor.
export default [
  // Puzzles 1 to 6.
  {
    does: 'puzzle 2: shut in at the end, up all the stairs before 10.5',
    at: [43, 66],
    gives: ['stairs'],
  },
  { does: 'puzzle 3: up the stones, and sitting on the last one', at: [89, 53], gives: ['needle'] },
  // She hangs on the chain of the clockwork while the ring goes by, and that is there since the Last Wheel stands.
  {
    does: 'puzzle 4: her ring reaches the ear, the bolt is drawn',
    at: [140, 11],
    needs: ['clockwork/beat'],
    gives: ['ear'],
  },
  {
    does: 'puzzle 5: the sheet where it was, on the roof of the belfry',
    at: [118, 34],
    gives: ['page:still-column-four'],
  },
  {
    does: 'puzzle 5: column four for Otis, from the edge of a hole',
    at: [34, 56],
    needs: ['page:still-column-four'],
    gives: ['sheet', 'page:still-steward'],
  },
  {
    does: 'puzzle 6: the hatch in what rests on her head',
    at: [98, 66],
    gives: ['hatch', 'square:still-2'],
  },
  { does: 'the square by the Needle comes when she sits', at: [100, 66], gives: ['square:still-1'] },
  // Puzzles 7 to 11. For 8 the mountain has to get past Otis.
  {
    does: 'puzzle 7: the plug sits in the rod while the light stands there, and goes into the tram after it',
    at: [118, 34],
    needs: ['gear:cable', 'ear'],
    gives: ['spark', 'tram'],
  },
  {
    does: 'puzzle 9: the chair under the mountain, and the Regulator is wound without any hurry',
    at: [33, 45],
    gives: ['carillon'],
  },
  {
    does: 'puzzle 10: the chair in the seventh dent, and up the light that stands',
    at: [79, 67],
    gives: ['model'],
  },
  {
    does: 'puzzle 11: the chair in the sixth place, eight before the beginning, and into the wine room',
    at: [25, 74],
    gives: ['chair', 'cellar'],
  },
]
