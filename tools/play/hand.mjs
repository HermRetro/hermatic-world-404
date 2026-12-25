// The end of the page that play.mjs holds on to: it lets time pass, sets her down somewhere, and writes down what
// somebody at the game would hear and be told. session.mjs puts it into the page.
import { arrive } from '../../src/lands/sound/hearing.js'
import { arrived } from '../lands/keys.mjs'
import { lands, landPack } from '../../src/stream/rules.js'
import { forecastAt, hourOf, setTime } from '../../src/nature/simulation.js'
import { size } from '../../src/lands/kit/tiles.js'

// Twenty pictures a second are enough for whoever sees only the last of them.
const frame = 50
// One step of the game, for whoever waits for the very moment.
const step = 1000 / 120
// Softer than this nobody notices a sound beside all the others.
const faint = 0.03
const $ = (one) => document.querySelector(one)

const loud = (gain) => (gain > 0.45 ? 'near' : gain > 0.15 ? '' : 'far')
const side = (pan) => (pan < -0.3 ? 'left' : pan > 0.3 ? 'right' : '')

/**
 * @param {{ game: any, refresh: () => void, keep: () => void }} page the running game, a way to begin its picture
 *   anew, and one to put everything into the browser that has not been kept yet
 */
export function hand(page) {
  let ears = null
  let heard = new Map()
  let told = []
  let last = ''

  // Whatever makes a noise is written down as it would reach her.
  function listen() {
    const w = page.game.wild
    if (!w || w === ears) return
    ears = w
    const { noise } = w
    w.noise = (sound, x, y, more) => {
      note(sound, arrive(w, page.game.hero, { ...more, x, y }))
      noise(sound, x, y, more)
    }
  }
  function note(sound, how) {
    if (!how || how.gain < faint) return
    const name = [sound, loud(how.gain), side(how.pan)].filter(Boolean).join(' ')
    heard.set(name, (heard.get(name) ?? 0) + 1)
  }
  function read() {
    const text = $('#words').textContent
    if (text && text !== last) told.push(text)
    last = text
  }
  function where() {
    const { wild: w, hero: h, land: id, trail, region } = page.game
    const land = w?.lands.get(id)
    if (!land) return { road: trail || region, x: Math.round(h.x), y: Math.round(h.y) }
    const square = [h.x - land.left, h.y - 1 - land.top].map((n) => Math.floor(n / size))
    return { land: id, square, x: Math.round(h.x), y: Math.round(h.y) }
  }

  return {
    /** Lets so many milliseconds pass, or fewer if it is so far as `until` says before that. True if it is. */
    async go(ms, until = null) {
      const pace = until ? step : frame
      for (let left = ms; left > 0.01; left -= pace) {
        listen()
        await window.advance(Math.min(pace, left))
        read()
        const { wild: w, hero, land } = page.game
        if (until && w?.lands.has(land) && arrived(until, w, hero, w.lands.get(land))) return true
      }
      return false
    },
    /** Sets her down in a land, as if she had walked there. */
    enter({ land, x, y }) {
      const g = page.game
      g.started = true
      const w = g.wild ?? lands().wake(g, g.country)
      if (!w.lands.has(land)) w.raise(landPack(land).default)
      lands().visit(g, { land, x, y })
      page.refresh()
    },
    clock: (time) => setTime(page.game.world, time),
    keep: () => page.keep(),
    /** What there is besides the picture, since it was asked last. */
    report() {
      const { world } = page.game
      const use = $('[data-key="use"]')
      const all = [...(ears?.held.values() ?? [])]
      const humming = all.filter(
        (one) => arrive(ears, page.game.hero, { ...one })?.gain * one.gain > faint,
      )
      const result = {
        where: where(),
        hour: hourOf(world),
        weather: forecastAt(world, page.game.hero.x).weather,
        area: $('#area').textContent,
        offers: use.hidden || use.classList.contains('pale') ? '' : use.textContent,
        told,
        heard: [...heard].map(([name, n]) => (n > 1 ? name + ' x' + n : name)),
        humming: [...new Set(humming.map((one) => one.sound))],
        // The journal and the maps are ordinary page.
        open: $('dialog[open]')?.innerText.trim() ?? '',
      }
      heard = new Map()
      told = []
      return result
    },
  }
}
