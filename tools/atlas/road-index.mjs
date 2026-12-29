// The ground, settlements and things attached to the old road are derived
// at module load. A fresh module graph reads the saved design once, then
// returns only the addresses. It never opens another renderer or runs Vite.
import { parentPort } from 'node:worker_threads'
import { otherAreas } from './areas.mjs'

parentPort.postMessage(otherAreas().slice(0, 2))
