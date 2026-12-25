// The office changes color as the player rises, from bright green toward dusk.
// One row per rank: the glow, the ground and the far corner.

const SKIES: [string, string, string][] = [
  ["#d3e89b", "#a9cb86", "#b9a3ea"], // Trainee
  ["#dcec9a", "#a3cc8c", "#bda0ee"],
  ["#e2ee9e", "#9ccb96", "#c49cf0"],
  ["#eaf0a6", "#9fc9a4", "#cb98ee"],
  ["#eef0b4", "#aac8b2", "#cf95ea"],
  ["#efeebf", "#b4c4bf", "#d092e6"], // Manager
  ["#f0e9cc", "#bdbfca", "#cd90e4"],
  ["#f3e4d8", "#c2b8d2", "#c78ce2"],
  ["#f4dfe6", "#c4b0d8", "#be88e0"],
  ["#f2d9f0", "#c0a8dc", "#b083de"],
  ["#e9d2f6", "#b8a0de", "#a17cdb"],
  ["#dccbf8", "#ae98de", "#9474d6"], // CTO
];

export function setSky(rank: number) {
  const [glow, ground, corner] = SKIES[Math.min(rank, SKIES.length - 1)];
  const { style } = document.body;
  style.setProperty("--glow", glow);
  style.setProperty("--ground", ground);
  style.setProperty("--corner", corner);
}
