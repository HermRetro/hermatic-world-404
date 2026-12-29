import { opening } from './opening/index.js'
import { $ } from './page/elements.js'

// Relative builds run outside the website. The host root may even be file:///.
if (import.meta.env.BASE_URL === './') $('#home').removeAttribute('href')
else document.title = 'Page not found – HermRetro'

// The page stands at once. The game follows while the world is being made in front of it.
const show = opening()
import('./page/play.js')
  .then((game) => show.build(game))
  .catch((error) => {
    show.abandon()
    throw error
  })
