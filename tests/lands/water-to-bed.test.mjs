import assert from 'node:assert/strict'
import { newGame, present, advance } from '../../src/game/index.js'
import { keysOf } from '../../tools/lands/keys.mjs'
import { playtest } from '../helpers/playtest.mjs'

// One continuous input recording. No visits, teleports, gear grants or edits to
// the gauges. The same route has to work with all decorative movement disabled.
for (const calm of [false,true]) {
  playtest('Wharf to Blanket in one trip, reduced motion ' + calm, ()=>{
    const g=newGame()
    g.world.reduced=calm
    present(g)
    const w=g.wild
    const house=()=>w.lands.get('waterworks').kept
    function press(text) {
      const route = keysOf(text)
      for (const [index,{keys,ticks}] of route.entries()){
        const nextJump = route[index+1]?.keys.includes('jump')
        for(let i=0;i<ticks;i++){
          const held=keys.includes('jump') && !(i===ticks-1 && nextJump)
          advance(g,{
            left:keys.includes('left'),right:keys.includes('right'),
            held, jump:!i&&keys.includes('jump'),
            use:!i&&keys.includes('use'),holdUse:keys.includes('use'),
            drop:!i&&keys.includes('down'),down:keys.includes('down'),
          })
        }
      }
    }
    // Take the detour to Tide before riding the copper pipe.
    press('right:796 :12 use:2 :522 left:271 :12 left:198 :14 use:2 :650 use:2')
    assert.ok(g.carts.has(1))

    // Sluice. The otter comes with the water and the eel swims back.
    press(':370 right:21 :15 use:2 :505')
    assert.ok(house().otter === 'w' && house().eel === 'n')

    // Pump twice. A jump while the catch is shut loses a beat.
    press('right+jump:60 right:93 right+jump:48 right:608 :24 right:17 :1073 left:142 :75 jump:42 :450 jump:42 :490 right:137 :80 left+jump:40 left:114 :40 jump:44 :575')
    assert.ok(house().w===0 && house().b===2)

    // Sit by the otter until it offers lunch.
    press('right:138 :140 left:100 :70 down:490 right:24 :23 use:2 :56')
    assert.ok(w.gear.has('cable'))

    // Come back to the pot in the Nave and sit with the eel.
    press('right:333 :10 jump:55 :1776 left+jump:64 left:706 left+jump:66 left:156 :180 down:40 :105 right:163 :150 right:30 left:115 right:103 :19 left:225 left+jump:55 left:143 left+jump:53 left:14 left+jump:45 left:110 :12 jump:45 right:55 left:58 jump:80 :30 right+jump:60 right:121 :32 down:340')
    assert.ok(house().asleep)

    // Connect the pot and copper rod while the water is still low.
    press(':34 use:2 left:20 :24 use:2 :120')
    assert.ok(w.lands.get('waterworks').things.find(it=>it.name==='rod').fed && !w.found.has('on:waterworks/main'))

    // Reach the plug and let two marks down from the Baths.
    press('left:72 left+jump:64 left:402 :20 jump:91 left+jump:40 :46 left:169 :30 right:173 jump:86 right+jump:34 :63 left+jump:50 :41 left:431 :21 right+jump:67 right:154 right+jump:52 :42 right+jump:55 right:339 :24 right+jump:54 :50 use:2 :952 use:2 :2305')
    assert.ok(w.found.has('on:waterworks/main'))

    // Cross Damp Door on foot.
    press('left:576 :15 right:60 jump:86 right+jump:34 :63 left+jump:50 :41 left:432 :21 left+jump:61 left:72')
    assert.ok(g.land==='burrows')

    // Climb onto the tub at high water.
    press(':22 left:493 :57 left:117 :185 right:65 :150 left:252 :48 down:68 :95 down+jump:22 :155 left:345 :60 jump:50 :165 left+jump:19 :85')
    assert.ok(g.hero.ground?.name==='tub')

    // Jump up, then be still on the shelf.
    press('jump:60 :50 down:445')
    assert.ok(w.found.has('square:burrows-2'))

    // Follow the stitch to Blanket and return the square.
    press('down+jump:15 right:116 :40 right+jump:60 right:221 :480')
    assert.ok(w.found.has('home:burrows-2'))
  })
}
