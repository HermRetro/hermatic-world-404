import { createPreview } from '@hermretro/hermatic-engine/editor/preview'

export const { refresh, paintArt, play } = createPreview({
  art: document.querySelector('#art'),
  test: document.querySelector('#test'),
  stop: document.querySelector('#stop'),
  frameUrl: './frame.html',
})
