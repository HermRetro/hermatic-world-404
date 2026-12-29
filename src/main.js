import { opening } from './opening/index.js'

// A narrow window on a computer is still a desktop. Decide before starting
// the opening, loading a save or fetching the playable world.
const phone =
  /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
  (matchMedia('(pointer: coarse) and (hover: none)').matches &&
    !matchMedia('(any-pointer: fine)').matches)

const fallback = document.getElementById('fallback')
if (import.meta.env.BASE_URL === './') {
  document.querySelector('#home').removeAttribute('href')
  fallback.querySelector('a').hidden = true
} else document.title = 'Page not found – HermRetro'

if (phone) fallback.style.animation = 'none'
else {
  const show = opening()
  import('./page/explore.js')
    .then((game) => show.build(game))
    .catch((error) => {
      show.abandon()
      console.error(error)
    })
}
