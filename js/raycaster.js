/**
 * 2D Optical Raycaster for the Nautilus Spectroscope beam.
 * Handles reflections off brass mirrors, refraction/splitting through prisms,
 * chromatic filtering, obstacle occlusion, and target node resonance.
 */
window.NAUTILUS = window.NAUTILUS || {};

(function (N) {
  const EPSILON = 0.001;

  function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const sx = x2 - x1;
    const sy = y2 - y1;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-7) return null;

    const qpx = x1 - ox;
    const qpy = y1 - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t > EPSILON && u >= 0 && u <= 1) {
      const segLen = Math.hypot(sx, sy);
      let nx = -sy / segLen;
      let ny = sx / segLen;
      if (nx * dx + ny * dy > 0) {
        nx = -nx;
        ny = -ny;
      }
      return {
        t,
        x: ox + dx * t,
        y: oy + dy * t,
        nx,
        ny,
      };
    }
    return null;
  }

  function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / 2;
    const t2 = (-b + sqrtDisc) / 2;
    const t = t1 > EPSILON ? t1 : t2 > EPSILON ? t2 : -1;
    if (t <= EPSILON) return null;

    const x = ox + dx * t;
    const y = oy + dy * t;
    return {
      t,
      x,
      y,
      nx: (x - cx) / r,
      ny: (y - cy) / r,
    };
  }

  function traceBeam(origin, angle, wavelengthId, levelState) {
    const segments = [];
    const impacts = [];
    const queue = [
      {
        ox: origin.x,
        oy: origin.y,
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        wavelength: wavelengthId,
        patternId: levelState.patternId || "tidal",
        depth: 0,
      },
    ];

    const maxSegments = 28;

    while (queue.length > 0 && segments.length < maxSegments) {
      const ray = queue.shift();
      let closest = {
        t: N.MAX_RAY_DISTANCE,
        type: "none",
        entity: null,
        hit: null,
      };

      // Check viewport bounds
      const boundHits = [
        intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, 0, 0, N.CANVAS_WIDTH, 0),
        intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, N.CANVAS_WIDTH, 0, N.CANVAS_WIDTH, N.CANVAS_HEIGHT),
        intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, 0, N.CANVAS_HEIGHT, N.CANVAS_WIDTH, N.CANVAS_HEIGHT),
        intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, 0, 0, 0, N.CANVAS_HEIGHT),
      ];
      for (const bh of boundHits) {
        if (bh && bh.t < closest.t) {
          closest = { t: bh.t, type: "bound", entity: null, hit: bh };
        }
      }

      // Closed chamber links stop the beam at their pressure bulkheads.
      for (const connective of levelState.connectives || []) {
        if (connective.open) continue;
        const hit = intersectRaySegment(
          ray.ox,
          ray.oy,
          ray.dx,
          ray.dy,
          connective.x,
          connective.y1,
          connective.x,
          connective.y2
        );
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "connective", entity: connective, hit };
        }
      }

      // Check obstacles
      for (const obs of levelState.obstacles) {
        const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, obs.x, obs.y, obs.radius);
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "obstacle", entity: obs, hit };
        }
      }

      // Check mirrors
      for (const mirror of levelState.mirrors) {
        const ep = mirror.getEndpoints();
        const hit = intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "mirror", entity: mirror, hit };
        }
      }

      // Check filters
      for (const filter of levelState.filters) {
        const ep = filter.getEndpoints();
        const hit = intersectRaySegment(ray.ox, ray.oy, ray.dx, ray.dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "filter", entity: filter, hit };
        }
      }

      // Check prisms
      for (const prism of levelState.prisms) {
        const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, prism.x, prism.y, prism.radius * 0.88);
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "prism", entity: prism, hit };
        }
      }

      // Check targets
      for (const target of levelState.targets) {
        const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, target.x, target.y, target.radius);
        if (hit && hit.t < closest.t) {
          closest = { t: hit.t, type: "target", entity: target, hit };
        }
      }

      const endX = closest.hit ? closest.hit.x : ray.ox + ray.dx * N.MAX_RAY_DISTANCE;
      const endY = closest.hit ? closest.hit.y : ray.oy + ray.dy * N.MAX_RAY_DISTANCE;

      // Check pass-through Elemental Locks along this segment
      if (levelState.locks) {
        for (const lock of levelState.locks) {
          const hit = intersectRayCircle(ray.ox, ray.oy, ray.dx, ray.dy, lock.x, lock.y, lock.radius + 3);
          if (hit && hit.t <= closest.t) {
            const patternMatches = lock.patternId === ray.patternId;
            const wavelengthMatches = lock.wavelength === ray.wavelength;
            if (patternMatches && wavelengthMatches) {
              lock.hitThisFrame = true;
              lock.feedbackState = "correct";
              lock.feedbackReason = "";
            } else if (!lock.unlocked && !lock.hitThisFrame) {
              lock.feedbackState = "incorrect";
              lock.feedbackReason = !patternMatches
                ? "LINE PATTERN"
                : "WAVELENGTH";
            }
            if (!lock.unlocked) lock.feedbackTimer = 0.3;
          }
        }
      }

      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: endX,
        y2: endY,
        wavelength: ray.wavelength,
        patternId: ray.patternId,
        depth: ray.depth,
      });

      if (!closest.hit || ray.depth >= N.MAX_RAY_BOUNCES) {
        continue;
      }

      const waveColor = N.WAVELENGTHS[ray.wavelength].color;

      if (closest.type === "obstacle") {
        impacts.push({ x: endX, y: endY, color: waveColor });
      } else if (closest.type === "connective") {
        impacts.push({ x: endX, y: endY, color: "#ffae2b" });
      } else if (closest.type === "target") {
        const target = closest.entity;
        const wavelengthMatches = target.wavelength === ray.wavelength;
        const patternMatches = target.patternId === ray.patternId;
        const matches = wavelengthMatches && patternMatches;
        let impactColor = waveColor;

        if (matches && !target.shielded) {
          target.hitThisFrame = true;
          target.feedbackState = "correct";
          target.feedbackReason = "";
          target.feedbackTimer = 0.3;
        } else if (!target.hitThisFrame && !target.locked) {
          if (matches && target.shielded) {
            target.feedbackState = "blocked";
            target.feedbackReason = "";
            impactColor = "#ffae2b";
          } else if (!target.shielded) {
            target.feedbackState = "incorrect";
            target.feedbackReason = !patternMatches
              ? "LINE PATTERN"
              : "WAVELENGTH";
            impactColor = "#ff526b";
          }
          target.feedbackTimer = 0.3;
        }
        impacts.push({ x: endX, y: endY, color: impactColor });
      } else if (closest.type === "mirror") {
        const dot = ray.dx * closest.hit.nx + ray.dy * closest.hit.ny;
        const rx = ray.dx - 2 * dot * closest.hit.nx;
        const ry = ray.dy - 2 * dot * closest.hit.ny;
        impacts.push({ x: endX, y: endY, color: waveColor });
        queue.push({
          ox: endX + rx * 0.5,
          oy: endY + ry * 0.5,
          dx: rx,
          dy: ry,
          wavelength: ray.wavelength,
          patternId: ray.patternId,
          depth: ray.depth + 1,
        });
      } else if (closest.type === "filter") {
        const filter = closest.entity;
        if (filter.wavelength === ray.wavelength) {
          // Matching wavelength passes cleanly through the filter
          queue.push({
            ox: endX + ray.dx * 1.5,
            oy: endY + ray.dy * 1.5,
            dx: ray.dx,
            dy: ray.dy,
            wavelength: ray.wavelength,
            patternId: ray.patternId,
            depth: ray.depth + 1,
          });
        } else {
          impacts.push({ x: endX, y: endY, color: "#ff5566" });
        }
      } else if (closest.type === "prism") {
        const prism = closest.entity;
        const baseAngle = Math.atan2(ray.dy, ray.dx);
        const steer = Math.sin(prism.angle) * 0.36;
        const dispersion = Number.isFinite(levelState.dispersion)
          ? Math.max(0, Math.min(1, levelState.dispersion))
          : 0.65;
        const spectrum = ["violet", "cyan", "emerald", "amber"];
        const angleStep = dispersion * 0.36;
        impacts.push({ x: prism.x, y: prism.y, color: waveColor });

        for (let i = 0; i < spectrum.length; i++) {
          const offset = (i - (spectrum.length - 1) / 2) * angleStep;
          const outAngle = baseAngle + steer + offset;
          const outDx = Math.cos(outAngle);
          const outDy = Math.sin(outAngle);
          queue.push({
            ox: prism.x + outDx * (prism.radius + 2),
            oy: prism.y + outDy * (prism.radius + 2),
            dx: outDx,
            dy: outDy,
            wavelength: spectrum[i],
            patternId: ray.patternId,
            depth: ray.depth + 1,
          });
        }
      }
    }

    return { segments, impacts };
  }

  N.Raycaster = {
    traceBeam,
  };
})(window.NAUTILUS);
