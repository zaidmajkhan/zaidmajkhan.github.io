# zaidmajkhan.github.io

Personal portfolio for **Zaid Khan**, ISEN at Texas A&M (3.8). Research labs, shipped software, and pharmacy-floor systems work.

**Live:** https://zaidmajkhan.dev

## Stack

- React 19 and Vite 6, plain CSS
- GSAP ScrollTrigger and Lenis for scroll, Motion for small state changes
- STIX Two Text, self-hosted. It is the modern open version of Times New Roman

## Content

- All project, case study, and job text lives in [`src/data/work.js`](src/data/work.js). Keep it to facts from the repos and the resume.
- Case studies are real pages: `work/greenlit/`, `work/pharmasense/`, `work/supply-chain-copilot/`. Each has its own `index.html` with its title and preview image.
- Screens in `public/screens` and the phones use sample data only.

## How the page works

- The scenes are 3D renders made in Blender (`scenes/`). The opening is a looping video, and the broken track is a frame sequence in `public/film` that `src/components/Film.jsx` plays from scroll position.
- `src/components/Cradle.jsx` is a Newton's cradle with one ball per job. Every degree of swing was rendered, and a small pendulum simulation picks the frame. Drag an end ball to swing it.
- `src/marbles.js` drops marbles on the name. They collide with a distance map rendered from the same scene (`public/film/hero-*-map.png`).
- `src/water.js` is the skills pool: a small WebGL2 wave simulation plus one shading pass.
- Reduced motion shows stills, and every section reads without the effects.

## Develop

```bash
npm install
npm run dev
npm run build
```

## Config

Edit [`src/config/siteConfig.js`](src/config/siteConfig.js).

## Credits

Scenes, water, and marbles were made for this site. GitHub and LinkedIn marks are from [Simple Icons](https://simpleicons.org) (CC0).
