import { buoy, bell, mill, ice } from './landmarks.js'
import { prism, cap, clock, scope } from './starlight.js'

export const peal = [2, 0, 1, 0, 2]
export const puzzles = {
  shore: {
    label: 'Pump water',
    clue: 'Match marks. Overflow goes right',
    initial: [1, 2, 2],
    limit: 4,
    target: [3, 1, 0],
    turn(s, i, tool) {
      // The inlet must be at its mark to isolate the next tank from
      // the tide. Otherwise working that pump just equalizes the levels.
      if (i > 0 && s[i - 1] !== this.target[i - 1]) {
        s[i] = this.initial[i]
        return 'Tide flows in. Set the left gauge'
      }
      // A thread on the plug only drains. It does not pump more
      // water or spill into the next tank.
      if (tool === 'bobbin') {
        s[i] = Math.max(0, s[i] - 1)
        return
      }
      s[i] = (s[i] + 1) % 4
      if (!s[i] && i < 2) s[i + 1] = (s[i + 1] + 1) % 4
    },
    paint: buoy,
    stars: [-36, -5, -19, 12, 20, 12, 35, -5, 18, -5, 0, -23, 0, -5, -36, -5],
  },
  drowned: {
    label: 'Ring bell',
    clue: 'Follow the bronze bells in order',
    initial: [0],
    limit: peal.length + 1,
    target: [peal.length],
    turn(s, i) {
      if (i === peal[s[0]]) s[0]++
      else {
        s[0] = i === peal[0] ? 1 : 0
        return s[0] ? 'A new peal begins' : 'Echo fades. Start with the largest'
      }
    },
    paint: bell,
    stars: [-30, 14, -16, 1, -12, -12, 0, -19, 12, -12, 16, 1, 30, 14, -30, 14],
  },
  amber: {
    label: 'Turn sails',
    clue: 'Match red sails to the flags',
    initial: [0, 3, 2],
    limit: 4,
    target: [1, 3, 1],
    turn(s, i, tool) {
      s[i] = (s[i] + (tool === 'bobbin' ? 3 : 1)) % 4
      // A gust catches the free vane without driving its axle.
      if (tool === 'umbrella') return
      // A taut belt advances the next rotor. Without tension its
      // weighted red vane falls to the bottom.
      if (i < 2) s[i + 1] = s[i] === this.target[i] ? (s[i + 1] + 1) % 4 : 2
    },
    paint: mill,
    stars: [-27, -12, 0, 0, 14, -22, 0, 0, 27, 12, 0, 0, -14, 22],
  },
  frost: {
    label: 'Slide ice',
    clue: 'Pass right in a loop. Two each',
    initial: [5, 1, 0],
    limit: 7,
    target: [2, 2, 2],
    valid: (s) => s[0] + s[1] + s[2] === 6,
    turn(s, i, tool) {
      // The hook catches a block in the next tray. The sixth
      // block goes back through the same duct as the first.
      const next = (i + 1) % 3
      const [from, to] = tool === 'bobbin' ? [next, i] : [i, next]
      if (!s[from]) return 'Empty cradle. Send ice here first'
      s[from]--
      s[to]++
    },
    paint: ice,
    stars: [-37, 11, -20, -8, -9, 3, 7, -19, 24, 4, 31, -3, 41, 11],
  },
  glass: {
    label: 'Aim prism',
    clue: 'Relay the light from right to left',
    initial: [1, 2, 3],
    limit: 4,
    target: [0, 3, 1],
    turn(s, i, tool, brace) {
      s[i] = (s[i] + (tool === 'bobbin' ? 3 : 1)) % 4
      // The beam trips the spring on the next lens when it arrives.
      if (i > 0 && lit('glass', s, i) && brace !== i - 1) {
        s[i - 1] = this.initial[i - 1]
        return 'Light wakes the prism to the left'
      }
    },
    paint: prism,
    stars: [-36, 5, -16, 5, 0, -19, 22, 13, -22, 13, -16, 5, 14, 0, 37, -13],
  },
  root: {
    label: 'Feed roots',
    clue: 'Grow caps. Roots feed neighbors',
    initial: [0, 1, 2],
    limit: 4,
    target: [3, 3, 3],
    turn(s, i, tool, other) {
      // A short link between caps carries the pulse directly,
      // skipping the rest of the mycelium.
      if (tool === 'cable' && other !== i && other >= 0 && other < 3) {
        for (const j of [i, other]) s[j] = (s[j] + 1) % 4
        return
      }
      for (let j = 0; j < 3; j++)
        if (Math.abs(i - j) <= 1) s[j] = (s[j] + (tool === 'bobbin' ? 3 : 1)) % 4
    },
    paint: cap,
    stars: [-29, 1, -13, -13, 6, -18, 21, -9, 30, 1, 5, 1, 3, 21, -7, 21, -4, 1, -29, 1],
  },
  silent: {
    label: 'Turn hands',
    clue: 'Set noon. All clocks to right turn',
    initial: [4, 3, 0],
    limit: 6,
    target: [0, 0, 0],
    turn(s, i, tool, brake) {
      // A footprint against the ratchet stops the wave right there.
      for (let j = i; j < 3; j++) {
        if (j !== i && j === brake) break
        s[j] = (s[j] + (tool === 'bobbin' ? 5 : 1)) % 6
      }
    },
    paint: clock,
    stars: [-20, -19, 20, -19, 0, 0, -20, 19, 20, 19, 0, 0, -20, -19],
  },
  basin: {
    label: 'Slide stars',
    clue: 'Fit the stars to the etched trail',
    initial: [4, 6, 5],
    limit: 7,
    target: [0, 0, 0],
    turn(s, i, tool) {
      s[i] = (s[i] + (tool === 'bobbin' ? 6 : 1)) % 7
    },
    paint: scope,
    stars: [0, 22, -20, 11, 0, 0, 20, -11, 0, -22],
  },
}

export function lit(id, s, i) {
  if (id === 'drowned') return s[0] > peal.lastIndexOf(i)
  if (id === 'glass') {
    // A mirror can be turned in darkness but only a live beam lights a socket.
    for (let j = i; j < 3; j++) if (s[j] !== puzzles.glass.target[j]) return false
    return true
  }
  return s[i] === puzzles[id].target[i]
}
