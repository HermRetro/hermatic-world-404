# Designing for discovery

Give the player a clear place to stand, a reason to look closer and enough room to work things out. A player can understand the immediate choice and still have a wonderful time being wrong about what happens next.

These are World 4-04's applications of the [research](#research). The [standing rules](../MEMORY.md) apply throughout the game. The examples below illustrate decisions and do not prescribe any particular content.

## Start with the player's view

Before drawing or placing objects, answer three questions.

1. What gives this place its identity from a distance?
2. Where can I move safely, and what deserves my attention when I stop?
3. What might I notice or understand differently on the way back?

Block out the approach, natural stopping points and exits in simple silhouettes. Walk in from each permitted direction. Check where the camera actually settles, including after a jump, drop or ride. If the composition works only at one exact camera position, change the layout before adding detail.

## Keep the geography legible

Sketch a cross-section before connecting routes. A player who descends through a road expects to find its foundations or the rock that holds it up. Continue materials through the opening and let each light have a source. A pier can look out through the mouth of a cave. Farther in, a second sunset makes it hard to tell how deep the player has travelled. If a corrupted space breaks this rule, give the player a clear way to recognise the anomaly.

Walk each boundary in both directions. Check the far skyline, the silhouettes between it and the road, and the feet of the nearest structures separately. Carry them across the join in world coordinates. Watch a few seconds before and after crossing so a moving object cannot disappear at an invisible edge. Avoid covering a seam with a mound or dissolving between complete landscapes.

## Give depth a purpose

| Part of the view       | Job                                                               | How to check it                                                                     |
| ---------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Distance               | Establish scale, mood and life beyond the path.                   | Hide the small props. Is the place still recognisable by shape, light or behaviour? |
| Nearby scenery         | Explain what supports, encloses or connects things.               | Trace a beam to its support, a cable to a fixing and a moving part to its joint.    |
| Play space             | Show footing, danger, useful contacts and the effects of actions. | Follow the path and point to what can move or be touched with prompts hidden.       |
| In front of the player | Frame the view or respond briefly to passage.                     | Travel both ways. Keep faces, feet, hazards, landing edges and tool paths clear.    |

These roles can share a drawing layer. Inspect the full picture. Buildings, decals, lighting and interface elements can compete at the same apparent depth even if different systems draw them.

**Keep the background alive.** Use a few large forms, a shared weather pattern or a group of creatures behaving together. Vary scale, edge sharpness, contrast and relative speed. Let long quiet intervals make a small reaction noticeable. A sudden hush or a flock turning together can acknowledge a nearby action. Leave a lasting clue for anyone who missed the movement.

**Spend detail deliberately.** Keep details that reveal material, use, history, humour or life. Group repeated shapes into a readable mass. Move purely atmospheric detail back if it distracts from a decision. Remove duplicates that add no meaning. If the path feels empty afterward, add depth and activity behind it first. A large silhouette can be calmer than a handful of bright little handles.

**Respect contact.** Keep a usable object and its collision in the same coordinate space as the player. Reserve parallax for scenery. Check both ends of a support on a slope. Follow hanging objects through the extremes of their swing. Look for sliding feet, visible gaps, clipping, false platforms and collision that extends beyond the drawing. Intentional floating or hidden passages need a consistent visual or behavioural reason.

## Shape the route

- Trace the path of someone who lives here. Decide where they work, where they pause and what they carry home. A visitor should be able to follow a delivery, spot a shortcut from an upstairs window or recognise a den by the tracks leading to it. Check that a conversation on one floor cannot take over a door, ride or interaction on another.
- Alternate stretches of observation, action and rest. A quiet passage can simply let the player enjoy being there. At a junction, let a shared landmark organise several directions.
- Give a first visitor a safe view of a behaviour that will matter later. Reveal extra connections through movement, discovery or a visible change. Leave a recognisable feature to find on return.
- Let the terrain explain a climb. A broken wall can expose footholds and a trunk can carry branches. A ladder, vine or chain alongside those steps invites the player to skip them. Keep such climbs for a separate passage. Look down from the top as well as up from the bottom, check the next landing is visible and try missing it.
- Stage one meaningful relationship at a time. A control, what it moves and the space between them often belong in the same picture. When an unrelated destination competes with that action, try another height, a recess or a turn.
- Keep reachable hazards and usable contacts visible. Never leave an active trigger hidden behind scenery. Aiming or facing may choose a different target when the player can see why. Keep ordinary stopping and turning safe from accidental travel.
- Connect spaces through recognisable material, light, sound or a continuous structure. A shortcut should help the player recognise where they have emerged and what distance they saved.
- Design for different arrival orders. Check what the player could already know, carry or have changed. Show the consequence of a one-way commitment before it happens and provide a viable onward route or recovery.

## Teach a rule through play

**Observation.** Decide what the player should infer. Show a small, safe instance of the rule before combining it with timing, danger or another system. A creature's gaze, a worn surface or a repeated motion can supply the clue.

**Experiment.** Make the response match the contact. For example, a free pull takes up slack. A jammed pull moves the line up to the snag and springs back. A successful pull shifts the far end and leaves it in a new position. Each response gives the player a different next idea.

**Reuse.** Describe a tool by what it does to the world. If it can redirect air, ask what else should react to a breeze. Keep material responses consistent, respect obstructions and try surprising combinations. A new use for a familiar tool can be a discovery in itself. Revisit earlier puzzles when an ability changes what is reachable.

**Solvability.** Trace at least one complete solution from an ordinary entry with only the resources that can actually reach it. Check for circular dependencies, lost items, interrupted sequences and ways to become stranded. Preserve alternate solutions that follow the rules.

**Payoff.** Make success visible locally, then let the wider environment reflect it where appropriate. Preserve meaningful progress across departures and saves. Make temporary effects visibly temporary. A failed attempt should leave another experiment available.

**Secrets.** Keep the ordinary route satisfying on its own. Let an attentive player notice an anomaly, then learn enough to interpret it later. A deeper clue can hide in a background pattern without making every decorative mark look like a required switch.

## Review in play

Use the checks relevant to the change. Record evidence in the work summary or pull request.

1. **First glance.** Show an unfamiliar player the ordinary approach for about three seconds. Ask where they could stand, what they would try and what they remember in the distance. At a rest or junction, continuing or naming the choices is a valid answer. Leave the solution a mystery. This is a local design exercise. Label a self-review as such.
2. **Movement.** Compare before and after at the same approach, scale and state, with the real controls visible on desktop. Try keyboard input. Verify that phones stay on the ordinary missing page in both orientations. Watch the frames on either side of each decision. Stop, turn, jump, use the object and check where the prompt, hit area and visible contact fall.
3. **Recovery.** Try the tempting wrong action, retry, solve, leave and return. Test the other entrance, relevant tools, partial progress and save reload where supported. Confirm the next step is reachable and the return still makes sense.
4. **Perception.** Check relevant lighting extremes, reduced motion and sound off. Provide essential information through persistent shapes or states as well as colour, movement or sound. Check the picture when the player or a held item passes in front.
5. **Evidence.** Share comparable views for visual changes and the actual steps and results for behaviour changes. Use automated tests for repeatable failures. Identify anything staged, skipped or uncertain. Passing collision tests cannot establish that a new player understands the scene.

Treat the three-second exercise as a way to find problems. Avoid rigid quotas for props, exits or solution times. If the player cannot see where to stand, revisit geometry and contrast. If they try the wrong object, check its visual prominence and the input selection together. If they see the right object but have no idea what happened, improve the response.

## Research

- Billy Basso explains how [framing invites inspection and discoveries have different depths](https://blog.playstation.com/2022/02/10/the-secrets-of-animal-well-coming-to-ps5/). Preserve the chance to look around with whichever camera the game uses.
- His [Game Developer interview](https://www.gamedeveloper.com/art/creature-feature-the-surreal-pixel-art-and-animation-of-animal-well) describes limiting the exits a visitor sees at once. A highly connected world can reveal its connections gradually.
- His [lighting breakdown](https://blog.playstation.com/2022/07/20/how-animal-well-taps-into-ps5-hardware-to-elevate-2d-pixel-art-platforming/) shows how a moving light can make surfaces respond together. The useful lesson is the relationship between an event and its surroundings.
- His [development notes on items and entrances](https://blog.playstation.com/2023/02/09/an-update-on-animal-well-and-the-origin-story-of-its-creator/) explain why familiar spaces need another pass as abilities and routes change. The [Thinky Games interview](https://thinkygames.com/features/interview-how-animal-well-is-using-secrets-and-mysteries-to-be-a-different-kind-of-metroidvania/) discusses the distinction between the main adventure and optional mysteries.
