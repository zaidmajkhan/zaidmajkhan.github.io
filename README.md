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

- The opening is a map built like the Director in Destiny 2. `src/components/StarMap.jsx` lays it out, `src/planets.js` draws the turning planets with WebGL, and `src/worlds.js` holds every place on it. Picking one flies to that section.
- Every section sits in a real place from the game. Sections name theirs with `data-shot`, and it dissolves in as the section scrolls up. `src/components/Stage.jsx` runs this.
- `src/scenery.js` draws those places. Each picture in `public/places` has a depth map beside it, so near things move further than far ones. Where WebGL would be slow, the page shows plain pictures.
- Reduced motion turns off the weather, the flights, and the movement, and every section still reads.

## Develop

```bash
npm install
npm run dev
npm run build
```

## Config

Edit [`src/config/siteConfig.js`](src/config/siteConfig.js).

## Credits

Scenery pictures are from Destiny 2, © Bungie, Inc., used here as a non-commercial fan tribute. Not affiliated with or endorsed by Bungie. Earth and Moon surfaces are NASA imagery, by way of [three.js](https://github.com/mrdoob/three.js). GitHub and LinkedIn marks are from [Simple Icons](https://simpleicons.org) (CC0). STIX Two is under the SIL Open Font License.
