import assert from 'node:assert/strict'
import test from 'node:test'
import { slow } from '../helpers/slow.mjs'
import { measure, sizeOf } from '../../src/lands/kit/text/write.js'
import { phrases, speech } from '../../src/explore/life/dialogue.js'
import { act, tradeAt } from '../../src/explore/life/actions.js'
import { districts } from '../../src/explore/routes.js'
import { replies } from '../../src/explore/towns/keepers.js'

const bakery = districts.get('sunset-lake').homes.find((p) => p.plan === 'kiln')
const flour = tradeAt(bakery)[1]

test('Spoken words retain case, punctuation and a separate row for descenders', () => {
  const { glyph, height, below } = sizeOf('voice')
  assert.notEqual(glyph('a'), glyph('A'))
  assert.ok(glyph('g').rows[height].includes('#'))
  for (const letter of 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,’!?') {
    const { rows, wide } = glyph(letter)
    assert.equal(rows.length, height + below, letter)
    assert.ok(
      rows.every((row) => row.length === wide && /^[.#]+$/.test(row)),
      letter,
    )
  }
})

test('The baker pauses between sentences and longer hints fit small windows', () => {
  assert.deepEqual(phrases(flour, 512), ['The flour comes from the mill.', 'When it runs.'])
  assert.deepEqual(phrases('Bullseye!', 512), ['Bullseye!'])
  for (const w of [232, 320, 512, 568]) {
    for (const text of [
      flour,
      'Read the paper in the light at the Author’s Crossing.',
      ...Array.from(districts.values()).flatMap((s) =>
        (s.homes ?? []).flatMap((p) => tradeAt(p)?.slice(1) ?? replies[p.plan]),
      ),
    ]) {
      const lines = phrases(text, w)
      assert.equal(lines.join(' '), text)
      for (const line of lines) assert.ok(measure(line, 'voice') + 36 <= w, line)
    }
  }
})

test('Speech stays on whole pixels inside either camera edge and above both heads', (t) => {
  const view = slow()
  t.after(view.end)
  for (const at of [4, 158, 317]) {
    const g = { speech: { text: flour, at, floor: 200 }, hero: { x: at, y: 180 } }
    speech(view.screen.getContext('2d'), g, { x: at, y: 170 }, 320, 320)
    const lines = view.copies.splice(0)
    assert.equal(lines.length, 2)
    for (const [image, , , , , x, y, w, h] of lines) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y))
      assert.ok(x >= 16 && x + w <= 304)
      assert.ok(y > 40 && y + h < 170 - 48)
      assert.equal(image.width, w)
      assert.equal(image.height, h)
    }
  }
})

test('Longer replies leave more reading time than short ones', () => {
  const g = { time: 1, hero: { x: 0, y: 0 }, finds: new Set(), foundAt: {} }
  const speak = (text) => {
    act(g, { kind: 'local', key: 'round', at: 0, text })
    return g.speech.until - g.time
  }
  const brief = speak('Good to have you back.')
  assert.ok(speak(flour) > brief)
})
