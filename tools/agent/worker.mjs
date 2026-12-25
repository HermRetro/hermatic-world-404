import { registerHooks } from 'node:module'
import { parentPort, workerData } from 'node:worker_threads'

// Supply only this worker's design import. Never replace the project's JSON on disk.
const design = new URL('../../src/trails/design.json', import.meta.url).href
registerHooks({
  load(url, context, next) {
    if (url !== design) return next(url, context)
    return { format: 'json', shortCircuit: true, source: JSON.stringify(workerData.document) }
  },
})
const { replay } = await import('./replay.mjs')
parentPort.postMessage(replay(workerData).report)
