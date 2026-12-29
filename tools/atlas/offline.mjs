import { walkPreview } from './walk-patch.mjs'

// Keep the full game out of a walking-only jump.
function options(profile) {
  return {
    entry: profile === 'walk' ? '../tools/atlas/walk-only.mjs' : '../tools/atlas/camera.mjs',
    preview: true,
    plugins: [walkPreview],
    viewport: { width: 640, height: 320 },
    bare: true,
  }
}

export async function files(profile) {
  const { studio } = await import('../lands/shoot.mjs')
  const built = await studio({ ...options(profile), assetsOnly: true })
  // The offline page needs only response bodies, never the build graph.
  const result = new Map()
  for (const [path, { type, code, source }] of built)
    result.set(path, type === 'chunk' ? { type, code } : { type, source })
  return result
}

export async function camera(host, profile) {
  const { openDesk, studio } = await import('../lands/shoot.mjs')
  if (!host.bundle) return studio(options(profile))
  return openDesk(await host.bundle(profile), options(profile))
}
