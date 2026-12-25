import assert from 'node:assert/strict'
import { open } from './land.mjs'
import def from '../../src/lands/mines/index.js'

// The Echo Mines, played with keys. Columns and rows are those of the land, a row is that of a floor.
export const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
export const colOf = (x) => (x - def.at[0]) / 16
export const ticks = (seconds) => Math.round(seconds * 120)

/** Opens the land with her on a floor and lets it settle. */
export function begin(col, row, more = {}) {
  const game = open('mines', { ...at(col, row), ...more })
  const { h, run, land, w } = game
  run('', 30)
  const xOf = (c) => def.at[0] + 16 * c
  return {
    ...game,
    on: (name) => !!w.on(land, name),
    /** Runs until the middle of her is at that column, jumping where a step stops her. */
    go(col) {
      const way = xOf(col) > h.x ? 'right' : 'left'
      const there = () => (way === 'right' ? h.x >= xOf(col) : h.x <= xOf(col))
      for (let n = 0; n < 1200 && !there(); n++) {
        const { x } = h
        if (run(way, 3, there)) return
        if (h.x === x) run(way + '+jump', 24, there)
      }
      assert.ok(there(), `came to ${colOf(h.x)}, not ${col}`)
    },
    wait: (seconds) => run('', ticks(seconds)),
  }
}
