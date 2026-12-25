# Large work: many helpers, one piece

Use helpers only when the person has agreed to the cost.

## Split it so the parts cannot collide

- **Tiny jobs.** One helper, one part, one definition of done: only the trees,
  only the doors, only the sound of footsteps.
- **One owner per part.** Everyone else reports faults on it and does not edit it.
- **Shared facts in one file**: scale, axes, palette, names, frame budget, and
  what `window.__work.state()` reports. Change it in one place.

## Give testing to someone who does not build

One helper builds and runs the tester for this piece and nothing else. For a
world that is a robot that travels everywhere and records each place it stops.
For a game it plays with many seeds. For a film it watches every second.

The tester reports faults with their place. It never marks its own fix as good.

## Give small teams one number

"Make it faster" with a measured start time gives a team something to do.
"Improve quality" does not. A good mission has:

- one number and how it is measured,
- the value now and the value wanted,
- what must not get worse.

## Checks grow with the work

- Every fault a person finds becomes a check that runs on every later version.
- A check that has not failed in many rounds can run less often. Never delete one
  because it is failing.
- When a part changes, re-run its own checks first, then go through the whole
  piece once.
- Keep the last version that a person accepted. Compare against that one.

## Keep a visible record

Each version: what was asked, what fault it fixed, what the tester saw before and
after, and whether it was kept. A version thrown out is part of the record.
