export default {
  id: 'twilight-ruins',
  name: 'Twilight Ruins',
  start: 4,
  accent: '#ff98aa',
  terrain: 'ruins',
  // The lake sets the floor through column 20. Climb from its lip in three
  // spans to the millrace, then cross the belfry ridge to the level court.
  profile: [
    [116, 83, 105, 140],
    [112, 164, 100, 75],
    [102, 108, 57, 48],
    [105, 114, 130, 130],
    [147, 199, 234, 245],
  ],
  hearths: { 'main:24': 2708, 'main:32': 3825 },
  camps: [16, 24, 32],
  extraCoins: [31],
  trails: [
    {
      id: 'bell-tower',
      access: ['lift', 'lift'],
      name: 'Bell Tower',
      offsets: [-16, -71, -121, -131, -131, -81, -27],
      from: 19,
      to: 27,
      rise: -372,
      cart: 'ember',
      requiresBells: true,
      stops: [3, 2],
    },
    {
      id: 'mirror-grotto',
      access: ['tunnel', 'tunnel'],
      name: 'Mirror Grotto',
      offsets: [15, 66, 84, 33, 33, 33, -7],
      from: 32,
      to: 40,
      rise: 334,
      stops: [3, 2],
    },
  ],
  // The disused line runs under the crystal hill and out into the snow.
  passages: [{ from: 35, to: 57, mouths: ['gate', 'snowshed'] }],
  bells: [17, 29],
  stags: [2965],
  kingfishers: [2520, 3140],
}
