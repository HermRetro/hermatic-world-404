// Plays on in a game that session.mjs holds open, and says what there is besides the picture.
//
//   node tools/play/play.mjs anna "right:240 right+jump:40 :60 use" out.png
//        [--every 20]          a picture every twenty steps, all of them on one sheet: how something moves
//        [--click "Continue"]  presses this button of the page first
//   node tools/play/play.mjs anna --keep anna.json     writes down the save
//   node tools/play/play.mjs anna --end
//
// Keys are held for so many steps, 120 a second, and let go at the end: left right up down jump use, map, pause,
// again (back to the last fire), and every key of a page by its name (Tab, Enter). Without a number a key is
// tapped. `down:60` sits her down, `:240` waits two seconds, `right:@212` holds until she is in column 212 of the
// land and `:@gate` waits for this signal.
import { request } from 'node:http'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

// A session belongs to the checkout it was opened in: somebody at another one may use the same name.
const checkout = basename(fileURLToPath(new URL('../..', import.meta.url)))
/** Where the session of this name listens. */
export const doorOf = (name) =>
  join(
    process.env.XDG_RUNTIME_DIR ?? tmpdir(),
    'world-404-play-' + (checkout + '-' + name).replace(/\W/g, '-') + '.sock',
  )

// So many seconds a session has to open its door: the page is built first.
const patience = 90

/** Asks a session something and answers with what it says, or with nothing if there is no session. */
const call = (name, question) =>
  new Promise((resolve, reject) => {
    const asked = request({ socketPath: doorOf(name), method: 'POST' }, async (response) => {
      let text = ''
      for await (const part of response) text += part
      const answer = JSON.parse(text)
      if (answer.failed) reject(Error(answer.failed))
      else resolve(answer)
    })
    asked.on('error', () => resolve(null))
    asked.end(JSON.stringify(question))
  })

/** Whether somebody plays under this name already. */
export const taken = async (name) => !!(await call(name, { call: 'there' }))

/** The same, but somebody whose session is only just being opened waits for it. */
export async function ask(name, question) {
  for (let left = patience; left; left--) {
    const answer = await call(name, question)
    if (answer) return answer
    await wait(1000)
  }
  throw Error('Nobody plays as ' + name + '. Begin with session.mjs ' + name)
}

/** What there is besides the picture, a line for each kind. */
export function tell({ where, hour, weather, area, offers, told, heard, humming, open, problems }) {
  const clock =
    String(Math.floor(hour)).padStart(2, '0') +
    ':' +
    String(Math.floor((hour % 1) * 60)).padStart(2, '0')
  const place = where.land
    ? where.land + ', square ' + where.square
    : 'the old road' + (where.road && ', ' + where.road)
  return [
    ['at', place + ' (' + where.x + ',' + where.y + '), ' + clock + ', ' + weather],
    ['title', area],
    ['E', offers],
    ['said', told.join('\n      ')],
    ['heard', heard.join(', ')],
    ['humming', humming.join(', ')],
    ['open', open],
    ['BROKEN', problems.join('\n')],
  ]
    .filter(([, text]) => text)
    .map(([what, text]) => what.padEnd(7) + ' ' + text)
    .join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      every: { type: 'string', default: '0' },
      click: { type: 'string' },
      keep: { type: 'string' },
      end: { type: 'boolean' },
    },
  })
  const [name, keys = '', file] = positionals
  if (!name) throw Error('node tools/play/play.mjs <name> "right:240" out.png')
  if (values.keep) writeFileSync(values.keep, JSON.stringify(await ask(name, { call: 'keep' })))
  else if (values.end) await ask(name, { call: 'end' })
  else {
    const told = await ask(name, {
      call: 'play',
      keys,
      every: Number(values.every),
      click: values.click,
    })
    if (file) writeFileSync(file, Buffer.from(told.picture, 'base64'))
    console.log(tell(told))
  }
}
