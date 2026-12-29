import { resolve } from 'node:path'
import { needsLand } from './neighborhood.mjs'

// The game locates the authored literal. The engine owns the preview,
// compare-and-replace lock and source revision.
export function landEdit({ root, ProjectError, track }, area, file, code, def, draft) {
  const path = resolve(root, 'src', 'lands', area.id, file.name)
  if (path !== file.file) throw new ProjectError('Expected a local land file')
  track?.(path)
  function refresh(accept) {
    accept(path, code)
    file.code = code
    return { ...area.loaded, def }
  }
  return {
    source: { path, before: file.code, after: code },
    draft,
    refresh,
    retain: (frame) => !needsLand(frame, area.id),
  }
}
