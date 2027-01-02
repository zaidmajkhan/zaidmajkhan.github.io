/* The worlds in page order: the section id, its name, the world, a spot on the star map (percent), and its size there */
export const WORLDS = [
  { id: "work-greenlit", name: "Greenlit", world: "Io", globe: "io", at: [17, 34], size: 1 },
  { id: "work-pharmasense", name: "PharmaSense", world: "Europa", globe: "europa", at: [33, 66], size: 1.05 },
  { id: "work-cvs", name: "CVS Health", world: "Mars", globe: "mars", at: [42, 27], size: 0.95 },
  { id: "work-hypercoach", name: "HyperCoach and Supply Chain", world: "Earth", globe: "earth", at: [54, 55], size: 1.45 },
  { id: "experience", name: "Experience", world: "Titan", globe: "titan", at: [69, 25], size: 1.9 },
  { id: "skills", name: "Skills", world: "Orbit", globe: "orbit", at: [71, 62], size: 0.7 },
  { id: "about", name: "About", world: "Mercury", globe: "mercury", at: [85, 44], size: 0.9 },
  { id: "credentials", name: "Credentials", world: "Neptune", globe: "neptune", at: [88, 75], size: 1.1 },
  { id: "contact", name: "Contact", world: "Nessus", globe: "nessus", at: [52, 84], size: 0.85 },
];

/* What is in the air on each world: color, count, size, speed across and down, and how it behaves */
export const AIR = {
  Earth: { color: "#ffe9b8", count: 34, size: 1.5, x: 5, y: -5, kind: "glow" },
  Io: { color: "#d9e86a", count: 54, size: 1.7, x: 12, y: -13, kind: "glow" },
  Europa: { color: "#f2fbff", count: 130, size: 1.9, x: -42, y: 58, kind: "dot" },
  Mars: { color: "#ffc79a", count: 90, size: 1.3, x: 190, y: 12, kind: "streak" },
  Titan: { color: "#d4ffe6", count: 110, size: 1.0, x: -90, y: 620, kind: "streak" },
  Orbit: { color: "#fff3d2", count: 30, size: 1.2, x: -3, y: 2, kind: "glow" },
  Mercury: { color: "#ffc061", count: 64, size: 1.8, x: 14, y: -42, kind: "glow" },
  Neptune: { color: "#e4dcff", count: 46, size: 1.4, x: -4, y: 3, kind: "glow", shooting: true },
  Nessus: { color: "#c9382c", count: 42, size: 4.6, x: -34, y: 40, kind: "leaf" },
};
