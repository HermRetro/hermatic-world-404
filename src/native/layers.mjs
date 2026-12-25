// These are the same independent planes as the HTML scene, composited in
// painter's order. No DOM, CSS engine or emulated browser is needed.
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { bindLayers } from '../page/elements.js'

const flags = new Set()
export const scene = {
  clientWidth: 0,
  clientHeight: 0,
  classList: {
    toggle: (name, enabled) => (enabled ? flags.add(name) : flags.delete(name)),
    remove: (name) => flags.delete(name),
    contains: (name) => flags.has(name),
  },
}
const sky = canvas(1, 1)
const world = canvas(1, 1)
const avatar = canvas(104, 104)
export const map = canvas(504, 192)
export const stats = { textContent: '' }
export const location = { textContent: '' }
// What the map answers to: closer, farther, and back to her.
export const lenses = [{}, {}, {}]

sky.closest = () => null
map.setAttribute = () => {}
bindLayers({
  '#scene': scene,
  '#F canvas': sky,
  '#game': world,
  '#avatar': avatar,
  '#message': { hidden: true, style: {} },
  '#chart': map,
  '#stats': stats,
  '#location': location,
  '#nearer': lenses[0],
  '#farther': lenses[1],
  '#here': lenses[2],
})

export function compose(ctx, facing, upright) {
  const [light, foreground] = world.overlays
  ctx.globalCompositeOperation = 'copy'
  ctx.drawImage(sky, 0, 0)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(world, 0, 0)
  if (!light.hidden) ctx.drawImage(light, 0, 0)
  if (!avatar.hidden) {
    const x = Math.round((parseFloat(avatar.style.left) * world.width) / 100)
    const y = Math.round((parseFloat(avatar.style.top) * world.height) / 100)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(-facing, upright)
    ctx.drawImage(avatar, -26, -47, 52, 52)
    ctx.restore()
  }
  if (!foreground.hidden) ctx.drawImage(foreground, 0, 0)
}
