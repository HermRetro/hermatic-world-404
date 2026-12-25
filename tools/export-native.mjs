import { exportNative } from '@hermretro/hermatic-engine/export/native'
await exportNative({
  id: 'world-404',
  title: 'World 4-04',
  entry: 'src/native.mjs',
  width: 569,
  height: 320,
  // Compiles the scripts. The small player interprets them and cannot keep up with the large lands.
  fast: true,
})
