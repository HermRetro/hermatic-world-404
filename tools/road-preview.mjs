import { readFileSync } from 'node:fs'

// The terrain editor and its atlas have their own instruments and draft map.
// Keep that development surface out of the desktop game and its web export.
export const roadPreview = {
  name: 'road-preview',
  transformIndexHtml: {
    order: 'pre',
    handler() {
      return readFileSync(new URL('../editor/road.html.txt', import.meta.url), 'utf8')
    },
  },
}
