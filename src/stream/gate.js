import { prepare } from '../stream/library.js'

// Hold the last fully rendered frame while a scene is in transit. Reset and
// new game can abandon a transition without a late import reviving it.
export function sceneGate(scene, clock, redraw) {
  let pending
  let retry = false
  function clear(retrying = false) {
    retry = retrying
    pending = undefined
    clock.reset()
    delete scene.dataset.stream
  }
  function check(game, width) {
    if (pending) return false
    const job = prepare(game, width)
    if (!job) return true
    pending = job
    scene.dataset.stream = 'loading'
    job.then(
      () => {
        if (job !== pending) return
        clear()
        redraw()
      },
      () => {
        if (job !== pending) return
        scene.dataset.stream = retry ? 'reload' : 'failed'
        redraw()
      },
    )
    return false
  }
  return { clear, check }
}
