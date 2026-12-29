import { contour } from '@hermretro/hermatic-engine/physics/collision'

// Heights are measured down from the landing, but the feet of the
// pillars and saved positions belong to the path being climbed out of.
export function flight(site, landing, support, profile) {
  const { deck, exit, side } = landing
  const height = deck.surface(exit ?? (side < 0 ? deck.left : deck.right))
  const steps = profile.map(([a, b, drop]) =>
    contour(
      [
        [site.left + a, height + drop],
        [site.left + b, height + drop],
      ],
      { site, id: 'step', support, trail: support.trail },
    ),
  )
  site.path.geometry.push(...steps)
  site.steps.push({ ...landing, steps })
}

// An underground gallery returns to the road through its open ceiling.
// The last jump lands inside that road rather than on an exposed edge.
export function gallerySteps(gallery, exitX, profile) {
  const { site, support: deck } = gallery
  const exit = site.left + exitX
  const side = profile[0][0] > exitX ? 1 : -1
  flight(site, { deck, exit, gallery, side }, gallery, profile)
}
