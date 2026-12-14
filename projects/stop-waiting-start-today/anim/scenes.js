// Story #2: "Stop Waiting. Start Today." — Sleek Glowing Stickman & Synchronized Motion-Graphics Director
// 1920x1080, 60fps deterministic | Consistent compact stickman sizing (scale 1.0) | Word-synced actions!
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawTopPill, drawOutlinedPill, drawStarburst, drawProgressBar,
    drawHexShield, drawStickman
  } = S;

  const W = 1920, H = 1080;
  const FLOOR_Y = 898;

  // Deterministic ambient cosmic starlight dust
  const STARS = [];
  for (let i = 0; i < 90; i++) {
    STARS.push({
      x: hash(i * 19.3 + 5) * W,
      y: hash(i * 29.7 + 7) * H,
      r: 0.9 + hash(i * 11.1 + 3) * 1.8,
      vx: (hash(i * 7.7 + 2) - 0.5) * 16,
      vy: -(7 + hash(i * 13.3 + 9) * 18),
      ph: hash(i * 21.1 + 4) * Math.PI * 2,
      a: 0.16 + hash(i * 31.3 + 6) * 0.42
    });
  }

  function drawStageBackdrop(ctx, t) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Signature soft center charcoal spotlight glow
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.54, 40, W * 0.5, H * 0.54, 880);
    vg.addColorStop(0, 'rgba(42, 44, 52, 0.35)');
    vg.addColorStop(0.55, 'rgba(18, 19, 24, 0.18)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Floating starlight dust
    ctx.save();
    for (let i = 0; i < STARS.length; i++) {
      const p = STARS[i];
      const x = ((p.x + t * p.vx + Math.sin(t * 0.55 + p.ph) * 16) % W + W) % W;
      const y = ((p.y + t * p.vy) % H + H) % H;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + p.ph);
      ctx.fillStyle = `rgba(255, 255, 255, ${(p.a * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Horizon line
    ctx.save();
    const hg = ctx.createLinearGradient(0, FLOOR_Y, W, FLOOR_Y);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.12, 'rgba(255,255,255,0.22)');
    hg.addColorStop(0.50, 'rgba(255,255,255,0.36)');
    hg.addColorStop(0.88, 'rgba(255,255,255,0.22)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y); ctx.lineTo(W, FLOOR_Y);
    ctx.stroke();
    ctx.restore();
  }

  // Helper: find exact timestamp of a phrase inside a scene
  function getScenePhrases(sceneId) {
    return (global.STORY_DATA && global.STORY_DATA.phrases || []).filter(p => p.sceneId === sceneId);
  }

  // ---------------------------------------------------------------------------
  // CUSTOM GLOWING VECTOR INFOGRAPHICS
  // ---------------------------------------------------------------------------

  function drawHourglass(ctx, cx, cy, w, h, sandProg, t, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.82)';
    ctx.shadowBlur = 16;

    const hw = w * 0.5, hh = h * 0.5;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(cx - hw - 12, cy - hh); ctx.lineTo(cx + hw + 12, cy - hh);
    ctx.moveTo(cx - hw - 12, cy + hh); ctx.lineTo(cx + hw + 12, cy + hh);
    ctx.stroke();

    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - hw, cy - hh);
    ctx.bezierCurveTo(cx - hw, cy - hh * 0.25, cx - 9, cy - 11, cx - 7, cy);
    ctx.bezierCurveTo(cx - 9, cy + 11, cx - hw, cy + hh * 0.25, cx - hw, cy + hh);
    ctx.moveTo(cx + hw, cy - hh);
    ctx.bezierCurveTo(cx + hw, cy - hh * 0.25, cx + 9, cy - 11, cx + 7, cy);
    ctx.bezierCurveTo(cx + 9, cy + 11, cx + hw, cy + hh * 0.25, cx + hw, cy + hh);
    ctx.stroke();

    const rem = clamp(1 - sandProg, 0.08, 0.92);
    const bot = clamp(sandProg, 0.08, 0.92);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3);
    ctx.lineTo(cx - hw * 0.72 * rem, cy - hh * 0.78 * rem - 3);
    ctx.lineTo(cx + hw * 0.72 * rem, cy - hh * 0.78 * rem - 3);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.82, cy + hh - 3);
    ctx.lineTo(cx + hw * 0.82, cy + hh - 3);
    ctx.lineTo(cx, cy + hh - 8 - hh * 0.72 * bot);
    ctx.closePath(); ctx.fill();

    for (let i = 0; i < 6; i++) {
      const f = ((t * 2.4 + i / 6) % 1);
      const sy = lerp(cy + 4, cy + hh - 14 - hh * 0.65 * bot, f);
      ctx.beginPath(); ctx.arc(cx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    const dayNum = Math.min(365, Math.max(1, Math.round(lerp(1, 365, sandProg))));
    drawOutlinedPill(ctx, cx, cy - hh - 36, `WAITING: DAY ${dayNum}`, 1, 0.95, 17);
    drawOutlinedPill(ctx, cx, cy + hh + 34, 'TIME WASTED', 1, 0.90, 16);
    ctx.restore();
  }

  function drawOverthinkingSpiral(ctx, cx, cy, maxR, rot, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.9;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.75)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    const turns = 4.2, pts = 140;
    for (let i = 0; i <= pts; i++) {
      const f = i / pts;
      const a = f * turns * Math.PI * 2;
      const r = f * maxR;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawEmptyDoorway(ctx, cx, baseY, w, h, crossProg, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const x0 = cx - w * 0.5, y0 = baseY - h;

    const dg = ctx.createLinearGradient(cx, y0, cx, baseY);
    dg.addColorStop(0, 'rgba(255,255,255,0.065)');
    dg.addColorStop(1, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = dg;
    ctx.fillRect(x0, y0, w, h);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.shadowColor = 'rgba(255,255,255,0.75)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(x0, baseY); ctx.lineTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.lineTo(x0 + w, baseY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.30)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(x0 + w * 0.24, y0 + 16); ctx.lineTo(x0 + w * 0.24, baseY - 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated subtle X appearing inside empty doorway right on "NOBODY IS COMING!"
    if (crossProg > 0.01) {
      const cp = easeOutCubic(clamp(crossProg, 0, 1));
      const r = 24;
      const my = y0 + h * 0.5;
      ctx.strokeStyle = `rgba(255,255,255,${(0.55 * cp).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx - r, my - r); ctx.lineTo(lerp(cx - r, cx + r, cp), lerp(my - r, my + r, cp));
      ctx.moveTo(cx + r, my - r); ctx.lineTo(lerp(cx + r, cx - r, cp), lerp(my - r, my + r, cp));
      ctx.stroke();
    }

    drawOutlinedPill(ctx, cx, y0 - 32, '0 SAVIORS', 1, 0.94, 17);
    ctx.restore();
  }

  function drawMotivationVsDiscipline(ctx, x, y, w, h, prog, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h);
    ctx.stroke();

    const steps = 110;
    const maxS = Math.max(2, Math.floor(steps * clamp(prog, 0, 1)));

    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([9, 8]);
    ctx.beginPath();
    for (let i = 0; i <= maxS; i++) {
      const f = i / steps;
      const gx = x + f * w;
      const gy = y + h * 0.65 - Math.sin(f * Math.PI * 5.2) * (h * 0.25);
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
    }
    ctx.stroke();
    ctx.restore();

    let lx = x, ly = y + h - 18;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (let i = 0; i <= maxS; i++) {
      const f = i / steps;
      const gx = x + f * w;
      const gy = y + h - 18 - Math.pow(f, 1.35) * (h * 0.84);
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      lx = gx; ly = gy;
    }
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();

    drawOutlinedPill(ctx, x + w * 0.74, y + h * 0.80, 'MOTIVATION', smoothstep(0.15, 0.35, prog) * 0.62, 0.86, 15);
    drawOutlinedPill(ctx, x + w * 0.74, y + 24, 'DISCIPLINE', smoothstep(0.32, 0.62, prog), 0.98, 18);
    ctx.restore();
  }

  function drawFutureFork(ctx, x, y, w, h, topProg, botProg, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const baseY = y + h - 20;
    const steps = 100;

    // Origin dot ("TODAY")
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, baseY, 6.5, 0, Math.PI * 2); ctx.fill();
    drawOutlinedPill(ctx, x, baseY + 34, 'TODAY', 1, 0.90, 15);

    // Lower dim flat dashed path ("SAME EXCUSES") — draws right on "OR THE EXACT SAME EXCUSES!"
    if (botProg > 0.01) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.38)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([10, 9]);
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x + w * clamp(botProg, 0, 1), baseY);
      ctx.stroke();
      ctx.restore();
      drawOutlinedPill(ctx, x + w * 0.78, baseY + 34, 'SAME EXCUSES', smoothstep(0.25, 0.65, botProg) * 0.62, 0.88, 15);
    }

    // Upper skyrocketing glowing curve ("YOUR NEW LIFE")
    const maxS = Math.max(2, Math.floor(steps * clamp(topProg, 0, 1)));
    let lx = x, ly = baseY;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    for (let i = 0; i <= maxS; i++) {
      const f = i / steps;
      const gx = x + f * w;
      const gy = baseY - Math.pow(f, 1.85) * (h * 0.88);
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      lx = gx; ly = gy;
    }
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(lx, ly, 8, 0, Math.PI * 2); ctx.fill();
    if (topProg > 0.55) {
      drawOutlinedPill(ctx, lx - 24, ly - 42, 'YOUR NEW LIFE', smoothstep(0.55, 0.85, topProg), 0.98, 18);
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: WAKE UP [0.00s -> 7.08s]
  // Exact beat sync:
  //   P0 (0.50s) "STOP LYING TO YOURSELF!" -> Action 0% + Hourglass appears
  //   P1 (2.50s) "WAITING FOR THE RIGHT TIME…" -> Stickman checks wrist nervously
  //   P2 (4.74s) "SCARED TO LOOK STUPID TRYING!" -> Dashed FEAR appears & stickman recoils with shockwave!
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const ph = getScenePhrases(1);
    const tP1 = ph[1] ? ph[1].start : sc.start + 2.4;
    const tP2 = ph[2] ? ph[2].start : sc.start + 4.7;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.55, 0, 1));
    const checkWrist = smoothstep(tP1 - 0.1, tP1 + 0.45, t) * (1 - smoothstep(tP2 - 0.1, tP2 + 0.25, t));
    const fearIn = easeOutCubic(clamp((t - tP2 + 0.15) / 0.55, 0, 1));

    // Action bar stuck at 0% on far left
    drawProgressBar(ctx, 185, 705, 240, 26, 0.02, 'ACTION TAKEN', '0%', enter, true);

    // Sleek compact stickman (scale 1.0, exact consistent sizing!)
    const hx = lerp(635, 595, fearIn);
    const lean = lerp(0.04, -0.14, fearIn) + checkWrist * 0.08;
    const rArm = fearIn > 0.05
      ? { tx: lerp(26, 38, fearIn), ty: lerp(18, -6, fearIn), bend: 1 }
      : { tx: lerp(18, 34, checkWrist), ty: lerp(54, 16, checkWrist), bend: 1 };
    const lArm = fearIn > 0.05
      ? { tx: lerp(-18, 22, fearIn), ty: lerp(54, 14, fearIn), bend: 1 }
      : { tx: -18, ty: 54, bend: 1 };

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean, spineCurve: lerp(6, -4, fearIn), headTilt: lerp(0.08, -0.08, fearIn),
      hipDrop: fearIn * 6,
      pulseRings: fearIn * 0.9,
      aura: 0.65, seed: 1,
      leftArm: lArm, rightArm: rArm
    });

    // Hourglass smoothly draining from DAY 1 -> DAY 365
    const sandP = clamp((t - sc.start) / sc.duration, 0, 1);
    drawHourglass(ctx, 1085, 700, 128, 212, sandP, t, enter);

    // Dashed FEAR OF JUDGMENT stickman slides cleanly in right on "SCARED TO LOOK STUPID TRYING!"
    if (fearIn > 0.01) {
      const fx = lerp(1610, 1480, fearIn);
      drawStickman(ctx, {
        t, x: fx, y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true,
        alpha: fearIn * 0.85, headPill: 'FEAR OF JUDGMENT',
        lean: -0.06, seed: 12,
        leftArm: { tx: -54, ty: 2, bend: -1 },
        rightArm: { tx: -34, ty: 22, bend: -1 }
      });
      if (t > tP2 && t < tP2 + 0.55) {
        drawStarburst(ctx, fx - 58, FLOOR_Y - 156, (t - tP2) / 0.55, 52, 10);
      }
    }
  }

  // =========================================================================
  // SCENE 2: OVERTHINKING [7.08s -> 14.12s]
  // Exact beat sync:
  //   P0 (7.30s) "HOURS PLANNING... REHEARSING EVERY FAILURE" -> Stickman paces then holds head + spiral spins!
  //   P1 (11.22s) "BUILDING A CAGE OUT OF EXCUSES!" -> 4 Glowing Cage Bars slam cleanly around stickman!
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const ph = getScenePhrases(2);
    const tCage = ph[1] ? ph[1].start : sc.start + 4.0;
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const localT = t - sc.start;

    const paceEnd = Math.max(0.8, tCage - sc.start - 0.6);
    const isPacing = localT < paceEnd;
    const holdHead = smoothstep(paceEnd - 0.35, paceEnd + 0.25, localT);

    // Stickman paces tightly left-right, then stops at center of cage & grips head in stress!
    const baseX = 640;
    const paceX = isPacing ? Math.sin(localT * 2.4) * 48 : 0;
    const heroX = lerp(baseX + paceX, baseX, holdHead);
    const paceDir = isPacing ? (Math.cos(localT * 2.4) >= 0 ? 1 : -1) : 1;

    // Hands smoothly rise to hold both sides of the head (elbows flared cleanly outward!)
    const headArmsL = { tx: lerp(-18, -22, holdHead), ty: lerp(54, -22, holdHead), bend: -1 };
    const headArmsR = { tx: lerp(18, 22, holdHead),   ty: lerp(54, -22, holdHead), bend: 1 };

    drawStickman(ctx, {
      t, x: heroX, y: FLOOR_Y, scale: 1.0,
      facing: holdHead > 0.5 ? 1 : paceDir,
      alpha: enter,
      posture: holdHead > 0.45 ? 'standing' : 'walking',
      walkPhase: localT * 4.5,
      lean: holdHead * 0.08,
      spineCurve: holdHead * 10,
      headTilt: holdHead * 0.16,
      pulseRings: holdHead * 0.55,
      aura: 0.55, seed: 2,
      leftArm: holdHead > 0.1 ? headArmsL : undefined,
      rightArm: holdHead > 0.1 ? headArmsR : undefined
    });

    // Descending Glowing Cage Bars right on "AND BUILDING A CAGE OUT OF EXCUSES!"
    const cageP = clamp((t - tCage + 0.08) / 0.72, 0, 1);
    if (cageP > 0.01) {
      const barXs = [baseX - 135, baseX - 55, baseX + 55, baseX + 135];
      const topY = FLOOR_Y - 295;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 4.0;
      ctx.shadowColor = 'rgba(255,255,255,0.82)';
      ctx.shadowBlur = 16;
      for (let i = 0; i < barXs.length; i++) {
        const bp = clamp(cageP * 1.4 - i * 0.10, 0, 1);
        const yb = lerp(topY, FLOOR_Y, easeOutQuart(bp));
        ctx.beginPath(); ctx.moveTo(barXs[i], topY); ctx.lineTo(barXs[i], yb); ctx.stroke();
        // Crisp starburst right as each bar slams onto floor!
        if (bp >= 0.92) {
          const hitAge = clamp((t - (tCage + 0.48 + i * 0.05)) / 0.35, 0, 1);
          if (hitAge > 0 && hitAge < 1) drawStarburst(ctx, barXs[i], FLOOR_Y, hitAge, 34, 8);
        }
      }
      ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(barXs[0] - 14, topY); ctx.lineTo(barXs[3] + 14, topY); ctx.stroke();
      ctx.restore();
    }

    // Large spinning glowing Overthinking Spiral + orbiting excuse pills on right
    const spX = 1325, spY = 678;
    drawOverthinkingSpiral(ctx, spX, spY, 146, t * 1.65, enter);
    drawOutlinedPill(ctx, spX, spY + 188, 'OVERTHINKING LOOP', enter, 0.95, 17);

    const pillDefs = [
      { txt: 'WHAT IF?',  x: spX - 185, y: spY - 98, at: sc.start + 0.8 },
      { txt: 'TOO LATE',  x: spX + 185, y: spY - 82, at: sc.start + 1.8 },
      { txt: 'NOT READY', x: spX - 190, y: spY + 78, at: sc.start + 2.8 },
      { txt: 'EXCUSES',   x: spX + 185, y: spY + 86, at: tCage + 0.2 }
    ];
    for (const pl of pillDefs) {
      const pop = easeOutBack(clamp((t - pl.at) / 0.34, 0, 1));
      if (pop > 0.01) {
        drawOutlinedPill(ctx, pl.x, pl.y + Math.sin(t * 2.4 + pl.at) * 5, pl.txt, clamp(pop, 0, 1) * enter, lerp(0.7, 0.92, pop), 15);
      }
    }
  }

  // =========================================================================
  // SCENE 3: THE TRUTH [14.12s -> 21.48s]
  // Exact beat sync:
  //   P0 (14.42s) "LISTEN TO ME!" -> Stickman gazes left at glowing Empty Doorway
  //   P1 (15.54s) "NOBODY IS COMING TO SAVE YOU!" -> X draws inside door; stickman turns right!
  //   P2 (17.54s) "HAND YOU THE LIFE YOU KEEP DAYDREAMING ABOUT!" -> DREAMING 96% vs DOING 4%!
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const ph = getScenePhrases(3);
    const tNobody = ph[1] ? ph[1].start : sc.start + 1.4;
    const tDream  = ph[2] ? ph[2].start : sc.start + 3.4;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const turnRight = smoothstep(tNobody + 0.55, tNobody + 1.15, t);
    const crossP = clamp((t - tNobody) / 0.65, 0, 1);

    // Empty glowing doorway on left
    drawEmptyDoorway(ctx, 325, FLOOR_Y, 178, 305, crossP, enter);

    // Stickman looks left expectantly -> lowers arm & turns decisively right toward Reality Check!
    const face = turnRight > 0.5 ? 1 : -1;
    const expectArm = 1 - turnRight;
    drawStickman(ctx, {
      t, x: 745, y: FLOOR_Y, scale: 1.0, facing: face, alpha: enter,
      lean: lerp(-0.06, 0.03, turnRight),
      aura: lerp(0.50, 0.80, turnRight), seed: 3,
      leftArm: expectArm > 0.2
        ? { tx: -46 * expectArm - 16 * (1 - expectArm), ty: lerp(54, 4, expectArm), bend: -1, handRing: expectArm > 0.5 }
        : { tx: -18, ty: 54, bend: 1 },
      rightArm: turnRight > 0.5
        ? { tx: 46 * smoothstep(tDream, tDream + 0.45, t) + 18 * (1 - smoothstep(tDream, tDream + 0.45, t)), ty: lerp(54, 6, smoothstep(tDream, tDream + 0.45, t)), bend: 1 }
        : { tx: 18, ty: 54, bend: -1 }
    });

    // Reality Check Comparison Bars on Right (animate cleanly on "DAYDREAMING ABOUT!")
    const chartP = easeOutQuart(clamp((t - tNobody - 0.35) / 1.15, 0, 1));
    const bx = 1175, by = 615, bw = 435, bh = 30;
    ctx.save();
    ctx.globalAlpha = enter * smoothstep(0, 0.2, chartP + 0.25);
    ctx.font = '800 21px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'center';
    ctx.fillText('REALITY CHECK', bx + bw * 0.5, by - 40);

    const dreamPct = 0.96 * easeOutCubic(clamp((t - tDream + 0.65) / 1.1, 0, 1));
    const doPct = 0.04 * easeOutCubic(clamp((t - tDream + 0.4) / 0.8, 0, 1));

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = '800 21px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('DREAMING', bx - 22, by + bh * 0.5);
    drawProgressBar(ctx, bx, by, bw, bh, dreamPct, null, null, 1, false);
    drawOutlinedPill(ctx, bx + bw + 68, by + bh * 0.5, `${Math.round(dreamPct * 100)}%`, 1, 0.9, 15);

    const by2 = by + 92;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText('DOING', bx - 22, by2 + bh * 0.5);
    drawProgressBar(ctx, bx, by2, bw, bh, Math.max(0.03, doPct), null, null, 1, true);
    drawOutlinedPill(ctx, bx + bw + 68, by2 + bh * 0.5, '4%', 1, 0.9, 15);
    ctx.restore();

    if (t > tDream + 0.8 && t < tDream + 1.35) {
      drawStarburst(ctx, bx + bw + 68, by2 + bh * 0.5, (t - (tDream + 0.8)) / 0.55, 52, 10);
    }
  }

  // =========================================================================
  // SCENE 4: MOVE NOW [21.48s -> 28.20s]
  // True IK Stair-Climbing! Stickman physically steps foot-by-foot up the 4 glowing
  // stairs right on "THE SECOND YOU DO IT TERRIFIED!" as CONFIDENCE climbs 0% -> 100%!
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const ph = getScenePhrases(4);
    const tClimb = ph[1] ? ph[1].start : sc.start + 3.0;
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const steps = [
      { x: 640,  y: FLOOR_Y,       w: 210, label: 'START' },
      { x: 850,  y: FLOOR_Y - 72,  w: 210, label: 'STEP 1' },
      { x: 1060, y: FLOOR_Y - 144, w: 210, label: 'STEP 2' },
      { x: 1270, y: FLOOR_Y - 216, w: 255, label: 'CONFIDENCE' }
    ];

    // Draw crisp glowing staircase
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(steps[0].x, steps[0].y);
    for (let i = 0; i < steps.length; i++) {
      ctx.lineTo(steps[i].x + steps[i].w, steps[i].y);
      if (i + 1 < steps.length) ctx.lineTo(steps[i + 1].x, steps[i + 1].y);
    }
    ctx.stroke();
    ctx.restore();

    // True step-by-step climbing timeline locked to "CONFIDENCE IS BUILT THE SECOND YOU DO IT TERRIFIED!"
    const climbDur = Math.max(2.2, sc.end - tClimb - 0.35);
    const climbP = clamp((t - tClimb + 0.15) / climbDur, 0, 1);

    // 3 discrete smooth step-ups (0->1, 1->2, 2->3) with natural foot lift & hip rise!
    const totalStepF = climbP * 3;
    const sIdx = Math.min(2, Math.floor(totalStepF));
    const f = easeInOutCubic(totalStepF - sIdx);

    let rootX = steps[0].x + 105;
    let rootY = steps[0].y;
    let footL = { x: -14, y: 0 }, footR = { x: 14, y: 0 };
    let lean = 0.04;
    let armL = { tx: -18, ty: 54, bend: 1 };
    let armR = { tx: 18, ty: 54, bend: -1 };

    if (climbP > 0.005 && climbP < 0.995) {
      const fromX = steps[sIdx].x + 105, fromY = steps[sIdx].y;
      const toX   = steps[sIdx + 1].x + 105, toY = steps[sIdx + 1].y;
      rootX = lerp(fromX, toX, f);
      rootY = lerp(fromY, toY, smoothstep(0.18, 0.88, f));
      lean = 0.14;

      // Alternate lead foot each stair so it looks 100% athletic & lifelike!
      const leadLift = Math.sin(f * Math.PI) * 34;
      const leadWorldX = lerp(fromX + 12, toX + 10, smoothstep(0.0, 0.72, f));
      const leadWorldY = lerp(fromY, toY, smoothstep(0.0, 0.72, f)) - leadLift;
      const trailWorldX = lerp(fromX - 12, toX - 14, smoothstep(0.32, 1.0, f));
      const trailWorldY = lerp(fromY, toY, smoothstep(0.32, 1.0, f)) - Math.sin(clamp((f - 0.32) / 0.68, 0, 1) * Math.PI) * 20;

      if (sIdx % 2 === 0) {
        footR = { x: leadWorldX - rootX,  y: leadWorldY - rootY };
        footL = { x: trailWorldX - rootX, y: trailWorldY - rootY };
      } else {
        footL = { x: leadWorldX - rootX,  y: leadWorldY - rootY };
        footR = { x: trailWorldX - rootX, y: trailWorldY - rootY };
      }

      const swing = Math.sin(f * Math.PI) * 30 * (sIdx % 2 === 0 ? 1 : -1);
      armL = { tx: -8 + swing, ty: 44 - Math.abs(swing) * 0.30, bend: 1 };
      armR = { tx:  8 - swing, ty: 44 - Math.abs(swing) * 0.30, bend: 1 };
    } else if (climbP >= 0.995) {
      // Standing tall & proud on the CONFIDENCE summit!
      rootX = steps[3].x + 118;
      rootY = steps[3].y;
      lean = -0.02;
      armL = { tx: -22, ty: 48, bend: 1 };
      armR = { tx: 42, ty: -14, bend: 1, handRing: true };
    }

    // Step labels + footstep starbursts right as each stair is reached!
    for (let i = 1; i < steps.length; i++) {
      const reached = climbP >= (i - 0.15) / 3;
      drawOutlinedPill(ctx, steps[i].x + steps[i].w * 0.5, steps[i].y + 42, steps[i].label, enter * (reached ? 1 : 0.38), 0.88, 15);
      const hitAt = (i - 0.12) / 3;
      if (climbP >= hitAt && climbP < hitAt + 0.16) {
        drawStarburst(ctx, steps[i].x + 105, steps[i].y, (climbP - hitAt) / 0.16, 44, 10);
      }
    }

    // CONFIDENCE bar surging smoothly 0% -> 100% locked to staircase progress!
    const confPct = lerp(0.02, 1.0, easeOutCubic(climbP));
    drawProgressBar(ctx, 185, 695, 305, 28, confPct, 'CONFIDENCE', `${Math.round(confPct * 100)}%`, enter, climbP < 0.05);

    drawStickman(ctx, {
      t, x: rootX, y: rootY, scale: 1.0, facing: 1, alpha: enter,
      posture: 'custom_feet', footL, footR,
      lean, spineCurve: climbP >= 0.95 ? -4 : 4,
      aura: lerp(0.45, 1.0, climbP), seed: 4,
      leftArm: armL, rightArm: armR
    });
  }

  // =========================================================================
  // SCENE 5: DISCIPLINE [28.20s -> 37.96s]
  // Exact 3-beat choreographed sequence synced to the 3 Scene-5 phrases:
  //   5a (28.74s) "STOP WAITING FOR MOTIVATION!" -> Stickman points at Discipline curve
  //   5b (30.82s) "STOP CARING WHAT BROKE MINDS THINK!" -> Shield deflects dashed OPINIONS stickman
  //   5c (33.38s) "START MESSY, STAY CONSISTENT..." -> Athletic stride + 1x -> 37x compound surge!
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const p5 = getScenePhrases(5);
    const tB2 = p5[1] ? p5[1].start : sc.start + 2.6;
    const tB3 = p5[2] ? p5[2].start : sc.start + 5.2;

    const a1 = smoothstep(sc.start, sc.start + 0.22, t) * (1 - smoothstep(tB2 - 0.16, tB2 + 0.10, t));
    const a2 = smoothstep(tB2 - 0.10, tB2 + 0.16, t) * (1 - smoothstep(tB3 - 0.16, tB3 + 0.10, t));
    const a3 = smoothstep(tB3 - 0.10, tB3 + 0.22, t);

    // Beat 5a: Motivation vs Discipline Dual Curve
    if (a1 > 0.01) {
      const prog1 = clamp((t - sc.start) / Math.max(0.5, tB2 - sc.start), 0, 1);
      const pointP = easeOutQuart(clamp(prog1 * 2.2, 0, 1));
      drawStickman(ctx, {
        t, x: 525, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a1,
        lean: 0.04, aura: 0.72, seed: 51,
        leftArm: { tx: -18, ty: 54, bend: 1 },
        rightArm: { tx: lerp(18, 56, pointP), ty: lerp(54, -4, pointP), bend: 1, handRing: true }
      });
      drawMotivationVsDiscipline(ctx, 880, 528, 740, 312, easeOutCubic(clamp(prog1 * 1.25, 0, 1)), a1);
    }

    // Beat 5b: Rotating Dual Hexagon Shield deflecting dashed OPINIONS stickman
    if (a2 > 0.01) {
      const prog2 = clamp((t - tB2) / Math.max(0.5, tB3 - tB2), 0, 1);
      const hx = 775;
      drawHexShield(ctx, hx, FLOOR_Y - 108, 178, t * 0.95, clamp(prog2 * 1.9, 0, 1), a2);

      const px = lerp(1410, 1215, easeOutCubic(Math.min(1, prog2 * 1.45)));
      drawStickman(ctx, {
        t, x: px, y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true, alpha: a2 * 0.85,
        headPill: 'OPINIONS', lean: -0.06, seed: 52,
        leftArm: { tx: -56, ty: -4, bend: -1 },
        rightArm: { tx: -42, ty: 16, bend: -1 }
      });
      if (prog2 > 0.24) drawStarburst(ctx, hx + 185, FLOOR_Y - 122, clamp((prog2 - 0.24) / 0.48, 0, 1), 62, 12);

      drawStickman(ctx, {
        t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a2,
        lean: 0.03, aura: 0.85, seed: 5,
        leftArm: { tx: -20, ty: 52, bend: 1 },
        rightArm: { tx: 54, ty: -2, bend: 1, handRing: true }
      });
    }

    // Beat 5c: Athletic Stride + Compound Surge 1x -> 37x
    if (a3 > 0.01) {
      const prog3 = clamp((t - tB3) / Math.max(0.8, sc.end - tB3), 0, 1);
      const mult = lerp(1, 37, easeOutQuart(clamp(prog3 * 1.15, 0, 1)));
      const walkX = lerp(520, 745, easeOutCubic(prog3));

      drawStickman(ctx, {
        t, x: walkX, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a3,
        posture: 'walking', walkPhase: (t - tB3) * 5.2,
        lean: 0.09, aura: lerp(0.72, 1.0, prog3), seed: 53
      });

      ctx.save();
      ctx.globalAlpha = a3;
      ctx.font = '900 104px "Segoe UI Black", "Arial Black", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255,255,255,0.90)';
      ctx.shadowBlur = 24;
      ctx.fillText(`${Math.round(mult)}×`, 1325, 625);
      ctx.restore();

      drawProgressBar(ctx, 1135, 720, 380, 28, clamp(prog3 * 1.15, 0, 1), 'CONSISTENCY', '1% BETTER DAILY', a3, false);
      if (prog3 > 0.65) drawStarburst(ctx, 1325, 625, clamp((prog3 - 0.65) / 0.30, 0, 1), 92, 14);
    }
  }

  // =========================================================================
  // SCENE 6: DO IT NOW [37.96s -> 49.00s]
  // Exact beat sync:
  //   P0 (38.18s) "LIFE YOU FOUGHT FOR…" -> Skyrocketing YOUR NEW LIFE curve climbs!
  //   P1 (42.39s) "OR THE EXACT SAME EXCUSES!" -> Flat dim dashed SAME EXCUSES path draws!
  //   P2/P3 (44.78s -> 45.86s) "STOP WAITING! START TODAY!" -> Stickman steps boldly forward & raises arm in triumph!
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const ph = getScenePhrases(6);
    const tExcuses = ph[1] ? ph[1].start : sc.start + 4.4;
    const tStart   = ph[2] ? ph[2].start : sc.start + 6.8;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const topProg = easeOutCubic(clamp((t - sc.start) / 4.2, 0, 1));
    const botProg = easeOutCubic(clamp((t - tExcuses + 0.1) / 1.4, 0, 1));
    const launch  = easeOutQuart(clamp((t - tStart) / 0.85, 0, 1));

    const camZ = lerp(1.025, 0.985, easeInOutCubic(clamp((t - sc.start) / sc.duration, 0, 1)));
    ctx.save();
    ctx.translate(W * 0.5, H * 0.56);
    ctx.scale(camZ, camZ);
    ctx.translate(-W * 0.5, -H * 0.56);

    const heroX = lerp(555, 625, launch);

    // Calm rotating dual shield & concentric halo framing our compact stickman cleanly
    drawHexShield(ctx, heroX, FLOOR_Y - 108, 178, t * 0.45, clamp((t - sc.start) / 0.9, 0, 1), enter);

    drawStickman(ctx, {
      t, x: heroX, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: (launch > 0.05 && launch < 0.85) ? 'walking' : 'standing',
      walkPhase: (t - tStart) * 5.0,
      lean: lerp(0.02, 0.06, launch),
      spineCurve: -4,
      aura: 1.0, seed: 6,
      leftArm: { tx: -20, ty: 52, bend: 1 },
      rightArm: { tx: lerp(22, 48, launch), ty: lerp(50, -18, launch), bend: 1, handRing: launch > 0.4 }
    });

    // Diverging Future Fork Curve on center-right
    drawFutureFork(ctx, 975, 515, 685, 340, topProg, botProg, enter);

    if (t > tStart + 0.2 && t < tStart + 1.2) {
      drawStarburst(ctx, 1660, 515 + 340 - 20 - 340 * 0.88, clamp((t - (tStart + 0.2)) / 0.85, 0, 1), 78, 14);
    }
    ctx.restore();
  }

  // =========================================================================
  // KINETIC GLOWING UPPERCASE HEADLINE TYPOGRAPHY (Word-Synced + Underlines!)
  // =========================================================================
  function wrapUpperWords(ctx, words, maxWidth) {
    const lines = [];
    let cur = [], curTxt = '';
    for (const w of words) {
      const nxt = curTxt ? (curTxt + ' ' + w.upper) : w.upper;
      if (ctx.measureText(nxt).width > maxWidth && cur.length > 0) {
        lines.push(cur); cur = [w]; curTxt = w.upper;
      } else {
        cur.push(w); curTxt = nxt;
      }
    }
    if (cur.length) lines.push(cur);
    if (lines.length === 2 && lines[1].length === 1 && lines[0].length >= 4) {
      lines[1].unshift(lines[0].pop());
    }
    return lines;
  }

  function renderKineticTypography(ctx, t, data, sc) {
    const pillIn = easeOutBack(clamp((t - sc.start) / 0.34, 0, 1));
    const pillOut = sc.id < 6 ? (1 - smoothstep(sc.end - 0.16, sc.end, t)) : 1;
    drawTopPill(ctx, sc.pill, W * 0.5, 84, lerp(0.75, 1.0, pillIn), clamp(pillIn, 0, 1) * pillOut);

    const phrases = data.phrases || [];
    for (const ph of phrases) {
      if (t < ph.displayStart || t > ph.displayEnd) continue;
      const fadeOut = 1 - smoothstep(ph.displayEnd - 0.16, ph.displayEnd, t);
      if (fadeOut <= 0.005) continue;

      const fontSize = ph.text.length > 44 ? 50 : (ph.text.length > 26 ? 56 : 64);
      const lineH = fontSize * 1.28;
      ctx.save();
      ctx.font = `900 ${fontSize}px "Segoe UI Black", "Arial Black", "Segoe UI", sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      const lines = wrapUpperWords(ctx, ph.words, 1360);
      const totalH = (lines.length - 1) * lineH;
      const centerY = lines.length >= 3 ? 252 : 238;
      const startY = centerY - totalH * 0.5;
      const spaceW = ctx.measureText(' ').width;

      for (let li = 0; li < lines.length; li++) {
        const lWords = lines[li];
        const lW = ctx.measureText(lWords.map(w => w.upper).join(' ')).width;
        let curX = W * 0.5 - lW * 0.5;
        const curY = startY + li * lineH;

        for (let wi = 0; wi < lWords.length; wi++) {
          const w = lWords[wi];
          const wW = ctx.measureText(w.upper).width;
          const wAge = t - (w.start - 0.04);
          if (wAge > -0.02) {
            const pop = easeOutQuart(clamp(wAge / 0.16, 0, 1));
            const yOff = (1 - pop) * 15;
            const scW = lerp(0.92, 1.0, pop);
            const isSpeaking = t >= w.start - 0.04 && t <= w.end + 0.14;

            ctx.save();
            ctx.globalAlpha = pop * fadeOut;
            ctx.translate(curX + wW * 0.5, curY + yOff);
            ctx.scale(scW, scW);
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowColor = isSpeaking ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.58)';
            ctx.shadowBlur = isSpeaking ? 26 : 16;
            ctx.fillText(w.upper, -wW * 0.5, 0);

            if (w.emphasis && wAge > 0.02) {
              const uProg = easeOutCubic(clamp((wAge - 0.02) / 0.22, 0, 1));
              const uy = fontSize * 0.56;
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 4.6;
              ctx.lineCap = 'round';
              ctx.shadowColor = 'rgba(255,255,255,0.92)';
              ctx.shadowBlur = 16;
              ctx.beginPath();
              ctx.moveTo(-wW * 0.5, uy);
              ctx.lineTo(-wW * 0.5 + wW * uProg, uy);
              ctx.stroke();
            }
            ctx.restore();

            if (w.emphasis && wAge > 0 && wAge < 0.34) {
              drawStarburst(ctx, curX + wW + 14, curY - fontSize * 0.34, wAge / 0.34, 30, 8);
            }
          }
          curX += wW + spaceW;
        }
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // MASTER STAGE ENGINE
  // =========================================================================
  const RENDERERS = {
    1: renderScene1,
    2: renderScene2,
    3: renderScene3,
    4: renderScene4,
    5: renderScene5,
    6: renderScene6
  };

  let canvas, ctx;

  function renderAt(t) {
    const data = global.STORY_DATA;
    if (!ctx || !data) return;
    t = clamp(t, 0, data.duration);

    drawStageBackdrop(ctx, t);

    let sc = data.scenes[data.scenes.length - 1];
    for (let i = 0; i < data.scenes.length; i++) {
      if (t >= data.scenes[i].start && t < data.scenes[i].end) { sc = data.scenes[i]; break; }
    }

    // Subtle smooth kinetic micro-punch on hard emphasis words
    let punchZoom = 1.0, punchX = 0, punchY = 0;
    const allWords = data.words || [];
    for (let i = 0; i < allWords.length; i++) {
      const w = allWords[i];
      if (!w.emphasis) continue;
      const dt = t - w.start;
      if (dt >= 0 && dt < 0.20) {
        const decay = Math.exp(-dt * 20);
        punchZoom += 0.009 * decay;
        punchX += Math.sin(dt * 85) * 2.8 * decay;
        punchY += Math.cos(dt * 72) * 1.8 * decay;
        break;
      }
    }

    ctx.save();
    if (punchZoom !== 1.0) {
      ctx.translate(W * 0.5 + punchX, H * 0.5 + punchY);
      ctx.scale(punchZoom, punchZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
    }

    const fn = RENDERERS[sc.id];
    if (fn) fn(ctx, t, sc);
    renderKineticTypography(ctx, t, data, sc);
    ctx.restore();

    let black = 0;
    if (t < 0.36) black = Math.max(black, 1 - smoothstep(0.0, 0.36, t));
    if (sc.id > 1) { const fs = t - sc.start; if (fs < 0.18) black = Math.max(black, 1 - smoothstep(0.0, 0.18, fs)); }
    if (sc.id < 6) { const te = sc.end - t; if (te < 0.18) black = Math.max(black, 1 - smoothstep(0.0, 0.18, te)); }
    const rem = data.duration - t;
    if (rem < 1.05) black = Math.max(black, 1 - smoothstep(0.0, 1.05, rem));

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
    const init = () => {
      canvas = document.getElementById('stage');
      canvas.width = W; canvas.height = H;
      ctx = canvas.getContext('2d', { alpha: false });
      renderAt(0);
      resolve();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  });

  global.SQStory = {
    ready,
    get duration() { return (global.STORY_DATA && global.STORY_DATA.duration) || 49; },
    get fps() { return (global.STORY_DATA && global.STORY_DATA.fps) || 60; },
    renderAt, renderFrame
  };
})(window);
