export default [
  { enters: 'puzzle 3: on the back of a walker over to the balcony', at: [109, 55] },
  {
    enters: 'puzzle 4: a leap on the right wakes the starlings, and the next step is there',
    at: [140, 27],
  },
  { enters: 'puzzle 4: crawling under the starlings on the left, up to the deck', at: [126, 15] },
  { does: 'puzzle 5: a hand under the goose while she looks', at: [91, 71], gives: ['goose'] },
  { does: 'puzzle 6: one chair less, and the lamp is free', at: [78, 67], gives: ['kitchen-lamp'] },
  { enters: 'puzzle 7: at the end of the gangway when the birds have had enough', at: [98, 53] },
  {
    does: 'puzzle 8: a chair, the sun, and nobody on the empty stand',
    at: [74, 73],
    gives: ['quiz-chair', 'quiz-sun', 'answer'],
  },
  { does: 'puzzle 9: the first valve in its hole', at: [126, 15], needs: ['goose'], gives: ['cage'] },
  {
    does: 'puzzle 9: four valves on one programme',
    at: [130, 15],
    needs: ['goose', 'kitchen-lamp', 'answer'],
    gives: ['carrier'],
  },
  { does: 'puzzle 10: the doormat of the Serial at the door of Sol', at: [149, 15], gives: ['dot'] },
  {
    does: 'sitting at the far end of the prints, with somebody behind her',
    at: [103, 93],
    gives: ['two'],
  },
  {
    does: 'puzzle 11: a cord before every wall',
    at: [113, 15],
    needs: ['carrier'],
    gives: ['rail', 'road/home-deadair', 'great square:deadair'],
  },
  { does: 'puzzle 12: a nightcap for Sol', at: [152, 15], needs: ['item:nightcap'], gives: ['fifth'] },
  {
    does: 'a letter from Fen for Sol',
    at: [156, 15],
    needs: ['letter:sol'],
    gives: ['sent:sol', 'page:sol-2'],
  },
  { enters: 'puzzle 12: over four stars to the old seat', at: [50, 49], needs: ['fifth'] },
  { does: 'puzzle 13: three, one, two', at: [106, 35], gives: ['knock', 'colour'] },
]
