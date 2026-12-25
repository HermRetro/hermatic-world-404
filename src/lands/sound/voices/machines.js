// Doors, engines and whatever turns.
import { hit, grit, breath, tone, metal, row, click, squeak, hinge, rattle, hz } from './shapes.js'

export const machines = {
  voices: {
    door: (note) => [
      ...hinge(note, 118, 5, 0.026, 700),
      hit(128, 0.14, 0.08, { delay: 0.27, to: 74 }),
      grit(700, 0.05, 0.03, { delay: 0.27 }),
    ],
    gate: (note) => [
      ...rattle(note, 6, 0.07, 1500, 0.036),
      ...metal(43, 0.7, 0.05).map((one) => ({ ...one, delay: 0.42 })),
    ],
    lever: () =>
      [
        hinge({ r: () => 0.5 }, 210, 3, 0.022, 1200),
        hit(176, 0.09, 0.075, { wave: 'triangle', delay: 0.14 }),
        grit(1300, 0.03, 0.045, { band: 3, delay: 0.14 }),
      ].flat(),
    switch: () => [click(2100, 0.05), hit(245, 0.045, 0.05, { wave: 'triangle' })],
    plate: () => [hit(86, 0.16, 0.08, { to: 58 }), breath(420, 0.2, 0.03), click(1200, 0.03)],
    gears: (note) => rattle(note, 5, 0.11, 760, 0.045),
    ratchet: (note) => rattle(note, 6, 0.045, 1700, 0.034),
    tick: () => [grit(2700, 0.016, 0.045, { band: 4 }), hit(620, 0.025, 0.025, { wave: 'triangle' })],
    tock: () => [grit(1600, 0.02, 0.045, { band: 4 }), hit(410, 0.035, 0.032, { wave: 'triangle' })],
    steam: () => [breath(3300, 0.7, 0.034, { attack: 0.03, to: 2100 }), breath(900, 0.3, 0.02)],
    pump: () => [
      breath(260, 0.42, 0.06, { to: 420 }),
      hit(74, 0.18, 0.08, { delay: 0.38, to: 52 }),
      breath(1500, 0.25, 0.018, { delay: 0.45 }),
    ],
    motor: ({ long = 0.6 }) => [
      { wave: 'sawtooth', hz: hz(38), duration: long, gain: 0.055, attack: long / 2, cutoff: 260 },
      { wave: 'triangle', hz: hz(45) * 1.006, duration: long, gain: 0.03, attack: long / 2 },
    ],
    wheels: (note) =>
      row(2, 0.19, () => [hit(110, 0.06, 0.05), grit(1400 + note.r() * 300, 0.05, 0.035, { band: 2 })]),
    brake: () => [squeak(1240, 980, 0.5, 0.014, { attack: 0.1 }), breath(2300, 0.5, 0.02)],
    horn: () => [
      tone(57, 0.9, 0.05, { wave: 'sawtooth', cutoff: 720, attack: 0.12 }),
      tone(62, 0.9, 0.04, { wave: 'sawtooth', cutoff: 800, attack: 0.14 }),
    ],
    train: (note) => [
      breath(210, 1.5, 0.07, { to: 170 }),
      ...row(4, 0.34, () => [
        grit(620 + note.r() * 200, 0.07, 0.036),
        grit(520, 0.07, 0.03, { delay: 0.12 }),
      ]),
    ],
    engine: () =>
      row(4, 0.16, (i) => [hit(66, 0.11, 0.07 - i * 0.004, { to: 48 }), grit(420, 0.06, 0.03)]),
    spark: ({ r }) => row(3, 0.03, () => grit(3400 + r() * 1500, 0.018, 0.04, { band: 2.5 })),
    // A chain of little flames, and two boards meeting.
    fuse: ({ r }) => [
      breath(3800, 0.35, 0.018, { attack: 0.02, to: 2900 }),
      ...row(3, 0.07 + r() * 0.03, () => grit(2600 + r() * 1200, 0.02, 0.03, { band: 2 })),
    ],
    slide: () => [breath(520, 0.5, 0.05, { to: 900 }), hit(130, 0.1, 0.06, { delay: 0.45 })],
    open: () => [
      breath(480, 0.3, 0.045, { to: 1100, attack: 0.05 }),
      hit(150, 0.09, 0.05, { delay: 0.05 }),
    ],
    close: () => [breath(1100, 0.2, 0.035, { to: 480 }), hit(140, 0.1, 0.055, { delay: 0.12 })],
  },
  loud: {
    door: 2,
    gate: 2.7,
    lever: 2.1,
    switch: 2.3,
    plate: 2.1,
    gears: 4.3,
    ratchet: 3.4,
    tick: 3.4,
    tock: 2.5,
    steam: 1.3,
    motor: 2.8,
    wheels: 2.9,
    brake: 2,
    horn: 1.5,
    engine: 2,
    spark: 4.5,
    fuse: 5,
    open: 1.2,
    close: 2,
  },
  same: {
    door: 'hatch lid drawer cupboard trapdoor',
    gate: 'portcullis shutter grate bars',
    lever: 'handle crank pull',
    switch: 'button toggle flick latch lock unlock click',
    plate: 'pressure press sink pedal',
    gears: 'cog cogs machine mechanism turn wheel',
    ratchet: 'winding tighten',
    steam: 'vent puff exhaust geyser',
    pump: 'piston bellows suck',
    motor: 'elevator generator power drone buzz dynamo',
    wheels: 'rails cart rolling trolley wagon carriage tram',
    horn: 'foghorn ship siren tuba',
    engine: 'chug outboard',
    slide: 'move moving block sliding',
    open: 'opens unfold reveal appear',
    close: 'closes shut fold vanish disappear',
  },
}
