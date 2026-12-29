import { cameraPage } from './camera-page.mjs'

// Road documents and walking profiles are read during module initialization.
// Render a new revision in a frame of the already bundled page. The most recent
// approved frame becomes the live camera without rebuilding the game.
function loadPage(design, profiles) {
  const page = cameraPage()
  if (design) page.worldPreview = { document: design }
  if (Object.keys(profiles).length) page.walkPreview = profiles
  const loaded = new Promise((resolve, reject) => {
    page.onload = resolve
    page.onerror = reject
  })
  page.src = location.href
  document.body.append(page)
  return { page, loaded }
}

const profileKey = (walk) => (walk.reach ? 'reach/' + walk.site : walk.site)

export function revisions(base) {
  let active, next, design
  const profiles = {}
  // Land edits are small validated operations. Reapply them when switching
  // frames so changing a road can never roll back a neighboring land.
  const lands = []
  function forget() {
    next?.page.remove()
    next = undefined
  }
  const current = () => active?.contentWindow.studio ?? base

  async function preview(frame, hour, draft) {
    forget()
    const { walk } = draft
    const map = draft.document ?? design
    const rows = walk ? { ...profiles, [profileKey(walk)]: walk.heights } : profiles
    const { page, loaded } = loadPage(map, rows)
    try {
      await loaded
      const studio = page.contentWindow.studio
      if (map && studio?.design !== map) throw Error('The editor frame did not load its draft map')
      if (walk && JSON.stringify(studio.profile(walk.site, walk.reach)) !== JSON.stringify(walk.heights))
        throw Error('The walking profile did not load')
      for (const edit of lands) studio.commit(edit)
      const image = await studio.draw(frame, hour)
      next = { page, key: JSON.stringify(draft) }
      return image
    } finally {
      if (next?.page !== page) page.remove()
    }
  }

  return {
    ...base,
    draw(frame, hour, draft) {
      if (draft?.walk || draft?.document) return preview(frame, hour, draft)
      return current().draw(frame, hour, draft)
    },
    commit(change) {
      if (change.walk || change.document) {
        if (next?.key !== JSON.stringify(change)) throw Error('Reload the saved revision')
        active?.remove()
        active = next.page
        next = undefined
        if (change.walk) profiles[profileKey(change.walk)] = change.walk.heights
        if (change.document) design = change.document
      } else {
        forget()
        if (lands.length >= 128) throw Error('Refresh the land definitions')
        current().commit(change)
        lands.push(change)
      }
    },
  }
}
