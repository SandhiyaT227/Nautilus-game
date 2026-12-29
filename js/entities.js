/**
 * Game entity classes for Nautilus Spectroscope.
 */
window.NAUTILUS = window.NAUTILUS || {};

(function (N) {
  class NautilusVessel {
    constructor(config, initialWavelength) {
      this.x = config.x;
      this.y = config.y;
      this.vx = 0;
      this.vy = 0;
      this.angle = config.angle || 0;
      this.turretAngle = 0;
      this.wavelength = initialWavelength || "cyan";
      this.bounds = config.bounds || { minX: 60, maxX: 900, minY: 60, maxY: 500 };
      this.radius = 28;
      this.speed = 210;
      this.accel = 1150;
      this.drag = 7.5;
      this.frictionState = "high";
      this.targetPos = null;
      this.bobPhase = 0;
    }

    setFrictionState(state) {
      if (state !== "high" && state !== "zero") return;
      this.frictionState = state;
      this.drag = state === "high" ? 7.5 : 0;
    }

    setWaypoint(x, y) {
      this.targetPos = {
        x: Math.max(this.bounds.minX, Math.min(this.bounds.maxX, x)),
        y: Math.max(this.bounds.minY, Math.min(this.bounds.maxY, y)),
      };
    }

    isBlockedAt(nx, ny, obstacles, connectives, axis) {
      for (const obs of obstacles) {
        if (Math.hypot(nx - obs.x, ny - obs.y) < this.radius + obs.radius + 4) {
          return true;
        }
      }

      if (axis === "x") {
        for (const connective of connectives || []) {
          const doorCenterY = (connective.y1 + connective.y2) / 2;
          const openingHalfHeight = 48 - this.radius;
          const canPass =
            connective.open &&
            Math.abs(ny - doorCenterY) <= openingHalfHeight;
          if (
            Math.abs(nx - connective.x) < this.radius + 4 &&
            !canPass
          ) {
            return true;
          }
        }
      }

      return false;
    }

    update(dt, keys, mousePos, obstacles, connectives = []) {
      this.bobPhase += dt * 2.2;

      let ix = 0;
      let iy = 0;
      if (keys["KeyW"] || keys["ArrowUp"]) iy -= 1;
      if (keys["KeyS"] || keys["ArrowDown"]) iy += 1;
      if (keys["KeyA"] || keys["ArrowLeft"]) ix -= 1;
      if (keys["KeyD"] || keys["ArrowRight"]) ix += 1;

      if (ix !== 0 || iy !== 0) {
        // Manual keyboard input cancels click-to-pilot waypoint
        this.targetPos = null;
        const len = Math.hypot(ix, iy);
        ix /= len;
        iy /= len;
      } else if (this.targetPos) {
        const dx = this.targetPos.x - this.x;
        const dy = this.targetPos.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          ix = dx / dist;
          iy = dy / dist;
        } else {
          this.targetPos = null;
        }
      }

      if (ix !== 0 || iy !== 0) {
        this.vx += ix * this.accel * dt;
        this.vy += iy * this.accel * dt;
        const speedNow = Math.hypot(this.vx, this.vy);
        if (speedNow > this.speed) {
          this.vx = (this.vx / speedNow) * this.speed;
          this.vy = (this.vy / speedNow) * this.speed;
        }
      } else {
        const damp = Math.exp(-this.drag * dt);
        this.vx *= damp;
        this.vy *= damp;
        if (Math.hypot(this.vx, this.vy) < 1) {
          this.vx = 0;
          this.vy = 0;
        }
      }

      // Axis-separated movement for smooth obstacle sliding
      const tryX = Math.max(this.bounds.minX, Math.min(this.bounds.maxX, this.x + this.vx * dt));
      if (!this.isBlockedAt(tryX, this.y, obstacles, connectives, "x")) {
        this.x = tryX;
      } else {
        this.vx = 0;
      }

      const tryY = Math.max(this.bounds.minY, Math.min(this.bounds.maxY, this.y + this.vy * dt));
      if (!this.isBlockedAt(this.x, tryY, obstacles, connectives, "y")) {
        this.y = tryY;
      } else {
        this.vy = 0;
      }

      if (mousePos) {
        const emitter = this.getEmitterOrigin();
        const targetAngle = Math.atan2(mousePos.y - emitter.y, mousePos.x - emitter.x);
        // Smooth angular interpolation (shortest path)
        let diff = targetAngle - this.turretAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.turretAngle += diff * Math.min(1, dt * 22);
      }
    }

    getEmitterOrigin() {
      const bobY = Math.sin(this.bobPhase) * 2.5;
      return {
        x: this.x + 22,
        y: this.y + bobY - 2,
      };
    }
  }

  class Mirror {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.length = config.length || 80;
      this.angle = config.angle || 0;
      this.hovered = false;
      this.dragging = false;
      this.selected = false;
    }

    getEndpoints() {
      const half = this.length / 2;
      const dx = Math.cos(this.angle) * half;
      const dy = Math.sin(this.angle) * half;
      return {
        x1: this.x - dx,
        y1: this.y - dy,
        x2: this.x + dx,
        y2: this.y + dy,
      };
    }

    containsPoint(px, py, pad = 16) {
      return Math.hypot(px - this.x, py - this.y) <= this.length / 2 + pad;
    }
  }

  class Prism {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 28;
      this.angle = config.angle || 0;
      this.hovered = false;
      this.dragging = false;
      this.selected = false;
    }

    containsPoint(px, py, pad = 14) {
      return Math.hypot(px - this.x, py - this.y) <= this.radius + pad;
    }

    getVertices() {
      const verts = [];
      for (let i = 0; i < 3; i++) {
        const a = this.angle + (i * Math.PI * 2) / 3 - Math.PI / 2;
        verts.push({
          x: this.x + Math.cos(a) * this.radius,
          y: this.y + Math.sin(a) * this.radius,
        });
      }
      return verts;
    }
  }

  class SpectralFilter {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.length = config.length || 90;
      this.angle = config.angle || 0;
      this.wavelength = config.wavelength || "emerald";
    }

    getEndpoints() {
      const half = this.length / 2;
      const dx = Math.cos(this.angle) * half;
      const dy = Math.sin(this.angle) * half;
      return {
        x1: this.x - dx,
        y1: this.y - dy,
        x2: this.x + dx,
        y2: this.y + dy,
      };
    }
  }

  class ElementalLock {
    constructor(config) {
      this.id = config.id;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 18;
      this.wavelength = config.wavelength;
      this.patternId = config.patternId || "tidal";
      this.label = config.label || "Elemental Lock";
      this.charge = 0;
      this.unlocked = false;
      this.hitThisFrame = false;
      this.feedbackState = null;
      this.feedbackReason = "";
      this.feedbackTimer = 0;
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(dt) {
      this.pulsePhase += dt * 3.0;
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        if (this.feedbackTimer === 0) {
          this.feedbackState = null;
          this.feedbackReason = "";
        }
      }
      if (this.unlocked) {
        this.charge = 1;
        this.hitThisFrame = false;
        return false;
      }

      let justUnlocked = false;
      if (this.hitThisFrame) {
        this.charge = Math.min(1, this.charge + dt * 1.6);
        if (this.charge >= 1) {
          this.unlocked = true;
          justUnlocked = true;
        }
      } else {
        this.charge = Math.max(0, this.charge - dt * 0.4);
      }
      this.hitThisFrame = false;
      return justUnlocked;
    }
  }

  class TargetNode {
    constructor(config) {
      this.id = config.id;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 24;
      this.wavelength = config.wavelength;
      this.patternId = config.patternId || "tidal";
      this.requiredLock = config.requiredLock || null;
      this.label = config.label || "Spectral Node";
      this.resonance = 0; // 0.0 to 1.0
      this.locked = false;
      this.hitThisFrame = false;
      this.shielded = Boolean(config.requiredLock);
      this.selected = false;
      this.hovered = false;
      this.feedbackState = null;
      this.feedbackReason = "";
      this.feedbackTimer = 0;
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(dt, lockMap) {
      this.pulsePhase += dt * 3.2;
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        if (this.feedbackTimer === 0) {
          this.feedbackState = null;
          this.feedbackReason = "";
        }
      }
      if (this.requiredLock && lockMap && lockMap[this.requiredLock]) {
        this.shielded = !lockMap[this.requiredLock].unlocked;
      } else {
        this.shielded = false;
      }

      if (this.locked) {
        this.resonance = 1;
        this.hitThisFrame = false;
        return false;
      }

      let justLocked = false;
      if (this.hitThisFrame && !this.shielded) {
        this.resonance = Math.min(1, this.resonance + dt * 0.95);
        if (this.resonance >= 1) {
          this.locked = true;
          justLocked = true;
        }
      } else {
        this.resonance = Math.max(0, this.resonance - dt * 0.35);
      }
      this.hitThisFrame = false;
      return justLocked;
    }
  }

  class AmbientParticle {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.reset(true);
    }

    reset(randomY = false) {
      this.x = Math.random() * this.width;
      this.y = randomY ? Math.random() * this.height : this.height + 10;
      this.isBiolume = Math.random() < 0.28;
      this.size = this.isBiolume ? 1.4 + Math.random() * 2.2 : 0.8 + Math.random() * 1.6;
      this.speedY = -(6 + Math.random() * 18);
      this.driftX = (Math.random() - 0.5) * 12;
      this.alpha = 0.14 + Math.random() * 0.42;
      this.phase = Math.random() * Math.PI * 2;
      const biolumeColors = ["44, 245, 255", "56, 242, 137", "185, 107, 255"];
      this.rgb = this.isBiolume
        ? biolumeColors[Math.floor(Math.random() * biolumeColors.length)]
        : "180, 235, 255";
    }

    update(dt) {
      this.phase += dt * 2.4;
      this.x += (this.driftX + Math.sin(this.phase) * 4) * dt;
      this.y += this.speedY * dt;
      if (this.y < -10 || this.x < -10 || this.x > this.width + 10) {
        this.reset(false);
      }
    }
  }

  class HydrothermalVent {
    constructor(config) {
      this.x = config.x;
      this.y = config.y;
      this.width = config.width || 44;
      this.height = config.height || 58;
      this.style = config.style || "magma"; // "magma" or "mineral"
      this.pulsePhase = Math.random() * Math.PI * 2;
      this.plume = [];
      this.spawnTimer = 0;

      // Pre-seed a few rising plume particles
      for (let i = 0; i < 8; i++) {
        this.spawnPlumeParticle(true);
      }
    }

    spawnPlumeParticle(preseed = false) {
      const mouthY = this.y - this.height;
      const life = 2.4 + Math.random() * 1.8;
      const age = preseed ? Math.random() * life : 0;
      const speedY = -(24 + Math.random() * 26);
      this.plume.push({
        x: this.x + (Math.random() - 0.5) * (this.width * 0.28),
        y: mouthY + age * speedY,
        vx: (Math.random() - 0.5) * 10,
        vy: speedY,
        size: 1.8 + Math.random() * 3.4,
        age,
        life,
        swayPhase: Math.random() * Math.PI * 2,
      });
    }

    update(dt) {
      this.pulsePhase += dt * 2.8;
      this.spawnTimer += dt;
      if (this.spawnTimer >= 0.18) {
        this.spawnTimer = 0;
        if (this.plume.length < 18) {
          this.spawnPlumeParticle(false);
        }
      }

      for (let i = this.plume.length - 1; i >= 0; i--) {
        const p = this.plume[i];
        p.age += dt;
        p.swayPhase += dt * 2.5;
        p.x += (p.vx + Math.sin(p.swayPhase) * 9) * dt;
        p.y += p.vy * dt;
        if (p.age >= p.life) {
          this.plume.splice(i, 1);
        }
      }
    }
  }

  class DeepSeaDrifter {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.x = Math.random() * width;
      this.y = 70 + Math.random() * (height - 180);
      this.size = 10 + Math.random() * 10;
      this.vx = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 8);
      this.phase = Math.random() * Math.PI * 2;
      const colors = ["44, 245, 255", "185, 107, 255", "56, 242, 137"];
      this.rgb = colors[Math.floor(Math.random() * colors.length)];
    }

    update(dt) {
      this.phase += dt * 2.1;
      this.x += this.vx * dt;
      this.y += Math.sin(this.phase) * 7 * dt;

      if (this.x < -40) this.x = this.width + 40;
      if (this.x > this.width + 40) this.x = -40;
    }
  }

  N.Entities = {
    NautilusVessel,
    Mirror,
    Prism,
    SpectralFilter,
    ElementalLock,
    TargetNode,
    AmbientParticle,
    HydrothermalVent,
    DeepSeaDrifter,
  };
})(window.NAUTILUS);
