// Reads the game's own lettering off assets/hermretro-pixel.ttf, one square at
// a time, and writes it down as rows: node tools/lands/font.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const at = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
const letters = `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?'"-:;/()&+=[]_`
// The font is drawn on squares of 80 units in an em of 1000.
const square = 8
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const page = await browser.newPage()
const glyphs = await page.evaluate(
  async ([source, list, unit]) => {
    const face = new FontFace('Retro', 'url(data:font/ttf;base64,' + source + ')')
    document.fonts.add(await face.load())
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 20 * unit
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    ctx.font = (unit * 1000) / 80 + 'px Retro'
    return list.map((letter) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillText(letter, 2 * unit, 9 * unit)
      const { data, width } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const lit = (x, y) => data[((y + 0.5) * unit * width + (x + 2.5) * unit) * 4 + 3] > 127
      const wide = Math.max(1, Math.round(ctx.measureText(letter).width / unit) - 1)
      return Array.from({ length: 11 }, (_, y) =>
        Array.from({ length: wide }, (_, x) => (lit(x, y) ? '#' : '.')).join(''),
      )
    })
  },
  [readFileSync(at('assets/hermretro-pixel.ttf')).toString('base64'), [...letters], square],
)
await browser.close()

const sheets = []
for (let i = 0; i < letters.length; i += 9) {
  const group = glyphs.slice(i, i + 9)
  const rows = Array.from({ length: 11 }, (_, y) => group.map((rows) => rows[y]).join(' '))
  sheets.push([letters.slice(i, i + 9), '\n' + rows.join('\n')])
}
writeFileSync(
  at('src/lands/kit/text/bold.js'),
  '// The lettering of the game itself. Written by tools/lands/font.mjs.\nexport const bold = [\n' +
    sheets.map(([names, rows]) => '  [' + JSON.stringify(names) + ', `' + rows + '`],\n').join('') +
    ']\n',
)
