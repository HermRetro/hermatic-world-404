// Sounds nobody can make. The game stays kind to them: an unknown voice is two soft notes, an unknown air that of
// a cave, an unknown sound that lasts a drone. So a typing mistake is only found by looking for it, which is here.
import ts from 'typescript'
import { airs } from '../../../src/lands/sound/airs.js'
import { acts } from '../../../src/lands/sound/contact.js'
import { holds } from '../../../src/lands/sound/held.js'
import { places } from '../../../src/lands/sound/places.js'
import { voiceNamed, voices } from '../../../src/lands/sound/voices.js'
import { heardThrough } from '../../../src/lands/sound/mood.js'
import { trodden } from '../../../src/lands/kit/world/words.js'
import { tunes } from '../../../src/lands/kit/tunes.js'
import { closest, each, lineOf, treeOf } from './code.mjs'

const has = (list, name) => Object.hasOwn(list, name)
const called = Object.keys(voices).filter((name) => !name.startsWith('step '))
const bare = (name) => name.replace(/^behind:/, '')

/** Whether something is heard under this name: a voice, a tune, or either of them from far away. */
function sings(name) {
  const near = bare(name)
  if (near.startsWith('tune:')) return has(tunes, near.slice(5))
  return has(tunes, near) || !!voiceNamed(near)
}
const meant = (name, list) => {
  const one = closest(name, list)
  return one ? ', perhaps ' + one : ''
}
const noVoice = (name) => {
  const tune = bare(name).startsWith('tune:')
  const near = tune ? bare(name).slice(5) : bare(name)
  const what = tune ? 'there is no tune ' : 'nothing sounds like '
  return what + near + meant(near, tune ? Object.keys(tunes) : called)
}

// The names an expression may give, as far as they are written out.
function namesOf(node) {
  if (!node) return []
  if (ts.isStringLiteralLike(node)) return [node]
  if (ts.isParenthesizedExpression(node)) return namesOf(node.expression)
  if (ts.isConditionalExpression(node)) return [node.whenTrue, node.whenFalse].flatMap(namesOf)
  if (ts.isBinaryExpression(node) && /^(\?\?|\|\|)$/.test(node.operatorToken.getText()))
    return [node.left, node.right].flatMap(namesOf)
  return []
}
const given = (node, name) =>
  node && ts.isObjectLiteralExpression(node)
    ? node.properties.find((one) => ts.isPropertyAssignment(one) && one.name.getText() === name)
    : undefined

// `calls` of a part: a name, `{ name, every }`, or one for each thing that happens.
const calls = (node) =>
  ts.isObjectLiteralExpression(node)
    ? given(node, 'name')
      ? namesOf(given(node, 'name').initializer)
      : node.properties.flatMap((one) => (ts.isPropertyAssignment(one) ? namesOf(one.initializer) : []))
    : namesOf(node)

/** The names a file sounds or holds: `{ name, held, line }`. Those put together from pieces are left out. */
export function soundsIn({ file, code }) {
  const tree = treeOf(file, code)
  const found = []
  const note = (nodes, held = false) => {
    for (const node of nodes) found.push({ name: node.text, held, line: lineOf(tree, node) })
  }
  each(tree, (node) => {
    if (ts.isPropertyAssignment(node)) {
      const name = node.name.getText(tree)
      if (name === 'sound') note(namesOf(node.initializer))
      else if (name === 'calls') note(calls(node.initializer))
    }
    if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return
    if (!/^(w|world)$/.test(node.expression.expression.getText(tree))) return
    const [first, , third] = node.arguments
    const how = node.arguments.at(-1)
    switch (node.expression.name.text) {
      case 'hold':
        return note(namesOf(first), true)
      case 'noise':
        return note(namesOf(first).filter((one) => !given(how, 'material') || !acts.has(one.text)))
      case 'call':
        // What it is called does not matter to her ears if it says how it sounds.
        return given(how, 'sound') || note(namesOf(first).filter((one) => !trodden.has(one.text)))
      case 'play':
        return given(third, 'sound') || note(namesOf(given(third, 'name')?.initializer))
    }
  })
  return found
}

/** Names in the code of a land that nothing sounds like: `{ line, text }`. */
export const unheard = (one) =>
  soundsIn(one)
    .filter(({ name, held }) => (held ? !has(holds, name) : !sings(name)))
    .map(({ name, held, line }) => ({
      line,
      text: held
        ? 'no sound that lasts is called ' + name + meant(name, Object.keys(holds))
        : noVoice(name),
    }))

function* inAir(air) {
  if (typeof air === 'string') {
    if (!has(airs, air)) yield 'there is no air ' + air + meant(air, Object.keys(airs))
    return
  }
  // What it may say while the game runs is for the ears.
  if (typeof air === 'function') return
  for (const [name] of air?.small ?? []) if (!sings(name)) yield 'in its air ' + noVoice(name)
}
function* inMusic(music) {
  if (!music || typeof music !== 'object') return
  const { room, tune } = music
  if (room !== undefined && !has(heardThrough, room))
    yield 'music is not heard through ' + room + meant(room, Object.keys(heardThrough))
  if (typeof tune === 'string' && !has(tunes, tune))
    yield 'there is no tune ' + tune + meant(tune, Object.keys(tunes))
}
function* inSound({ like, air, steps = {} } = {}) {
  if (like !== undefined && !has(places, like))
    yield 'no place sounds like ' + like + meant(like, Object.keys(places))
  yield* inAir(air)
  const { pages = {}, ...everywhere } = steps
  for (const under of [everywhere, ...Object.values(pages)].flatMap((one) => Object.values(one)))
    // A ground that swallows her steps says false.
    if (under !== false && !has(voices, 'step ' + under)) yield 'nobody hears steps on ' + under
}

/** The same for what a land and its rooms say about their air, their music and the ground under her feet. */
export function airless(def, plans, tell) {
  for (const text of [...inSound(def.sound), ...inMusic(def.music)])
    tell.room('sound', true, null, 0, 0, text)
  for (const plan of plans)
    for (const text of [...inAir(plan.room.air), ...inMusic(plan.room.music)])
      tell.room('sound', true, plan, 0, 0, text)
}
