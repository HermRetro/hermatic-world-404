import { editorServer as attach } from '@hermretro/hermatic-engine/editor/server'

export function editorServer(server) {
  attach(server, { document: 'src/design.json', model: '/editor/model.js' })
}
