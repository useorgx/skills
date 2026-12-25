# What to check, by kind of work

These are starting points. Pick what fits the request and add the person's own
rules first. "Tester" means a script here can decide it. "Measure" means write a
small script for this piece. "Person" means report it as not checked until
someone has looked, listened or played.

## Games

| Check | How it is decided |
| --- | --- |
| Something reacts within a tenth of a second of the first press | Measure |
| Every named control changes what it should | Tester, with `changes` |
| A new player can reach the first small win without instructions | Tester with `goals`, then a person |
| Nobody can get stuck: walls, corners, ledges, menus | Tester with `progress`, long run, several seeds |
| Losing is possible, and starting again takes one action | Tester with `goals` |
| The tenth minute differs from the first | Person |
| Hits, landings and pickups are seen, heard and felt together | Person, side by side |

## Worlds and rebuilt places

| Check | How it is decided |
| --- | --- |
| Every area that looks reachable is reachable | A bot that walks the whole map and records where it stops |
| Nothing floats, sinks or shows through | Stills from many places, looked at |
| It holds up from the ground as well as from above | Stills at standing eye height |
| Scale is right: doors, stairs, people | Measure against known sizes |
| A rebuilt place matches its sources | Plans and photographs side by side, with each invented part listed |
| Speed holds in the busiest view | Measure on a machine with a graphics card |

## Films and motion made with code

| Check | How it is decided |
| --- | --- |
| No black gaps, frozen picture, silence or clipping | Tester |
| The first two seconds show something worth staying for | Person |
| Each shot has one subject and hands over to the next | Look at the contact sheet, then a person |
| Cuts and movements land with the sound | Measure the times of both |
| It can be followed with the sound off | Person |
| Characters keep their shape and place across shots | Stills side by side |

## Music and sound

| Check | How it is decided |
| --- | --- |
| Loudness, clipping, unplanned silence, joins in loops | Tester |
| It develops: something new arrives, something leaves | Measure by section |
| It fits what is on screen and does not fight speech | Measure levels, then a person |
| It is good | Person. Never claim this from a measurement or a model's rating |
| Every sound may be used where it will be published | Read the licence of each |

## Simulations

| Check | How it is decided |
| --- | --- |
| What must be conserved is conserved | Measure over a long run |
| It matches a known answer in a simple case | Measure |
| Halving the time step does not change the conclusion | Measure |
| Every input changes the result in the expected direction | Tester with `changes` |
| It says which parts are real and which are for looks | Read |

## Physical things: boards, parts, buildings

| Check | How it is decided |
| --- | --- |
| It passes the rule check of the tool that will make it | Run that tool, keep the report |
| Every part exists, fits and can be bought | Measure, and check the maker's drawing |
| It can be assembled in some order | Walk through the order |
| Loads, heat and clearances have a margin | Measure, then someone qualified |
| It works when built | Not checked until one has been built and tested |

## Work that watches or listens to something

Analysis of a match, a performance or a recording.

| Check | How it is decided |
| --- | --- |
| Marks land on the right thing at the right moment | Sample moments, compare with labels made by a person |
| It says when it is unsure | Feed it something out of scope |
| It is stable: the same clip gives the same reading | Run it three times |
| Claims about a real person are fair and supported | Person, before anyone else sees it |

## Interactive tools

| Check | How it is decided |
| --- | --- |
| The main job can be finished with the person's own data | Tester with `goals`, then a person |
| Every control answers, including on a phone | Tester |
| Empty, wrong and very large input are handled | Measure |
| Nothing is lost on reload or going back | Measure |
