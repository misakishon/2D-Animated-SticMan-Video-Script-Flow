// Ultra-Smooth 60fps Sleek Glowing Stickman & Monochrome HUD Engine (1920x1080)
// Compact, proportional @sq.mindset neon-white stickman (~210px tall at scale 1.0)
// Features curved ergonomic spine, 2-bone IK arms & legs, true stair-climbing foot IK,
// shockwave pulse rings, dashed-outline stickman phantoms, and crisp glowing HUD components.
(function (global) {
  'use strict';

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(t) { const x = clamp(t, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeInOutCubic(t) { const x = clamp(t, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeOutQuart(t) { const x = clamp(t, 0, 1); return 1 - Math.pow(1 - x, 4); }
  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }
  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  // Analytic 2-bone IK solver with safe clamping
  function solveIK2(x0, y0, tx, ty, L1, L2, bendDir) {
    const dx = tx - x0, dy = ty - y0;
    const distRaw = Math.hypot(dx, dy) || 0.0001;
    const dist = clamp(distRaw, Math.abs(L1 - L2) + 0.01, L1 + L2 - 0.01);
    const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const baseAng = Math.atan2(dy, dx);
    const ang = baseAng + bendDir * Math.acos(cosA);
    return {
      ex: x0 + Math.cos(ang) * L1,
      ey: y0 + Math.sin(ang) * L1,
      fx: x0 + (dx / distRaw) * dist,
      fy: y0 + (dy / distRaw) * dist
    };
  }

  function solveForwardKneeIK(hx, hy, fx, fy, L1, L2, faceDir) {
    const a = solveIK2(hx, hy, fx, fy, L1, L2, 1);
    const b = solveIK2(hx, hy, fx, fy, L1, L2, -1);
    const midX = (hx + fx) * 0.5;
    return (a.ex - midX) * faceDir >= (b.ex - midX) * faceDir ? a : b;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // ---------------------------------------------------------------------------
  // 1. SLEEK GLOWING HUD COMPONENTS
  // ---------------------------------------------------------------------------
  function drawTopPill(ctx, text, cx, cy, scale, alpha) {
    if (alpha <= 0.005 || scale <= 0.05) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.font = '800 21px "Outfit", "Segoe UI", Arial, sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = Math.max(132, tw + 54), ph = 44;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.58)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#08080A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  function drawOutlinedPill(ctx, x, y, text, alpha, scale, fontSize) {
    if (alpha <= 0.005) return;
    const s = scale !== undefined ? scale : 1;
    const fs = fontSize || 18;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.font = `700 ${fs}px "Outfit", "Segoe UI", Arial, sans-serif`;
    const tw = ctx.measureText(text).width;
    const pw = tw + 32, ph = fs + 16;
    ctx.fillStyle = 'rgba(8, 8, 10, 0.92)';
    drawRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, ph * 0.5);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 1.9;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = 10;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  function drawStarburst(ctx, x, y, prog, maxR, count) {
    if (prog <= 0 || prog >= 1) return;
    const n = count || 12;
    const e = easeOutQuart(prog);
    const fade = 1 - smoothstep(0.42, 1.0, prog);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.88)';
    ctx.shadowBlur = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.18;
      const rIn = lerp(maxR * 0.18, maxR * 0.88, e);
      const rOut = lerp(maxR * 0.44, maxR * 1.10, e);
      ctx.lineWidth = (i % 2 === 0 ? 3.0 : 1.9) * (1 - prog * 0.35);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * rIn, y + Math.sin(a) * rIn);
      ctx.lineTo(x + Math.cos(a) * rOut, y + Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawProgressBar(ctx, x, y, w, h, pct, topLabel, bottomPill, alpha, dim) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha * (dim ? 0.45 : 1);
    if (topLabel) {
      ctx.font = '800 20px "Outfit", "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = dim ? 'rgba(255,255,255,0.58)' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = 'rgba(255,255,255,0.45)';
      ctx.shadowBlur = dim ? 0 : 12;
      ctx.fillText(topLabel, x + w * 0.5, y - 13);
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(18, 18, 22, 0.88)';
    drawRoundedRect(ctx, x, y, w, h, 6);
    ctx.fill();

    const fillW = Math.max(0, (w - 4) * clamp(pct, 0, 1));
    if (fillW > 2) {
      ctx.fillStyle = dim ? 'rgba(175,180,190,0.58)' : '#FFFFFF';
      ctx.shadowColor = dim ? 'transparent' : 'rgba(255,255,255,0.88)';
      ctx.shadowBlur = dim ? 0 : 18;
      drawRoundedRect(ctx, x + 2, y + 2, fillW, h - 4, 4);
      ctx.fill();
    }

    ctx.shadowBlur = dim ? 0 : 8;
    ctx.strokeStyle = dim ? 'rgba(255,255,255,0.36)' : 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 2.0;
    drawRoundedRect(ctx, x, y, w, h, 6);
    ctx.stroke();

    if (bottomPill) {
      drawOutlinedPill(ctx, x + w * 0.5, y + h + 30, bottomPill, 1, 0.92, 17);
    }
    ctx.restore();
  }

  function drawHexShield(ctx, cx, cy, r, rot, expandProg, alpha) {
    if (alpha <= 0.005 || expandProg <= 0.01) return;
    const s = easeOutBack(clamp(expandProg, 0, 1));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.24 * s, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(-rot * 0.45);
    ctx.setLineDash([11, 9]);
    ctx.strokeStyle = 'rgba(255,255,255,0.36)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.13 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const drawPoly = (rad, angle, lw, op, glow) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = `rgba(255,255,255,${op})`;
      ctx.lineWidth = lw;
      ctx.shadowColor = glow ? 'rgba(255,255,255,0.90)' : 'transparent';
      ctx.shadowBlur = glow ? 20 : 0;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
        const px = Math.cos(a) * rad * s;
        const py = Math.sin(a) * rad * s;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };

    drawPoly(r * 0.90, -rot * 0.55 + 0.35, 2.0, 0.44, false);
    drawPoly(r, rot * 0.35, 4.2, 1.0, true);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 2. SLEEK COMPACT GLOWING STICKMAN RIG (~212px tall at scale 1.0!)
  //    Coordinates: (x, y) is the GROUND FOOT-CENTER anchor!
  //    Feet rest cleanly at local y = 0; hip ~ -86; shoulder ~ -160; head ~ -186; top ~ -212.
  // ---------------------------------------------------------------------------
  function drawStickman(ctx, opts) {
    const t = opts.t || 0;
    const x = opts.x || 0;
    const y = opts.y || 0; // Ground anchor!
    const scale = opts.scale !== undefined ? opts.scale : 1.0;
    const facing = opts.facing !== undefined ? opts.facing : 1; // +1 right, -1 left
    const dashed = !!opts.dashed;
    const alpha = opts.alpha !== undefined ? opts.alpha : 1;
    if (alpha <= 0.005) return;

    const fDir = facing === 0 ? 1 : facing;
    const lean = opts.lean || 0;          // spine lean radians (+ right, - left)
    const spineCurve = opts.spineCurve || 0; // ergonomic chest slump (+) or proud chest (-)
    const headTilt = opts.headTilt || 0;
    const hipDrop = opts.hipDrop || 0;    // lowers pelvis slightly during recoil/crouch/climb
    const posture = opts.posture || 'standing'; // 'standing' | 'walking' | 'custom_feet'
    const walkPhase = opts.walkPhase || 0;
    const aura = opts.aura !== undefined ? opts.aura : (dashed ? 0 : 0.45);
    const pulseRings = opts.pulseRings || 0; // 0..1 emotional shockwave rings around chest (ref_08!)
    const headPill = opts.headPill || null;
    const seed = opts.seed || 1;

    const breath = Math.sin(t * 2.3 + seed * 1.7);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // (No floor spotlight circle — feet rest cleanly and directly on the ground line!)

    // 1. Soft ambient neon glow aura behind torso
    if (!dashed && aura > 0.01) {
      const ag = ctx.createRadialGradient(0, -118, 6, 0, -118, 128);
      ag.addColorStop(0, `rgba(255,255,255,${(0.11 * aura).toFixed(3)})`);
      ag.addColorStop(0.55, `rgba(255,255,255,${(0.03 * aura).toFixed(3)})`);
      ag.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, -118, 128, 0, Math.PI * 2);
      ctx.fill();
    }

    // Key anatomical spine coordinates (relative to ground 0,0)
    const hipX = (opts.hipX || 0);
    const hipBounce = (posture === 'walking') ? -Math.abs(Math.sin(walkPhase)) * 4.5 : 0;
    const hipY = -88 + hipDrop + hipBounce + breath * 0.9;
    const torsoL = 74;
    const shX = hipX + Math.sin(lean) * torsoL;
    const shY = hipY - Math.cos(lean) * torsoL - breath * 1.1;
    const midSpineX = (hipX + shX) * 0.5 + fDir * spineCurve;
    const midSpineY = (hipY + shY) * 0.5;

    const headX = shX + Math.sin(lean + headTilt) * 28;
    const headY = shY - Math.cos(lean + headTilt) * 28;

    // Optional emotional shockwave rings around torso (signature ref_08!)
    if (pulseRings > 0.01) {
      ctx.save();
      for (let i = 1; i <= 3; i++) {
        const rr = 34 + i * 28 + ((t * 28 + i * 18) % 30) * 0.5;
        ctx.strokeStyle = `rgba(255,255,255,${((0.36 - i * 0.09) * pulseRings).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(midSpineX, midSpineY - 10, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Crisp neon-white stroke setup (double-pass clean neon stickman finish!)
    ctx.strokeStyle = dashed ? 'rgba(255, 255, 255, 0.78)' : '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = dashed ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = dashed ? 10 : 18;
    if (dashed) {
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -t * 16;
    }

    // 3. Articulated Legs (2-Bone IK — true forward-walk biomechanics, flush ground contact!)
    ctx.lineWidth = dashed ? 4.0 : 5.2;
    const LThigh = 47, LShin = 46;
    const groundY = -2.6; // flush bottom of 5.2px round-capped foot directly on FLOOR_Y

    if (posture === 'custom_feet' && opts.footL && opts.footR) {
      const ikL = solveForwardKneeIK(hipX, hipY, opts.footL.x, opts.footL.y, LThigh, LShin, fDir);
      const ikR = solveForwardKneeIK(hipX, hipY, opts.footR.x, opts.footR.y, LThigh, LShin, fDir);
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(ikL.ex, ikL.ey); ctx.lineTo(ikL.fx, ikL.fy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(ikR.ex, ikR.ey); ctx.lineTo(ikR.fx, ikR.fy); ctx.stroke();
    } else if (posture === 'walking') {
      const stride = opts.stride || 32;
      const lift = opts.lift || 16;
      const wDir = opts.walkDir !== undefined ? opts.walkDir : 1; // +1 = forward walk, -1 = backward
      for (let leg = 0; leg < 2; leg++) {
        const ph = walkPhase * wDir + leg * Math.PI;
        // True forward gait: when cos(ph) > 0 foot lifts and swings FORWARD (+fDir);
        // when cos(ph) <= 0 foot plants flat on groundY and pushes BACKWARD (-fDir)!
        const fx = hipX + fDir * Math.sin(ph) * stride;
        const fy = groundY - Math.max(0, Math.cos(ph)) * lift;
        const ik = solveForwardKneeIK(hipX, hipY, fx, fy, LThigh, LShin, fDir);
        ctx.beginPath();
        ctx.moveTo(hipX, hipY); ctx.lineTo(ik.ex, ik.ey); ctx.lineTo(ik.fx, ik.fy);
        ctx.stroke();
      }
    } else {
      const stance = opts.stance || 14;
      const fxL = hipX - stance;
      const fxR = hipX + stance;
      const ikL = solveForwardKneeIK(hipX, hipY, fxL, groundY, LThigh, LShin, fDir);
      const ikR = solveForwardKneeIK(hipX, hipY, fxR, groundY, LThigh, LShin, fDir);
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(ikL.ex, ikL.ey); ctx.lineTo(ikL.fx, ikL.fy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(ikR.ex, ikR.ey); ctx.lineTo(ikR.fx, ikR.fy); ctx.stroke();
    }

    // 4. Sleek Ergonomic Curved Spine (slightly thicker near shoulders, super attractive silhouette!)
    ctx.lineWidth = dashed ? 4.4 : 6.0;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.quadraticCurveTo(midSpineX, midSpineY, shX, shY);
    ctx.stroke();

    // 5. Expressive 2-Bone IK Arms (relative to shoulder!)
    let leftArm = opts.leftArm;
    let rightArm = opts.rightArm;
    const armL1 = 34, armL2 = 32;

    if (!leftArm && !rightArm) {
      if (posture === 'walking') {
        const wDir = opts.walkDir !== undefined ? opts.walkDir : 1;
        const sw = fDir * Math.sin(walkPhase * wDir) * 28;
        leftArm  = { tx: -sw, ty: 50 - Math.max(0, -sw * fDir) * 0.25, bend: fDir };
        rightArm = { tx:  sw, ty: 50 - Math.max(0,  sw * fDir) * 0.25, bend: fDir };
      } else {
        leftArm  = { tx: -18, ty: 56 + breath * 1.2, bend: 1 };
        rightArm = { tx:  18, ty: 56 + breath * 1.2, bend: -1 };
      }
    }

    ctx.lineWidth = dashed ? 3.8 : 4.8;
    const drawArm = (cfg) => {
      if (!cfg) return;
      // Targets are offsets relative to shoulder (dx, dy) unless cfg.abs is true
      const tx = cfg.abs ? cfg.tx : (shX + cfg.tx);
      const ty = cfg.abs ? cfg.ty : (shY + cfg.ty);
      const ik = solveIK2(shX, shY, tx, ty, cfg.L1 || armL1, cfg.L2 || armL2, cfg.bend !== undefined ? cfg.bend : -fDir);
      ctx.beginPath();
      ctx.moveTo(shX, shY); ctx.lineTo(ik.ex, ik.ey); ctx.lineTo(ik.fx, ik.fy);
      ctx.stroke();

      // Subtle glowing pulse ring at extended hand tip when reaching/pointing (exact ref_01 detail!)
      if (cfg.handRing && !dashed) {
        ctx.save();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ik.fx, ik.fy, 13 + Math.sin(t * 4) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };
    drawArm(leftArm);
    drawArm(rightArm);

    // 6. Iconic Sleek Hollow Glowing Circle Head (r = 24, opaque black interior + crisp glowing white rim!)
    ctx.beginPath();
    ctx.arc(headX, headY, 24, 0, Math.PI * 2);
    if (!dashed) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#030305';
      ctx.fill();
      ctx.restore();
    }
    ctx.lineWidth = dashed ? 4.2 : 5.4;
    ctx.stroke();

    // Optional @sq.mindset head pill ("FEAR OF JUDGMENT", "OPINIONS", "YOU")
    if (headPill) {
      ctx.setLineDash([]);
      drawOutlinedPill(ctx, headX, headY - 46, headPill, 1, 0.88, 15);
    }

    ctx.restore();
  }

  global.SQ = {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawRoundedRect, drawTopPill, drawOutlinedPill, drawStarburst, drawProgressBar,
    drawHexShield, drawStickman
  };
})(window);
