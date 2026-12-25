# What only a thought finds out

One file for each land, named after it. Its lines say what walking and trying alone never finds out: a tune, an
hour, somebody who has to be asked, a riddle whose answer is in the picture.

```js
export default [
  // Where she stands when she does it, column and row of the land; what she must have; what is so afterwards.
  { does: 'puzzle 4: the eight taps', at: [37, 22], needs: ['gear:handheld'], gives: ['taps'] },
  // A way in that tools/lands/crossings.mjs does not know, open as soon as she has what it needs.
  { enters: 'the rope from the grotto', at: [12, 3], needs: ['marsh/bell'] },
]
```

A land's own signals have their short name, everything else the one in a save: `gear:cable`, `square:marsh-1`,
`marsh/bell`. The lines of `road.js` need no `at`, because the whole road is open from the beginning.

- `node tools/lands/through.mjs marsh` goes through one land with these lines, by every way in, first with
  nothing in her hands and then with everything, and says what she never gets.
- `node tools/lands/tour.mjs` goes through all lands from a new game, and says what she gets in which round and what
  she never gets.
