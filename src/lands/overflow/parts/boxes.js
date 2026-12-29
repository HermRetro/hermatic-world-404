import { act } from '../../kit/stance.js'
import { at } from '../../kit/place.js'
import { span } from '../../kit/parts/movers/machinery.js'
import { done } from '../../kit/parts/finds/done.js'
import { measure, write, wrap } from '../../kit/text/write.js'
import { copy, long, spell, spelled, stitched, underline, wordOf } from './words.js'

// Grey boxes that say something and want to be agreed with. Whoever presses OK gets the next one, a little
// higher and a little farther on, and it takes her up with it.
const ink = '#0e1530'
const R = Math.round
const [across, up] = [3, 2]
const wide = 128
const tall = 40
const rising = 0.24
const folding = 0.16
// When all of them shut, so much later each one does than the one below it, and so long it stays bare.
const between = 0.15
const bare = 1.4
// So long a box says that she may please herself.
const parting = 0.9

const family = (it) => it.land.things.filter((one) => one.kind === box && one.group === it.group)
// Yes lies nearer: whoever has just been carried up looks right and can go on pressing. No wants her to turn round.
const right = (it, h) => h.x >= it.x || (h.ground === it && h.dir > 0)

function open(it, w, below) {
  it.state = 'open'
  it.at = w.time
  it.cancelled = false
  w.noise('pluck', it.x, it.y, { note: it.n })
  if (!below) return
  const h = w.hero
  // It begins as high as the one it leans on, and whoever stands there goes up with it.
  if (h.ground === below && Math.abs(h.x - it.x) < it.w / 2 + 5) {
    it.y = it.homeY + up * 16
    it.state = 'rising'
  }
  w.puff({ x: it.x + it.w / 2 - 20, y: it.y - tall, wide: 20, count: 4, spread: 20 })
}

function shut(it, w, late = 0) {
  if (it.state === 'shut') return
  it.state = 'folding'
  it.at = w.time + late
}

function fold(it, w) {
  if (w.time < it.at + folding) return
  it.state = 'shut'
  it.at = w.time
  it.y = it.homeY
  w.call('clack', it.x, it.y, it, 300)
  if (w.hero.ground === it) w.hero.ground = null
}

function press(it, w, h) {
  const all = family(it)
  const next = all[it.n + 1]
  act(h, 'nod')
  it.pressed = w.time
  if (it.last) {
    for (const one of all) shut(one, w, between * one.n)
    w.noise('clap', it.x, it.y)
  } else if (next.state === 'shut') open(next, w, it)
}

function refuse(it, w, h) {
  act(h, 'no')
  it.pressed = w.time
  // The first one is always there.
  if (!it.n) return void w.noise('knock', it.x, it.y)
  it.cancelled = true
  it.at = w.time
  w.noise('click', it.x, it.y)
  if (it.last) climbed(it, w)
  else for (const one of family(it)) if (one.n >= it.n) shut(one, w, parting + between * (one.n - it.n))
}

// She has got up there and has not agreed to the last thing.
const climbed = (it, w) => done(w, family(it)[0])

// Where in the sentence its blue word stands.
function blueAt(it) {
  const words = it.text.split(' ')
  const n = words.indexOf(it.blue)
  const [before, after] = [words.slice(0, n).join(' '), words.slice(n + 1).join(' ')]
  const [a, b] = [measure(before) + 5, measure(after) + 5]
  const from = R(it.x) - R((a + long(it.blue) + b) / 2)
  return { before, after, from, word: from + a, rest: from + a + long(it.blue) + 5 }
}
const over = (it, h) =>
  !!it.blue && wordOf(it.land) !== it.blue && Math.abs(h.x - blueAt(it).word - long(it.blue) / 2) < 12

// Whether a hand gets at it: from its upper edge, and the first one from the floor as well.
const within = (it, h) => h.ground === it || (!it.n && Math.abs(h.y - it.homeY) < 20 && !!h.ground)

const box = {
  acceptsTool: (it, w, tool) =>
    it.state === 'open' && !it.cancelled &&
    (w.hero.ground?.kind !== box || w.hero.ground === it) &&
    (tool !== 'ink' || !!it.blue),
  toolPoint(it, w, tool) {
    const offset = tool === 'ink' && it.blue
      ? blueAt(it).word + long(it.blue) / 2 - it.x
      : 32 * w.hero.dir
    return { x: it.x + offset, y: it.y - (tool === 'ink' ? 26 : 10) }
  },
  touchedBy: {
    // The thread pulls the far key. Standing on the left gives a straight run at OK.
    bobbin(it, w, h) {
      if (h.dir > 0) press(it, w, h)
      else refuse(it, w, h)
      return 'operate'
    },
    ink(it, w) {
      w.set(it.land, 'word-' + it.blue, true, true)
      return copy(it, w, it.blue)
    },
  },
  returns: true,
  layer: -3,
  reach: 10,
  steps: 'wood',
  start(it, w) {
    const first = it.group + '-0'
    const stands = !it.n || (!it.last && w.found.has(it.land.id + '/' + first))
    it.state = stands ? 'open' : 'shut'
    it.at = it.pressed = -9
    it.cancelled = false
    it.sign = { x: 0, y: 0 }
  },
  box(it) {
    if (it.state === 'shut') return null
    const [left, top] = [R(it.x) - it.w / 2, R(it.y) - tall]
    return { left, right: left + it.w, top, bottom: top + 4, ledge: true }
  },
  step(it, w, dt) {
    const h = w.hero
    // It holds nobody up before the step after the one it came in.
    if (it.state === 'rising' && w.time > it.at) {
      const y = Math.max(it.homeY, it.y - ((up * 16) / (w.reduced ? 0.05 : rising)) * dt)
      if (h.ground && h.ground !== it && h.ground.kind === box && h.ground.n === it.n - 1) h.ground = it
      w.glide(it, it.x, y)
      if (it.y === it.homeY) it.state = 'open'
    }
    if (it.state === 'folding' && w.time >= it.at) fold(it, w)
    if (
      !it.n &&
      it.state === 'shut' &&
      w.time > it.at + bare &&
      family(it).every((one) => one.state === 'shut')
    )
      open(it, w, null)
    const [x, y] = right(it, h) ? [32, 0] : [-32, 0]
    it.sign = over(it, h) ? { x: blueAt(it).word + long(it.blue) / 2 - it.x, y } : { x, y }
    if (it.n >= family(it).length - 2 && it.state === 'open') arrived(it, w, h)
  },
  prompt(it, w) {
    const h = w.hero
    if (it.state !== 'open' || it.cancelled || !within(it, h)) return null
    return over(it, h) ? 'Read' : it.buttons[right(it, h) ? 1 : 0]
  },
  use(it, w, h) {
    if (over(it, h)) {
      spell(it.land, w, it.blue)
      w.set(it.land, 'word-' + it.blue, true, true)
      w.noise('typewriter', it.x, it.y)
      return 'read'
    }
    if (right(it, h)) press(it, w, h)
    else refuse(it, w, h)
    return 'operate'
  },
  paint(it, b, w) {
    if (it.state === 'shut') return
    const u = it.state === 'folding' ? Math.max(0, Math.min(1, (w.time - it.at) / folding)) : 0
    const v = R((tall / 2) * (w.reduced ? 0 : u))
    const [x, y] = [R(it.x) - it.w / 2, R(it.y) - tall]
    if (v) {
      b.d(ink, x, y + v, it.w, tall - 2 * v)
      b.d('#605878', x + 1, y + v + 1, it.w - 2, Math.max(1, tall - 2 * v - 2))
      b.d('#fff3d6', x + 1, y + v, it.w - 2, 1)
      return
    }
    pane(b, x, y, it.w, tall)
    says(it, b, w, x, y)
    if (it.cancelled) return
    for (const [n, name] of it.buttons.entries()) {
      const near = right(it, w.hero) === !!n && within(it, w.hero) && !over(it, w.hero)
      const down = w.time - it.pressed < 0.15 && near
      button(b, name, R(it.x) + (n ? 8 : -60), y + 24 + (down ? 1 : 0), 52, near)
    }
  },
}

// The step above the last one. Whoever comes there by the boxes has climbed them.
function arrived(it, w, h) {
  if (it.goal && h.ground && h.leapt?.kind === box && it.goal(h)) climbed(it, w)
}

function says(it, b, w, x, y) {
  if (it.cancelled) return void write(b, it.parting, it.x, y + 20, { align: 'center', color: '#fff3d6' })
  if (!it.blue) return void write(b, it.text, it.x, y + 10, { align: 'center', color: '#fff3d6' })
  const { before, after, from, word, rest } = blueAt(it)
  const read = w.on(it.land, 'word-' + it.blue)
  write(b, before, from, y + 11, { color: '#fff3d6' })
  write(b, after, rest, y + 11, { color: '#fff3d6' })
  spelled(b, it.blue, word, y + 19, read ? 'read' : 'blue')
  underline(b, read, word - 1, y + 21, long(it.blue))
  if (it.land.kept.carbon === it.blue) b.d('#b27fc4', word - 3, y + 9, 2, 12)
  if (wordOf(it.land) === it.blue) stitched(b, w, word - 3, y + 8, word + long(it.blue) + 2, y + 23)
}

function pane(b, x, y, w, h) {
  b.d(ink, x, y, w, h)
  b.d('#fff3d6', x + 1, y, w - 2, 2)
  b.d('#242644', x + 1, y + 2, w - 2, 6)
  b.d('#3a3656', x + 1, y + 8, w - 2, h - 9)
  b.d('#605878', x + 1, y + 8, 1, h - 9)
  b.d('#605878', x + 1, y + 8, w - 2, 1)
  b.d('#2a2a4c', x + 1, y + h - 2, w - 2, 1)
  // Three lines in its upper corner that nobody can press.
  for (const u of [0, 5, 10]) b.d('#a9a2c0', x + w - 16 + u, y + 4, 3, 2)
}

function button(b, name, x, y, w, near) {
  b.d(ink, x - 1, y - 1, w + 2, 15)
  b.d(near ? '#fff3d6' : '#a9a2c0', x, y, w, 13)
  b.d(near ? '#ffcc87' : '#7d7497', x, y + 11, w, 2)
  write(b, name, x + w / 2, y + 2, { align: 'center', color: '#242644' })
}

/**
 * Boxes that say `texts` one after the other and answer to `buttons`, no on the left and yes on the right.
 * The first stands with its lower left corner in the square `col`, `row`; every next one is three squares
 * farther right and two higher. Yes to the last one shuts them all, no closes the one it is said to and
 * all above it. Once she has come up over them all but the last stand open whenever she comes.
 *
 * - `blue` a word in the text number n, `{ 3: 'is' }`
 * - `parting` what a box says when she wants none of it
 * - `goal(h)` whether she has arrived where they lead to
 */
export const boxes = (col, row, { id, texts, buttons, blue = {}, parting: farewell, goal }) =>
  texts.map((text, n) =>
    at(col + 3 + across * n, row - up * n, {
      kind: box,
      id: id + '-' + n,
      group: id,
      n,
      last: n === texts.length - 1,
      text,
      buttons,
      blue: blue[n],
      parting: farewell,
      goal,
      h: tall,
      free: true,
      ...span(wide / 16),
    }),
  )

// ---- the small one behind her back

const polite = {
  layer: -1,
  reach: 12,
  start: (it) => (it.bow = -9),
  prompt: (it) => it.button,
  use(it, w) {
    it.bow = w.time
    w.noise('pluck', it.x, it.y, { note: 7 })
    done(w, it)
    return 'operate'
  },
  paint(it, b, w) {
    const u = (w.time - it.bow) / 1.1
    // It bows from its foot: every row lies a little farther forward than the one below it.
    const lean = u < 1 && !w.reduced ? Math.sin(u * Math.PI) * 9 : 0
    const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
    const { ctx } = b
    const lines = wrap(it.text, it.w - 8)
    for (let v = 0; v < it.h; v += 4) {
      const far = R((1 - v / it.h) ** 2 * lean)
      ctx.save()
      ctx.beginPath()
      ctx.rect(x + far - 1, y + v, it.w + 2, 4)
      ctx.clip()
      ctx.translate(far, 0)
      pane(b, x, y, it.w, it.h)
      for (const [n, line] of lines.entries())
        write(b, line, it.x, y + 12 + n * 10, { align: 'center', color: '#fff3d6' })
      button(b, it.button, R(it.x) - 14, y + it.h - 16, 28, w.kept(it))
      ctx.restore()
    }
  },
}
/** A very small box that only wants to thank somebody. Its one button makes it bow. */
export const thanks = ({ text, button: name, ...more }) => ({
  kind: polite,
  text,
  button: name,
  w: 60,
  h: 47,
  ...more,
})
