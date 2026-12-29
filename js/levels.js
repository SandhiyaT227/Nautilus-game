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
      { id: "c1", x: 24, y: 24, w: 432, h: 454, label: "CHAMBER I • TRENCH ENTRY", ballastLevel: 1, frictionState: "high" },
      { id: "c2", x: 468, y: 24, w: 468, h: 454, label: "CHAMBER II • BEACON GALLERY", ballastLevel: 0, frictionState: "zero" },
    ],
    nautilus: {
      x: 140,
      y: 260,
      angle: 0,
      bounds: { minX: 72, maxX: 888, minY: 74, maxY: 432 },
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
    title: "The Cinderfall Caldera",
    depth: "2,860 m",
    environment: "hydrothermal-cavern",
    objective: "Open all three locks, then solve the final beacon puzzles",
    completionCondition:
      "The Bio, Aether, and Hydro locks are open, and all three final beacons are resonating.",
    objectiveSteps: [
      { id: "links", label: "Open both chamber links" },
      { id: "locks", label: "Match all elemental locks" },
      { id: "targets", label: "Resonate all final beacons" },
    ],
    completionTargetIds: ["t_bio", "t_aether", "t_hydro2"],
    description:
      "Equalize two chamber links, route violet light off the mirror, and pass emerald through its filter to open three locks.",
    hint:
      "C2 HIGH ×2, then C3 HIGH. Match each lock's wavelength + pattern; after it opens, repeat that match on its final beacon.",
    initialWavelength: "emerald",
    initialPattern: "vent",
    chambers: [
      { id: "c1", x: 24, y: 24, w: 256, h: 454, label: "CHAMBER I • GEYSER APPROACH", ballastLevel: 2, frictionState: "high" },
      { id: "c2", x: 292, y: 24, w: 348, h: 454, label: "CHAMBER II • PRISM FOUNDRY", ballastLevel: 0, frictionState: "zero" },
      { id: "c3", x: 652, y: 24, w: 284, h: 454, label: "CHAMBER III • OBSIDIAN VAULT", ballastLevel: 1, frictionState: "high" },
    ],
    nautilus: {
      x: 125,
      y: 260,
      angle: 0,
      bounds: { minX: 72, maxX: 888, minY: 74, maxY: 432 },
    },
    obstacles: [
      { x: 380, y: 145, radius: 34, label: "Basalt Vent Stack" },
      { x: 380, y: 380, radius: 34, label: "Obsidian Pillar" },
      { x: 820, y: 260, radius: 28, label: "Magma Column" },
      { x: 820, y: 400, radius: 30, label: "Fissure Spire" },
    ],
    mirrors: [
      { x: 565, y: 221, length: 76, angle: -0.425 },
    ],
    prisms: [
      { x: 430, y: 260, radius: 28, angle: 0 },
    ],
    filters: [
      { x: 760, y: 295, length: 24, angle: Math.PI / 2, wavelength: "emerald" },
    ],
    locks: [
      { id: "lock_bio", x: 700, y: 288, radius: 17, wavelength: "emerald", patternId: "lattice", label: "Bio Lock" },
      { id: "lock_aether", x: 740, y: 126, radius: 17, wavelength: "violet", patternId: "eclipse", label: "Aether Lock" },
      { id: "lock_hydro2", x: 700, y: 238, radius: 17, wavelength: "cyan", patternId: "tidal", label: "Hydro Lock" },
    ],
    lightPaths: [
      { fromLock: "lock_bio", toTarget: "t_bio", points: [[700, 288], [760, 295], [850, 306]] },
      { fromLock: "lock_aether", toTarget: "t_aether", points: [[740, 126], [790, 99], [850, 65]] },
      { fromLock: "lock_hydro2", toTarget: "t_hydro2", points: [[700, 238], [775, 229], [850, 220]] },
    ],
    vents: [
      { x: 150, y: 510, width: 50, height: 60, style: "magma" },
      { x: 345, y: 514, width: 38, height: 46, style: "mineral" },
      { x: 615, y: 510, width: 58, height: 68, style: "magma" },
      { x: 845, y: 508, width: 50, height: 58, style: "magma" },
    ],
    targets: [
      {
        id: "t_bio",
        x: 850,
        y: 306,
        radius: 22,
        wavelength: "emerald",
        patternId: "lattice",
        requiredLock: "lock_bio",
        label: "Bio Furnace Gate",
      },
      {
        id: "t_aether",
        x: 850,
        y: 65,
        radius: 22,
        wavelength: "violet",
        patternId: "eclipse",
        requiredLock: "lock_aether",
        label: "Aether Cathedral Seal",
      },
      {
        id: "t_hydro2",
        x: 850,
        y: 220,
        radius: 22,
        wavelength: "cyan",
        patternId: "tidal",
        requiredLock: "lock_hydro2",
        label: "Hydrothermal Core",
      },
    ],
  },
];
