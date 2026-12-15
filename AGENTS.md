# World 4-04

- Discuss proposed changes with the owner before editing. Questions alone do not authorize changes.
- Base development on the latest `origin/dev`. Target `dev` for ordinary changes and pull requests. Reserve `main` for explicitly approved game releases. Website updates and production deployment need separate approval.
- Keep game art, maps, progression and editor integration here. Develop reusable runtime, editor tools and exporters in the sibling `hermatic-engine` repository. Update the pinned package with `npm run pin-engine`.
- Preserve the hidden 404 entrance, hand-drawn pixel art, movement, keyboard, touch, reduced motion and existing campfire saves. Do not add supporting UI copy without a request.
- Run `npm ci` on a new checkout and `npm test` before pushing. Do not commit dist, drafts or credentials. Distribute only tested exports from a clean commit.
