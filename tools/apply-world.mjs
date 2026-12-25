import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { compileDraft } from '../editor/model.js'
import { writeMap } from '@hermretro/hermatic-engine/editor/server'
const target = fileURLToPath(new URL('../src/trails/design.json', import.meta.url))
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const path = process.argv[2]
if (!path) throw Error('Expected a map file')
writeMap(target, read(path), read(target), compileDraft)
console.log('Applied World 4-04 map')
