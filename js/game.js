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
  const nodesValueEl = document.getElementById("nodesValue");
  const scoreValueEl = document.getElementById("scoreValue");
  const timeValueEl = document.getElementById("timeValue");
  const gameStatusEl = document.getElementById("gameStatus");
  const gameStatusTextEl = document.getElementById("gameStatusText");
  const wavelengthReadoutEl = document.getElementById("wavelengthReadout");
  const spectrumMarkerEl = document.getElementById("spectrumMarker");
  const hintTextEl = document.getElementById("hintText");
  const locksStripEl = document.getElementById("locksStrip");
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
    modeBeforeLevelSelect: N.GAME_STATES.MENU,
    nautilus: null,
    chambers: [],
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

  function loadLevel(index) {
    const level = N.LEVELS[index];
    if (!level) return;

    gameState.currentLevelIndex = index;
    gameState.levelElapsed = 0;
    gameState.nautilus = new N.Entities.NautilusVessel(
      level.nautilus,
      level.initialWavelength
    );
    gameState.chambers = level.chambers || [];
    gameState.obstacles = level.obstacles.map((o) => ({ ...o }));
    gameState.mirrors = level.mirrors.map((m) => new N.Entities.Mirror(m));
    gameState.prisms = level.prisms.map((p) => new N.Entities.Prism(p));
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
    levelValueEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(
      N.LEVELS.length
    ).padStart(2, "0")}`;
    depthValueEl.textContent = level.depth;
    hintTextEl.textContent = level.hint;

    setWavelength(level.initialWavelength);
    updateHudStats();
    updateTimer();
  }

  function updateHudStats() {
    const lockedCount = gameState.targets.filter((t) => t.locked).length;
    nodesValueEl.textContent = `${lockedCount} / ${gameState.targets.length}`;
    scoreValueEl.textContent = gameState.score.toLocaleString();

    if (locksStripEl) {
      locksStripEl.innerHTML = "";
      for (const lk of gameState.locks) {
        const wave = N.WAVELENGTHS[lk.wavelength];
        const pill = document.createElement("div");
        pill.className = `lock-pill${lk.unlocked ? " unlocked" : ""}`;
        pill.innerHTML = `
          <span class="swatch ${lk.wavelength}"></span>
          <span>${lk.label} (${wave.nm}nm)</span>
          <strong style="color:${lk.unlocked ? wave.color : "#8aa4bf"}">${lk.unlocked ? "OPEN" : "LOCKED"}</strong>
        `;
        locksStripEl.appendChild(pill);
      }
    }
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
    const scaleX = N.CANVAS_WIDTH / rect.width;
    const scaleY = N.CANVAS_HEIGHT / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY,
    };
  }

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
    for (const item of [...gameState.mirrors, ...gameState.prisms]) {
      item.hovered = item.containsPoint(pos.x, pos.y);
      if (item.hovered) anyHover = true;
    }
    canvas.style.cursor = anyHover ? "grab" : "crosshair";
  });

  canvas.addEventListener("mousedown", (evt) => {
    if (gameState.mode !== N.GAME_STATES.PLAYING) return;
    const pos = getCanvasCoords(evt);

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

    if (evt.key === "1") setWavelength("cyan");
    if (evt.key === "2") setWavelength("amber");
    if (evt.key === "3") setWavelength("emerald");
    if (evt.key === "4") setWavelength("violet");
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
    if (isFinal) {
      gameState.mode = N.GAME_STATES.GAME_COMPLETE;
      completeHeadingEl.textContent = "ALL EXPEDITION SECTORS CALIBRATED";
      completeSummaryEl.textContent = `You have harmonized every abyssal spectroscope beacon across both sectors! Final Score: ${gameState.score}.`;
      btnNextLevel.textContent = "Play Again from Sector 01";
    } else {
      gameState.mode = N.GAME_STATES.LEVEL_COMPLETE;
      const lvl = N.LEVELS[gameState.currentLevelIndex];
      completeHeadingEl.textContent = `${lvl.sector.toUpperCase()} RESONANCE ACHIEVED`;
      completeSummaryEl.textContent = `All crystal beacons in "${lvl.title}" are locked. Ready to descend to Sector 02.`;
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
      gameState.obstacles
    );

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

    if (
      gameState.targets.length > 0 &&
      gameState.targets.every((t) => t.locked)
    ) {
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
  loadLevel(0);
  updateGameStatus();
  requestAnimationFrame(loop);
})(window.NAUTILUS);
