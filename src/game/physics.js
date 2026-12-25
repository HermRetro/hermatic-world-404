import { terrainPhysics } from '@hermretro/hermatic-engine/physics/terrain'
import { floorAt, nearest, paths } from '../trails/atlas.js'
import { places } from '../interiors/places.js'
import { sanctuaries } from '../nature/secrets.js'

export const moveOnTerrain = terrainPhysics({
  floorAt,
  nearest,
  paths,
  places: [...places, ...sanctuaries],
})
