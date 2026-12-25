import { range, sky } from './look/far.js'

// What lies behind the hill. Nothing happens there yet: `actors` and `front` are for whoever brings life. A
// layer has a `ground`, so everybody of the kit can stand and walk on the ranges.
const jetty = -1084

export const behind = {
  layers: [
    { name: 'sky', depth: 0.94, y: jetty - 40, art: sky() },
    {
      name: 'far',
      depth: 0.86,
      y: jetty - 80,
      art: range({
        name: 'far',
        size: 32,
        seed: 2,
        waves: [
          [900, 52],
          [380, 26],
          [170, 9],
        ],
      }),
    },
    {
      name: 'mid',
      depth: 0.72,
      y: jetty - 40,
      art: range({
        name: 'mid',
        size: 32,
        seed: 7,
        trees: 0.3,
        waves: [
          [760, 44],
          [310, 20],
        ],
        lamps: [-2600],
      }),
    },
    {
      name: 'near',
      depth: 0.5,
      y: jetty + 16,
      art: range({
        name: 'near',
        size: 16,
        seed: 4,
        trees: 0.45,
        waves: [
          [620, 34],
          [240, 13],
          [90, 4],
        ],
        lamps: [-4560],
      }),
    },
  ],
}
