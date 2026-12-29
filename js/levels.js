/**
 * Playable level definitions for Nautilus Spectroscope.
 * Each level defines Spectroscope Chambers, Nautilus spawn, obstacles,
 * optical elements (mirrors, prisms, filters), elemental locks, light paths,
 * and spectral target nodes.
 */
window.NAUTILUS = window.NAUTILUS || {};

NAUTILUS.LEVELS = [
  {
    id: 1,
    sector: "Sector 01",
    title: "The Abyssal Prism",
    depth: "1,420 m",
    description:
      "Match neighboring chamber ballast levels to open links, then power the Hydro (480nm) and Pyro (590nm) locks.",
    hint: "Match target lines with Keys 5–7 • Q/E ballast • W/A/S/D steer • Keys 1–2 Hydro/Pyro",
    initialWavelength: "cyan",
    initialPattern: "tidal",
    chambers: [
      { id: "c1", x: 24, y: 24, w: 268, h: 454, label: "CHAMBER I • EMITTER BAY", ballastLevel: 0 },
      { id: "c2", x: 304, y: 24, w: 336, h: 454, label: "CHAMBER II • RELAY CHAMBER", ballastLevel: 1 },
      { id: "c3", x: 652, y: 24, w: 284, h: 454, label: "CHAMBER III • RESONANCE VAULT", ballastLevel: 2 },
    ],
    nautilus: {
      x: 135,
      y: 260,
      angle: 0,
      bounds: { minX: 72, maxX: 256, minY: 74, maxY: 432 },
    },
    obstacles: [
      { x: 470, y: 255, radius: 56, label: "Basalt Spire" },
      { x: 365, y: 400, radius: 40, label: "Coral Ridge" },
      { x: 650, y: 245, radius: 38, label: "Bulkhead Pillar" },
    ],
    mirrors: [
      { x: 470, y: 105, length: 82, angle: 0.36 },
      { x: 770, y: 365, length: 82, angle: -0.72 },
    ],
    prisms: [],
    filters: [],
    locks: [
      { id: "lock_hydro", x: 375, y: 120, radius: 18, wavelength: "cyan", patternId: "tidal", label: "Hydro Lock" },
      { id: "lock_pyro", x: 565, y: 390, radius: 18, wavelength: "amber", patternId: "abyssal", label: "Pyro Lock" },
    ],
    lightPaths: [
      { fromLock: "lock_hydro", toTarget: "t_cyan", points: [[375, 120], [585, 120], [805, 125]] },
      { fromLock: "lock_pyro", toTarget: "t_amber", points: [[565, 390], [650, 390], [725, 415]] },
    ],
    vents: [
      { x: 185, y: 508, width: 42, height: 52, style: "mineral" },
      { x: 430, y: 512, width: 52, height: 62, style: "magma" },
      { x: 690, y: 506, width: 38, height: 46, style: "mineral" },
      { x: 865, y: 510, width: 46, height: 56, style: "magma" },
    ],
    targets: [
      {
        id: "t_cyan",
        x: 805,
        y: 125,
        radius: 23,
        wavelength: "cyan",
        patternId: "tidal",
        requiredLock: "lock_hydro",
        label: "Hydro Beacon",
      },
      {
        id: "t_amber",
        x: 725,
        y: 415,
        radius: 23,
        wavelength: "amber",
        patternId: "abyssal",
        requiredLock: "lock_pyro",
        label: "Pyro Beacon",
      },
    ],
  },
  {
    id: 2,
    sector: "Sector 02",
    title: "Trench of Refracted Echoes",
    depth: "2,860 m",
    description:
      "Open links by matching neighboring ballast, then rotate the Dispersion Prism and mirrors to unlock all three locks.",
    hint: "Match target lines with Keys 5–7 • Control prism spread • Match 530nm Bio Filter",
    initialWavelength: "emerald",
    initialPattern: "vent",
    chambers: [
      { id: "c1", x: 24, y: 24, w: 256, h: 454, label: "CHAMBER I • EMITTER BAY", ballastLevel: 2 },
      { id: "c2", x: 292, y: 24, w: 348, h: 454, label: "CHAMBER II • PRISM CHAMBER", ballastLevel: 0 },
      { id: "c3", x: 652, y: 24, w: 284, h: 454, label: "CHAMBER III • ABYSSAL VAULT", ballastLevel: 1 },
    ],
    nautilus: {
      x: 125,
      y: 260,
      angle: 0,
      bounds: { minX: 72, maxX: 245, minY: 74, maxY: 432 },
    },
    obstacles: [
      { x: 390, y: 145, radius: 46, label: "Trench Wall" },
      { x: 390, y: 380, radius: 46, label: "Trench Wall" },
      { x: 645, y: 260, radius: 42, label: "Abyssal Monolith" },
    ],
    mirrors: [
      { x: 555, y: 95, length: 80, angle: 0.32 },
      { x: 785, y: 405, length: 80, angle: -0.78 },
    ],
    prisms: [
      { x: 470, y: 260, radius: 28, angle: 0 },
    ],
    filters: [
      { x: 645, y: 135, length: 88, angle: Math.PI / 2, wavelength: "emerald" },
    ],
    locks: [
      { id: "lock_bio", x: 555, y: 165, radius: 17, wavelength: "emerald", patternId: "vent", label: "Bio Lock" },
      { id: "lock_aether", x: 515, y: 410, radius: 17, wavelength: "violet", patternId: "abyssal", label: "Aether Lock" },
      { id: "lock_hydro2", x: 735, y: 260, radius: 17, wavelength: "cyan", patternId: "tidal", label: "Hydro Lock" },
    ],
    lightPaths: [
      { fromLock: "lock_bio", toTarget: "t_bio", points: [[555, 165], [645, 135], [835, 135]] },
      { fromLock: "lock_aether", toTarget: "t_aether", points: [[515, 410], [650, 410], [720, 415]] },
      { fromLock: "lock_hydro2", toTarget: "t_hydro2", points: [[735, 260], [845, 265]] },
    ],
    vents: [
      { x: 150, y: 510, width: 48, height: 58, style: "magma" },
      { x: 345, y: 514, width: 36, height: 44, style: "mineral" },
      { x: 615, y: 510, width: 54, height: 64, style: "magma" },
      { x: 845, y: 508, width: 44, height: 52, style: "mineral" },
    ],
    targets: [
      {
        id: "t_bio",
        x: 835,
        y: 135,
        radius: 22,
        wavelength: "emerald",
        patternId: "vent",
        requiredLock: "lock_bio",
        label: "Bio Gate Node",
      },
      {
        id: "t_aether",
        x: 720,
        y: 415,
        radius: 22,
        wavelength: "violet",
        patternId: "abyssal",
        requiredLock: "lock_aether",
        label: "Aether Trench Node",
      },
      {
        id: "t_hydro2",
        x: 845,
        y: 265,
        radius: 22,
        wavelength: "cyan",
        patternId: "tidal",
        requiredLock: "lock_hydro2",
        label: "Hydro Core Node",
      },
    ],
  },
];
