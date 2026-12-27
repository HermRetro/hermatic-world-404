import { walkScene, routes } from './walk-scene.mjs'
import { revisions } from './preview.mjs'

window.studio = revisions({
  profile: (id) => routes.districts.get(id).heights.slice(1, -1),
  draw: walkScene,
})
