import { editorServer as attach } from '@hermretro/hermatic-engine/editor/server'

export function editorServer(server) {
  attach(server, { document: 'src/trails/design.json', model: '/editor/model.js' })
}
