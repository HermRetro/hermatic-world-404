// The Waterworks: what a stranger has to think of. Signals of this land have their short names.
export default [
  // Second half of the puzzles, 8 to 14, and the secret that belongs to them.
  { does: 'puzzle 8: hook the plug on the lift, leave, and ring for it from the Nave', at: [96, 74], needs: ['lift'], gives: ['drain'] }, // prettier-ignore
  { does: 'puzzle 9: N and T at two, ring, let out the rest, pull the cord in the dry Tank', at: [28, 60], needs: ['pumped'], gives: ['lamp'] }, // prettier-ignore
  { does: 'puzzle 10: four verses, each a state of the whole house', at: [119, 36], needs: ['pumped', 'lamp', 'gear:handheld'], gives: ['verse-1', 'verse-2', 'verse-3', 'verse-4', 'organ'] }, // prettier-ignore
  { does: "puzzle 11: into the Eye with one of Ren's stones", at: [142, 74], gives: ['ren-down'] },
  { does: 'puzzle 12: the fork at the glass bell', at: [170, 15], needs: ['item:fork'], gives: ['garden', 'square:waterworks-3'] }, // prettier-ignore
  {
    does: 'puzzle 13: ink for the drawn boat',
    at: [92, 45],
    needs: ['item:ink'],
    gives: ['drawn-boat'],
  },
  { does: 'puzzle 14: stand before the mirror in warm steam', at: [50, 36], needs: ['clockwork/heat'], gives: ['steam-writing'] }, // prettier-ignore
  { does: 'secret 5: float in the full Nave for four seconds and touch nothing', at: [107, 38], needs: ['pumped', 'lamp'], gives: ['newt-back'] }, // prettier-ignore
  { does: 'square 2: sit down beside it in the light of the lamp', at: [33, 60], needs: ['lamp'], gives: ['square:waterworks-2'] }, // prettier-ignore
  // First half, 1 to 7.
  { does: 'the Pump: a jump on its foot plate', at: [172, 56], gives: ['pumped'] },
  { does: 'puzzle 1: the tap between the tubs, then onto the toad', at: [26, 16], gives: ['page:kit-1'] }, // prettier-ignore
  { does: 'puzzle 2: the soap from the shelf into the footbath', at: [75, 36], gives: ['cup', 'page:nell-2'] }, // prettier-ignore
  { does: 'puzzle 3: Sluice, Pump, Pump, until the pool runs over', at: [7, 36], needs: ['pumped'], gives: ['chute'] }, // prettier-ignore
  { does: 'puzzle 4: the Well dry under the otter, and three seconds of sitting', at: [176, 74], needs: ['pumped'], gives: ['gear:cable'] }, // prettier-ignore
  { does: 'puzzle 6: the eel lulled in the Pump House, its pot plugged to the jar', at: [164, 52], needs: ['gear:cable'], gives: ['jar-pump'] }, // prettier-ignore
  { does: 'puzzle 6: the waking eel up into the Nave with the Sluice, lulled, plugged to the jar', at: [86, 36], needs: ['gear:cable'], gives: ['lift'] }, // prettier-ignore
  { does: 'puzzle 6: the waking eel up into the Baths with the Plug, lulled, plugged to the clamp', at: [44, 12], needs: ['gear:cable'], gives: ['jar-table'] }, // prettier-ignore
  { does: 'puzzle 7: the Nave full, the eel asleep in it, its pot plugged to the rod', at: [83, 36], needs: ['gear:cable', 'pumped'], gives: ['main'] }, // prettier-ignore
]
