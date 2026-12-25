import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { length } from '../game/notes.js'
import { saveNotes } from '../game/progress.js'
import { clockOf, fieldBook } from '../lands/fieldbook.js'
import { fieldWords as words } from '../lands/words.js'
import { ink, paper, peach, text } from './ink.mjs'

// The desktop host knows the same keys as the player. Even a controller
// without a keyboard can write on a page.
const letters = [
  [...'1234567890'],
  [...'QWERTYUIOP'],
  [..."ASDFGHJKL'"],
  [...'ZXCVBNM,.?'],
  [words.space, words.eraseLetter, words.done, words.cancel],
]
const clamp = (n, count) => Math.max(0, Math.min(count - 1, n))
const wrap = (n, count) => (n + count) % count
const hand = '#3d2a3d'

export function fieldNotes(g, read) {
  const book = fieldBook(g, () => saveNotes(g, globalThis.localStorage))
  const cv = canvas(280, 190)
  let mode = ''
  let at = 0
  let repeat = 0
  let row = 1,
    col = 0
  let writing = ''
  let clips = []
  let clip = 0

  function menu() {
    if (book.removing) return ['cancel', 'remove']
    if (book.from) return ['prev', 'next', book.tied ? 'untie' : 'tie', 'cancel']
    if (book.editing) return ['sketch', 'color', 'undo', 'note', 'paper', 'read', 'move', 'save']
    return ['prev', 'next', 'edit', 'new', 'read', 'link', 'remove']
  }
  function allowed(key) {
    if (key === 'undo') return book.pen.canUndo
    if (key === 'new') return !book.full
    if (key === 'read') return !!book.attached
    if (key === 'paper') return !!book.papers().length
    if (key === 'tie' || key === 'untie') return book.canTie
    return !['link', 'next', 'prev'].includes(key) || book.total >= 2
  }

  function answer(key) {
    if (!allowed(key)) return
    switch (key) {
      case 'cancel':
        return back()
      case 'next':
        return book.turn(1)
      case 'prev':
        return book.turn(-1)
      case 'edit':
      case 'new':
        book.edit(key === 'new')
        at = 0
        return
      case 'link':
      case 'tie':
      case 'untie':
        book.thread()
        at = book.from ? 2 : 0
        return
      case 'remove':
        book.remove()
        at = 0
        return
      case 'read':
        return read(book.attached)
      case 'sketch':
        mode = 'draw'
        return
      case 'color':
        book.pen.color = (book.pen.color + 1) % 4
        return
      case 'undo':
        return book.pen.undo()
      case 'note':
        writing = book.draft.words
        mode = 'write'
        return
      case 'paper':
        mode = 'clip'
        clips = [{ id: '', name: words.paper }, ...book.papers()]
        clip = Math.max(
          0,
          clips.findIndex((item) => item.id === book.draft.paper),
        )
        return
      case 'move':
        return book.move()
      case 'save':
        book.pin()
        at = 0
    }
  }

  function back() {
    if (mode) {
      mode = ''
      book.pen.stop()
      return true
    }
    at = 0
    return book.back()
  }

  function type(x, y, pick) {
    row = wrap(row + y, letters.length)
    col = wrap(clamp(col, letters[row].length) + x, letters[row].length)
    if (!pick) return
    const key = letters[row][col]
    if (key === words.done || key === words.cancel) {
      if (key === words.done) book.draft.words = writing
      mode = ''
    } else if (key === words.eraseLetter) writing = [...writing].slice(0, -1).join('')
    else if (writing.length < length) writing += key === words.space ? ' ' : key
  }

  function press(keys, held) {
    const enter = keys.enter
    const pick = enter || keys.use || keys.jump
    const fresh = keys.left || keys.right || keys.up || keys.down
    const down = held.left || held.right || held.up || held.down
    if (fresh) repeat = 26
    const again = !fresh && down && --repeat <= 0
    if (again) repeat = mode === 'draw' || book.placing ? 4 : 10
    const direction = fresh ? keys : again ? held : {}
    const x = (direction.right ? 1 : 0) - (direction.left ? 1 : 0)
    const y = (direction.down ? 1 : 0) - (direction.up ? 1 : 0)
    if (mode === 'draw') {
      const pen = book.pen
      const before = pen.down
      if (enter) return back()
      if (held.jump || held.use || keys.jump || keys.use) pen.start()
      else pen.stop()
      pen.move(pen.x + x, pen.y + y)
      return x || y || before !== pen.down
    }
    if (!pick && !x && !y) return false
    if (mode === 'write') type(x, y, pick)
    else if (mode === 'clip') {
      clip = wrap(clip + x + y, clips.length)
      if (pick) {
        book.draft.paper = clips[clip].id
        mode = ''
      }
    } else if (book.placing) {
      if (enter) book.move()
      else if (pick) book.zoom(keys.use ? 1 : -1)
      else book.pan(x * 5, y * 5)
    } else {
      const actions = menu()
      if (pick) answer(actions[at])
      else at = clamp(at + x + y * 4, actions.length)
    }
    return true
  }

  function draw(ctx) {
    const d = pixels(ctx)
    const page = book.page
    const title = book.removing ? words.confirm : book.from ? words.link : words.title
    d('#080c1eaa', 0, 0, 569, 320)
    d('#ac705e', 9, 5, 551, 310)
    d(ink, 11, 7, 547, 306)
    text(ctx, title, 284, 16, peach, true, true)
    if (!book.editing) text(ctx, book.at + 1 + ' / ' + book.total, 37, 20)
    d('#7f4e53', 17, 41, 535, 196)
    d('#f3d098', 20, 44, 280, 190)
    if (mode === 'write') keyboard(ctx, row, col)
    else if (book.editing && !book.placing) {
      d(mode === 'draw' ? '#a13e43' : '#ad7957', 30, 57, 260, 164)
      book.pen.draw(ctx, 32, 59, 4, mode === 'draw')
    } else {
      book.drawMap(cv)
      ctx.drawImage(cv, 20, 44)
    }
    d('#ffe7b4', 305, 44, 244, 190)
    d('#b83e41', 530, 44, 8, 14)
    write(ctx, book.location, 317, 56, hand, 204)
    write(ctx, clockOf(page) + '  ' + words.weather[page.sky], 317, 71, '#8f413c')
    d('#daad72', 317, 84, 218)
    const shown = !book.editing && !!page.sketch
    if (shown) book.pen.draw(ctx, 363, 88, 2)
    const note = mode === 'write' ? writing + '_' : page.words
    const lines = note.replace(/\s+/g, ' ').match(/.{1,32}/gu) ?? []
    for (const [i, line] of lines.entries()) write(ctx, line, 317, (shown ? 171 : 100) + i * 9, hand)
    const item = mode === 'clip' ? clips[clip] : book.attached
    if (item) {
      d('#e3b57b', 314, 216, 226, 15)
      write(ctx, item.name, 318, 220, '#6d3540')
    }
    if (mode || book.placing) {
      const hints = book.placing
        ? [words.zoomKey, words.setKey]
        : mode === 'draw'
          ? [words.drawKey, words.doneKey]
          : mode === 'clip'
            ? ['<  ' + item.name.slice(0, 74) + '  >', clip + 1 + ' / ' + clips.length]
            : [words.note, writing.length + ' / ' + length]
      for (const [i, hint] of hints.entries()) text(ctx, hint, 284, 255 + 23 * i, peach, true)
    } else {
      for (const [i, key] of menu().entries()) {
        const label = key === 'color' ? words.colors[book.pen.color] : words[key]
        button(ctx, label, 25 + (i % 4) * 131, 247 + Math.floor(i / 4) * 30, 126, at === i, allowed(key))
      }
    }
  }
  return { press, draw, back }
}

function write(ctx, line, x, y, color, width = 215) {
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.font = '8px Retro'
  ctx.fillStyle = color
  ctx.fillText(line, x, y, width)
}

function button(ctx, label, x, y, width, selected, enabled) {
  const d = pixels(ctx)
  d(selected ? peach : '#515880', x, y, width, 24)
  d(selected ? '#65384a' : '#1d2547', x + 1, y + 1, width - 2, 22)
  text(ctx, label, x + (width >> 1), y + 8, enabled ? (selected ? peach : paper) : '#81829b', true)
}

function keyboard(ctx, row, col) {
  for (const [j, keys] of letters.entries()) {
    const span = Math.floor(260 / keys.length)
    for (const [i, key] of keys.entries())
      button(ctx, key, 31 + i * span, 64 + j * 32, span - 2, row === j && col === i, true)
  }
}
