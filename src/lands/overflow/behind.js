import { air, heaps } from './look/far.js'

// What lies behind the land. Nothing happens there yet: `actors` and `front` are for whoever brings life.
const upper = [
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [5, 2],
]
const lower = [
  [0, 3],
  [1, 3],
  [2, 3],
]
// Where her feet are in the valley, and where they are beside the standing sea.
const [valley, sea] = [3460, 3764]

export const behind = {
  layers: [
    {
      name: 'air',
      depth: 0.92,
      y: valley,
      rooms: upper,
      art: air({
        tones: [
          '#1f2a50',
          '#253160',
          '#2d3b6d',
          '#36467b',
          '#415389',
          '#4f6397',
          '#6075a6',
          '#7389b4',
          '#879cc2',
        ],
      }),
    },
    {
      name: 'cellar',
      depth: 0.92,
      y: sea,
      rooms: lower,
      art: air({ tones: ['#161e40', '#1a2549', '#1e2e55', '#233a63', '#294a70', '#305b7c'], every: 38 }),
    },
    {
      name: 'range',
      depth: 0.8,
      y: valley - 60,
      rooms: upper,
      art: heaps({
        tones: { body: '#394b81', shade: '#314176', rim: '#7e94bd' },
        high: 46,
        tall: 84,
        seed: 3,
        long: 1920,
        things: ['roof', 'wheel', 'roof', 'chair', 'roof', 'roof', 'clock', 'sheets', 'roof', 'wheel'],
      }),
    },
    {
      name: 'street',
      depth: 0.6,
      y: valley - 6,
      rooms: upper,
      art: heaps({
        tones: { body: '#2c3a6a', shade: '#25325e', rim: '#566b9b' },
        high: 40,
        tall: 128,
        seed: 8,
        long: 2560,
        things: [
          'roof',
          'chair',
          null,
          'wheel',
          'roof',
          'sheets',
          null,
          'clock',
          'roof',
          null,
          'chair',
          'wheel',
        ],
      }),
    },
  ],
}
