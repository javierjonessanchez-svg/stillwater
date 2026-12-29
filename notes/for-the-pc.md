# For the PC
What the app chat in the cloud has done, and what waits for the graphics card. Updated 24 December 2026, app version shell-45. Art has its own guide: `art/gpu/START.md` on the `art` branch. Read that first for anything drawn.

## Start
1. `git pull` on `main`. Read `PROJECT.md`, then this.
2. Ask the owner what they want first. Nothing below is approved for building unless it says so.

## Waits for the PC
| What | Needs | Where it's described |
|---|---|---|
| **First: one still, light through the Great Tree** (owner's choice, 24 December) | image model | `art/greattree/` on branch `art`, review in `design/saga-shapes/1-THE-TREE.md` on branch `saga-shapes` |
| Saga's interface: five ideas in the mood of the tree picture, the owner chooses. The tree itself is only for the skill tree screen | one still of Home | `design/saga-interface/README.md` on branch `saga-shapes` |
| One still: David and your character facing Goliath | image model | `story-mode.md` 7 and 11 |
| The Smooth Stone super, 5 seconds | drawings, in-betweens, ink frames | `story-mode.md` 8 |
| Shades, lion, bear, Goliath | image model | `story-mode.md` 6 and 7 |
| The painted road with 16 places | image model, layers | `story-mode.md` 3, `saga-journey.md` 4 |
| Character art, so `READY` can become true in `app/hero/hero.js` | image model | `rpg.md` |
| Saga's own verse backgrounds | image model | `two-styles.md` |
| Sound for hits and supers | licence check | `story-mode.md` 9 |

Order: a still first, then the owner's yes, then motion.

## Can go on in the cloud
| What | State |
|---|---|
| For You: Remember this, an end after twelve cards, Read on | built 24 December |
| For You: linked cards on one passage, a missed question coming back, plain words under the verse | planned, `feed-plan.md` 3 |
| For You: topics for sin, judgement and repentance | the owner reads the verse list first |
| Story mode: the first fight in grey shapes | planned, waiting for a yes |
| The Navigators year plan, private or visible to friends | built 29 December, `year-plan.md`. The owner runs `supabase/update-2.sql` once |
| More versions, and the app in Spanish | planned, `versions-languages.md`, waiting for a yes |
| Sharing a verse as a picture card, like YouVersion | planned 29 December, `share-cards.md`. Waits for the art and style |

## Not tried yet
- Any of this on a real iPhone. Only pretend phones were used.
- The Navigators year plan (`year-plan.md`) and its "Visible to friends", on the real Supabase project.
- The five tests that need the local database (`test/local-stack.sh`).
