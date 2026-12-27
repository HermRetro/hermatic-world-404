import './camera.mjs'
import { paint, resize, facing, upright } from '../../src/scene/render.js'
import { roadSession } from './road-session.mjs'
import { soundtrack } from '../../src/frontier/audio.js'
import { playtestSound } from './sound.mjs'

const connectSound = playtestSound(soundtrack)

function composite() {
  const image = document.createElement('canvas')
  image.width = 640
  image.height = 320
  const ctx = image.getContext('2d')
  ctx.imageSmoothingEnabled = false
  const selector = '#F canvas, #game, #avatar, canvas.optics, canvas.foreground'
  return () => {
    ctx.fillStyle = '#111939'
    ctx.fillRect(0, 0, 640, 320)
    for (const layer of document.querySelectorAll(selector)) {
      if (layer.hidden || !layer.width || !layer.height) continue
      if (layer.id === 'avatar') {
        ctx.save()
        ctx.translate(parseFloat(layer.style.left) * 6.4, parseFloat(layer.style.top) * 3.2)
        ctx.scale(-facing, upright)
        ctx.drawImage(layer, -26, -47, 52, 52)
        ctx.restore()
      } else ctx.drawImage(layer, 0, 0, 640, 320)
    }
    return image
  }
}

window.studio.play = (frame, camera, settings) => {
  const session = roadSession(frame, camera, settings)
  const image = composite()
  const sound = connectSound(settings.sound)
  resize(session.game, true)
  return {
    rate: session.rate,
    climbs: session.climbs,
    hasTools: session.hasTools,
    pause: sound?.pause,
    dispose: sound?.dispose,
    step: session.step,
    save: session.save,
    load(state) {
      session.load(state)
      resize(session.game, true)
    },
    draw(dt) {
      const event = session.takeEvent()
      paint(session.game, dt, event)
      sound?.update(session.game, dt, event)
      return image()
    },
    location: session.location,
    prompt: session.prompt,
  }
}
