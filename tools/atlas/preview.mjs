// The road map is read when its modules are initialized. Run the same
// already-built page in a fresh editor frame for a design.json candidate.
export async function roadPreview(image, frame, hour, documentMap, walk, overlays = {}, keep) {
  const page = document.createElement('iframe')
  page.width = '640'
  page.height = '320'
  if (walk) page.walkPreview = { ...overlays, [walk.site]: walk.heights }
  else page.worldPreview = { document: documentMap }
  const loaded = new Promise((resolve, reject) => {
    page.onload = resolve
    page.onerror = reject
  })
  page.src = location.href
  document.body.append(page)
  let retained = false
  try {
    await loaded
    const studio = page.contentWindow.studio
    if (!walk && studio?.design !== documentMap)
      throw Error('The editor frame did not load its draft map')
    if (walk && String(studio.profile(walk.site)) !== String(walk.heights))
      throw Error('The walking profile did not load')
    const result = studio.draw(frame, hour)
    image.getContext('2d').drawImage(result, 0, 0)
    if (keep) {
      keep(page)
      retained = true
    }
    return image
  } finally {
    if (!retained) page.remove()
  }
}
