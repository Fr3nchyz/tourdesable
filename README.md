# Tour de Sable

Flick a marble down sandy circuits on the Brittany coast. One to six riders share one screen, in the browser: [tourdesable.amaurymarque.com](https://tourdesable.amaurymarque.com).

Built with Three.js and plain JavaScript, with no server or account. Requires a WebGL 2 browser. The earlier Next.js version of the game is in the git history up to `9d0f9db`.

## Play

Pick a single circuit or a three-, four- or five-stage Grand Prix. The stages cycle through Trez-Hir, Les Dunes, La Plage, Le Port and Le Fort from your chosen opener. A full Tour visits each once. The starting rider rotates. Each rival beaten earns one point per stage. Leaders wear yellow and tied winners share the title. Solo Tours add up strokes.

On Les Dunes, the striped stakes mark loose sand on the right. Save power for the climb into the sweeping turn. On La Plage, take the wide line left of the bucket or thread the gold markers under the handle for a quicker roll. The orange bunkers slow a miss. At Le Port the wet channel slows the marble. The dry edges carry more speed. At Le Fort aim around the staggered towers before the long descent.

**Les Fantaisies** are extra circuits for single races only, outside the Grand Prix. At Le Chantier, flick straight up a shovel to fly over the orange loose sand, or take the clear lane beside it. Between the two jumps, line up with the bucket tunnel. Its side walls stop the marble. At Les Crabes, five crabs walk back and forth across three crossings, even while you aim. Stop before a crossing and flick through a gap. A crab soaks up your speed and nudges the marble the way it was walking.

Choose names and kits. Picking a jersey already in use swaps the two kits. Swipe from the ring toward the course. Press Space to skip a flyover. During a solo shot, press Space or tap Skip roll to resolve the shot immediately. Off-course recovery remains your choice. Release speed determines power. Maximum flicks can drift up to 2.5 degrees either way. Hold Shift while dragging to orbit temporarily on desktop. In Camera mode, drag to orbit or zoom with the wheel or a pinch. Switch back to Flick to shoot. Overhead frames the local section. Race menu shows the standings.

Riders hold their marks after collisions. A marble leaves a shallow trail that influences later shots by at most 1.5 degrees per shot. Out of bounds before the line, choose either your previous mark or a place by the bank with one missed turn. The final round finishes in turn order. The standings use forward progress along the stage, with runoff after the line. A rider who crosses and rolls back keeps the line. Scores tied to a hundredth of a centimetre share rank. Solo counts flicks plus one stroke per edge recovery and starts selected. Gold, silver and bronze are awarded for meeting the displayed stroke limits. The translucent blue marble replays your best completed solo run in sync with each flick. It never collides. Disable it in rider setup.

Circuit records are shared between solo races and solo Tour stages on the same browser profile. Tour records compare the same set of circuits, regardless of order. Ties retain the earlier replay. Local storage holds scores and paths without rider names. Private browsing or changing browsers can make records unavailable. If storage is blocked, records last for the session. The next rider starts the rematch. Reloading clears the race.

## Build and checks

Needs Node 22 or later.

```bash
npm install
npm run dev            # build, then play at http://localhost:4173
npm test               # rules, physics and circuit tests
npm run check:browser  # build, then play every circuit in headless Chrome
```

The baseline check compares 648 fixed shots on the first six circuits with `checks/baseline.json`. After an intended change to one of them, run `node checks/baseline.cjs --write`.

`npm run build` writes the site to `dist/`. Browser checks use Chrome on macOS, or set `CHROME_PATH` to a Chromium executable. They run side by side, four at a time, and save screenshots under `captures/`. The simulated riders drive the live scene physics without waiting in real time.

Vercel runs the tests and the build on every push to `main`.

Distances are game units labelled in centimetres. The rendering uses an AI-generated coastal backdrop and sand texture, procedural geometry and Three.js (see THREE-LICENSE.txt). There is no online account, network play or saved race. Physical phone/tablet performance and real family round duration still need playtesting.

## Sound and presentation

Start race unlocks Web Audio. Audio provides separate ambience, effects and finish music levels plus a master mute, including surf, wind, gull calls, rolling grains, impacts and the finish melody. The game synthesizes these sounds without network requests. The flyover can be skipped. Reduced motion skips the introduction and placement animation. Rematches go straight to the grid.

Both banks can be cleared with enough speed. The taller right bank takes more energy. Arch impacts absorb the normal velocity. Collision forces use smooth terrain under the visual sand texture.

Run `node checks/audio-check.cjs` to check the synthesized signals in an offline Chrome audio context. These level checks cannot determine perceived realism or device speaker balance.
