---
name: hero-mountain
description: Use when building or editing the 3D mountain and skyline in the hero.
---
- Real 3D terrain in three.js (reuse it if already installed, otherwise add only three). Check scene3d.js and reuse or replace it.
- Generate the mountain with layered ridged noise so it has one clear peak, sharp ridges and slopes. No smooth cone, no flat polygons.
- One low directional light for strong light and shadow faces, plus fog so distant ridges fade into the background.
- Colors: dark greens matching the hero, cream highlights near the peak, lime only for the trail.
- Behind it: 2 distant ridge layers and a very faint city skyline on the horizon.
- Camera at a low angle, very slow drift. The mountain sits right of center and its base runs behind the text, darkened so text stays readable.
- The Arrive, Wait, Clear trail follows the terrain surface with moving dots.
- Lazy load, cap pixel ratio at 2, pause when off screen, static frame for reduced motion, static image or gradient fallback if WebGL fails, simpler on mobile.
