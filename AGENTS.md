# Tour de Sable

A static Three.js marble game. No framework and no backend.

- `src/scene.js` holds rendering, input, the physics loop and the menus. `src/circuits.mjs` defines every circuit, and its header lists the fields. `src/race.mjs` reads the current circuit and holds the turn rules, `src/sand.mjs` rolling, `src/obstacles.mjs` fixed obstacles, `src/chantier.mjs` the shovel jumps, `src/crabs.mjs` the crabs, `src/records.mjs` medals and ghosts, `src/tour.mjs` the Grand Prix.
- Circuits are numbered by position in `circuits`. Records are stored by that number, so append new circuits and never reorder them.
- Circuits marked `extra` are Les Fantaisies and must stay out of the Grand Prix.
- Anything that moves must advance in fixed steps inside `physics`, so skipped and watched shots match.
- Run `npm test` after rule or physics changes and `npm run check:browser` before pushing. A push to `main` deploys to production.
- Design intent is in `docs/FEEL.md`, which was written about the earlier Next.js game. Upcoming circuits are in `docs/FANTAISIES.md`.
