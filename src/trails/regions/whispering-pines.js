// The owl sits on the right end of the winch beam when it comes home.
export const winch = { x: -1485, height: 74, perch: -1464 }

export default {
  id: 'whispering-pines',
  name: 'Whispering Pines',
  start: -6,
  accent: '#85e0ae',
  terrain: 'forest',
  // A high clearing west of the falls, then two sheltered treehouse terraces.
  profile: [
    [132, 130, 140, 92],
    [126, 157, 170, 170],
    [150, 121, 150, 190],
    [190, 167, 167, 167],
    [179, 206, 184, 196],
  ],
  hearths: { 'main:-16': -1705, 'main:-8': -904 },
  camps: [-24, -16, -8],
  trails: [
    {
      id: 'pine-crown',
      access: ['vine', 'rope'],
      name: 'Pine Crown',
      offsets: [-12, -65, -93, -93, -43, -50],
      from: -22,
      to: -15,
      rise: -330,
      cart: 'evergreen',
      stops: [2, 2],
    },
    {
      id: 'root-hollow',
      access: ['tunnel', 'tunnel'],
      name: 'Root Hollow',
      offsets: [14, 59, 64, 37, 42],
      from: -14,
      to: -8,
      rise: 288,
      stops: [2, 1],
    },
  ],
  passages: [{ from: -19, trail: 'root-hollow', to: -9 }],
  bells: [],
  stags: [-2465, -1644, -683],
  kingfishers: [],
}
