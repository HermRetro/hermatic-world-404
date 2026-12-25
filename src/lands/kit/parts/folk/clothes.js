import { pattern } from './figure.js'

// Cuts that several people wear, each in colours of their own: A is the cloth, a its lit edge, D its folds,
// X what is under it and x the shade of that. Beards, badges and patches make the rest of a person.
const cuts = {
  coat: [
    -20,
    [
      '....KKKKKKKKK....',
      '...KaaAXCXAADK...',
      '..KaaAAXXXAAADK..',
      '..KaAAAAXAAAADK..',
      '.KaAAADAAAAAADDK.',
      '.KaAAADAAYAAADDK.',
      '.KAAAADAAAAAADDK.',
      '.KBBBBBBBGGBBBBK.',
      '.KAAAADAAAAAADDK.',
      '.KAAAADAAYAAADDK.',
      '.KAAADDAAAAAADDK.',
      '.KAAADDAAAAAADDK.',
      '.KDDDDDAAAAADDDK.',
      '..KKKKKKKKKKKKK..',
    ],
  ],
  apron: [
    -20,
    [
      '....KKKKKKKKK....',
      '...KaaAXAXAADK...',
      '..KaaAAXAXAAADK..',
      '.KaAAAXXXXXAADDK.',
      '.KaAAXXXXXXXADDK.',
      '.KAAAXXXXXXxADDK.',
      '.KLLLLLLLLLLLLBK.',
      '.KAAXXXXXXXXxDDK.',
      '.KAAXXXGGGXXxDDK.',
      '.KAAXXXGGGXXxDDK.',
      '.KAAXXXXXXXXxDDK.',
      '.KDAXXXXXXXxxDDK.',
      '.KDDxxxxxxxxxDDK.',
      '..KKKKKKKKKKKKK..',
    ],
  ],
  // Down to the ground, for whoever has nothing to run after.
  robe: [
    -20,
    [
      '.....KKKKKKKKK.....',
      '....KaaAXCXAADK....',
      '...KaaAAXXXAAADK...',
      '...KaAAAAXxAAADK...',
      '..KaAAAAAXxAAADDK..',
      '..KaAAADAXxAAADDK..',
      '..KaAAADAXxDAADDK..',
      '..KAAAADAXxDAADDK..',
      '..KAAADDAXxDAADDK..',
      '.KaAAADAAXxDAADDDK.',
      '.KaAAADAAXxDAAADDK.',
      '.KAAAADAAXxDAAADDK.',
      '.KAAADAAAXxAAAADDK.',
      'KaAAADAAAXxAADAADDK',
      'KaAAAAAAAXxAADAADDK',
      'KAAADAAAAXxAAADADDK',
      'KXXXXXXXXXXXXXXXxxK',
      '.KKKKKKKKKKKKKKKKK.',
    ],
  ],
  // Narrow and long, with pockets low enough for whole hands.
  cardigan: [
    -26,
    [
      '...KKKKKKKKK...',
      '..KaaXXCXXADK..',
      '..KaAAXCXAADK..',
      '.KaAAAXCXAAADK.',
      '.KaAAAAXYAAADK.',
      '.KaAAAAXAAAADK.',
      '.KAAAAAXYAAADK.',
      '.KAAADAXAAAADK.',
      '.KAAADAXYDAADK.',
      '.KAAADAXAAAADK.',
      '.KAADDAXYAAADK.',
      '.KADDDDXDDDADK.',
      '.KAAAADXDAAADK.',
      '.KAAAAAXAAAADK.',
      '.KDDDDDXDDDDDK.',
      '..KKKKKKKKKKK..',
    ],
  ],
  jacket: [
    -20,
    [
      '....KKKKKKKKK....',
      '...KaaAXCXAADK...',
      '..KaaAAXXXAAADK..',
      '..KaAADAXAAAADK..',
      '.KaAAADAAAYAADDK.',
      '.KAAAADAAAAAADDK.',
      '.KAAAADAAAYAADDK.',
      '.KAAADDAAAAAADDK.',
      '.KDDDDDAADDDDDDK.',
      '.KBBBBBBBGGBBBBK.',
      '.KxxxxxxxxxxxxxK.',
      '..KKKKKKKKKKKKK..',
    ],
  ],
  // A skirt that swings, and an apron over it.
  dress: [
    -20,
    [
      '.....KKKKKKKKK.....',
      '....KaaAXCXAADK....',
      '...KaaAAXXXAAADK...',
      '...KaAAAAXAAAADK...',
      '...KAAADAAAAAADK...',
      '...KAAADAAAADADK...',
      '....KBBBBBBBBBK....',
      '...KaAAXXXXXAADK...',
      '..KaAAXXXXXXxADDK..',
      '..KaAAXXXXXXxADDK..',
      '..KAADXXXXXXxADDK..',
      '.KaAADXXXXXXxxADDK.',
      '.KAAADXXXXXXXxADDK.',
      '.KAAADxxxxxxxxADDK.',
      'KaAAAAADAAAADAAADDK',
      'KDDDDDDDDDDDDDDDDDK',
      '.KKKKKKKKKKKKKKKKK.',
    ],
  ],
  // For somebody with a dinner in them.
  stout: [
    -19,
    [
      '.....KKKKKKKKKKKK.....',
      '...KKaaAXXXXXXADDKK...',
      '..KaaAAXXXXXXXXAADDK..',
      '.KaAAAXXXXXXXXXXADDDK.',
      '.KaAAAXXXXXXXXXXAADDK.',
      'KaAAAAXXXXXXXXXXAADDDK',
      'KaAAAAXXXXYXXXXXAADDDK',
      'KAAAAAXXXXXXXXXXAADDDK',
      'KAAAAAXXXXYXXXXXAADDDK',
      'KAAAAAxXXXXXXXXxAADDDK',
      '.KAAAAAxXXXXXXxAADDDK.',
      '.KDAAAAAxxxxxxAADDDDK.',
      '..KKDDDDDDDDDDDDDDKK..',
      '....KKKKKKKKKKKKKK....',
    ],
  ],
  // For children and for whoever lives in holes.
  small: [
    -14,
    [
      '...KKKKKKK...',
      '..KaAXCXADK..',
      '.KaAAXXXAADK.',
      '.KaAAAXAAADK.',
      '.KAAAAYAAADK.',
      '.KAADAAAADDK.',
      '.KAADAYAADDK.',
      '.KADDAAAADDK.',
      '.KDDDDDDDDDK.',
      '..KKKKKKKKK..',
    ],
  ],
}

/**
 * Makes a body in one of the cuts: coat, apron, robe, cardigan, jacket, dress, stout, small.
 * @param {string} cut
 * @param {string[]} cloth its colour, the lit edge, the folds, what is under it and the shade of that
 */
export function sewn(cut, cloth, more = {}) {
  const [A, a, D, X, x = X] = cloth
  const [top, rows] = cuts[cut]
  return pattern(-(rows[0].length >> 1), top, rows, { A, a, D, X, x, ...more })
}

/** A sleeve in the same cloth. */
export const sleeveOf = (/** @type {string[]} */ cloth) => [cloth[0], cloth[2]]
