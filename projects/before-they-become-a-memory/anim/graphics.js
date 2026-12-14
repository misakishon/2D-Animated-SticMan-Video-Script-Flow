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

  function easeInOutQuart(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  }

  // ---------------------------------------------------------------------------
  // 2. REUSABLE CINEMATIC STAGE, WHIP-SLIDE TRANSITIONS & EMBEDDED OUTFIT CAPTIONS
  // ---------------------------------------------------------------------------
  function drawWorldFloor(ctx, floorY, W) {
    const w = W || 1920;
    const fy = floorY !== undefined ? floorY : 795;
    ctx.save();
    const hg = ctx.createLinearGradient(-1200, fy, w + 1200, fy);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.18, 'rgba(255,255,255,0.24)');
    hg.addColorStop(0.50, 'rgba(255,255,255,0.42)');
    hg.addColorStop(0.82, 'rgba(255,255,255,0.24)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-1200, fy); ctx.lineTo(w + 1200, fy); ctx.stroke();
    ctx.restore();
  }

  function buildCaptionBeats(data) {
    const words = (data && data.words) || [];
    const scenes = (data && data.scenes) || [];
    const sceneEndMap = {};
    for (let i = 0; i < scenes.length; i++) sceneEndMap[scenes[i].id] = scenes[i].end;

    const rawBeats = [];
    let cur = [];
    let curChars = 0;

    function flush() {
      if (!cur.length) return;
      rawBeats.push({
        sceneId: cur[0].sceneId,
        words: cur.slice(),
        start: cur[0].start,
        end: cur[cur.length - 1].end
      });
      cur = [];
      curChars = 0;
    }

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const prev = cur.length ? cur[cur.length - 1] : null;
      const gap = prev ? (w.start - prev.end) : 0;

      if (prev && (w.sceneId !== prev.sceneId || (gap >= 0.38 && cur.length >= 2))) flush();

      const nextChars = curChars + (cur.length ? 1 : 0) + w.upper.length;
      if (cur.length >= 6 || (cur.length >= 3 && nextChars > 34)) flush();

      cur.push(w);
      curChars += (cur.length > 1 ? 1 : 0) + w.upper.length;

      const lastChar = w.upper.slice(-1);
      const isTerminal = lastChar === '!' || lastChar === '?' || lastChar === '.' || w.upper.endsWith('?!"') || w.upper.endsWith('."');
      const isComma = lastChar === ',' || w.upper.endsWith(',"');
      if (isTerminal || (isComma && cur.length >= 3)) flush();
    }
    flush();

    const beats = [];
    for (let i = 0; i < rawBeats.length; i++) {
      const b = rawBeats[i];
      const prev = beats.length ? beats[beats.length - 1] : null;
      if (b.words.length === 1 && prev && prev.sceneId === b.sceneId && prev.words.length >= 3) {
        const prevLast = prev.words[prev.words.length - 1].upper;
        if (!/[.!?]"?$/.test(prevLast) && (b.start - prev.end) < 0.28) {
          const moved = prev.words.pop();
          prev.end = prev.words[prev.words.length - 1].end;
          b.words.unshift(moved);
          b.start = b.words[0].start;
        }
      }
      beats.push(b);
    }

    const DANGLE = { AND: 1, BUT: 1, OR: 1, IF: 1, TO: 1, OF: 1, THE: 1, A: 1, MY: 1, YOUR: 1 };
    for (let i = 0; i < beats.length - 1; i++) {
      const b = beats[i], next = beats[i + 1];
      if (b.sceneId !== next.sceneId || b.words.length < 3) continue;
      const last = b.words[b.words.length - 1];
      if (DANGLE[last.upper] && !/[.!?,]"?$/.test(last.upper)) {
        b.words.pop();
        b.end = b.words[b.words.length - 1].end;
        next.words.unshift(last);
        next.start = next.words[0].start;
      }
    }

    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const next = beats[i + 1];
      const scEnd = sceneEndMap[b.sceneId] || (b.end + 0.5);
      b.displayStart = Math.max(0, b.start - 0.12);
      if (next && next.sceneId === b.sceneId) {
        const nextIn = Math.max(b.end + 0.02, next.start - 0.12);
        b.displayEnd = Math.min(nextIn, b.end + 0.34);
      } else {
        b.displayEnd = Math.min(scEnd - 0.10, b.end + 0.42);
      }
      if (b.displayEnd < b.end + 0.04) b.displayEnd = b.end + 0.04;
    }
    return beats;
  }

  function drawEmbeddedCaptions(ctx, t, sc, beats, opts) {
    if (!beats || !beats.length) return;
    const W = (opts && opts.width) || 1920;
    const baseY = (opts && opts.y) || 204;

    let beat = null;
    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      if (b.sceneId !== sc.id) continue;
      if (t >= b.displayStart && t <= b.displayEnd) { beat = b; break; }
    }
    if (!beat) return;

    const enterP = easeOutQuart(clamp((t - beat.displayStart) / 0.22, 0, 1));
    const exitP  = easeOutCubic(clamp((beat.displayEnd - t) / 0.18, 0, 1));
    const beatAlpha = enterP * exitP;
    if (beatAlpha <= 0.004) return;

    const cy = baseY + lerp(16, 0, enterP) - lerp(10, 0, exitP) + Math.sin(t * 1.9) * 2.2;

    let activeEmpWord = null, activeEmpP = 0;
    for (let i = 0; i < beat.words.length; i++) {
      const w = beat.words[i];
      if (!w.emphasis) continue;
      const ep = smoothstep(w.start - 0.06, w.start + 0.10, t) * (1 - smoothstep(w.end + 0.05, w.end + 0.38, t));
      if (ep > activeEmpP) { activeEmpP = ep; activeEmpWord = w; }
    }

    ctx.save();
    ctx.globalAlpha = beatAlpha;

    // 1. Soft atmospheric mist behind text
    ctx.save();
    ctx.translate(W * 0.5, cy);
    ctx.scale(1, 0.32);
    const mistR = 540 + activeEmpP * 110;
    const mg = ctx.createRadialGradient(0, 0, 10, 0, 0, mistR);
    mg.addColorStop(0, `rgba(255, 255, 255, ${(0.068 + activeEmpP * 0.032).toFixed(3)})`);
    mg.addColorStop(0.55, 'rgba(255, 255, 255, 0.020)');
    mg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(0, 0, mistR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 2. Deep architectural watermark echo on power words
    if (activeEmpWord && activeEmpP > 0.01) {
      const ghostTxt = activeEmpWord.upper.replace(/[".,]/g, '');
      const ghostScale = lerp(0.94, 1.07, easeOutQuart(clamp((t - activeEmpWord.start) / 0.45, 0, 1)));
      ctx.save();
      ctx.translate(W * 0.5, cy - 2);
      ctx.scale(ghostScale, ghostScale);
      ctx.font = '900 148px "Outfit", "Segoe UI Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.048 * activeEmpP * beatAlpha).toFixed(4)})`;
      ctx.fillText(ghostTxt, 0, 0);
      ctx.restore();
    }

    // 3. Pre-measured peak-scale fixed word slots (zero horizontal jitter!)
    const baseSize = 54, empSize = 60, wordGap = 30;
    const slots = [];
    let totalW = 0;
    for (let i = 0; i < beat.words.length; i++) {
      const w = beat.words[i];
      const fs = w.emphasis ? empSize : baseSize;
      ctx.font = `${w.emphasis ? 900 : 700} ${fs}px "Outfit", "Segoe UI", sans-serif`;
      const rawW = ctx.measureText(w.upper).width;
      const slotW = rawW * (w.emphasis ? 1.13 : 1.05);
      slots.push({ w, fs, tw: rawW, slotW });
      totalW += slotW + (i > 0 ? wordGap : 0);
    }

    const fitScale = totalW > 1540 ? (1540 / totalW) : 1.0;

    ctx.save();
    ctx.translate(W * 0.5, cy);
    ctx.scale(fitScale, fitScale);

    let cursorX = -totalW * 0.5;
    for (let i = 0; i < slots.length; i++) {
      const sl = slots[i], w = sl.w;
      const cxWord = cursorX + sl.slotW * 0.5;
      cursorX += sl.slotW + wordGap;

      const arriveP = easeOutCubic(clamp((t - (w.start - 0.05)) / 0.14, 0, 1));
      const activeP = smoothstep(w.start - 0.05, w.start + 0.08, t) * (1 - smoothstep(w.end + 0.02, w.end + 0.22, t));
      let weight = 300;
      if (activeP > 0.25) weight = w.emphasis ? 900 : 700;
      else if (arriveP > 0.5) weight = w.emphasis ? 700 : 500;

      const wordAlpha = clamp(lerp(lerp(0.25, 0.78, arriveP), 1.0, activeP), 0, 1);
      const liftY = lerp(5, 0, arriveP) - activeP * (w.emphasis ? 5.5 : 3.0);
      const popScale = 1.0 + activeP * (w.emphasis ? 0.13 : 0.06);

      ctx.save();
      ctx.translate(cxWord, liftY);
      ctx.scale(popScale, popScale);
      ctx.font = `${weight} ${sl.fs}px "Outfit", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (activeP > 0.04) {
        ctx.shadowColor = `rgba(255, 255, 255, ${(0.88 * activeP).toFixed(3)})`;
        ctx.shadowBlur = w.emphasis ? (30 * activeP) : (20 * activeP);
        ctx.fillStyle = `rgba(255, 255, 255, ${(wordAlpha * beatAlpha).toFixed(4)})`;
        ctx.fillText(w.upper, 0, 0);
      }

      ctx.shadowColor = arriveP > 0.2 ? `rgba(255, 255, 255, ${(0.34 + activeP * 0.45).toFixed(3)})` : 'transparent';
      ctx.shadowBlur = arriveP > 0.2 ? (6 + activeP * 8) : 0;
      ctx.fillStyle = `rgba(255, 255, 255, ${(wordAlpha * beatAlpha).toFixed(4)})`;
      ctx.fillText(w.upper, 0, 0);

      if (w.emphasis && activeP > 0.04) {
        const sweep = easeOutQuart(clamp((t - w.start) / Math.max(0.14, (w.end - w.start) * 0.75), 0, 1));
        const halfUW = (sl.tw * 0.54) * sweep;
        if (halfUW > 4) {
          const uy = sl.fs * 0.54;
          const ug = ctx.createLinearGradient(-halfUW, uy, halfUW, uy);
          ug.addColorStop(0, 'rgba(255,255,255,0)');
          ug.addColorStop(0.22, `rgba(255,255,255,${(0.92 * activeP).toFixed(3)})`);
          ug.addColorStop(0.78, `rgba(255,255,255,${(0.92 * activeP).toFixed(3)})`);
          ug.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = ug;
          ctx.lineWidth = 2.4;
          ctx.shadowColor = '#FFFFFF';
          ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.moveTo(-halfUW, uy); ctx.lineTo(halfUW, uy); ctx.stroke();
        }
      }
      ctx.restore();
    }
    ctx.restore();

    // 4. Whisper-thin ambient horizon thread beneath beat
    const threadW = Math.min(540, Math.max(190, totalW * fitScale * 0.52));
    const threadY = cy + 52;
    const beatProg = clamp((t - beat.start) / Math.max(0.18, beat.end - beat.start), 0, 1);

    const tg = ctx.createLinearGradient(W * 0.5 - threadW * 0.5, threadY, W * 0.5 + threadW * 0.5, threadY);
    tg.addColorStop(0, 'rgba(255,255,255,0)');
    tg.addColorStop(0.5, 'rgba(255,255,255,0.20)');
    tg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(W * 0.5 - threadW * 0.5, threadY); ctx.lineTo(W * 0.5 + threadW * 0.5, threadY); ctx.stroke();

    const litHalf = threadW * 0.5 * easeOutCubic(beatProg);
    if (litHalf > 2) {
      const lg = ctx.createLinearGradient(W * 0.5 - litHalf, threadY, W * 0.5 + litHalf, threadY);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, 'rgba(255,255,255,0.78)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 2.0;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(W * 0.5 - litHalf, threadY); ctx.lineTo(W * 0.5 + litHalf, threadY); ctx.stroke();
    }

    ctx.restore();
  }

  // Plug-and-play Cinematic Stage Mounter (Camera zooms + optical-blur whip transitions + Outfit captions!)
  function mountCinematicStage(cfg) {
    const W = (cfg && cfg.width) || 1920;
    const H = (cfg && cfg.height) || 1080;
    const FLOOR_Y = (cfg && cfg.floorY) || 795;
    const renderers = (cfg && cfg.renderers) || {};
    const getSceneCamera = (cfg && cfg.getSceneCamera) || (() => ({ zoom: 1.0, focusX: W * 0.5, focusY: 680 }));
    const enableCaptions = (cfg && cfg.enableCaptions !== false);
    const captionY = (cfg && cfg.captionY) || 204;

    const stars = [];
    for (let i = 0; i < 90; i++) {
      stars.push({
        x: hash(i * 19.1 + 7) * W, y: hash(i * 29.3 + 11) * H,
        r: 0.9 + hash(i * 13.3 + 5) * 1.8,
        vx: (hash(i * 7.9 + 3) - 0.5) * 15, vy: -(6 + hash(i * 15.7 + 9) * 18),
        ph: hash(i * 23.7 + 2) * Math.PI * 2, a: 0.16 + hash(i * 31.9 + 6) * 0.42
      });
    }

    let canvas, ctx, beatsCache = null;

    function drawBackdrop(t) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.54, 45, W * 0.5, H * 0.54, 900);
      vg.addColorStop(0, 'rgba(44, 46, 54, 0.36)');
      vg.addColorStop(0.55, 'rgba(18, 19, 24, 0.18)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      for (let i = 0; i < stars.length; i++) {
        const p = stars[i];
        const x = ((p.x + t * p.vx + Math.sin(t * 0.55 + p.ph) * 16) % W + W) % W;
        const y = ((p.y + t * p.vy) % H + H) % H;
        const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + p.ph);
        ctx.fillStyle = `rgba(255, 255, 255, ${(p.a * tw).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawSceneLayer(sc, t, layerAlpha, slideX, transZoom, blurPx, includeFloor) {
      if (layerAlpha <= 0.004) return;
      const fn = renderers[sc.id];
      if (!fn) return;
      const tc = clamp(t, sc.start, sc.end);
      const cam = getSceneCamera(sc, tc);
      const z = cam.zoom * (transZoom || 1.0);
      ctx.save();
      ctx.globalAlpha = clamp(layerAlpha, 0, 1);
      if (blurPx && blurPx > 0.35) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
      ctx.translate(W * 0.5 + slideX, 680);
      ctx.scale(z, z);
      ctx.translate(-cam.focusX, -cam.focusY);
      if (includeFloor) drawWorldFloor(ctx, FLOOR_Y, W);
      fn(ctx, tc, sc);
      ctx.restore();
    }

    function renderAt(t) {
      const data = global.STORY_DATA;
      if (!ctx || !data) return;
      t = clamp(t, 0, data.duration);
      drawBackdrop(t);

      let scIdx = data.scenes.length - 1;
      for (let i = 0; i < data.scenes.length; i++) {
        if (t >= data.scenes[i].start && t < data.scenes[i].end) { scIdx = i; break; }
      }
      const sc = data.scenes[scIdx];

      let punchZoom = 1.0, punchX = 0, punchY = 0;
      const allWords = data.words || [];
      for (let i = 0; i < allWords.length; i++) {
        const w = allWords[i];
        if (!w.emphasis) continue;
        const dt = t - w.start;
        if (dt >= 0 && dt < 0.20) {
          const decay = Math.exp(-dt * 20);
          punchZoom += 0.008 * decay;
          punchX += Math.sin(dt * 85) * 2.2 * decay;
          punchY += Math.cos(dt * 72) * 1.4 * decay;
          break;
        }
      }

      const TRANS_HALF = 0.21;
      let transPrev = null, transNext = null, transU = 0;
      for (let i = 0; i < data.scenes.length - 1; i++) {
        const bnd = data.scenes[i].end;
        if (t >= bnd - TRANS_HALF && t <= bnd + TRANS_HALF) {
          transPrev = data.scenes[i]; transNext = data.scenes[i + 1];
          transU = clamp((t - (bnd - TRANS_HALF)) / (TRANS_HALF * 2), 0, 1);
          break;
        }
      }

      ctx.save();
      if (punchZoom !== 1.0) {
        ctx.translate(W * 0.5 + punchX, H * 0.5 + punchY);
        ctx.scale(punchZoom, punchZoom);
        ctx.translate(-W * 0.5, -H * 0.5);
      }

      if (transPrev && transNext) {
        const p = easeInOutQuart(transU);
        const vel = Math.sin(transU * Math.PI);
        const blurPx = vel * 9.5;
        const outAlpha = 1 - smoothstep(0.18, 0.72, p);
        const inAlpha  = smoothstep(0.28, 0.82, p);

        const cPrev = getSceneCamera(transPrev, transPrev.end);
        const cNext = getSceneCamera(transNext, transNext.start);
        const yPrev = 680 + (FLOOR_Y - cPrev.focusY) * cPrev.zoom * (1.0 - p * 0.05);
        const yNext = 680 + (FLOOR_Y - cNext.focusY) * cNext.zoom * (0.95 + p * 0.05);
        const floorScreenY = lerp(yPrev, yNext, p);
        ctx.save();
        const hg = ctx.createLinearGradient(0, floorScreenY, W, floorScreenY);
        hg.addColorStop(0, 'rgba(255,255,255,0)');
        hg.addColorStop(0.10, 'rgba(255,255,255,0.24)');
        hg.addColorStop(0.50, 'rgba(255,255,255,0.42)');
        hg.addColorStop(0.90, 'rgba(255,255,255,0.24)');
        hg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = hg; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, floorScreenY); ctx.lineTo(W, floorScreenY); ctx.stroke();
        ctx.restore();

        drawSceneLayer(transPrev, t, outAlpha, -p * W, 1.0 - p * 0.05, blurPx, false);
        drawSceneLayer(transNext, t, inAlpha,  (1 - p) * W, 0.95 + p * 0.05, blurPx, false);
      } else {
        drawSceneLayer(sc, t, 1.0, 0, 1.0, 0, true);
      }
      ctx.restore();

      if (enableCaptions) {
        if (!beatsCache) beatsCache = buildCaptionBeats(data);
        const activeCam = getSceneCamera(sc, t);
        const capZoom = lerp(1.0, activeCam.zoom, 0.14) * punchZoom;
        const capPanX = (W * 0.5 - activeCam.focusX) * 0.06 + punchX * 0.6;
        ctx.save();
        ctx.translate(W * 0.5 + capPanX, captionY + punchY * 0.5);
        ctx.scale(capZoom, capZoom);
        ctx.translate(-W * 0.5, -captionY);
        drawEmbeddedCaptions(ctx, t, sc, beatsCache, { width: W, y: captionY });
        ctx.restore();
      }

      let black = 0;
      if (t < 0.36) black = Math.max(black, 1 - smoothstep(0.0, 0.36, t));
      const rem = data.duration - t;
      if (rem < 1.10) black = Math.max(black, 1 - smoothstep(0.0, 1.10, rem));
      if (black > 0.004) {
        ctx.fillStyle = `rgba(0,0,0,${clamp(black, 0, 1).toFixed(4)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    function renderFrame(frameIdx, mime) {
      const fps = (global.STORY_DATA && global.STORY_DATA.fps) || 60;
      renderAt(frameIdx / fps);
      return canvas.toDataURL(mime || 'image/png');
    }

    const ready = new Promise(resolve => {
      const init = async () => {
        if (document.fonts) {
          try {
            await Promise.all([
              document.fonts.load('300 54px "Outfit"'),
              document.fonts.load('500 54px "Outfit"'),
              document.fonts.load('700 54px "Outfit"'),
              document.fonts.load('900 60px "Outfit"')
            ]);
            await document.fonts.ready;
          } catch (_) {}
        }
        canvas = document.getElementById('stage');
        canvas.width = W; canvas.height = H;
        ctx = canvas.getContext('2d', { alpha: false });
        renderAt(0);
        resolve();
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
      else init();
    });

    const api = {
      ready,
      get duration() { return (global.STORY_DATA && global.STORY_DATA.duration) || 60; },
      get fps() { return (global.STORY_DATA && global.STORY_DATA.fps) || 60; },
      renderAt, renderFrame
    };
    global.SQStory = api;
    return api;
  }

  global.SQ = {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeInOutQuart, easeOutBack, hash,
    drawRoundedRect, drawTopPill, drawOutlinedPill, drawStarburst, drawProgressBar,
    drawHexShield, drawStickman, drawWorldFloor, buildCaptionBeats, drawEmbeddedCaptions, mountCinematicStage
  };
})(window);
