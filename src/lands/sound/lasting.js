// Tones that go on until they are let go. A browser keeps one source for each
// and turns it; the bridge of the desktop player only knows notes that end, so
// there one follows the other and each fades in while the last one fades out.
const quick = 0.03
// Whoever stops asking without a word, because the game stands still, falls silent by itself.
const patience = 0.25

/** `make` builds one source: `(tone, into) => { source, head, level, pitch }` with its gain at 0. */
export function lastingWeb(context, make) {
  const held = new Map()

  function turn(param, value, now) {
    param.cancelScheduledValues(now)
    param.setTargetAtTime(value, now, quick)
  }

  function begin(tones, into) {
    const side = context.createStereoPanner()
    side.connect(into)
    const veil = context.createBiquadFilter()
    veil.type = 'lowpass'
    veil.Q.value = -3
    veil.connect(side)
    return { side, veil, parts: tones.map((tone) => make(tone, veil)) }
  }

  function end({ side, veil, parts }) {
    const now = context.currentTime
    for (const { source, level } of parts) {
      level.gain.cancelScheduledValues(now)
      level.gain.setTargetAtTime(0, now, quick)
      source.stop(now + 0.2)
      source.onended = () => {
        source.disconnect()
        level.disconnect()
        if (source !== parts[0].source) return
        side.disconnect()
        veil.disconnect()
      }
    }
  }

  return {
    hold(key, tones, { gain, pan, cutoff }, into) {
      const fresh = !held.has(key)
      if (fresh) held.set(key, begin(tones, into()))
      const { side, veil, parts } = held.get(key)
      const now = context.currentTime
      if (fresh) {
        side.pan.value = pan
        veil.frequency.value = cutoff
      } else {
        turn(side.pan, pan, now)
        turn(veil.frequency, cutoff, now)
      }
      for (const [i, { level, pitch, lift }] of parts.entries()) {
        const { hz, gain: loud } = tones[i]
        if (!fresh) turn(pitch, hz, now)
        turn(level.gain, loud * gain * lift, now)
        level.gain.setTargetAtTime(0, now + patience, quick)
      }
    },
    release(key) {
      if (!held.has(key)) return
      end(held.get(key))
      held.delete(key)
    },
    stop() {
      for (const one of held.values()) end(one)
      held.clear()
    },
  }
}

const every = 0.1

/** `send(tone, place)` plays one plain note. */
export function lastingNotes(send) {
  const held = new Map()
  let time = 0
  return {
    /** The clock of the bridge is the time that passes in the game. */
    step(dt) {
      time += dt
    },
    hold(key, tones, place) {
      const last = held.get(key)
      if (last && time - last.at < every) return
      for (const [i, tone] of tones.entries())
        send(
          { ...tone, hz: last?.tones[i].hz ?? tone.hz, to: tone.hz, duration: every * 2, attack: every },
          place,
        )
      held.set(key, { at: last && time - last.at < 2 * every ? last.at + every : time, tones })
    },
    release: (key) => held.delete(key),
    stop: () => held.clear(),
  }
}
