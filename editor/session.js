import { createSession } from '@hermretro/hermatic-engine/editor/session'
import saved from '../src/trails/design.json' with { type: 'json' }
import { compile } from './model.js'

export const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
export const Session = createSession(saved, compile, 'hermretro.editor.v1')
