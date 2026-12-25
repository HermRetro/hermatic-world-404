import { prepare } from '../stream/library.js'
import { pause } from './patience.js'

// Hold the last fully rendered frame while a scene is in transit. Reset and
// new game can abandon a transition without a late import reviving it.
export function sceneGate(scene, clock, redraw, ask = prepare) {
  let pending
  let retry = false
  let timer
  function clear(retrying = false) {
    retry = retrying
    pending = undefined
    clearTimeout(timer)
    clock.reset()
    delete scene.dataset.stream
  }
  function check(game, width) {
    if (pending) return false
    const job = ask(game, width)
    if (!job) return true
    scene.dataset.stream = 'loading'
    expect(job, 1)
    return false

    // A failure offers a button, and meanwhile the same is asked for again without a word.
    function expect(job, tries) {
      pending = job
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
          timer = setTimeout(
            () => expect(ask(game, width) ?? Promise.resolve(), tries + 1),
            pause(tries),
          )
        },
      )
    }
  }
  return { clear, check }
}
