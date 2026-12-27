import { walkScene, routes } from './walk-scene.mjs'
import { roadPreview } from './preview.mjs'

// Keep at most the last speculative scene and the active one. Each new
// frame is initialized with all previously committed district profiles.
const image = document.createElement('canvas')
image.width = 640
image.height = 320
let preview, active
const profiles = {}
window.studio = {
  profile: (id) => routes.districts.get(id).heights.slice(1, -1),
  draw(frame, hour, draft) {
    if (draft?.walk) {
      preview?.page.remove()
      preview = null
      return roadPreview(image, frame, hour, undefined, draft.walk, profiles, (page) => {
        preview = { page, key: JSON.stringify(draft.walk) }
      })
    }
    return active ? active.contentWindow.studio.draw(frame, hour) : walkScene(frame, hour)
  },
  commit({ walk }) {
    if (preview?.key !== JSON.stringify(walk)) throw Error('Reload walking profiles')
    active?.remove()
    active = preview.page
    profiles[walk.site] = walk.heights
    preview = null
  },
}
