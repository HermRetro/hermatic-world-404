// The old page: what is different there. A blank changes nothing. Whoever holds the screen up cannot jump, so whatever
// goes up is a slope.
const fill = (rows, cols, one) => Array.from({ length: rows }, () => one.repeat(cols)).join('\n')

/** By room, as `at` counts them. */
export const then = {
  // The pond is a mirror on cotton wool, and carries her.
  '0,2': [{ at: [8, 16], map: '&'.repeat(13) }],
  // A plank over the hole, and a pile of picture books instead of a lift.
  '1,1': [
    { at: [18, 16], map: '%%%%' },
    {
      at: [12, 11],
      map: `
    [
   [=
  [==
 [===
[====`,
    },
  ],
  // The dolls' house: it does not turn, and all its doors are open.
  '1,2': [
    {
      at: [13, 3],
      map: `
=====....=====
=........=...=
=........=...=
=........=...=
=........=...=
=%%%.....=...=
..............
..............
..............
%%%--------%%%
=............=
=............=
=............=
=====....=====`,
    },
  ],
  // The viaduct of the toy railway from ledge to ledge, with a signal box on it.
  '2,2': [
    { at: [20, 18], map: '+'.repeat(42) },
    {
      at: [35, 15],
      map: `
  [=====]
 [=======]
[=========]`,
    },
  ],
  // One more board, down to the window.
  '4,1': [
    {
      at: [4, 5],
      map: `
   ---
---   `,
    },
  ],
  // The bottom of the toy box. Here there is no way through.
  '1,4': [{ at: [42, 0], map: fill(14, 37, '=') }],
}
