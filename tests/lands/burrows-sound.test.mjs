import assert from 'node:assert/strict'
import test from 'node:test'
import { hearBreath } from '../../src/lands/burrows/sounds.js'

test('One breath falls in pitch and grows a low note below the last boards', () => {
  const breath = { level: 0.5, way: 1 }
  const land = { id: 'burrows', left: 0, top: 0, right: 640, bottom: 1600, state: { breath } }
  const heard = new Map()
  const w = {
    hero: { x: 200, y: 80 },
    lands: new Map([['burrows', land]]),
    hold: (name, tone) => heard.set(name, tone),
  }
  hearBreath(land, w)
  const above = heard.get('wind')
  assert.ok(!heard.has('drone'))
  w.hero.y = 1500
  hearBreath(land, w)
  assert.ok(heard.get('wind').pitch < above.pitch)
  assert.ok(heard.get('wind').gain > above.gain)
  assert.ok(heard.get('drone').gain > 0)
  heard.clear()
  breath.way = 0
  hearBreath(land, w)
  assert.equal(heard.size, 0)
})
