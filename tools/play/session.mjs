// The whole game held open, for somebody who plays it by hand: play.mjs sends the keys and brings the picture back.
// Time passes only while keys are sent, so there is as much of it to think as one likes.
//
//   node tools/play/session.mjs anna                          a new game, from the missing page on
//        [--land marsh --at=-4000,500]                        begins at this place in the world instead
//        [--gear umbrella,key] [--found square:marsh-1]       with this found already, by its names in a save
//        [--save anna.json]                                   goes on from there (play.mjs anna --keep anna.json)
//        [--hour 23] [--weather storm] [--size 390x844] [--calm]
//        [--idle 120]                                         ends after so many minutes without a call
//
// It stays until `play.mjs anna --end`, so it belongs into the background.
import { createServer } from 'node:http'
import { readFileSync, rmSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { foundOf, gearIn } from '../lands/gear.mjs'
import { open } from './game.mjs'
import { doorOf, taken } from './play.mjs'

/** Answers play.mjs until it says good-bye, or nobody has called for a while. */
async function listen(name, game, idle) {
  const door = doorOf(name)
  rmSync(door, { force: true })
  const calls = {
    async play({ keys, every, click }) {
      if (click) await game.click(click)
      const { picture, ...told } = await game.play(keys, every)
      return { ...told, picture: picture.toString('base64') }
    },
    keep: () => game.keep(),
    there: async () => ({}),
    end: async () => ({}),
  }
  let last = Date.now()
  const server = createServer(async (request, response) => {
    last = Date.now()
    let text = ''
    for await (const part of request) text += part
    const { call, ...more } = JSON.parse(text)
    const answer = await calls[call](more).catch((error) => ({ failed: error.message }))
    response.end(JSON.stringify(answer))
    if (call === 'end') close()
  })
  const watch = setInterval(() => Date.now() - last > idle * 60000 && close(), 60000)
  function close() {
    clearInterval(watch)
    server.close()
    game.close()
    rmSync(door, { force: true })
  }
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, close)
  await new Promise((resolve) => server.listen(door, () => resolve(undefined)))
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    land: { type: 'string' },
    at: { type: 'string' },
    gear: { type: 'string', default: '' },
    found: { type: 'string', default: '' },
    save: { type: 'string' },
    hour: { type: 'string' },
    weather: { type: 'string' },
    size: { type: 'string', default: '1280x720' },
    calm: { type: 'boolean' },
    idle: { type: 'string', default: '120' },
  },
})
const [name] = positionals
if (!name) throw Error('node tools/play/session.mjs <name>')
if (await taken(name)) throw Error('Somebody plays as ' + name + ' here already. Take another name')
if (values.land && !values.at) throw Error('Where in ' + values.land + '? --at=<x>,<y>')
const [x, y] = (values.at ?? '').split(',').map(Number)
const [width, height] = values.size.split('x').map(Number)
const game = await open({
  save: values.save && JSON.parse(readFileSync(values.save, 'utf8')),
  found: [...values.found.split(',').filter(Boolean), ...foundOf(gearIn(values.gear))],
  at: values.land && { land: values.land, x, y },
  hour: values.hour && Number(values.hour),
  weather: values.weather,
  viewport: { width, height },
  calm: values.calm,
})
await listen(name, game, Number(values.idle))
console.log('The game is open for ' + name)
