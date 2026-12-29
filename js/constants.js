/**
 * Global constants and spectral wavelength definitions for Nautilus Spectroscope.
 */
window.NAUTILUS = window.NAUTILUS || {};

NAUTILUS.CANVAS_WIDTH = 960;
NAUTILUS.CANVAS_HEIGHT = 520;

NAUTILUS.MAX_RAY_BOUNCES = 8;
NAUTILUS.MAX_RAY_DISTANCE = 1400;

NAUTILUS.WAVELENGTHS = {
  cyan: {
    id: "cyan",
    name: "CYAN",
    element: "HYDRO",
    nm: 480,
    color: "#2cf5ff",
    glow: "rgba(44, 245, 255, 0.55)",
    spectrumPos: 32,
    key: "1",
  },
  amber: {
    id: "amber",
    name: "AMBER",
    element: "PYRO",
    nm: 590,
    color: "#ffae2b",
    glow: "rgba(255, 174, 43, 0.55)",
    spectrumPos: 92,
    key: "2",
  },
  emerald: {
    id: "emerald",
    name: "EMERALD",
    element: "BIO",
    nm: 530,
    color: "#38f289",
    glow: "rgba(56, 242, 137, 0.55)",
    spectrumPos: 62,
    key: "3",
  },
  violet: {
    id: "violet",
    name: "VIOLET",
    element: "AETHER",
    nm: 410,
    color: "#b96bff",
    glow: "rgba(185, 107, 255, 0.55)",
    spectrumPos: 8,
    key: "4",
  },
};

NAUTILUS.ABSORPTION_PATTERNS = {
  tidal: {
    id: "tidal",
    label: "TIDAL",
    lines: [18, 42, 74],
  },
  abyssal: {
    id: "abyssal",
    label: "ABYSSAL",
    lines: [12, 54, 63, 88],
  },
  vent: {
    id: "vent",
    label: "VENT",
    lines: [28, 36, 78],
  },
  lattice: {
    id: "lattice",
    label: "LATTICE",
    lines: [8, 23, 39, 62, 80, 94],
  },
  eclipse: {
    id: "eclipse",
    label: "ECLIPSE",
    lines: [12, 18, 45, 72, 82, 89],
  },
};

NAUTILUS.GAME_STATES = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  GAME_COMPLETE: "GAME_COMPLETE",
};
