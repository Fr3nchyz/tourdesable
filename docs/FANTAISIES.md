# Les Fantaisies: plan

Extra circuits for single races, each built around one new trick. The Grand Prix keeps its five original circuits. The ideas come from the Codex design session of 22 December 2026.

Status: Le Chantier and Les Crabes are built. The rest is a draft.

## Proposed order

| # | Circuit | New trick | Why here |
|---|---|---|---|
| 1 | **Le Chantier** | Shovel jumps, bucket tunnel | Built |
| 2 | **Les Crabes** | Crabs that walk across and shove the marble | Built |
| 3 | **La Marée** | Waves that wash over the track on a rhythm | Reuses the timing from Les Crabes and the wet sand from Le Port |
| 4 | **Le Port Miniature** | Plank bridges, rocking pontoons, model boats | Introduces surfaces that are not sand, and falling in the water |
| 5 | **Le Château** | Sandcastle with ramps, a tunnel and a drawbridge | Combines everything, so it goes last |

Later, if we leave the beach: Le Jardin, La Cuisine, La Chambre, La Piscine.

## Step 0: make circuits easy to add

Done. Each circuit has one entry in `src/circuits.mjs`, and `checks/baseline.cjs` proves the first six still play the same.

## Step 1: Les Crabes

Built, with five crabs over three crossings. Still open: real rounds to set the medal limits, and the frame rate on a real phone.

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
2. Should some circuits be shorter or longer than 80 cm? The length is fixed today, so changing it belongs in Step 0.
3. Should Les Fantaisies get their own championship once there are three or more?
