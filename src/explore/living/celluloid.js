import { contour } from '@hermretro/hermatic-engine/physics/collision'

// A foot on the image holds the next exposure in the gate. The projection
// keeps running behind these frames. A missed leap costs no waiting time.
export const keys = ['held-print', 'lost-exposure', 'second-sunset', 'rooftop-family']

// Coordinates are in the original projection booth, including the offset
// of the screen. The painter and the collision geometry read the same print.
export const exposures = [
  { id: 'emulsion', trail: 'Afterimage', a: 521, z: 689, y: 181, secret: 'splice', opens: keys[0] },
  { id: 'reversal', trail: 'Turned Tide', a: 745, z: 912, y: 140, secret: keys[0], opens: keys[1] },
  { id: 'lantern', trail: 'Backlight', a: 595, z: 693, y: 99, secret: keys[1], opens: keys[2] },
  { id: 'leader', trail: 'Film Leader', a: 447, z: 540, y: 52, secret: keys[2] },
  { id: 'matinee', trail: 'Second Sunset', a: 266, z: 1013, y: 0, secret: keys[2], opens: keys[3] },
]
export function build(districts) {
  const site = districts.get('frames')
  const hall = site.buildings.find((b) => b.id === 'cinema')
  for (const { id, trail, a, z, y, secret, opens } of exposures) {
    const w = contour(
      [
        [hall.left + a, hall.y + y],
        [hall.left + z, hall.y + y],
      ],
      {
        site,
        trail,
        id: 'walk-' + id,
        support: site.floor,
        living: true,
        secret,
        opens,
      },
    )
    site.path.geometry.push(w)
    site.journey.decks.push(w)
  }
}
