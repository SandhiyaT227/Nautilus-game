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
    title: "The Abyssal Trench",
    depth: "1,420 m",
    objective: "Open both elemental locks",
    completionCondition: "The Hydro and Pyro locks are open.",
    description:
      "Training dive: open the chamber link, aim through the prism, and match each elemental lock's absorption lines.",
    hint:
      "1. Click C2 once to open the link.\n2. Aim by moving the cursor to the prism. Drag Dispersion, then aim at the prism again.\n3. Match TIDAL lines (5) to Hydro and ABYSSAL lines (6) to Pyro. Hold until each lock opens.",
    nodeHint: "Aim at the prism to send light to both locks",
    initialWavelength: "cyan",
    initialPattern: "tidal",
    chambers: [
      { id: "c1", x: 24, y: 24, w: 432, h: 454, label: "CHAMBER I • TRENCH ENTRY", ballastLevel: 1 },
      { id: "c2", x: 468, y: 24, w: 468, h: 454, label: "CHAMBER II • BEACON GALLERY", ballastLevel: 0 },
    ],
    nautilus: {
      x: 140,
      y: 260,
      angle: 0,
      bounds: { minX: 72, maxX: 414, minY: 74, maxY: 432 },
    },
    obstacles: [],
    mirrors: [],
    prisms: [
      { x: 500, y: 260, radius: 26, angle: 0 },
    ],
    filters: [],
    locks: [
      { id: "lock_hydro", x: 620, y: 249, radius: 18, wavelength: "cyan", patternId: "tidal", label: "Hydro Lock" },
      { id: "lock_pyro", x: 620, y: 294, radius: 18, wavelength: "amber", patternId: "abyssal", label: "Pyro Lock" },
    ],
    lightPaths: [],
    vents: [
      { x: 235, y: 510, width: 46, height: 54, style: "mineral" },
      { x: 750, y: 508, width: 48, height: 58, style: "magma" },
    ],
    targets: [
      {
        id: "t_trench_1",
        x: 790,
        y: 229,
        radius: 23,
        wavelength: "cyan",
        patternId: "tidal",
        requiredLock: "lock_hydro",
        label: "Trench Beacon 1",
      },
      {
        id: "t_trench_2",
        x: 790,
        y: 356,
        radius: 23,
        wavelength: "amber",
        patternId: "abyssal",
        requiredLock: "lock_pyro",
        label: "Trench Beacon 2",
      },
    ],
  },
  {
    id: 2,
    sector: "Sector 02",
    title: "Trench of Refracted Echoes",
    depth: "2,860 m",
    objective: "Open all three elemental locks",
    completionCondition: "The Bio, Aether, and Hydro locks are open.",
    description:
      "Open links by matching neighboring ballast, then rotate the Dispersion Prism and mirrors to unlock all three locks.",
    hint: "F switches friction • Match lines 5–7 • Control prism spread • Match 530nm Bio",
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
