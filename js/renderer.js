/**
 * Canvas 2D Renderer for Nautilus Spectroscope.
 */
window.NAUTILUS = window.NAUTILUS || {};

(function (N) {
  function drawHydrothermalBackground(ctx, width, height, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#291724");
    grad.addColorStop(0.42, "#1a1018");
    grad.addColorStop(0.78, "#100b10");
    grad.addColorStop(1, "#07070a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (const ventX of [135, 360, 610, 845]) {
      const glow = ctx.createRadialGradient(
        ventX,
        height * 0.82,
        4,
        ventX,
        height * 0.82,
        190
      );
      glow.addColorStop(0, "rgba(255, 102, 38, 0.16)");
      glow.addColorStop(1, "rgba(255, 76, 24, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.fillStyle = "#120d14";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 98);
    ctx.lineTo(900, 132);
    ctx.lineTo(820, 96);
    ctx.lineTo(748, 150);
    ctx.lineTo(665, 111);
    ctx.lineTo(574, 154);
    ctx.lineTo(492, 106);
    ctx.lineTo(402, 148);
    ctx.lineTo(315, 102);
    ctx.lineTo(236, 151);
    ctx.lineTo(152, 105);
    ctx.lineTo(74, 144);
    ctx.lineTo(0, 108);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#09080c";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 360);
    ctx.lineTo(44, 388);
    ctx.lineTo(92, 370);
    ctx.lineTo(148, 412);
    ctx.lineTo(218, 386);
    ctx.lineTo(294, 426);
    ctx.lineTo(372, 390);
    ctx.lineTo(455, 430);
    ctx.lineTo(536, 392);
    ctx.lineTo(618, 425);
    ctx.lineTo(708, 382);
    ctx.lineTo(792, 414);
    ctx.lineTo(876, 376);
    ctx.lineTo(width, 402);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = "rgba(255, 111, 47, 0.42)";
    ctx.shadowColor = "#ff652e";
    ctx.shadowBlur = 9;
    ctx.lineWidth = 2;
    for (const crackX of [112, 286, 482, 704, 872]) {
      const sway = Math.sin(time * 0.6 + crackX) * 5;
      ctx.beginPath();
      ctx.moveTo(crackX, height - 5);
      ctx.lineTo(crackX - 12 + sway, height - 38);
      ctx.lineTo(crackX + 7 + sway, height - 62);
      ctx.lineTo(crackX - 4 + sway, height - 86);
      ctx.stroke();
    }
    ctx.restore();

    for (let i = 0; i < 22; i++) {
      const rise = (time * (12 + (i % 4) * 3) + i * 37) % 390;
      const x = (i * 137 + Math.sin(time * 0.8 + i) * 14) % width;
      const y = height - 24 - rise;
      ctx.fillStyle = `rgba(255, ${118 + (i % 3) * 24}, 64, ${0.12 + (i % 4) * 0.04})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + (i % 3) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBackground(ctx, width, height, time, environment) {
    if (environment === "hydrothermal-cavern") {
      drawHydrothermalBackground(ctx, width, height, time);
      return;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#082038");
    grad.addColorStop(0.35, "#041324");
    grad.addColorStop(0.75, "#020a14");
    grad.addColorStop(1, "#010409");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle sonar grid
    ctx.strokeStyle = "rgba(44, 245, 255, 0.035)";
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Overhead abyssal caustic light shafts
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const sway = Math.sin(time * 0.35 + i * 1.5) * 38;
      const x = 110 + i * 195 + sway;
      const rayGrad = ctx.createLinearGradient(x, 0, x + 55, height * 0.8);
      rayGrad.addColorStop(0, "rgba(56, 210, 255, 0.055)");
      rayGrad.addColorStop(0.5, "rgba(44, 245, 255, 0.02)");
      rayGrad.addColorStop(1, "rgba(44, 245, 255, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 28, 0);
      ctx.lineTo(x + 42, 0);
      ctx.lineTo(x + 140, height * 0.82);
      ctx.lineTo(x - 85, height * 0.82);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Distant trench ridge silhouette
    ctx.save();
    ctx.fillStyle = "#040e1a";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - 95);
    ctx.lineTo(90, height - 118);
    ctx.lineTo(195, height - 78);
    ctx.lineTo(310, height - 125);
    ctx.lineTo(440, height - 86);
    ctx.lineTo(560, height - 132);
    ctx.lineTo(680, height - 92);
    ctx.lineTo(815, height - 122);
    ctx.lineTo(width, height - 88);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Foreground abyssal trench floor & jagged side cliffs
    ctx.fillStyle = "#02070e";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 120);
    ctx.lineTo(24, 195);
    ctx.lineTo(12, 290);
    ctx.lineTo(28, 395);
    ctx.lineTo(16, height - 54);
    ctx.lineTo(120, height - 38);
    ctx.lineTo(240, height - 52);
    ctx.lineTo(380, height - 32);
    ctx.lineTo(520, height - 48);
    ctx.lineTo(670, height - 34);
    ctx.lineTo(810, height - 50);
    ctx.lineTo(width - 18, height - 40);
    ctx.lineTo(width - 26, 360);
    ctx.lineTo(width - 12, 250);
    ctx.lineTo(width - 22, 145);
    ctx.lineTo(width, 90);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Subtle rim highlight along the seafloor
    ctx.strokeStyle = "rgba(44, 245, 255, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, height - 54);
    ctx.lineTo(120, height - 38);
    ctx.lineTo(240, height - 52);
    ctx.lineTo(380, height - 32);
    ctx.lineTo(520, height - 48);
    ctx.lineTo(670, height - 34);
    ctx.lineTo(810, height - 50);
    ctx.lineTo(width - 18, height - 40);
    ctx.stroke();
    ctx.restore();
  }

  function drawDrifters(ctx, drifters) {
    if (!drifters) return;
    ctx.save();
    for (const d of drifters) {
      const pulse = 0.75 + Math.sin(d.phase) * 0.25;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.globalAlpha = 0.18 * pulse;

      // Bell
      ctx.fillStyle = `rgba(${d.rgb}, 0.55)`;
      ctx.strokeStyle = `rgba(${d.rgb}, 0.9)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, d.size, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Trailing tentacles
      ctx.strokeStyle = `rgba(${d.rgb}, 0.5)`;
      ctx.lineWidth = 1;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * (d.size * 0.4), 0);
        ctx.quadraticCurveTo(
          i * (d.size * 0.5) + Math.sin(d.phase + i) * 4,
          d.size * 0.8,
          i * (d.size * 0.35),
          d.size * 1.5
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawVents(ctx, vents) {
    if (!vents) return;
    for (const v of vents) {
      const isMagma = v.style === "magma";
      const glowRgb = isMagma ? "255, 118, 43" : "38, 238, 210";
      const coreColor = isMagma ? "#ffae2b" : "#5cf7e2";
      const pulse = 0.78 + Math.sin(v.pulsePhase) * 0.22;
      const mouthY = v.y - v.height;

      ctx.save();

      // Ambient underwater glow pool around the vent
      const poolGrad = ctx.createRadialGradient(v.x, mouthY, 4, v.x, mouthY, v.height * 1.7);
      poolGrad.addColorStop(0, `rgba(${glowRgb}, ${0.28 * pulse})`);
      poolGrad.addColorStop(0.5, `rgba(${glowRgb}, ${0.09 * pulse})`);
      poolGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.arc(v.x, mouthY, v.height * 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Rising thermal plume particles
      for (const p of v.plume) {
        const lifeRatio = 1 - p.age / p.life;
        ctx.fillStyle = `rgba(${glowRgb}, ${lifeRatio * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.6 + (1 - lifeRatio) * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }

      // Chimney rock silhouette
      const halfW = v.width / 2;
      const mouthHalf = v.width * 0.2;
      ctx.fillStyle = "#0b141e";
      ctx.strokeStyle = "rgba(138, 164, 191, 0.2)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(v.x - halfW, v.y);
      ctx.lineTo(v.x - halfW * 0.65, v.y - v.height * 0.55);
      ctx.lineTo(v.x - mouthHalf, mouthY);
      ctx.lineTo(v.x + mouthHalf, mouthY);
      ctx.lineTo(v.x + halfW * 0.7, v.y - v.height * 0.5);
      ctx.lineTo(v.x + halfW, v.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing fissure veins on chimney
      ctx.strokeStyle = `rgba(${glowRgb}, ${0.55 * pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(v.x - mouthHalf * 0.4, mouthY + 4);
      ctx.lineTo(v.x - halfW * 0.25, v.y - v.height * 0.45);
      ctx.moveTo(v.x + mouthHalf * 0.3, mouthY + 6);
      ctx.lineTo(v.x + halfW * 0.2, v.y - v.height * 0.32);
      ctx.stroke();

      // Glowing vent mouth
      ctx.shadowColor = coreColor;
      ctx.shadowBlur = 14 * pulse;
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.ellipse(v.x, mouthY + 1, mouthHalf * 0.9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    ctx.save();
    for (const p of particles) {
      const pulseAlpha = p.isBiolume
        ? p.alpha * (0.65 + Math.sin(p.phase) * 0.35)
        : p.alpha;
      if (p.isBiolume) {
        ctx.shadowColor = `rgba(${p.rgb}, 0.85)`;
        ctx.shadowBlur = 6;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = `rgba(${p.rgb}, ${pulseAlpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawObstacles(ctx, obstacles) {
    for (const obs of obstacles) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        obs.x - obs.radius * 0.3,
        obs.y - obs.radius * 0.3,
        obs.radius * 0.15,
        obs.x,
        obs.y,
        obs.radius
      );
      grad.addColorStop(0, "#243746");
      grad.addColorStop(0.7, "#13202b");
      grad.addColorStop(1, "#0a1219");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(138, 164, 191, 0.25)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle inner rock contour
      ctx.strokeStyle = "rgba(44, 245, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius * 0.72, 0.4, 2.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFilters(ctx, filters, time) {
    for (const f of filters) {
      const ep = f.getEndpoints();
      const wave = N.WAVELENGTHS[f.wavelength];
      ctx.save();

      ctx.strokeStyle = wave.glow;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ep.x1, ep.y1);
      ctx.lineTo(ep.x2, ep.y2);
      ctx.stroke();

      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 18;
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ep.x1, ep.y1);
      ctx.lineTo(ep.x2, ep.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // End caps
      for (const pt of [
        { x: ep.x1, y: ep.y1 },
        { x: ep.x2, y: ep.y2 },
      ]) {
        ctx.fillStyle = "#a67c37";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = wave.color;
      ctx.font = "600 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${wave.nm}nm FILTER`, f.x, f.y - f.length / 2 - 10);
      ctx.restore();
    }
  }

  function drawPrisms(ctx, prisms) {
    for (const p of prisms) {
      const verts = p.getVertices();
      ctx.save();
      ctx.shadowColor = "rgba(180, 240, 255, 0.55)";
      ctx.shadowBlur = 14;

      ctx.fillStyle = "rgba(160, 235, 255, 0.16)";
      ctx.strokeStyle = "#b8f3ff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(verts[0].x, verts[0].y);
      ctx.lineTo(verts[1].x, verts[1].y);
      ctx.lineTo(verts[2].x, verts[2].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner refraction facet
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(verts[0].x, verts[0].y);
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(verts[1].x, verts[1].y);
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(verts[2].x, verts[2].y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawMirrors(ctx, mirrors) {
    for (const m of mirrors) {
      const ep = m.getEndpoints();
      ctx.save();

      if (m.hovered || m.dragging) {
        ctx.strokeStyle = "rgba(44, 245, 255, 0.25)";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ep.x1, ep.y1);
        ctx.lineTo(ep.x2, ep.y2);
        ctx.stroke();
      }

      // Brass backing
      ctx.strokeStyle = "#a67c37";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ep.x1, ep.y1);
      ctx.lineTo(ep.x2, ep.y2);
      ctx.stroke();

      // Mirror reflective surface
      ctx.strokeStyle = "#d9f4ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ep.x1, ep.y1);
      ctx.lineTo(ep.x2, ep.y2);
      ctx.stroke();

      // Center pivot & rotation handles
      for (const pt of [
        { x: ep.x1, y: ep.y1, r: 4.5 },
        { x: ep.x2, y: ep.y2, r: 4.5 },
        { x: m.x, y: m.y, r: 5.5 },
      ]) {
        ctx.fillStyle = m.hovered || m.dragging ? "#2cf5ff" : "#e2be74";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawChambers(ctx, chambers, nautilus, currentChamberId) {
    if (!chambers) return;
    ctx.save();
    for (const ch of chambers) {
      const isCurrent = ch.id === currentChamberId;
      const isZeroFriction = ch.frictionState === "zero";
      // Subtle chamber glass panel tint
      ctx.fillStyle = "rgba(8, 24, 42, 0.24)";
      ctx.strokeStyle = isCurrent
        ? "rgba(44, 245, 255, 0.78)"
        : "rgba(166, 124, 55, 0.38)";
      ctx.lineWidth = isCurrent ? 2.2 : 1.5;
      ctx.beginPath();
      ctx.roundRect(ch.x, ch.y, ch.w, ch.h, 8);
      ctx.fill();
      ctx.stroke();

      // Corner brass rivets
      const corners = [
        [ch.x + 8, ch.y + 8],
        [ch.x + ch.w - 8, ch.y + 8],
        [ch.x + 8, ch.y + ch.h - 8],
        [ch.x + ch.w - 8, ch.y + ch.h - 8],
      ];
      ctx.fillStyle = "rgba(226, 190, 116, 0.45)";
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Chamber header label
      ctx.fillStyle = "rgba(226, 190, 116, 0.72)";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(ch.label, ch.x + 16, ch.y + 18);
      ctx.fillStyle =
        isZeroFriction
          ? "rgba(44, 245, 255, 0.75)"
          : "rgba(255, 174, 43, 0.75)";
      ctx.font = "700 7px Segoe UI, sans-serif";
      ctx.fillText(
        `${isCurrent ? "CURRENT • " : ""}${
          isZeroFriction ? "ZERO FRICTION" : "HIGH FRICTION"
        }`,
        ch.x + 16,
        ch.y + 31
      );
    }

    // Interactive pilot zone indicator in Chamber I
    if (nautilus && nautilus.bounds) {
      const b = nautilus.bounds;
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = "rgba(44, 245, 255, 0.16)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(
        b.minX - 24,
        b.minY - 22,
        b.maxX - b.minX + 48,
        b.maxY - b.minY + 44
      );
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawChamberNetwork(ctx, chambers, connectives, selectedChamberId, time) {
    const ballastNames = ["LOW", "MID", "HIGH"];
    const ballastColors = ["#2cf5ff", "#ffae2b", "#b96bff"];

    ctx.save();
    for (const connective of connectives || []) {
      const color = connective.open ? "#38f289" : "#ffae2b";
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = connective.open ? 9 : 3;
      ctx.lineWidth = connective.open ? 2.5 : 1.5;
      ctx.setLineDash(connective.open ? [] : [6, 5]);
      ctx.beginPath();
      ctx.moveTo(connective.left.ballastX + 16, connective.left.ballastY);
      ctx.lineTo(connective.right.ballastX - 16, connective.right.ballastY);
      ctx.stroke();
      ctx.setLineDash([]);

      if (connective.open) {
        const centerY = (connective.y1 + connective.y2) / 2;
        ctx.fillStyle = "rgba(56, 242, 137, 0.72)";
        ctx.fillRect(connective.x - 2, centerY - 48, 4, 96);
      } else {
        ctx.strokeStyle = "rgba(255, 174, 43, 0.68)";
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.moveTo(connective.x, connective.y1);
        ctx.lineTo(connective.x, connective.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    for (const chamber of chambers || []) {
      const color = ballastColors[chamber.ballastLevel];
      const selected = chamber.id === selectedChamberId;
      const pulse = 1 + Math.sin(time * 2.4 + chamber.ballastLevel) * 0.06;
      ctx.save();
      ctx.translate(chamber.ballastX, chamber.ballastY);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = color;
      ctx.shadowBlur = selected || chamber.ballastHovered ? 14 : 7;
      ctx.fillStyle = "rgba(5, 14, 24, 0.96)";
      ctx.strokeStyle = selected ? "#ffffff" : color;
      ctx.lineWidth = selected ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(chamber.ballastLevel + 1), 0, 0);
      ctx.restore();

      ctx.fillStyle = selected ? "#ffffff" : color;
      ctx.font = "700 8px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(
        `BALLAST ${ballastNames[chamber.ballastLevel]}`,
        chamber.ballastX,
        chamber.ballastY + 22
      );
    }
    ctx.restore();
  }

  function drawLightPaths(ctx, lightPaths, lockMap, time) {
    if (!lightPaths) return;
    ctx.save();
    for (const lp of lightPaths) {
      const lock = lockMap ? lockMap[lp.fromLock] : null;
      const active = lock && lock.unlocked;
      const wave = lock ? N.WAVELENGTHS[lock.wavelength] : N.WAVELENGTHS.cyan;

      ctx.beginPath();
      lp.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });

      if (active) {
        ctx.strokeStyle = wave.glow;
        ctx.lineWidth = 6;
        ctx.stroke();

        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -time * 42;
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = "rgba(138, 164, 191, 0.2)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }

  function drawInteractiveAreas(ctx, mirrors, prisms) {
    ctx.save();
    const items = [
      ...mirrors.map((m) => ({ x: m.x, y: m.y, r: m.length / 2 + 10, active: m.hovered || m.dragging })),
      ...prisms.map((p) => ({ x: p.x, y: p.y, r: p.radius + 14, active: p.hovered || p.dragging })),
    ];

    for (const item of items) {
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = item.active ? "rgba(44, 245, 255, 0.55)" : "rgba(226, 190, 116, 0.22)";
      ctx.lineWidth = item.active ? 1.8 : 1;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (item.active) {
        ctx.fillStyle = "rgba(44, 245, 255, 0.85)";
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("DRAG TO ROTATE", item.x, item.y + item.r + 12);
      }
    }
    ctx.restore();
  }

  function drawLocks(ctx, locks) {
    if (!locks) return;
    for (const lk of locks) {
      const wave = N.WAVELENGTHS[lk.wavelength];
      const pattern = N.ABSORPTION_PATTERNS[lk.patternId];
      ctx.save();

      if (lk.feedbackState && lk.feedbackTimer > 0) {
        const feedbackColor =
          lk.feedbackState === "correct" ? "#38f289" : "#ff526b";
        ctx.strokeStyle = feedbackColor;
        ctx.shadowColor = feedbackColor;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2;
        ctx.setLineDash(lk.feedbackState === "incorrect" ? [3, 3] : []);
        ctx.beginPath();
        ctx.arc(lk.x, lk.y, lk.radius + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Charge ring
      if (lk.charge > 0) {
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(lk.x, lk.y, lk.radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lk.charge);
        ctx.stroke();
      }

      // Diamond lock housing
      ctx.translate(lk.x, lk.y);
      ctx.shadowColor = wave.color;
      ctx.shadowBlur = lk.unlocked ? 18 : 6;
      ctx.fillStyle = lk.unlocked ? wave.color : "rgba(8, 22, 36, 0.92)";
      ctx.strokeStyle = lk.unlocked ? "#ffffff" : wave.color;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(0, -lk.radius);
      ctx.lineTo(lk.radius, 0);
      ctx.lineTo(0, lk.radius);
      ctx.lineTo(-lk.radius, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Element label
      ctx.shadowBlur = 0;
      ctx.fillStyle = lk.unlocked ? "#04111f" : wave.color;
      ctx.font = "700 8px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lk.unlocked ? "OPEN" : wave.element, 0, -3);
      ctx.font = "700 5px Segoe UI, sans-serif";
      ctx.fillText(pattern.label, 0, 7);

      ctx.restore();
    }
  }

  function drawTargets(ctx, targets) {
    for (const t of targets) {
      const wave = N.WAVELENGTHS[t.wavelength];
      const pattern = N.ABSORPTION_PATTERNS[t.patternId];
      ctx.save();

      if (t.feedbackState && t.feedbackTimer > 0) {
        const feedbackColor =
          t.feedbackState === "correct"
            ? "#38f289"
            : t.feedbackState === "blocked"
              ? "#ffae2b"
              : "#ff526b";
        ctx.strokeStyle = feedbackColor;
        ctx.shadowColor = feedbackColor;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 3;
        ctx.setLineDash(t.feedbackState === "incorrect" ? [4, 3] : []);
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (t.selected || t.hovered) {
        ctx.strokeStyle = t.selected ? "#ffffff" : wave.color;
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.setLineDash(t.selected ? [] : [4, 4]);
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Outer resonance progress ring
      ctx.strokeStyle = t.shielded ? "rgba(255, 110, 110, 0.28)" : "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius + 9, 0, Math.PI * 2);
      ctx.stroke();

      if (t.shielded) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(255, 130, 130, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (t.resonance > 0) {
        ctx.strokeStyle = wave.color;
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = t.locked ? 16 : 8;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(
          t.x,
          t.y,
          t.radius + 9,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * t.resonance
        );
        ctx.stroke();
      }

      // Crystal body
      const pulse = 1 + Math.sin(t.pulsePhase) * (t.locked ? 0.08 : 0.03);
      ctx.translate(t.x, t.y);
      ctx.scale(pulse, pulse);

      ctx.shadowColor = wave.color;
      ctx.shadowBlur = t.locked ? 22 : 10;
      ctx.fillStyle = t.locked ? wave.color : "rgba(10, 25, 40, 0.88)";
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides;
        const px = Math.cos(a) * t.radius;
        const py = Math.sin(a) * t.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wavelength label
      ctx.shadowBlur = 0;
      ctx.fillStyle = t.locked ? "#04111f" : wave.color;
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${wave.nm}`, 0, 0);

      const lineBand = ctx.createLinearGradient(-10, 0, 10, 0);
      lineBand.addColorStop(0, "#b96bff");
      lineBand.addColorStop(0.32, "#2cf5ff");
      lineBand.addColorStop(0.63, "#38f289");
      lineBand.addColorStop(1, "#ffae2b");
      ctx.fillStyle = lineBand;
      ctx.fillRect(-10, 8, 20, 5);
      for (const position of pattern.lines) {
        ctx.fillStyle = "#06101b";
        ctx.fillRect(-10 + (20 * position) / 100 - 0.8, 7, 1.6, 7);
      }

      ctx.restore();

      if (t.feedbackState && t.feedbackTimer > 0) {
        const feedbackText =
          t.feedbackState === "correct"
            ? "PATTERN MATCH"
            : t.feedbackState === "blocked"
              ? "LOCK REQUIRED"
              : `WRONG ${t.feedbackReason}`;
        ctx.fillStyle =
          t.feedbackState === "correct"
            ? "#38f289"
            : t.feedbackState === "blocked"
              ? "#ffae2b"
              : "#ff526b";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 8;
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(feedbackText, t.x, t.y - t.radius - 20);
        ctx.shadowBlur = 0;
      } else if (t.selected || t.hovered) {
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = 8;
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        const doorStatus = t.requiredLock
          ? t.shielded
            ? " · SEALED"
            : " · DOOR OPEN"
          : "";
        ctx.fillText(
          `${t.label} · ${pattern.label}${doorStatus}`,
          t.x,
          t.y - t.radius - 20
        );
        ctx.shadowBlur = 0;
      }
    }
  }

  function drawBeams(ctx, beamResult, time) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const seg of beamResult.segments) {
      const wave = N.WAVELENGTHS[seg.wavelength];
      const segmentLength = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);

      // Outer spectral glow
      ctx.strokeStyle = wave.glow;
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Mid beam
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      const pulseCount = Math.max(1, Math.min(6, Math.floor(segmentLength / 130)));
      for (let i = 0; i < pulseCount; i++) {
        const progress =
          (time * 0.85 + i / pulseCount + (seg.depth % 3) * 0.12) % 1;
        const x = seg.x1 + (seg.x2 - seg.x1) * progress;
        const y = seg.y1 + (seg.y2 - seg.y1) * progress;
        ctx.shadowColor = wave.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Bright core
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      const pattern = N.ABSORPTION_PATTERNS[seg.patternId];
      if (pattern && segmentLength > 14) {
        const direction = Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1);
        const halfNotch = 4.5;
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(3, 10, 18, 0.92)";
        ctx.lineWidth = 2.2;
        for (const position of pattern.lines) {
          const progress = position / 100;
          const x = seg.x1 + (seg.x2 - seg.x1) * progress;
          const y = seg.y1 + (seg.y2 - seg.y1) * progress;
          const nx = -Math.sin(direction) * halfNotch;
          const ny = Math.cos(direction) * halfNotch;
          ctx.beginPath();
          ctx.moveTo(x - nx, y - ny);
          ctx.lineTo(x + nx, y + ny);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "lighter";
      }
    }

    for (const imp of beamResult.impacts) {
      const grad = ctx.createRadialGradient(imp.x, imp.y, 1, imp.x, imp.y, 14);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.4, imp.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(imp.x, imp.y, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawNautilus(ctx, nautilus) {
    const bobY = Math.sin(nautilus.bobPhase) * 2.5;
    const wave = N.WAVELENGTHS[nautilus.wavelength];

    ctx.save();
    ctx.translate(nautilus.x, nautilus.y + bobY);

    // Subtle movement zone hint
    // Hull tail fin
    ctx.fillStyle = "#5c431d";
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.lineTo(-38, -12);
    ctx.lineTo(-35, 0);
    ctx.lineTo(-38, 12);
    ctx.closePath();
    ctx.fill();

    // Conning tower
    ctx.fillStyle = "#8a662b";
    ctx.strokeStyle = "#e2be74";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8, -22, 16, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Main Nautilus hull
    const hullGrad = ctx.createLinearGradient(0, -16, 0, 16);
    hullGrad.addColorStop(0, "#c89d4e");
    hullGrad.addColorStop(0.5, "#876228");
    hullGrad.addColorStop(1, "#453112");

    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = "#e2be74";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Portholes
    for (const px of [-12, -2, 8]) {
      ctx.fillStyle = "#2cf5ff";
      ctx.beginPath();
      ctx.arc(px, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spectroscope Emitter Turret
    ctx.save();
    ctx.translate(22, -2);
    ctx.rotate(nautilus.turretAngle);
    ctx.fillStyle = "#243746";
    ctx.strokeStyle = "#e2be74";
    ctx.lineWidth = 1.5;
    ctx.fillRect(0, -4, 14, 8);
    ctx.strokeRect(0, -4, 14, 8);

    ctx.fillStyle = wave.color;
    ctx.shadowColor = wave.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(14, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawVignette(ctx, width, height) {
    ctx.save();
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      width * 0.28,
      width * 0.5,
      height * 0.5,
      width * 0.65
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(1, 5, 11, 0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function renderScene(ctx, state, time) {
    drawBackground(ctx, N.CANVAS_WIDTH, N.CANVAS_HEIGHT, time, state.environment);
    drawDrifters(ctx, state.drifters);
    drawVents(ctx, state.vents);
    drawParticles(ctx, state.particles);
    drawChambers(ctx, state.chambers, state.nautilus, state.currentChamberId);
    drawLightPaths(ctx, state.lightPaths, state.lockMap, time);
    drawInteractiveAreas(ctx, state.mirrors, state.prisms);
    drawObstacles(ctx, state.obstacles);
    drawFilters(ctx, state.filters, time);
    drawPrisms(ctx, state.prisms);
    drawMirrors(ctx, state.mirrors);
    drawLocks(ctx, state.locks);
    drawTargets(ctx, state.targets);
    drawChamberNetwork(
      ctx,
      state.chambers,
      state.connectives,
      state.selectedChamberId,
      time
    );
    if (state.beamResult) {
      drawBeams(ctx, state.beamResult, time);
    }
    if (state.nautilus) {
      drawNautilus(ctx, state.nautilus);
    }
    drawVignette(ctx, N.CANVAS_WIDTH, N.CANVAS_HEIGHT);
  }

  N.Renderer = {
    renderScene,
  };
})(window.NAUTILUS);
