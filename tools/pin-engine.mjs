import { enginePin } from './engine-package.mjs'

if (process.argv.length !== 2)
  throw Error('npm run pin-engine takes the latest stable release, without arguments')
enginePin(true, false)
