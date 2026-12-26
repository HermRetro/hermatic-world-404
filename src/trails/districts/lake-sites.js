// The reed craft remains the same discovery in existing camp saves.
export const sites = [
  {
    id: 'lake-reeds',
    x: 1016,
    kind: 'gather',
    label: 'Cut reeds',
    notice: 'A bundle of hollow reeds.',
    after: 'The green shoots stay put.',
  },
  {
    id: 'lake-skiff',
    x: 1070,
    kind: 'repair',
    label: 'Bind reeds',
    requires: 'lake-reeds',
    hint: 'Cut reeds west of the falls.',
    notice: 'The old mould fits a skiff.',
    after: 'Launch it at the little pier.',
  },
  {
    id: 'lake-launch',
    x: 1220,
    kind: 'repair',
    label: 'Set sail',
    requires: 'lake-skiff',
    hint: 'Bind reeds on the stone form.',
    notice: 'The sail catches a breeze!',
    after: 'A silver wake trails behind.',
  },
]
