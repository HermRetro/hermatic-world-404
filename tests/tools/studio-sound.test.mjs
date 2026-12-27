import assert from 'node:assert/strict'
import { test } from 'node:test'
import { playtestSound } from '../../tools/atlas/sound.mjs'

test('Playtest sound stays quiet until playback, stops on seek and reuses one mixer', () => {
  const events = []
  let created = 0
  const connect = playtestSound(() => {
    created++
    return {
      resume: () => events.push('resume'),
      stop: () => events.push('stop'),
      update: (game, dt, event) => events.push([game, dt, event]),
    }
  })
  assert.equal(connect(false), undefined)
  assert.equal(playtestSound()(true), undefined)
  assert.equal(created, 0)
  const first = connect(true)
  first.update('setup', 0)
  first.pause(false)
  first.update('lake', 0.1, 'land')
  first.pause(true)
  first.update('rewind', 0, 'jump')
  first.pause(true)
  first.pause(false)
  first.dispose()
  first.dispose()
  const next = connect(true)
  next.pause(false)
  next.update('road', 0.05, 'door')
  next.dispose()
  assert.equal(created, 1)
  assert.deepEqual(events, [
    'resume',
    ['lake', 0.1, 'land'],
    'stop',
    'resume',
    'stop',
    'resume',
    ['road', 0.05, 'door'],
    'stop',
  ])
})
