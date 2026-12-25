import { range, sky } from './look/far.js'
import { ranges } from './look/scene.js'

// What lies behind the hill. Nothing happens there yet: `actors` and `front` are for whoever brings life. A
// layer has a `ground`, so everybody of the kit can stand and walk on the ranges.
const jetty = -1084

export const behind = {
  layers: [
    { name: 'sky', depth: 0.94, y: jetty - 40, art: sky() },
    { name: 'far', depth: 0.86, y: jetty - 80, art: range(ranges.far) },
    { name: 'mid', depth: 0.72, y: jetty - 40, art: range(ranges.mid) },
    { name: 'near', depth: 0.5, y: jetty + 16, art: range(ranges.near) },
  ],
}
