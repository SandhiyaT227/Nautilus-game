/**
 * Main Game Loop, Input Handling, Audio Synthesizer, and State Machine
 * for Nautilus Spectroscope.
 */
window.NAUTILUS = window.NAUTILUS || {};

(function (N) {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const levelTitleEl = document.getElementById("levelTitle");
  const levelValueEl = document.getElementById("levelValue");
  const depthValueEl = document.getElementById("depthValue");
  const objectiveLabelEl = document.getElementById("objectiveLabel");
  const objectiveValueEl = document.getElementById("objectiveValue");
  const missionObjectiveEl = document.getElementById("missionObjective");
  const missionDetailsEl = document.getElementById("missionDetails");
  const scoreValueEl = document.getElementById("scoreValue");
  const timeValueEl = document.getElementById("timeValue");
  const gameStatusEl = document.getElementById("gameStatus");
  const gameStatusTextEl = document.getElementById("gameStatusText");
  const frictionStatusEl = document.getElementById("frictionStatus");
  const frictionStatusTextEl = document.getElementById("frictionStatusText");
  const frictionButtonsEl = document.getElementById("frictionButtons");
  const wavelengthReadoutEl = document.getElementById("wavelengthReadout");
  const spectrumMarkerEl = document.getElementById("spectrumMarker");
  const dispersionSliderEl = document.getElementById("dispersionSlider");
  const dispersionValueEl = document.getElementById("dispersionValue");
  const patternButtonsEl = document.getElementById("patternButtons");
  const patternReadoutEl = document.getElementById("patternReadout");
  const hintTextEl = document.getElementById("hintText");
  const locksStripEl = document.getElementById("locksStrip");
  const ballastControlsEl = document.getElementById("ballastControls");
  const connectiveStatusEl = document.getElementById("connectiveStatus");
  const selectedNodeReadoutEl = document.getElementById("selectedNodeReadout");
  const waveButtons = Array.from(document.querySelectorAll(".wave-btn"));

  const menuOverlay = document.getElementById("menuOverlay");
  const levelOverlay = document.getElementById("levelOverlay");
  const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
  const levelCardsEl = document.getElementById("levelCards");
  const completeHeadingEl = document.getElementById("completeHeading");
  const completeSummaryEl = document.getElementById("completeSummary");

  const btnStartGame = document.getElementById("btnStartGame");
  const btnReset = document.getElementById("btnReset");
  const btnAudio = document.getElementById("btnAudio");
  const btnLevelSelect = document.getElementById("btnLevelSelect");
  const btnCloseLevels = document.getElementById("btnCloseLevels");
  const btnNextLevel = document.getElementById("btnNextLevel");
  const btnReplayLevel = document.getElementById("btnReplayLevel");

  // Lightweight Web Audio synth (zero external assets required)
  class SonarAudio {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume();
      }
    }

    playTone(freq, duration = 0.12, type = "sine", volume = 0.08) {
      if (!this.enabled) return;
      this.ensureContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    }

    playLockChime() {
      this.playTone(523.25, 0.18, "sine", 0.09);
      setTimeout(() => this.playTone(783.99, 0.25, "sine", 0.08), 80);
    }

    playLevelComplete() {
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.28, "triangle", 0.08), idx * 90);
      });
    }
  }

  const audio = new SonarAudio();

  const gameState = {
    mode: N.GAME_STATES.MENU,
    currentLevelIndex: 0,
    score: 0,
    elapsed: 0,
    levelElapsed: 0,
    dispersion: 0.65,
    patternId: "tidal",
    environment: "abyssal-trench",
    modeBeforeLevelSelect: N.GAME_STATES.MENU,
    nautilus: null,
    chambers: [],
    connectives: [],
    obstacles: [],
    mirrors: [],
    prisms: [],
    filters: [],
    locks: [],
    lockMap: {},
    lightPaths: [],
    vents: [],
    targets: [],
    particles: [],
    drifters: [],
    beamResult: null,
    keys: {},
    mousePos: { x: 480, y: 260 },
    activeOptical: null,
    selectedChamberId: null,
    currentChamberId: null,
    selectedTargetId: null,
    lastTime: performance.now(),
  };

  // Populate ambient particles & deep-sea drifters
  for (let i = 0; i < 64; i++) {
    gameState.particles.push(
      new N.Entities.AmbientParticle(N.CANVAS_WIDTH, N.CANVAS_HEIGHT)
    );
  }
  for (let i = 0; i < 3; i++) {
    gameState.drifters.push(
      new N.Entities.DeepSeaDrifter(N.CANVAS_WIDTH, N.CANVAS_HEIGHT)
    );
  }

  function setOverlay(activeOverlay) {
    [menuOverlay, levelOverlay, levelCompleteOverlay].forEach((ov) => {
      ov.classList.toggle("active", ov === activeOverlay);
    });
  }

  function setWavelength(waveId) {
    if (!N.WAVELENGTHS[waveId] || !gameState.nautilus) return;
    gameState.nautilus.wavelength = waveId;
    const wave = N.WAVELENGTHS[waveId];

    wavelengthReadoutEl.textContent = `${wave.nm} nm • ${wave.element}`;
    wavelengthReadoutEl.style.color = wave.color;
    spectrumMarkerEl.style.left = `${wave.spectrumPos}%`;

    waveButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.wave === waveId);
    });

    audio.playTone(320 + wave.spectrumPos * 3, 0.07, "sine", 0.04);
  }

  function getCurrentChamber() {
    if (!gameState.nautilus || gameState.chambers.length === 0) return null;
    let closest = gameState.chambers[0];
    let closestDistance = Infinity;

    for (const chamber of gameState.chambers) {
      const dx = Math.max(
        chamber.x - gameState.nautilus.x,
        0,
        gameState.nautilus.x - (chamber.x + chamber.w)
      );
      const dy = Math.max(
        chamber.y - gameState.nautilus.y,
        0,
        gameState.nautilus.y - (chamber.y + chamber.h)
      );
      const distance = Math.hypot(dx, dy);
      if (distance < closestDistance) {
        closest = chamber;
        closestDistance = distance;
      }
    }
    return closest;
  }

  function updateFrictionStatus() {
    const chamber = gameState.chambers.find(
      (item) => item.id === gameState.currentChamberId
    );
    const state = chamber ? chamber.frictionState : "high";
    frictionStatusEl.dataset.state = state;
    frictionStatusTextEl.textContent = `${chamber ? `${chamber.id.toUpperCase()} · ` : ""}${
      state === "high" ? "HIGH" : "ZERO"
    } FRICTION`;
  }

  function updateFrictionControls() {
    frictionButtonsEl.innerHTML = "";
    for (const chamber of gameState.chambers) {
      const isCurrent = chamber.id === gameState.currentChamberId;
      const frictionLabel =
        chamber.frictionState === "high" ? "HIGH FRICTION" : "ZERO FRICTION";
      const button = document.createElement("button");
      button.type = "button";
      button.className = `friction-btn${isCurrent ? " current" : ""}`;
      button.dataset.chamberId = chamber.id;
      button.dataset.state = chamber.frictionState;
      button.textContent = `${chamber.id.toUpperCase()} · ${
        chamber.frictionState === "high" ? "HIGH" : "ZERO"
      }`;
      button.setAttribute(
        "aria-label",
        `${chamber.label}: ${frictionLabel}${isCurrent ? ", current room" : ""}. Click to switch.`
      );
      button.setAttribute("aria-pressed", String(chamber.frictionState === "zero"));
      if (isCurrent) button.setAttribute("aria-current", "true");
      button.disabled = gameState.mode !== N.GAME_STATES.PLAYING;
      frictionButtonsEl.appendChild(button);
    }
  }

  function syncCurrentChamber() {
    const chamber = getCurrentChamber();
    if (!chamber || chamber.id === gameState.currentChamberId) return;
    gameState.currentChamberId = chamber.id;
    gameState.nautilus.setFrictionState(chamber.frictionState);
    updateFrictionStatus();
    updateFrictionControls();
  }

  function setChamberFriction(chamber, state) {
    if (!chamber || (state !== "high" && state !== "zero")) return;
    chamber.frictionState = state;
    if (chamber.id === gameState.currentChamberId && gameState.nautilus) {
      gameState.nautilus.setFrictionState(state);
    }
    updateFrictionStatus();
    updateFrictionControls();
    audio.playTone(state === "high" ? 360 : 620, 0.08, "triangle", 0.06);
  }

  function toggleCurrentRoomFriction() {
    const chamber = gameState.chambers.find(
      (item) => item.id === gameState.currentChamberId
    );
    if (!chamber) return;
    setChamberFriction(
      chamber,
      chamber.frictionState === "high" ? "zero" : "high"
    );
  }

  function updateAbsorptionPatternUI() {
    const pattern = N.ABSORPTION_PATTERNS[gameState.patternId];
    patternReadoutEl.textContent = pattern.label;
    for (const button of patternButtonsEl.querySelectorAll("[data-pattern-id]")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.patternId === gameState.patternId)
      );
      button.disabled = gameState.mode !== N.GAME_STATES.PLAYING;
    }
  }

  function setAbsorptionPattern(patternId) {
    const pattern = N.ABSORPTION_PATTERNS[patternId];
    if (!pattern) return;
    gameState.patternId = patternId;
    updateAbsorptionPatternUI();
    audio.playTone(300 + pattern.lines[0] * 3, 0.08, "sine", 0.05);
  }

  function buildAbsorptionPatternButtons() {
    patternButtonsEl.innerHTML = "";
    for (const pattern of Object.values(N.ABSORPTION_PATTERNS)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pattern-btn";
      button.dataset.patternId = pattern.id;
      button.setAttribute("aria-label", `${pattern.label} absorption line pattern`);
      button.title = `Select ${pattern.label} absorption lines (Key ${
        5 + Object.keys(N.ABSORPTION_PATTERNS).indexOf(pattern.id)
      })`;

      const preview = document.createElement("span");
      preview.className = "pattern-preview";
      preview.setAttribute("aria-hidden", "true");
      for (const position of pattern.lines) {
        const line = document.createElement("span");
        line.className = "absorption-line";
        line.style.left = `${position}%`;
        preview.appendChild(line);
      }

      const label = document.createElement("span");
      label.textContent = pattern.label;
      button.append(preview, label);
      button.addEventListener("click", () => setAbsorptionPattern(pattern.id));
      patternButtonsEl.appendChild(button);
    }
    updateAbsorptionPatternUI();
  }

  function updateMissionObjectives() {
    const level = N.LEVELS[gameState.currentLevelIndex];
    const steps = level.objectiveSteps || [];
    missionDetailsEl.innerHTML = "";
    missionDetailsEl.hidden = steps.length === 0;

    for (const step of steps) {
      let progress = 0;
      let total = 0;
      if (step.id === "links") {
        progress = gameState.connectives.filter((link) => link.open).length;
        total = gameState.connectives.length;
      } else if (step.id === "locks") {
        progress = gameState.locks.filter((lock) => lock.unlocked).length;
        total = gameState.locks.length;
      } else if (step.id === "targets") {
        progress = gameState.targets.filter((target) => target.locked).length;
        total = gameState.targets.length;
      }

      const item = document.createElement("li");
      item.className = "objective-step";
      item.dataset.complete = String(total > 0 && progress === total);
      item.textContent = `${step.label} ${progress}/${total}`;
      missionDetailsEl.appendChild(item);
    }
  }

  function updateConnectives() {
    for (const connective of gameState.connectives) {
      connective.open =
        connective.left.ballastLevel === connective.right.ballastLevel;
    }

    const openCount = gameState.connectives.filter((link) => link.open).length;
    connectiveStatusEl.textContent = `CHAMBER LINKS: ${openCount} / ${gameState.connectives.length} OPEN`;
    connectiveStatusEl.dataset.open = String(openCount === gameState.connectives.length);
    updateMissionObjectives();
  }

  function updateBallastControls() {
    const ballastNames = ["LOW", "MID", "HIGH"];
    ballastControlsEl.innerHTML = "";
    for (const chamber of gameState.chambers) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ballast-btn";
      button.dataset.chamberId = chamber.id;
      button.textContent = `${chamber.id.toUpperCase()} · ${ballastNames[chamber.ballastLevel]}`;
      button.title = `${chamber.label}: ballast ${ballastNames[chamber.ballastLevel]}. Click to increase.`;
      button.setAttribute("aria-label", button.title);
      button.setAttribute(
        "aria-pressed",
        String(chamber.id === gameState.selectedChamberId)
      );
      button.disabled = gameState.mode !== N.GAME_STATES.PLAYING;
      ballastControlsEl.appendChild(button);
    }

    updateConnectives();
  }

  function loadLevel(index) {
    const level = N.LEVELS[index];
    if (!level) return;

    gameState.currentLevelIndex = index;
    gameState.levelElapsed = 0;
    gameState.dispersion = 0.65;
    gameState.environment = level.environment || "abyssal-trench";
    dispersionSliderEl.value = "65";
    dispersionValueEl.textContent = "65%";
    const firstPrism = level.prisms && level.prisms[0];
    gameState.mousePos = firstPrism
      ? { x: firstPrism.x, y: firstPrism.y }
      : { x: 480, y: 260 };
    gameState.patternId = N.ABSORPTION_PATTERNS[level.initialPattern]
      ? level.initialPattern
      : "tidal";
    updateAbsorptionPatternUI();
    gameState.nautilus = new N.Entities.NautilusVessel(
      level.nautilus,
      level.initialWavelength
    );
    gameState.currentChamberId = null;
    gameState.chambers = (level.chambers || []).map((chamber) => ({
      ...chamber,
      ballastLevel: Number.isInteger(chamber.ballastLevel)
        ? chamber.ballastLevel
        : 1,
      frictionState: chamber.frictionState === "zero" ? "zero" : "high",
      ballastX: chamber.x + chamber.w / 2,
      ballastY: chamber.y + chamber.h - 34,
    }));
    const currentChamber = getCurrentChamber();
    if (currentChamber) {
      gameState.currentChamberId = currentChamber.id;
      gameState.nautilus.setFrictionState(currentChamber.frictionState);
    }
    gameState.connectives = gameState.chambers.slice(0, -1).map((left, index) => {
      const right = gameState.chambers[index + 1];
      return {
        id: `${left.id}-${right.id}`,
        left,
        right,
        x: (left.x + left.w + right.x) / 2,
        y1: Math.max(left.y, right.y) + 4,
        y2: Math.min(left.y + left.h, right.y + right.h) - 4,
        open: false,
      };
    });
    gameState.selectedChamberId = gameState.chambers[0]
      ? gameState.chambers[0].id
      : null;
    gameState.selectedTargetId = null;
    gameState.obstacles = level.obstacles.map((o) => ({ ...o }));
    gameState.mirrors = level.mirrors.map((m) => new N.Entities.Mirror(m));
    gameState.prisms = level.prisms.map((p) => new N.Entities.Prism(p));
    dispersionSliderEl.disabled = gameState.prisms.length === 0;
    dispersionSliderEl.title = dispersionSliderEl.disabled
      ? "Select a prism sector to control spectral light bands"
      : "Control the spread of spectral light bands";
    gameState.filters = level.filters.map((f) => new N.Entities.SpectralFilter(f));
    gameState.locks = (level.locks || []).map((l) => new N.Entities.ElementalLock(l));
    gameState.lockMap = {};
    for (const lk of gameState.locks) {
      gameState.lockMap[lk.id] = lk;
    }
    gameState.lightPaths = level.lightPaths || [];
    gameState.vents = (level.vents || []).map((v) => new N.Entities.HydrothermalVent(v));
    gameState.targets = level.targets.map((t) => new N.Entities.TargetNode(t));
    gameState.activeOptical = null;

    levelTitleEl.textContent = `${level.sector} — ${level.title}`;
    objectiveLabelEl.textContent =
      gameState.locks.length > 0 ? "LOCKS OPEN" : "BEACONS";
    missionObjectiveEl.textContent =
      level.objective ||
      (gameState.locks.length > 0
        ? "Open all elemental locks"
        : "Resonate all crystal beacons");
    levelValueEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(
      N.LEVELS.length
    ).padStart(2, "0")}`;
    depthValueEl.textContent = level.depth;
    hintTextEl.textContent = level.hint;
    selectedNodeReadoutEl.textContent =
      level.nodeHint || "Click a beacon to focus it";

    setWavelength(level.initialWavelength);
    updateHudStats();
    updateTimer();
    updateBallastControls();
    updateFrictionStatus();
    updateFrictionControls();
  }

  function updateHudStats() {
    const hasLocks = gameState.locks.length > 0;
    const objectiveCount = hasLocks
      ? gameState.locks.filter((lock) => lock.unlocked).length
      : gameState.targets.filter((target) => target.locked).length;
    const objectiveTotal = hasLocks
      ? gameState.locks.length
      : gameState.targets.length;
    objectiveValueEl.textContent = `${objectiveCount} / ${objectiveTotal}`;
    scoreValueEl.textContent = gameState.score.toLocaleString();

    if (locksStripEl) {
      locksStripEl.innerHTML = "";
      for (const lk of gameState.locks) {
        const wave = N.WAVELENGTHS[lk.wavelength];
        const pattern = N.ABSORPTION_PATTERNS[lk.patternId];
        const doorTarget = gameState.targets.find(
          (target) => target.requiredLock === lk.id
        );
        const pill = document.createElement("div");
        pill.className = `lock-pill${lk.unlocked ? " unlocked" : ""}`;
        pill.innerHTML = `
          <span class="swatch ${lk.wavelength}"></span>
          <span class="lock-copy">
            <span>${lk.label} (${wave.nm}nm)</span>
            <span class="lock-pattern">${pattern.label} (${pattern.lines.length} lines) → ${doorTarget ? doorTarget.label : "LIGHT PATH"}</span>
          </span>
          <strong style="color:${lk.unlocked ? wave.color : "#8aa4bf"}">${lk.unlocked ? "DOOR OPEN" : "DOOR SEALED"}</strong>
        `;
        locksStripEl.appendChild(pill);
      }
      if (gameState.locks.length === 0) {
        const note = document.createElement("div");
        note.className = "lock-pill";
        note.textContent = "Training sector: no elemental locks. Focus and resonate both beacons.";
        locksStripEl.appendChild(note);
      }
    }
    updateMissionObjectives();
  }

  function updateTimer() {
    const totalSeconds = Math.floor(gameState.levelElapsed);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
    if (timeValueEl.textContent !== display) {
      timeValueEl.textContent = display;
    }
  }

  function updateGameStatus() {
    const statusByMode = {
      [N.GAME_STATES.MENU]: ["READY", "ready"],
      [N.GAME_STATES.PLAYING]: ["IN DIVE", "playing"],
      [N.GAME_STATES.PAUSED]: ["PAUSED", "paused"],
      [N.GAME_STATES.LEVEL_COMPLETE]: ["SECTOR COMPLETE", "complete"],
      [N.GAME_STATES.GAME_COMPLETE]: ["EXPEDITION COMPLETE", "complete"],
    };
    const [label, state] = statusByMode[gameState.mode];
    gameStatusTextEl.textContent = label;
    gameStatusEl.dataset.state = state;
    updateBallastControls();
    updateAbsorptionPatternUI();
    updateFrictionControls();
  }

  function changeBallast(chamber, direction) {
    if (!chamber || gameState.mode !== N.GAME_STATES.PLAYING) return;
    chamber.ballastLevel =
      (chamber.ballastLevel + direction + 3) % 3;
    gameState.selectedChamberId = chamber.id;
    updateBallastControls();
    audio.playTone(260 + chamber.ballastLevel * 90, 0.09, "triangle", 0.06);
  }

  function focusTarget(target) {
    gameState.selectedTargetId = target.id;
    const pattern = N.ABSORPTION_PATTERNS[target.patternId];
    for (const item of gameState.targets) {
      item.selected = item.id === target.id;
    }
    gameState.mousePos = { x: target.x, y: target.y };
    selectedNodeReadoutEl.textContent = `${target.locked ? "LOCKED" : "FOCUS"}: ${
      target.label
    } · ${N.WAVELENGTHS[target.wavelength].nm}nm · ${pattern.label}${
      target.shielded ? " · DOOR SEALED" : ""
    }`;
    audio.playTone(360 + N.WAVELENGTHS[target.wavelength].spectrumPos * 2, 0.08);
  }

  function buildLevelSelectCards() {
    levelCardsEl.innerHTML = "";
    N.LEVELS.forEach((lvl, idx) => {
      const card = document.createElement("button");
      card.className = "level-card";
      card.innerHTML = `
        <h3>${lvl.sector}: ${lvl.title}</h3>
        <p>${lvl.description}</p>
        <span class="level-badge">Depth ${lvl.depth} • ${lvl.targets.length} Nodes</span>
      `;
      card.addEventListener("click", () => {
        loadLevel(idx);
        gameState.mode = N.GAME_STATES.PLAYING;
        updateGameStatus();
        setOverlay(null);
      });
      levelCardsEl.appendChild(card);
    });
  }

  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(
      rect.width / N.CANVAS_WIDTH,
      rect.height / N.CANVAS_HEIGHT
    );
    const renderedWidth = N.CANVAS_WIDTH * scale;
    const renderedHeight = N.CANVAS_HEIGHT * scale;
    const offsetX = (rect.width - renderedWidth) / 2;
    const offsetY = (rect.height - renderedHeight) / 2;
    return {
      x: (evt.clientX - rect.left - offsetX) / scale,
      y: (evt.clientY - rect.top - offsetY) / scale,
    };
  }

  ballastControlsEl.addEventListener("click", (evt) => {
    const button = evt.target.closest("[data-chamber-id]");
    if (!button) return;
    const chamber = gameState.chambers.find(
      (item) => item.id === button.dataset.chamberId
    );
    changeBallast(chamber, 1);
  });

  // Mouse & Mirror Interaction
  canvas.addEventListener("mousemove", (evt) => {
    const pos = getCanvasCoords(evt);
    gameState.mousePos = pos;

    if (gameState.activeOptical) {
      gameState.activeOptical.angle = Math.atan2(
        pos.y - gameState.activeOptical.y,
        pos.x - gameState.activeOptical.x
      );
      return;
    }

    let anyHover = false;
    let anyOpticalHover = false;
    for (const target of gameState.targets) {
      target.hovered =
        Math.hypot(pos.x - target.x, pos.y - target.y) <= target.radius + 12;
      if (target.hovered) anyHover = true;
    }
    for (const chamber of gameState.chambers) {
      chamber.ballastHovered =
        Math.hypot(pos.x - chamber.ballastX, pos.y - chamber.ballastY) <= 24;
      if (chamber.ballastHovered) anyHover = true;
    }
    for (const item of [...gameState.mirrors, ...gameState.prisms]) {
      item.hovered = item.containsPoint(pos.x, pos.y);
      if (item.hovered) anyOpticalHover = true;
    }
    canvas.style.cursor = anyOpticalHover
      ? "grab"
      : anyHover
        ? "pointer"
        : "crosshair";
  });

  canvas.addEventListener("mousedown", (evt) => {
    if (gameState.mode !== N.GAME_STATES.PLAYING) return;
    const pos = getCanvasCoords(evt);

    const target = gameState.targets.find(
      (item) => Math.hypot(pos.x - item.x, pos.y - item.y) <= item.radius + 12
    );
    if (target) {
      focusTarget(target);
      return;
    }

    const chamber = gameState.chambers.find(
      (item) => Math.hypot(pos.x - item.ballastX, pos.y - item.ballastY) <= 24
    );
    if (chamber) {
      changeBallast(chamber, 1);
      return;
    }

    for (const item of [...gameState.mirrors, ...gameState.prisms]) {
      if (item.containsPoint(pos.x, pos.y)) {
        gameState.activeOptical = item;
        item.dragging = true;
        canvas.style.cursor = "grabbing";
        item.angle += 0.18;
        audio.playTone(480, 0.05, "triangle", 0.04);
        return;
      }
    }
  });

  window.addEventListener("mouseup", () => {
    if (gameState.activeOptical) {
      gameState.activeOptical.dragging = false;
      gameState.activeOptical = null;
      canvas.style.cursor = "crosshair";
    }
  });

  // Keyboard Controls
  window.addEventListener("keydown", (evt) => {
    gameState.keys[evt.code] = true;

    if (gameState.mode !== N.GAME_STATES.PLAYING) return;

    if (
      evt.repeat &&
      (evt.code === "KeyQ" || evt.code === "KeyE" || evt.code === "KeyF")
    ) {
      return;
    }
    if (evt.key === "1") setWavelength("cyan");
    if (evt.key === "2") setWavelength("amber");
    if (evt.key === "3") setWavelength("emerald");
    if (evt.key === "4") setWavelength("violet");
    if (evt.code === "KeyF") toggleCurrentRoomFriction();
    const patternIndex = Number(evt.key) - 5;
    const patternIds = Object.keys(N.ABSORPTION_PATTERNS);
    if (patternIds[patternIndex]) setAbsorptionPattern(patternIds[patternIndex]);
    if (evt.code === "KeyQ" || evt.code === "KeyE") {
      const chamber = gameState.chambers.find(
        (item) => item.id === gameState.selectedChamberId
      );
      changeBallast(chamber, evt.code === "KeyQ" ? -1 : 1);
    }
    if (evt.code === "KeyR") loadLevel(gameState.currentLevelIndex);
  });

  window.addEventListener("keyup", (evt) => {
    gameState.keys[evt.code] = false;
  });

  // Dock & HUD Button Listeners
  waveButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (gameState.mode === N.GAME_STATES.PLAYING) {
        setWavelength(btn.dataset.wave);
      }
    });
  });

  dispersionSliderEl.addEventListener("input", () => {
    const value = Number(dispersionSliderEl.value);
    gameState.dispersion = value / 100;
    dispersionValueEl.textContent = `${value}%`;
  });

  frictionButtonsEl.addEventListener("click", (evt) => {
    const button = evt.target.closest("[data-chamber-id]");
    if (!button) return;
    const chamber = gameState.chambers.find(
      (item) => item.id === button.dataset.chamberId
    );
    if (!chamber) return;
    setChamberFriction(
      chamber,
      chamber.frictionState === "high" ? "zero" : "high"
    );
  });

  btnStartGame.addEventListener("click", () => {
    loadLevel(0);
    gameState.mode = N.GAME_STATES.PLAYING;
    updateGameStatus();
    setOverlay(null);
    audio.playTone(440, 0.14, "sine", 0.06);
  });

  btnReset.addEventListener("click", () => {
    loadLevel(gameState.currentLevelIndex);
    gameState.mode = N.GAME_STATES.PLAYING;
    updateGameStatus();
    setOverlay(null);
  });

  btnAudio.addEventListener("click", () => {
    audio.enabled = !audio.enabled;
    btnAudio.textContent = audio.enabled ? "🔊 Audio" : "🔇 Muted";
  });

  btnLevelSelect.addEventListener("click", () => {
    if (gameState.mode === N.GAME_STATES.PAUSED) return;
    buildLevelSelectCards();
    gameState.modeBeforeLevelSelect = gameState.mode;
    gameState.mode = N.GAME_STATES.PAUSED;
    updateGameStatus();
    setOverlay(levelOverlay);
  });

  btnCloseLevels.addEventListener("click", () => {
    gameState.mode = gameState.modeBeforeLevelSelect;
    updateGameStatus();
    const overlayByMode = {
      [N.GAME_STATES.MENU]: menuOverlay,
      [N.GAME_STATES.LEVEL_COMPLETE]: levelCompleteOverlay,
      [N.GAME_STATES.GAME_COMPLETE]: levelCompleteOverlay,
    };
    setOverlay(overlayByMode[gameState.mode] || null);
  });

  btnNextLevel.addEventListener("click", () => {
    const nextIdx = gameState.currentLevelIndex + 1;
    if (nextIdx < N.LEVELS.length) {
      loadLevel(nextIdx);
      gameState.mode = N.GAME_STATES.PLAYING;
      updateGameStatus();
      setOverlay(null);
    } else {
      loadLevel(0);
      gameState.score = 0;
      gameState.mode = N.GAME_STATES.PLAYING;
      updateHudStats();
      updateGameStatus();
      setOverlay(null);
    }
  });

  btnReplayLevel.addEventListener("click", () => {
    loadLevel(gameState.currentLevelIndex);
    gameState.mode = N.GAME_STATES.PLAYING;
    updateGameStatus();
    setOverlay(null);
  });

  function handleLevelComplete() {
    audio.playLevelComplete();
    const isFinal = gameState.currentLevelIndex >= N.LEVELS.length - 1;
    const lvl = N.LEVELS[gameState.currentLevelIndex];
    if (isFinal) {
      gameState.mode = N.GAME_STATES.GAME_COMPLETE;
      completeHeadingEl.textContent = "EXPEDITION VICTORY!";
      completeSummaryEl.textContent = `${lvl.completionCondition || "All locks in this sector are open."} Expedition complete. Final Score: ${gameState.score}.`;
      btnNextLevel.textContent = "Play Again from Sector 01";
    } else {
      gameState.mode = N.GAME_STATES.LEVEL_COMPLETE;
      completeHeadingEl.textContent = `${lvl.sector.toUpperCase()} VICTORY!`;
      completeSummaryEl.textContent = `${
        lvl.completionCondition || "All elemental locks are open."
      } Ready to descend to Sector 02.`;
      btnNextLevel.textContent = "Descend to Sector 02";
    }
    updateGameStatus();
    setOverlay(levelCompleteOverlay);
  }

  function update(dt) {
    gameState.elapsed += dt;

    for (const p of gameState.particles) {
      p.update(dt);
    }
    for (const d of gameState.drifters) {
      d.update(dt);
    }
    for (const v of gameState.vents) {
      v.update(dt);
    }

    if (gameState.mode !== N.GAME_STATES.PLAYING) return;
    gameState.levelElapsed += dt;
    updateTimer();

    gameState.nautilus.update(
      dt,
      gameState.keys,
      gameState.mousePos,
      gameState.obstacles,
      gameState.connectives
    );
    syncCurrentChamber();

    const origin = gameState.nautilus.getEmitterOrigin();
    gameState.beamResult = N.Raycaster.traceBeam(
      origin,
      gameState.nautilus.turretAngle,
      gameState.nautilus.wavelength,
      gameState
    );

    let anyLockOpened = false;
    for (const lock of gameState.locks) {
      if (lock.update(dt)) {
        anyLockOpened = true;
        gameState.score += 150;
      }
    }

    let anyJustLocked = false;
    for (const target of gameState.targets) {
      if (target.update(dt, gameState.lockMap)) {
        anyJustLocked = true;
        gameState.score += 250;
      }
    }

    if (anyLockOpened || anyJustLocked) {
      audio.playLockChime();
      updateHudStats();
    }

    const level = N.LEVELS[gameState.currentLevelIndex];
    const locksComplete =
      gameState.locks.length > 0
        ? gameState.locks.every((lock) => lock.unlocked)
        : gameState.targets.length > 0 &&
          gameState.targets.every((target) => target.locked);
    const targetsComplete = (level.completionTargetIds || []).every((id) =>
      gameState.targets.some((target) => target.id === id && target.locked)
    );
    const objectivesComplete = locksComplete && targetsComplete;
    if (objectivesComplete) {
      gameState.score += 500;
      updateHudStats();
      handleLevelComplete();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - gameState.lastTime) / 1000);
    gameState.lastTime = now;

    update(dt);
    N.Renderer.renderScene(ctx, gameState, gameState.elapsed);
    requestAnimationFrame(loop);
  }

  // Initialize first level behind the menu overlay so the canvas is alive on load
  buildAbsorptionPatternButtons();
  loadLevel(0);
  updateGameStatus();
  requestAnimationFrame(loop);
})(window.NAUTILUS);
