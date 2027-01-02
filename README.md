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

- Every section is set on a different world. `src/components/Stage.jsx` holds one fixed backdrop, and each world dissolves in as its section scrolls up. Sections name their shot with `data-shot`.
- `src/worlds.js` lists the worlds, their place on the star map, and what is in the air on each one.
- `src/components/Director.jsx` is the star map. Picking a world plays a short warp and lands on that section.
- `src/components/Hero.jsx` is four layers: sky, name, ridges with the bridge, and the train.
- `src/components/Cradle.jsx` is a Newton's cradle with one ball per job. Every degree of swing was rendered, and a small pendulum simulation picks the frame. Drag an end ball to swing it.
- Reduced motion turns off the weather, warp, parallax, and swinging, and every section still reads.

The 3D scenes are original and made in Blender with Python. See [`scenes/`](scenes/README.md).

## Develop

```bash
npm install
npm run dev
npm run build
```

## Config

Edit [`src/config/siteConfig.js`](src/config/siteConfig.js).

## Credits

The worlds are inspired by Destiny 2. All scenes were made for this site, and no game assets are used. Not affiliated with or endorsed by Bungie. GitHub and LinkedIn marks are from [Simple Icons](https://simpleicons.org) (CC0). STIX Two is under the SIL Open Font License.
