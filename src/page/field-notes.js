import { length } from '../game/notes.js'
import { clockOf, fieldBook } from '../lands/fieldbook.js'
import { fieldWords as words } from '../lands/words.js'
import { $, all } from './elements.js'
import { pencil, pinMap } from './nib.js'

const label = (node, text) => {
  node.title = text
  node.setAttribute('aria-label', text)
}

export function fieldNotes(game, save, read, close, id) {
  const book = fieldBook(game, save)
  if (id) book.choose(id)
  const dialog = $('#journal')
  const notebook = $('#notebook')
  const left = $('#field-left')
  const map = $('#pin-map')
  const cv = $('#sketch')
  const text = $('#field-text')
  const clip = $('#clip')
  const page = $('#field-page')
  const action = $('#field-action')
  const thread = $('#thread')
  const remove = $('#remove-pin')
  const pencils = all('[data-pencil]')
  const preview = $('#drawing')
  const attached = $('#read-clip')
  const place = () => ($('#field-place').textContent = book.location)
  const choose = (id) => {
    book.choose(id)
    show()
  }
  const draw = pencil(cv, book, () => ($('#undo').disabled = !book.pen.canUndo))
  const chart = pinMap(map, book, choose, place)

  for (const node of pencils) {
    const i = Number(node.dataset.pencil)
    label(node, words.colors[i])
    node.onclick = () => {
      book.pen.color = i
      tools()
    }
  }
  label(cv, words.nib)
  label(preview, words.sketch)
  label(clip, words.paper)
  label(text, words.note)
  text.placeholder = words.note
  text.maxLength = length
  text.oninput = () => (book.draft.words = text.value)
  clip.onchange = () => {
    book.draft.paper = clip.value
    attachment()
  }

  function tools() {
    for (const node of pencils)
      node.setAttribute('aria-pressed', String(book.pen.color === Number(node.dataset.pencil)))
    draw()
  }

  function attachment() {
    const item = book.attached
    attached.hidden = !item
    if (item) {
      attached.textContent = book.editing ? words.read : item.name
      label(attached, words.read + ' · ' + item.name)
    }
  }

  function papers() {
    if (book.editing) {
      const items = book.papers()
      clip.replaceChildren(
        new Option(words.paper, ''),
        ...items.map((item) => new Option(item.name, item.id)),
      )
      clip.value = book.page.paper
      clip.disabled = !items.length
    }
    attachment()
  }

  function turn(by) {
    book.turn(by)
    show()
  }
  function back() {
    if (!book.back()) return close()
    show()
    action.focus({ preventScroll: true })
  }
  function forward() {
    if (book.placing) book.move()
    else if (book.editing) book.pin()
    else if (book.from) book.thread()
    else if (book.removing) book.remove()
    else book.edit(true)
    show()
    const focus = book.editing ? cv : $('#edit-pin')
    focus.focus({ preventScroll: true })
  }

  $('#previous-pin').onclick = () => turn(-1)
  $('#next-pin').onclick = () => turn(1)
  $('#field-back').onclick = back
  action.onclick = forward
  $('#edit-pin').onclick = () => {
    book.edit()
    show()
    cv.focus({ preventScroll: true })
  }
  $('#undo').onclick = () => {
    book.pen.undo()
    draw()
  }
  $('#move-pin').onclick = () => {
    book.move()
    show()
    map.focus({ preventScroll: true })
  }
  $('#field-in').onclick = () => {
    book.zoom(1)
    chart()
  }
  $('#field-out').onclick = () => {
    book.zoom(-1)
    chart()
  }
  $('#field-home').onclick = () => {
    book.focus()
    book.framed = true
    chart()
  }
  thread.onclick = () => {
    book.thread()
    show()
    $('#next-pin').focus({ preventScroll: true })
  }
  remove.onclick = () => {
    book.remove()
    show()
    $('#field-back').focus({ preventScroll: true })
  }
  attached.onclick = () => {
    if (!book.attached) return
    read(book.attached, () => {
      resize()
      attached.focus({ preventScroll: true })
    })
  }

  function resize() {
    if (book.editing && !book.placing) tools()
    else chart()
  }

  function show() {
    const { editing, placing, removing, from, page: entry, total } = book
    const drafting = editing && !placing
    const looking = !editing && !from && !removing
    notebook.classList.toggle('drafting', drafting)
    notebook.classList.toggle('placing', placing)
    notebook.classList.toggle('threading', !!from)
    dialog.classList.add('noting')
    notebook.hidden = false
    left.classList.toggle('paper', drafting)
    $('#field-map').hidden = drafting
    $('#pad').hidden = !drafting
    label(map, placing ? words.locate : words.map)
    $('#field-back').textContent = looking ? words.back : words.cancel
    $('#field-title').textContent = removing ? words.confirm : from ? words.link : words.title
    action.disabled = (looking && book.full) || (from && !book.canTie)
    action.textContent = placing
      ? words.place
      : editing
        ? words.save
        : removing
          ? words.remove
          : from
            ? book.tied
              ? words.untie
              : words.tie
            : words.new
    action.classList.toggle('cut', removing || (!!from && book.tied))
    page.classList.toggle('draft', drafting)
    preview.hidden = editing || !entry.sketch
    if (!preview.hidden) book.pen.draw(preview.getContext('2d'), 0, 0, 2)
    const stamp = clockOf(entry) + ' · ' + words.weather[entry.sky]
    $('#stamp').textContent = stamp
    $('#observation').hidden = editing || !entry.words
    $('#observation').textContent = entry.words
    text.hidden = !drafting
    if (drafting) text.value = entry.words
    clip.hidden = !drafting
    papers()
    $('#attachments').hidden = placing || (!drafting && attached.hidden)
    $('#paging').hidden = editing || removing
    $('#folio').textContent = book.at + 1 + ' / ' + total
    $('#previous-pin').disabled = $('#next-pin').disabled = total < 2
    $('#move-pin').hidden = !drafting
    $('#edit-pin').hidden = !looking
    remove.hidden = !looking
    remove.textContent = words.remove
    thread.hidden = !looking
    thread.textContent = words.link
    thread.disabled = total < 2
    place()
    resize()
    page.scrollTop = 0
    $('#field-told').textContent = [book.location, stamp, entry.words, book.attached?.name]
      .filter(Boolean)
      .join('. ')
  }

  show()
  const first = book.editing ? cv : map
  first.focus({ preventScroll: true })

  return {
    resize,
    back,
    papers,
    key(e) {
      if (e.target === text || e.target === clip) {
        if (e.code !== 'Escape') e.stopPropagation()
        return false
      }
      if (book.placing && e.target === map && e.code === 'Enter') {
        if (!e.repeat) forward()
        return true
      }
      if (book.editing || book.removing) return false
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') turn(e.code === 'ArrowLeft' ? -1 : 1)
      else if (e.code === 'Enter' && e.target === map) {
        if (!e.repeat) book.from ? forward() : $('#edit-pin').click()
      } else return false
      return true
    },
    shut() {
      book.pen.stop()
      notebook.hidden = true
      dialog.classList.remove('noting')
    },
  }
}
