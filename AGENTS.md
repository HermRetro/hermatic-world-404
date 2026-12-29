# World 4-04

## Design work

- Before proposing, building or reviewing player-facing changes, read [MEMORY.md](MEMORY.md) and [the design guide](docs/design-philosophy.md). Apply them to new work and redesigns. Pass both paths to any assigned collaborator who may lack the project context.
- Give the background the strongest sense of place. Keep footing, hazards and the part the player can affect clear. Frame related objects together and separate unrelated choices. Check the picture and the actual input from each approach.
- Let players discover rules through safe experiments, useful failures and visible consequences. Keep deeper secrets optional. Build original art, tools and puzzles.
- Follow the [review procedure](docs/design-philosophy.md#review-in-play) for the changes in scope. Report what you actually tried, what you saw and any gaps. A still image alone cannot prove a route or solution works.
- Keep these standards independent of the current map. Record lasting design decisions in MEMORY.md and the reasoning in the guide. Keep room plans, temporary tasks and unapproved proposals out of the standing rules.

## Repository and release

- Discuss proposed changes with the owner before editing. Questions alone do not authorize changes.
- Base development and pull requests on the latest `origin/main`. Normal pushes run checks only.
- Preview with `npm run release`. Only publish with explicit approval using `npm run release -- --publish`. Use the next `0.0.x` tag unless the owner requests an override. Website releases require separate approval.
- Keep game art, maps, progression and editor integration here. Develop reusable runtime, editor tools and exporters in the sibling `hermatic-engine` repository. Update the pinned package with `npm run pin-engine`.
- Preserve the hidden 404 entrance, hand-drawn pixel art, movement, keyboard, reduced motion and existing campfire saves. Keep play on desktop and show the ordinary missing page on phones. Do not add supporting UI copy without a request.
- Run `npm ci` on a new checkout and `npm test` before pushing. Do not commit dist, drafts or credentials. Distribute only tested exports from a clean commit.
