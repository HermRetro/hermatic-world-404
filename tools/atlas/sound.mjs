// Each game renderer owns its mixer's browser context. Reuse it across
// tests, but never play a sound while loading a checkpoint or seeking.
export function playtestSound(create) {
  let mixer
  return function connect(enabled) {
    if (!enabled || !create) return
    mixer ??= create()
    let paused = true
    function pause(value) {
      if (paused === value) return
      paused = value
      if (paused) mixer.stop()
      else mixer.resume()
    }
    return {
      pause,
      update(game, dt, event) {
        if (!paused) mixer.update(game, dt, event)
      },
      dispose: () => pause(true),
    }
  }
}
