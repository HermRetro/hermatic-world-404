import { look } from '../../../src/lands/burrows/look.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { brazier } from '../../../src/lands/kit/parts/fire/brazier.js'
import { wick } from '../../../src/lands/kit/parts/fire/wick.js'
import { burnable } from '../../../src/lands/kit/parts/fire/burnable.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { glow } from '../../../src/lands/kit/parts/lamps/glow.js'
import { window } from '../../../src/lands/kit/parts/lamps/window.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { barrel } from '../../../src/lands/kit/parts/loads/barrel.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { gnome } from '../../../src/lands/kit/parts/loads/gnome.js'
import { loaf } from '../../../src/lands/kit/parts/loads/loaf.js'
import { hatbox } from '../../../src/lands/kit/parts/loads/hatbox.js'
import { roadsign } from '../../../src/lands/kit/parts/loads/roadsign.js'
import { lever } from '../../../src/lands/kit/parts/switches/lever.js'
import { chair } from '../../../src/lands/kit/parts/loads/chair.js'

// Hands, fire and light: a workshop with a hill and a pond, a dark cave with a
// fire at its mouth, and a gallery of every lamp there is.
export default {
  id: 'hands',
  at: [24000, 6404],
  look,
  rooms: [
    {
      at: [0, 0],
      map: `
################################################################################
################################################################################
################################################################################
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#.............................................................L................#
#...................................B........................---.e..f..m.......#
#.................................######........................................
#................................########.......................................
#....c..d..s..j..b..g.l.h.r.k...##########.p.S................n..q..x..P...F....
==============================##############===~~~~~~~~~~~~~====================
==============================##############===~~~~~~~~~~~~~====================
##############################################=~~~~~~~~~~~~~=###################
##############################################===============###################
      `,
      things: {
        c: crate({ id: 'crate' }),
        d: crate({ id: 'second' }),
        s: stone({ id: 'stone' }),
        j: jar({ id: 'jar', filled: 'honey', holds: loaf() }),
        b: barrel({ id: 'barrel' }),
        g: gnome({ id: 'gnome' }),
        l: loaf({ id: 'loaf' }),
        h: hatbox({ id: 'hatbox' }),
        r: roadsign({ id: 'sign' }),
        k: chair({ id: 'chair' }),
        B: barrel({ id: 'roller' }),
        p: lantern({ id: 'lantern' }),
        S: stone({ id: 'sinker' }),
        q: crate({ id: 'third' }),
        n: lamp({ look: 'storm' }),
        L: jar({ id: 'shelved', filled: 'moss' }),
        e: rest({ id: 'shelf', style: 'shelf', takes: 'jar', sets: 'shelf' }),
        f: rest({ id: 'hook', style: 'hook', takes: 'lantern', sets: 'hook' }),
        m: rest({ id: 'niche', style: 'niche', takes: 'loaf', sets: 'niche', keep: true }),
        x: rest({ id: 'hands', style: 'hands', takes: 'crate', sets: 'hands' }),
        P: rest({ id: 'pedestal', style: 'pedestal', takes: 'gnome', sets: 'pedestal' }),
        F: campfire({ id: 'workshop-fire' }),
      },
    },
    {
      at: [2, 0],
      dark: 0.9,
      map: `
########################################
########################################
########################################
########################################
#.......u....##....r...........=.......#
#............##................=.......#
#............##................=.......#
#............##................=.......#
#............##................=.......#
#............##................=.......#
#............##...........i....=.......#
#............##................=.......#
...............................=....e..#
................t......................#
......................&&&..............#
..o.a.....b...w...c..&&&&&..d...v......#
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
########################################
########################################
      `,
      things: {
        a: campfire({ id: 'fire' }),
        o: lantern({ id: 'cold-lantern', lit: false }),
        b: brazier({ id: 'basket', sets: 'basket' }),
        w: burnable({ id: 'web', look: 'web', w: 32, h: 64, sets: 'web' }),
        c: brazier({ id: 'bowl', look: 'bowl', sets: 'bowl', seconds: 6 }),
        t: brazier({ id: 'torch', look: 'torch', sets: 'torch' }),
        d: wick({
          id: 'wick',
          sets: 'wick',
          path: [
            [0, 0],
            [2, 0],
            [2, -5],
            [8, -5],
            [8, -4.5],
          ],
        }),
        e: brazier({ id: 'end', look: 'torch', sets: 'end' }),
        v: burnable({ id: 'thicket', look: 'brambles', w: 48, h: 48 }),
        r: burnable({ id: 'rope', look: 'rope', h: 80, sets: 'rope' }),
        u: lamp({ look: 'lantern', when: 'basket' }),
        i: glow({ look: 'firefly', follow: 260 }),
      },
    },
    {
      at: [0, 1],
      map: `
#==============================================================================#
#==============================================================================#
#==============================================================================#
#...a.....b.....c..............................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#..............................................................................#
#.................................................k............................#
#..............................................................l.....m.....n...#
#..............................................................................#
#..............................................................................#
#.....d......e......f......g...p.o..G...O......h.....i...j.....................#
============================================&&&&&&&&&&&&&&&&====================
============================================&&&&&&&&&&&&&&&&====================
############################################&&&&&&&&&&&&&&&&####################
############################################&&&&&&&&&&&&&&&&####################
      `,
      dark: 0.55,
      things: {
        a: lamp({ look: 'paper', id: 'paper' }),
        b: lamp({ look: 'bulb', faulty: true }),
        c: lamp({ look: 'lantern', cord: 50 }),
        d: lamp({ look: 'storm' }),
        e: lamp({ look: 'candle' }),
        f: lamp({ look: 'street' }),
        g: lamp({ look: 'sign' }),
        G: lamp({ look: 'sign', left: true, when: 'power' }),
        O: lever({ id: 'fuse', sets: 'power' }),
        h: lamp({ look: 'mushroom' }),
        i: glow({ look: 'crystal', mood: 'bold', id: 'crystal' }),
        j: glow({ look: 'moss', id: 'moss' }),
        k: glow({ look: 'firefly', mood: 'calm' }),
        l: window({ who: 'walker', id: 'window' }),
        m: window({ who: 'reader' }),
        n: window({ who: 'cat' }),
        o: burnable({ id: 'boards', look: 'boards', w: 32, h: 48 }),
        p: burnable({ id: 'paper-heap', look: 'paper', w: 28, h: 18, wet: true }),
      },
    },
  ],
}
