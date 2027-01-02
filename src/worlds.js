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
    wide: [26.5, 41, 6.2],
    phone: [25, 18, 11],
    ball: { skin: "neptune", glow: [0.32, 0.5, 1], tilt: -0.35, ring: 1.32 },
    lead: true,
    tip: [fact("greenlit").line, "Shipped", "47 passing tests"],
  },
  {
    id: "work-pharmasense",
    name: "PharmaSense",
    world: "Europa",
    wide: [12.3, 26, 4.9],
    phone: [74, 16, 9.5],
    ball: { skin: "europa", glow: [0.55, 0.66, 1], tilt: 0.2, dark: 1 },
    lead: true,
    tip: [fact("pharmasense").line, "Version 1 complete", "58 passing tests"],
  },
  {
    id: "work-cvs",
    name: "CVS Health",
    world: "Mercury",
    wide: [82.2, 62, 6.6],
    phone: [18, 35, 9.5],
    ball: { skin: "mercury", glow: [1, 0.45, 0.16], tilt: 0.3, grid: 1 },
    tip: [fact("cvs").line, "Per my manager's tracking"],
  },
  {
    id: "work-hypercoach",
    name: "HyperCoach",
    world: "EDZ",
    wide: [37.4, 67, 2.9],
    phone: [22, 65.5, 7],
    disc: "edz",
    tip: [fact("hypercoach").line, "ACE Lab, Texas A&M"],
  },
  {
    id: "work-supply-chain",
    name: "Supply Chain",
    world: "Cosmodrome",
    wide: [63.6, 67, 2.9],
    phone: [78, 65.5, 7],
    disc: "cosmodrome",
    tip: [fact("supply-chain").line, "In progress"],
  },
  {
    id: "experience",
    name: "Experience",
    world: "Titan",
    wide: [87.3, 25.5, 4.7],
    phone: [81, 34, 9],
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
    wide: [50, 37.5, 4.9],
    phone: [50, 33, 10.5],
    ball: { skin: "traveler", glow: [0.96, 0.9, 1], tilt: 0, portal: 1 },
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
    ball: { kind: "eclipse", glow: [0.6, 0.66, 1] },
    tip: ["Ask for my resume or send a note", "Open to Summer 2027 internships"],
  },
];

/* What is in the air at each place: color, count, size, speed across and down, and how it behaves */
export const AIR = {
  Orbit: { color: "#dfe6ff", count: 26, size: 1, x: 4, y: -3, kind: "glow", shooting: true },
  Neomuna: { color: "#c9b8ff", count: 120, size: 0.9, x: -50, y: 660, kind: "streak" },
  Europa: { color: "#f2f4ff", count: 130, size: 1.8, x: -46, y: 52, kind: "dot" },
  Mercury: { color: "#ffc061", count: 60, size: 1.7, x: 22, y: -38, kind: "glow" },
  EDZ: { color: "#ffefc2", count: 36, size: 1.5, x: 6, y: -5, kind: "glow" },
  Cosmodrome: { color: "#ffd7a6", count: 70, size: 1.1, x: 120, y: 10, kind: "streak" },
  Titan: { color: "#d4ffe6", count: 130, size: 1, x: -130, y: 640, kind: "streak" },
  "The Moon": { color: "#fff6e0", count: 34, size: 1.1, x: -5, y: 3, kind: "glow" },
  "The Last City": { color: "#ffcf9a", count: 44, size: 1.5, x: 9, y: -14, kind: "glow" },
  "Dreaming City": { color: "#b9ffe4", count: 48, size: 1.5, x: 4, y: -7, kind: "glow", shooting: true },
  "Infinite Forest": { color: "#ff9fc0", count: 40, size: 3.8, x: 46, y: 26, kind: "leaf" },
};
