/**
 * Playable level definitions for Nautilus Spectroscope.
 * Each level defines the Nautilus spawn, obstacles, optical elements (mirrors, prisms, filters),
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
      "Tune your spectroscope between Cyan (480nm) and Amber (590nm) and angle the brass mirrors to resonate both crystal beacons.",
    hint: "Tip: Aim with the mouse, press 1 or 2 to switch wavelengths, and click or drag brass mirrors to rotate them.",
    initialWavelength: "cyan",
    nautilus: {
      x: 140,
      y: 290,
      angle: 0,
      bounds: { minX: 70, maxX: 310, minY: 75, maxY: 485 },
    },
    obstacles: [
      { x: 465, y: 270, radius: 62, label: "Basalt Spire" },
      { x: 350, y: 445, radius: 48, label: "Coral Ridge" },
      { x: 650, y: 255, radius: 44, label: "Hydrothermal Rock" },
    ],
    mirrors: [
      { x: 465, y: 110, length: 84, angle: 0.42 },
      { x: 775, y: 390, length: 84, angle: -0.68 },
    ],
    prisms: [],
    filters: [],
    vents: [
      { x: 185, y: 548, width: 42, height: 54, style: "mineral" },
      { x: 430, y: 552, width: 52, height: 66, style: "magma" },
      { x: 690, y: 546, width: 38, height: 48, style: "mineral" },
      { x: 865, y: 550, width: 46, height: 60, style: "magma" },
    ],
    targets: [
      {
        x: 785,
        y: 130,
        radius: 24,
        wavelength: "cyan",
        label: "Cyan Beacon",
      },
      {
        x: 545,
        y: 445,
        radius: 24,
        wavelength: "amber",
        label: "Amber Beacon",
      },
    ],
  },
  {
    id: 2,
    sector: "Sector 02",
    title: "Trench of Refracted Echoes",
    depth: "2,860 m",
    description:
      "Use the Dispersion Prism to split your beam and route Emerald (530nm), Violet (410nm), and Cyan (480nm) light past the chromatic gate.",
    hint: "Tip: Fire into the triangular Dispersion Prism to split the beam, and match the Emerald Filter to pass through the gate.",
    initialWavelength: "emerald",
    nautilus: {
      x: 125,
      y: 280,
      angle: 0,
      bounds: { minX: 70, maxX: 280, minY: 75, maxY: 485 },
    },
    obstacles: [
      { x: 395, y: 145, radius: 52, label: "Trench Wall" },
      { x: 395, y: 415, radius: 52, label: "Trench Wall" },
      { x: 645, y: 280, radius: 48, label: "Abyssal Monolith" },
    ],
    mirrors: [
      { x: 560, y: 105, length: 82, angle: 0.35 },
      { x: 785, y: 435, length: 82, angle: -0.75 },
    ],
    prisms: [
      { x: 465, y: 280, radius: 30, angle: 0 },
    ],
    filters: [
      { x: 645, y: 145, length: 92, angle: Math.PI / 2, wavelength: "emerald" },
    ],
    vents: [
      { x: 150, y: 550, width: 48, height: 64, style: "magma" },
      { x: 345, y: 554, width: 36, height: 46, style: "mineral" },
      { x: 615, y: 550, width: 54, height: 72, style: "magma" },
      { x: 845, y: 548, width: 44, height: 56, style: "mineral" },
    ],
    targets: [
      {
        x: 825,
        y: 145,
        radius: 23,
        wavelength: "emerald",
        label: "Emerald Gate Node",
      },
      {
        x: 530,
        y: 455,
        radius: 23,
        wavelength: "violet",
        label: "Violet Trench Node",
      },
      {
        x: 830,
        y: 295,
        radius: 23,
        wavelength: "cyan",
        label: "Cyan Core Node",
      },
    ],
  },
];
