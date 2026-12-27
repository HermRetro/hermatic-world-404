import { districtProfile } from './walk-profile.mjs'
import { walkScene, routes } from './walk-scene.mjs'
import { revisions } from './preview.mjs'

window.studio = revisions({
  profile: (id) => districtProfile(routes.districts.get(id)),
  draw: walkScene,
})
