import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

// Keep git-archive's revision comment. Compile only the selected commit, even
// when the sibling checkout contains a different build or uncommitted edits.
export function engineArchive(git, revision, manifest) {
  const paths = ['package.json', 'engine', 'editor', 'tools']
  if (manifest.exports?.['./export/native']) paths.push('Cargo.toml', 'Cargo.lock', 'native')
  const archive = (...extra) =>
    git('archive', '--format=tar.gz', ...extra, '--prefix=package/', revision, '--', ...paths)
  if (!manifest.exports?.['./world']) return archive()
  if (require('typescript/package.json').version !== manifest.devDependencies.typescript)
    throw Error('Install the engine’s pinned TypeScript version before pinning this revision')

  const scratch = mkdtempSync(join(tmpdir(), 'hermatic-source-'))
  try {
    const source = git('archive', revision, '--', 'engine', 'sdk', 'tsconfig.sdk.json')
    execFileSync('tar', ['-xf', '-'], { input: source, cwd: scratch })
    execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.sdk.json'], {
      cwd: scratch,
      stdio: 'inherit',
    })
    const extra = []
    const lib = join(scratch, 'lib')
    for (const file of readdirSync(lib, { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile())
      .map((file) => join(file.parentPath, file.name))
      .sort()) {
      extra.push('--prefix=package/' + relative(scratch, dirname(file)) + '/', '--add-file=' + file)
    }
    paths.push('docs')
    return archive(...extra)
  } finally {
    const files = readdirSync(scratch)
    if (files.every((name) => ['engine', 'sdk', 'lib', 'tsconfig.sdk.json'].includes(name)))
      rmSync(scratch, { recursive: true })
  }
}
