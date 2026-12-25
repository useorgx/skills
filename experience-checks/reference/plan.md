# The plan for going through a piece

A plan says what a person can do and what should happen. Write it from the
request, before opening the finished piece, so it cannot be bent to fit.

```json
{
  "start": { "selector": "#sound", "name": "turn the sound on" },
  "controls": [
    { "key": "ArrowRight", "name": "walk right", "ms": 500, "changes": "x" },
    { "selector": "#plus5", "name": "five faster", "changes": "bpm" },
    { "selector": "#storm", "set": "0.9", "name": "raise the storm" },
    { "drag": [0.2, -0.05], "at": [0.5, 0.5], "name": "look round" },
    { "wheel": -400, "name": "come closer" }
  ],
  "goals": [{ "key": "score", "min": 1, "name": "score once" }],
  "progress": "x",
  "moves": true,
  "sounds": true,
  "phone": true
}
```

- `at` and `drag` are shares of the screen: `at` is where to press (middle if left
  out) and `drag` is how far to pull.
- `changes` names a value in `window.__work.state()`. Without it, the tester
  compares pictures, words and switches, and says so when that is not enough.
- `progress` is a value that must not stay stuck while someone keeps playing.
- `goals` are values that must be reached by the end. Use `min`, `max` or `is`.
- `moves` and `sounds`: `true` checks it, `false` says it should not, and leaving
  one out reports it as not checked.
- `start` matters. Browsers keep sound off until a person clicks. Without it a
  piece with a sound button will be reported as silent.
- The same `--seed` picks the same order of actions. Timing still varies a little
  between machines, so repeat a borderline result before acting on it.

## Reading the result

`went-through.json` holds `findings`, `held`, `notChecked`, `steps` and `stills`.

- `blocker`: a person cannot use it. `major`: they will notice. `minor`: polish.
- Every finding says where: a control, a second, a state value, or the phone.
- Fewer than eight actions while roaming proves nothing, so it is reported as not
  checked. Raise `--seconds` or use a machine with a graphics card.
