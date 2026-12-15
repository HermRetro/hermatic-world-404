import { paint, resize } from '../../src/render.js'
import { nearbyLadder } from '../../src/game.js'
import { replay } from './replay.mjs'

window.drawFrame = (options) => {
  const { game, report } = replay(options)
  const scene = document.querySelector('#scene')
  scene.hidden = false
  document.querySelector('#fallback').hidden = true
  scene.classList.toggle('playing', game.started)
  document.querySelector('#counter').textContent = game.coins.size + '/' + report.totalCoins
  resize(game, true)
  paint(game, 0, null)
  document.querySelector('#message').hidden = !scene.classList.contains('at-bridge')
  document.querySelector('.climb').hidden =
    !!game.room || !nearbyLadder(game.hero) || !game.hero.ground?.ladder
  const use = document.querySelector('[data-key="use"]')
  use.hidden = !report.final.action
  use.textContent = report.final.action
  return document.fonts.ready.then(() => undefined)
}
