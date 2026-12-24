# Les Fantaisies: plan

Extra circuits for single races, each built around one new trick. The Grand Prix keeps its five original circuits. The ideas come from the Codex design session of 22 December 2026.

Status: draft for Amaury to approve. Only Le Chantier is built.

## Proposed order

| # | Circuit | New trick | Why here |
|---|---|---|---|
| 1 | **Le Chantier** | Shovel jumps, bucket tunnel | Built |
| 2 | **Les Crabes** | Crabs that walk across and shove the marble | Introduces moving things, on familiar sand |
| 3 | **La Marée** | Waves that wash over the track on a rhythm | Reuses the timing from Les Crabes and the wet sand from Le Port |
| 4 | **Le Port Miniature** | Plank bridges, rocking pontoons, model boats | Introduces surfaces that are not sand, and falling in the water |
| 5 | **Le Château** | Sandcastle with ramps, a tunnel and a drawbridge | Combines everything, so it goes last |

Later, if we leave the beach: Le Jardin, La Cuisine, La Chambre, La Piscine.

## Step 0: make circuits easy to add

Le Chantier is wired in through `course===5` checks spread over four files. Before the second circuit, give each circuit one definition holding its name, bends, height, width, surfaces, obstacles, decorations and medal limits. The existing six must play exactly as they do now. Record a fixed set of shots on every circuit before the change and compare them after.

## Step 1: Les Crabes

- Three crossings, each with one or two crabs walking sideways between the banks.
- A crab shoves the marble the way it is walking. It never sends the marble off course by itself from the middle of the track.
- Every crossing has a safe spot to stop before it, and a gap wide enough for a patient flick.
- Crabs keep walking while you aim, so timing is the skill. A crab waits if it would walk into a parked marble.
- Skip roll must give the same result as watching the roll.
- Ghosts replay the path they took, including shoves. The crabs you see belong to your own run.

**Done when** the bots finish in solo and with six riders, skipped and watched shots match, all older checks pass, it holds a steady frame rate on a real phone, and the medal limits come from real rounds.

## Steps 2 to 4

- **La Marée:** a visible countdown before each wave. The wave pushes a rolling marble toward the beach and slows it. Parked marbles are safe.
- **Le Port Miniature:** hard planks roll faster than sand. Missing a bridge counts as off course, with the same recovery choices as today.
- **Le Château:** the track crosses over itself. The game stores one ground height per spot today, so this needs the most engine work. Decide on it after the first three.

## Questions for Amaury

1. Stay on the beach for all five, or go to the kitchen or garden sooner?
2. Should crabs be a gentle nuisance or a real threat? The plan assumes a nuisance.
3. Should some circuits be shorter or longer than 80 cm? The length is fixed today, so changing it belongs in Step 0.
4. Should Les Fantaisies get their own championship once there are three or more?
