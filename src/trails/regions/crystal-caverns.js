export default {
  id: 'crystal-caverns',
  name: 'Crystal Caverns',
  start: 9,
  accent: '#80eee6',
  terrain: 'cave',
  // Two fault bowls separated by the camp spur. Leave a shelf over Echo Lake.
  profile: [
    [264, 315, 367, 362],
    [328, 342, 398, 442],
    [421, 370, 370, 394],
    [380, 325, 310, 332],
    [284, 236, 225, 175],
  ],
  hearths: { 'main:40': 4335 },
  camps: [40, 48],
  trails: [
    {
      id: 'crystal-deep',
      access: ['tunnel', 'tunnel'],
      name: 'Crystal Deep',
      offsets: [8, 63, 114, 114, 114, 59, 46],
      from: 42,
      to: 50,
      rise: 404,
      cart: 'amethyst',
      stops: [2, 3],
    },
  ],
  passages: [],
  bells: [],
  stags: [],
  kingfishers: [],
}
