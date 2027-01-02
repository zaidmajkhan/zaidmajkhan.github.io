import { WORK } from "./data/work.js";

const fact = (id) => WORK.find((work) => work.id === id);

/*
 * Everything on the map, laid out like the game's Director.
 * at: percent across and down. r: size. Each has a wide spot and a phone spot.
 * ball: how src/planets.js draws it. disc: a round picture instead. tip: what the card says.
 */
export const WORLDS = [
  {
    id: "work-greenlit",
    name: "Greenlit",
    world: "Neomuna, Neptune",
    wide: [25.5, 46, 6.4],
    phone: [23, 17, 9.5],
    ball: { skin: "neptune", glow: [0.32, 0.5, 1], tilt: -0.35, ring: 1.32 },
    lead: true,
    tip: [fact("greenlit").line, "Shipped", "47 passing tests"],
  },
  {
    id: "work-pharmasense",
    name: "PharmaSense",
    world: "Europa",
    wide: [12.3, 26, 4.9],
    phone: [75, 17, 9],
    ball: { skin: "europa", glow: [0.55, 0.66, 1], tilt: 0.2, dark: 1 },
    lead: true,
    tip: [fact("pharmasense").line, "Version 1 complete", "58 passing tests"],
  },
  {
    id: "work-cvs",
    name: "CVS Health",
    world: "Mercury",
    wide: [82, 58, 6.6],
    phone: [18, 34, 9],
    ball: { skin: "mercury", glow: [1, 0.45, 0.16], tilt: 0.3, grid: 1 },
    tip: [fact("cvs").line, "Per my manager's tracking"],
  },
  {
    id: "work-hypercoach",
    name: "HyperCoach",
    world: "EDZ",
    wide: [37.4, 65, 3],
    phone: [22, 65.5, 6.8],
    disc: "edz",
    tip: [fact("hypercoach").line, "ACE Lab, Texas A&M"],
  },
  {
    id: "work-supply-chain",
    name: "Supply Chain",
    world: "Cosmodrome",
    wide: [63.6, 65, 3],
    phone: [78, 65.5, 7],
    disc: "cosmodrome",
    tip: [fact("supply-chain").line, "In progress"],
  },
  {
    id: "experience",
    name: "Experience",
    world: "Titan",
    wide: [87.3, 25.5, 4.7],
    phone: [82, 34, 9],
    ball: { skin: "titan", glow: [0.35, 1, 0.78], tilt: -0.5 },
    lead: true,
    tip: ["Two research labs, CVS Health, and Handshake AI"],
  },
  {
    id: "skills",
    name: "Skills",
    world: "The Moon",
    wide: [37.6, 19, 3.1],
    phone: [20, 50, 7.5],
    ball: { skin: "moon", glow: [0.8, 0.82, 0.9], tilt: 0.1 },
    tip: ["Python, SQL, the Claude API, and optimization"],
  },
  {
    id: "about",
    name: "About me",
    world: "The Last City",
    wide: [50, 37.5, 5.2],
    phone: [50, 32, 10],
    ball: { skin: "traveler", glow: [0.96, 0.9, 1], tilt: 0 },
    tip: ["Why I build for people that systems lose"],
  },
  {
    id: "credentials",
    name: "Credentials",
    world: "Dreaming City",
    wide: [72, 20.5, 4.2],
    phone: [80, 50, 8.5],
    spire: true,
    tip: ["Resume Challenge winner, out of 13 campuses", "CPhT and Nebius certified, CITI trained"],
  },
  {
    id: "contact",
    name: "Contact",
    world: "Infinite Forest",
    wide: [66.5, 39, 3.5],
    phone: [50, 52, 7],
    disc: "garden",
    tip: ["Ask for my resume or send a note", "Open to Summer 2027 internships"],
  },
];
