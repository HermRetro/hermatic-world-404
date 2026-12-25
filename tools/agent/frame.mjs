import { study } from './frontier.mjs'
import { paint, resize } from '../../src/scene/render.js'
import { action, nearbyAccess } from '../../src/game/index.js'
import { replay } from './replay.mjs'

window.drawFrame = (options) => {
  const { game, report } = replay(options)
  if (options.region) study(game, options.region)
  const scene = document.querySelector('#scene')
  scene.hidden = false
  document.querySelector('#fallback').hidden = true
  scene.classList.toggle('playing', game.started)
  document.querySelector('#counter').textContent = game.coins.size + '/' + report.totalCoins
  resize(game, true)
  paint(game, 0, null)
  document.querySelector('#message').hidden = !scene.classList.contains('at-bridge')
  document.querySelector('.climb').hidden =
    !!game.room || !nearbyAccess(game.hero) || !game.hero.ground?.ascent
  scene.classList.toggle('voyage', !!game.away)
  scene.classList.toggle('expedition', !!game.away || report.final.action === 'Voyage')
  if (game.away) {
    document.querySelector('#area').textContent = game.duration > 0 ? game.notice : game.away.zone.name
    document.querySelector('.climb').hidden = game.away.zone.id !== 'drowned'
  }
  const use = document.querySelector('[data-key="use"]')
  const label = action(game)
  use.hidden = !label
  use.textContent = label
  return document.fonts.ready.then(() => undefined)
}
