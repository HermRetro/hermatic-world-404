import { look as burrows } from '../../../src/lands/burrows/look.js'
import { earth, backing } from '../../../src/lands/kit/paint/matter.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { snail } from '../../../src/lands/kit/parts/creatures/snail.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { rowsOf, turned, size } from '../../../src/lands/kit/tiles.js'

// Four screens of ground that changes: five channels, a wall that is only sharp where a lamp shines, a line
// with another page on its other side, and squares that are put while she stands there.

const channels = `
########################################
########################################
##....................................##
##....................................##
##....................................##
##....................................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##...................%................##
##..........c......s.%......l.........##
########################################
########################################
########################################
`

// The crawl door with its sill lies across the lines between the blocks, and the wall is thinner than a block,
// so both are lost without light: the door is shut, the wall is gone.
const fine = `
########################################
########################################
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%..........########...##
###.............%.....................##
###.............%..............m......##
###.....n.......%..........########...##
########################################
########################################
`

/** The rule of the small picture: a block of two by two squares is all rock or all air. */
export function coarse(map, shift = 0) {
  const rows = rowsOf(map)
  const full = (c, r) => (/[#=%]/.test(rows[r]?.[c] ?? '#') ? 1 : 0)
  const sum = (c, r, n) => {
    let all = 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) all += full(c + i, r + j)
    return all
  }
  return rows.map((row, r) =>
    [...row]
      .map((_, c) => {
        const left = Math.floor((c - shift) / 2) * 2 + shift
        const top = Math.floor(r / 2) * 2
        const own = sum(left, top, 2)
        return own > 2 || (own === 2 && sum(left - 2, top - 2, 6) >= 18) ? '#' : '.'
      })
      .join(''),
  )
}

const dry = `
########################################
########################################
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##..........%%%%......................##
##..........%%%%......................##
##..........%%%%......................##
##..........%%%%......................##
##..........%%%%......................##
##..........%%%%...........-------....##
##..........%%%%......................##
##..........%%%%......................##
##..........%%%%....k.................##
########################################
########################################
########################################
`
// The same hall under the sea: the desk is gone, and there are shelves where nothing was.
const wet = `
########################################
########################################
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
##~~~~~~~~~~~~~~~~~~~~~~~~~&&&~~~~~~~~##
########################################
########################################
########################################
`

const drum = `
%%%%%%%%
%....|.%
%....|.%
%......%
%--....%
%.....[%
%...[%%%
%%%%%%%%
`
const works = `
########################################
########################################
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##....................................##
##...............%%%%%%%%.............##
##...............%....|.%.............##
##...............%....|.%.............##
##...............%......%.............##
##...............%--....%.............##
##....a..........%.....[%.............##
###################%[%%%%###############
###################%%%%%%###############
########################################
`

const [left, top] = [36000, 6404]
export const quarter = (n) => turned(drum, n)

/** Blocks that lie in light: 40 columns of two by two squares, counted from the left of the second screen. */
function sharpened(w) {
  const blocks = new Set()
  for (const { x, y, radius } of w.lights) {
    const reach = radius * 1.125
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 20; i++)
        if (Math.hypot(left + 640 + i * 32 + 16 - x, top + j * 32 + 16 - y) <= reach)
          blocks.add(j * 20 + i)
  }
  return blocks
}
const same = (a, b) => a.size === b.size && [...a].every((one) => b.has(one))

export default {
  id: 'pages',
  at: [left, top],
  look: {
    ...burrows,
    pages: {
      wet: {
        materials: {
          ...burrows.materials,
          1: earth({ floor: ['#a5f3ee', '#2f7f97', '#3d4f6e', '#2c3555'] }),
        },
        back: backing({ tones: ['#10263c', '#143249', '#183e56', '#1d4a62'] }),
      },
    },
  },
  fresh: { line: left + 1280 + 400, open: false },
  rooms: [
    {
      at: [0, 0],
      map: channels,
      things: {
        c: crate({ id: 'box' }),
        s: [snail({ id: 'snail' }), { ...lamp({ look: 'mushroom', id: 'glow' }), page: 'ch2' }],
        l: { ...crate({ id: 'second' }), page: 'ch2' },
      },
      pages: {
        // One square of rock where the crate stands, and a ledge beside the thin wall.
        ch2: [
          { at: [8, 16], map: '##########' },
          { at: [22, 14], map: '####' },
        ],
        // A whole bank where she and the crate are.
        ch3: [{ at: [6, 4], map: Array(13).fill('############') }],
        // A roof two squares above the floor.
        ch4: [{ at: [3, 9], map: Array(6).fill('##################') }],
        ch5: [{ at: [21, 6], map: Array(11).fill('.') }],
      },
      then: [{ at: [21, 13], map: Array(4).fill('.') }],
    },
    {
      at: [1, 0],
      map: fine,
      things: {
        n: lantern({ id: 'lantern' }),
        m: lamp({ look: 'mushroom', id: 'inside', radius: 90, when: 'inside' }),
      },
      pages: { coarse: [{ at: [0, 0], map: coarse(fine) }] },
    },
    {
      at: [2, 0],
      map: dry,
      things: { k: crate({ id: 'table' }) },
      pages: { wet: [{ at: [0, 0], map: rowsOf(wet) }] },
    },
    { at: [3, 0], map: works, things: { a: lever({ sets: 'drum', id: 'crank' }) } },
  ],
  ground(land, w) {
    Object.assign(land.state, { channel: 1, sharp: new Set(), wind: 0, snagged: false })
    if (land.kept.open) w.plane.put(land, { at: [150, 17], map: ['...', '...'] })
  },
  page(x, y, w, { state, kept }) {
    const screen = Math.floor((x - left) / 640)
    if (screen === 0) return state.channel === 1 ? 'now' : 'ch' + state.channel
    if (screen === 1) {
      const block = Math.floor((y - top) / 32) * 20 + Math.floor((x - left - 640) / 32)
      return state.sharp.has(block) ? 'now' : 'coarse'
    }
    return screen === 2 && x >= kept.line ? 'wet' : 'now'
  },
  behind: (page) => ({ now: 'wet', wet: 'now', ch4: 'now' })[page] ?? page,
  step(land, w, dt) {
    const { state, kept } = land
    const sharp = sharpened(w)
    if (!same(sharp, state.sharp)) w.change(land, { sharp }, { if: 'wait', up: size })
    if (state.wind)
      state.snagged = !w.change(
        land,
        { line: kept.line + state.wind * dt },
        { if: (body) => (body === w.hero ? 'refuse' : 'lift'), or: 'refuse', up: 6 * size },
      )
  },
}
