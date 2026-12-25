import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { basename } from 'node:path'
import test from 'node:test'
import { doorOf, taken } from '../../tools/play/play.mjs'

test('Nobody takes over a session that somebody holds open, here or in another checkout', async () => {
  const name = 'test ' + process.pid
  assert.match(
    basename(doorOf(name)),
    new RegExp('-' + basename(process.cwd()).replace(/\W/g, '-') + '-test-'),
  )
  assert.equal(await taken(name), false)
  const server = createServer((_, response) => response.end('{}'))
  await new Promise((resolve) => server.listen(doorOf(name), () => resolve(undefined)))
  try {
    assert.equal(await taken(name), true)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
