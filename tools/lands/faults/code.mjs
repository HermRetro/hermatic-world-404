// What can be told from the code of a land alone: options that no part knows, and texts that are asked for
// but were never written. A part drops an unknown option without a word, and a missing text shows as nothing.
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const parsed = new Map()

/** A file of code as a tree. The kit does not change while a tool runs, so each file is read once. */
export function treeOf(file, code = readFileSync(file, 'utf8')) {
  const known = parsed.get(file)
  if (known?.text === code) return known
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
  parsed.set(file, tree)
  return tree
}

export function each(node, visit) {
  visit(node)
  ts.forEachChild(node, (child) => each(child, visit))
}

const fileFrom = (name, from) => fileURLToPath(new URL(name, 'file://' + from))
export const lineOf = (tree, node) => tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1

/** What a file imports from other files here: `{ name, asked, file }` by the name it has in this file. */
function importsOf(tree) {
  const found = new Map()
  for (const one of tree.statements) {
    if (!ts.isImportDeclaration(one) || !one.moduleSpecifier.text.startsWith('.')) continue
    const file = fileFrom(one.moduleSpecifier.text, tree.fileName)
    const { name, namedBindings } = one.importClause ?? {}
    if (name) found.set(name.text, { asked: 'default', file })
    if (namedBindings && ts.isNamespaceImport(namedBindings))
      found.set(namedBindings.name.text, { asked: '*', file })
    for (const each of namedBindings?.elements ?? [])
      found.set(each.name.text, { asked: (each.propertyName ?? each.name).text, file })
  }
  return found
}

// The file a part is really written in, when an index only passes it on.
function homeOf(name, file) {
  if (!existsSync(file)) return null
  for (const one of treeOf(file).statements) {
    if (!ts.isExportDeclaration(one) || !one.moduleSpecifier) continue
    const next = fileFrom(one.moduleSpecifier.text, file)
    const names = one.exportClause?.elements?.find((each) => each.name.text === name)
    if (names) return homeOf((names.propertyName ?? names.name).text, next)
    if (!one.exportClause && /** @type {string} */ (homeOf(name, next))) return homeOf(name, next)
  }
  const tree = treeOf(file)
  const has = tree.statements.some((one) =>
    ts.isVariableStatement(one)
      ? one.declarationList.declarations.some((each) => each.name.getText(tree) === name)
      : ts.isFunctionDeclaration(one) && one.name?.text === name,
  )
  return has ? file : null
}

/** Every name that a file reads from something or gives to something. */
function spokenIn(tree) {
  const found = new Set()
  each(tree, (node) => {
    if (ts.isPropertyAccessExpression(node)) found.add(node.name.text)
    else if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent))
      found.add((node.propertyName ?? node.name).getText(tree).replace(/^['"]|['"]$/g, ''))
  })
  // Whoever asks `w.meets(it)` leaves it to the world to look at `when`.
  if (found.has('meets')) found.add('when')
  return found
}

const names = new Map()

/** The same for a part and all the parts it is made of. */
function namesIn(file) {
  if (names.has(file)) return names.get(file)
  const all = new Set()
  const files = new Set([file])
  for (const one of files) {
    if (!existsSync(one)) continue
    const tree = treeOf(one)
    for (const name of spokenIn(tree)) all.add(name)
    for (const { file: next } of importsOf(tree).values())
      if (/\/kit\/(parts\/|ride\.js)/.test(next)) files.add(next)
  }
  names.set(file, all)
  return all
}

// What every thing may have, whatever it is: the names that the world itself asks for.
const worldly = ['world/things.js', 'world/together.js', 'world/reach.js', 'world/words.js']
let everywhere = null
const general = () => {
  everywhere ??= new Set([
    // world/signals reads availability before dispatching to a kind.
    'only',
    // Tool receivers can move their target and decline a particular cast.
    'touchedBy',
    'acceptsTool',
    'toolPoint',
    ...[...worldly, 'world.js', 'boxes.js', 'body.js', 'behind/index.js'].flatMap((name) => [
      ...namesIn(fileURLToPath(new URL('../../../src/lands/kit/' + name, import.meta.url))),
    ]),
  ])
  return everywhere
}

/** How many letters have to be put in, left out, changed or swapped to make one word of another. */
function apart(a, b) {
  const rows = [[...Array(b.length + 1).keys()]]
  for (let i = 1; i <= a.length; i++) {
    rows.push([i])
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1
      let least = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + same)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        least = Math.min(least, rows[i - 2][j - 2] + 1)
      rows[i][j] = least
    }
  }
  return rows[a.length][b.length]
}
/** The word of a list that was probably meant, or null. */
export function closest(name, list) {
  const far = (one) => apart(name, one) + Math.abs(one.length - name.length) / 10
  const [best] = [...list].map((one) => [far(one), one]).sort((a, b) => a[0] - b[0])
  return best && best[0] <= Math.max(1, name.length / 3) ? best[1] : null
}

/** Options given to parts of the kit that neither the part, the world nor any of the land's `files` looks at. */
export function options({ file, code }, files) {
  const tree = treeOf(file, code)
  const parts = importsOf(tree)
  // What a land asks for itself, in a kind or a page of its own, is known as well.
  const own = new Set(files.flatMap((one) => [...spokenIn(treeOf(one.file, one.code))]))
  const wrong = []
  each(tree, (node) => {
    if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression)) return
    const part = parts.get(node.expression.text)
    if (!part?.file.includes('/kit/parts/')) return
    const home = homeOf(part.asked, part.file)
    if (!home) return
    const known = namesIn(home)
    for (const given of node.arguments.filter(ts.isObjectLiteralExpression))
      for (const { name } of given.properties) {
        if (!name || ts.isComputedPropertyName(name)) continue
        const key = name.text
        // One capital letter is a colour for a drawing made of letters, no option.
        if (/^[A-Z]$/.test(key)) continue
        if (known.has(key) || general().has(key) || own.has(key)) continue
        const meant = closest(key, known)
        wrong.push({
          line: lineOf(tree, name),
          text: node.expression.text + ' knows no option ' + key + (meant ? ', perhaps ' + meant : ''),
        })
      }
  })
  return wrong
}

/** Where a part keeps something of its own under a name by which the world knows something else. */
export function reserved({ file, code }) {
  const tree = treeOf(file, code)
  const wrong = []
  each(tree, (node) => {
    if (!ts.isBinaryExpression(node) || node.operatorToken.kind !== ts.SyntaxKind.EqualsToken) return
    if (node.left.getText(tree) !== 'it.fresh') return
    wrong.push({
      line: lineOf(tree, node),
      text: 'it.fresh is how the world marks what was added on the way and is dropped on loading; keep this under another name',
    })
  })
  return wrong
}

// The names after a word in code, as far as they are plain: `people.mole.hello` or `signs['door']`.
function chainOf(node) {
  const path = []
  let top = node
  for (;;) {
    const up = top.parent
    if (ts.isPropertyAccessExpression(up) && up.expression === top) path.push(up.name.text)
    else if (
      ts.isElementAccessExpression(up) &&
      up.expression === top &&
      ts.isStringLiteralLike(up.argumentExpression)
    )
      path.push(up.argumentExpression.text)
    else return { path, top }
    top = up
  }
}

const has = (value, name) => value !== null && typeof value === 'object' && name in value

/** Texts asked for by a name that `texts.js` does not have. `modules` are the loaded files, by their path. */
export function texts({ file, code }, modules) {
  const tree = treeOf(file, code)
  const wrong = []
  const roots = new Map()
  for (const [name, { asked, file: from }] of importsOf(tree))
    if (modules.has(from)) roots.set(name, asked === '*' ? modules.get(from) : modules.get(from)[asked])
  if (!roots.size) return wrong
  const miss = (node, name, path) =>
    wrong.push({
      line: lineOf(tree, node),
      text: 'asks texts.js for ' + [name, ...path].join('.') + ', which it does not have',
    })
  each(tree, (node) => {
    if (!ts.isIdentifier(node) || !roots.has(node.text) || ts.isImportSpecifier(node.parent)) return
    if (ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) return
    if (ts.isPropertyAssignment(node.parent) && node.parent.name === node) return
    const { path, top } = chainOf(node)
    let value = roots.get(node.text)
    for (const [n, name] of path.entries()) {
      // From here on it is a list or a text, and what is asked of it is not a name of ours.
      if (typeof value !== 'object' || Array.isArray(value)) return
      if (!has(value, name)) {
        // Asked for only if it is there.
        if (!top.parent.questionDotToken && !optional(top)) miss(node, node.text, path.slice(0, n + 1))
        return
      }
      value = value[name]
    }
    const taken = top.parent
    if (!ts.isVariableDeclaration(taken) || taken.initializer !== top) return
    if (!ts.isObjectBindingPattern(taken.name)) return
    for (const one of taken.name.elements) {
      const name = (one.propertyName ?? one.name).getText(tree)
      if (!one.dotDotDotToken && !one.initializer && !has(value, name))
        miss(one, node.text, [...path, name])
    }
  })
  return wrong
}

// `texts.a ?? …` and `texts.a?.b` say themselves that there may be nothing.
function optional(node) {
  const up = node.parent
  if (ts.isBinaryExpression(up) && up.left === node)
    return [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(
      up.operatorToken.kind,
    )
  return false
}

/** Every option that a part of the kit may be given, as far as its code tells: its own and those of all things. */
export function optionsOf(name, file) {
  const home = homeOf(name, file)
  return home && new Set([...namesIn(home), ...general()])
}
