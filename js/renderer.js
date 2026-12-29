/**
 * Canvas 2D Renderer for Nautilus Spectroscope.
 */
window.NAUTILUS = window.NAUTILUS || {};

(function (N) {
  function drawBackground(ctx, width, height, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#071b2e");
    grad.addColorStop(0.55, "#04111f");
    grad.addColorStop(1, "#020810");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle sonar grid
    ctx.strokeStyle = "rgba(44, 245, 255, 0.045)";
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

    // Subtle abyssal caustic rays from above
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(time * 0.35 + i * 1.7) * 35;
      const x = 160 + i * 220 + sway;
      const rayGrad = ctx.createLinearGradient(x, 0, x + 60, height * 0.75);
      rayGrad.addColorStop(0, "rgba(44, 245, 255, 0.04)");
      rayGrad.addColorStop(1, "rgba(44, 245, 255, 0)");
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(x - 30, 0);
      ctx.lineTo(x + 45, 0);
      ctx.lineTo(x + 130, height * 0.75);
      ctx.lineTo(x - 75, height * 0.75);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    ctx.save();
    for (const p of particles) {
      ctx.fillStyle = `rgba(180, 235, 255, ${p.alpha})`;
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

  function drawTargets(ctx, targets) {
    for (const t of targets) {
      const wave = N.WAVELENGTHS[t.wavelength];
      ctx.save();

      // Outer resonance progress ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius + 9, 0, Math.PI * 2);
      ctx.stroke();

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

      ctx.restore();
    }
  }

  function drawBeams(ctx, beamResult) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (const seg of beamResult.segments) {
      const wave = N.WAVELENGTHS[seg.wavelength];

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

      // Bright core
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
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

  function renderScene(ctx, state, time) {
    drawBackground(ctx, N.CANVAS_WIDTH, N.CANVAS_HEIGHT, time);
    drawParticles(ctx, state.particles);
    drawObstacles(ctx, state.obstacles);
    drawFilters(ctx, state.filters, time);
    drawPrisms(ctx, state.prisms);
    drawMirrors(ctx, state.mirrors);
    drawTargets(ctx, state.targets);
    if (state.beamResult) {
      drawBeams(ctx, state.beamResult);
    }
    if (state.nautilus) {
      drawNautilus(ctx, state.nautilus);
    }
  }

  N.Renderer = {
    renderScene,
  };
})(window.NAUTILUS);
