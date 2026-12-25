---
name: orgx-experience-checks
version: "1.0.0"
description: |
  Make and check work that people play, explore, watch or listen to: games, 3D
  worlds, films made with code, music, simulations, interactive tools and physical
  designs. Use when building, reviewing or improving any of these, or when a file
  opens fine but nobody has gone through it the way a person would. Includes two
  local testers that use a piece and locate each fault on it.
---

# Experience Checks

A document can be judged by reading it. A game cannot. **Check the experience,
not the file**: meet the work the way its audience will, and point at each fault
where it happens.

## 1. Name how the work is met

| Kind of work | A person meets it by | A fault is located at |
| --- | --- | --- |
| Page, image, document | looking, reading | a region or a line |
| Interactive tool, app | using it | a control and what it should have changed |
| Game | playing it | a moment, a control, or a state that stopped moving |
| World, walkthrough, rebuilt place | exploring it | a place, and the view from there |
| Film, trailer, motion piece | watching it | a second |
| Music, voice, sound | listening | a second |
| Simulation | changing inputs and comparing with what is known | a number at a setting |
| Physical design, board, part | measuring and trying to make it | a dimension or a rule |

Most ambitious work is several of these. A game has film-like opening seconds,
sound and a phone layout. Check each way it is met.

Then read [the kinds guide](./reference/kinds.md) for what experts look for in
that kind and which checks need a person.

## 2. Write the checks before making anything

Take checks from four places, and keep the source on each one:

- **Yours**: what the person asked for, or has said they like, in their words.
- **Learned**: faults found in earlier work of this kind.
- **Expert**: what someone who does this for a living would look for.
- **References**: something measurable in a named work of the same kind.

A useful check can fail. "Looks polished" cannot. "The first thing a new player
presses changes something within a tenth of a second" can.

For each check, write down how it is decided: run a tester, measure, compare two
versions, or ask a person. If nothing available can decide it, it is **not
checked**. That is never the same as passed.

## 3. Make the piece checkable

If it runs in a browser, have it report its own facts:

```js
window.__work = { state: () => ({ x, y, score, level, done }) };
```

A picture cannot tell a tester whether a key worked in a scene that is always
moving. A changed number can. Report where things are, what the person has
achieved, and anything a control is supposed to change. Keep it read-only.

## 4. Go through it

```bash
# things a person uses or plays
node scripts/go-through.mjs piece.html --plan plan.json --out went-through --seconds 12

# things a person watches or listens to
node scripts/watch-through.mjs film.mp4 --out watched
```

`go-through` needs Playwright with Chromium. `watch-through` needs `ffmpeg`.
Neither calls a model. The plan format is in [the plan guide](./reference/plan.md).

Read the pictures they save as well as the list. The testers catch what can be
observed: blank openings, dead controls, places to get stuck, errors, silence,
clipping, frozen pictures, phone overflow. They do not know whether it is good.

## 5. Fix one thing, then go through it again

1. Take the worst located fault.
2. Fix the cause, in the part that owns it.
3. Run the same plan with the same seed. The fault must be gone and nothing that
   held may have broken.
4. Put the versions side by side. If the new one is not better, throw it out and
   turn what was wrong with it into a **learned** check.

Stop when the checks hold, the last version wins against the one before it, and
the person says it is done. If two rounds in a row change nothing a person would
notice, stop and say so.

## 6. When the work is large

Read [the large-work guide](./reference/large-work.md). In short: give each
helper a tiny job on one part, give one helper only the job of testing, and form
small teams around one measurable mission. Do not ask many helpers to each
"improve the game".

## 7. Report it honestly

Say what was gone through, for how long, on what kind of machine, what held, what
was fixed, and what was not checked. A run on a machine without a graphics card
says nothing about how smooth the piece is. Hearing a level is not hearing music.

When the work is tracked in OrgX, run `mcp__orgx__orgx_get_workspace_context`
once for the person's own rules, then attach the piece and the tester's
`went-through.json` or `watched.json` with
`mcp__orgx__orgx_attach_artifact`. Local work does not need OrgX.
