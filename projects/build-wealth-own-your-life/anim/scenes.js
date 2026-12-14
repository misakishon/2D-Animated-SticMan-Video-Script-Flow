// Story #7: "Build Wealth: Own Your Life" (Dark-Psychology Wealth Mindset inspired by Download (10).mp4)
// Built on glowing-stickman-motivation v2: SQ.mountCinematicStage (Outfit embedded captions,
// Download (6) dynamic dolly zooms & optical-blur whip-slide transitions, ground-flush stickman, true forward walk!)
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawOutlinedPill, drawStarburst, drawHexShield, drawStickman, mountCinematicStage
  } = S;

  const W = 1920;
  const FLOOR_Y = 795;

  function findWordTime(sceneId, prefix, fallback) {
    const words = (global.STORY_DATA && global.STORY_DATA.words) || [];
    const up = prefix.toUpperCase();
    for (let i = 0; i < words.length; i++) {
      if (words[i].sceneId === sceneId && words[i].upper.startsWith(up)) return words[i].start;
    }
    return fallback;
  }

  // Reusable Glowing Crown Emblem (Scene 6 — "Build An Empire")
  function drawCrown(ctx, cx, cy, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.moveTo(-34, 20); ctx.lineTo(-40, -18); ctx.lineTo(-15, 2);
    ctx.lineTo(0, -28); ctx.lineTo(15, 2); ctx.lineTo(40, -18);
    ctx.lineTo(34, 20); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-32, 30); ctx.lineTo(32, 30); ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: MILLIONAIRE — "$1,000,000" Freedom Vision vs Breaking Old-Rules Bars
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const tMil   = findWordTime(1, 'MILLIONAIRE', sc.start + 3.0);
    const tBroke = findWordTime(1, 'BROKE',       sc.start + 9.0);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const visP  = smoothstep(tMil - 0.35, tMil + 0.65, t);
    const snapP = smoothstep(tBroke - 0.25, tBroke + 0.55, t);

    // Left: Stickman behind thin vertical "OLD RULES" bars -> reaches out to snap them!
    const hx = 560;
    const barXs = [740, 785, 830];
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.45, 0.88, snapP);
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < barXs.length; i++) {
      const bx = barXs[i];
      ctx.beginPath(); ctx.moveTo(bx, FLOOR_Y); ctx.lineTo(bx, FLOOR_Y - 275); ctx.stroke();
    }
    ctx.restore();
    drawOutlinedPill(ctx, 785, FLOOR_Y - 308, snapP > 0.3 ? 'OLD RULES' : 'TRAPPED', enter, 0.92, 16);

    // Right: Giant Architectural "$1,000,000" Glowing Horizon Vision!
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.30, 1.0, visP);
    ctx.font = '900 92px "Outfit", "Segoe UI Black", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 24 * visP;
    ctx.fillText('$1,000,000', 1365, FLOOR_Y - 190);
    ctx.restore();
    drawOutlinedPill(ctx, 1365, FLOOR_Y - 110, 'TOTAL FREEDOM', enter * visP, 0.98, 17);

    if (t >= tMil - 0.05 && t < tMil + 0.75) {
      drawStarburst(ctx, 1365, FLOOR_Y - 190, (t - (tMil - 0.05)) / 0.80, 145, 14);
    }

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: lerp(0.02, 0.10, snapP), spineCurve: -4, aura: 0.9, pulseRings: snapP * 0.7, seed: 1,
      leftArm:  { tx: -18, ty: 54, bend: -1 },
      rightArm: { tx: lerp(24, 58, visP), ty: lerp(38, -10, visP), bend: 1, handRing: visP > 0.25 }
    });
  }

  // =========================================================================
  // SCENE 2: HARD TRUTH — Broken Balance Scale ("BLIND WORK" Sinks vs "FORTUNE")
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const tHard = findWordTime(2, 'HARD', sc.start + 5.2);
    const tGame = findWordTime(2, 'GAME', sc.start + 10.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const tiltP = easeInOutCubic(clamp(p * 1.25, 0, 1));
    const angle = lerp(-0.04, -0.26, tiltP); // left side sinks heavy, right side stays high!

    // Center-Right: Giant Minimalist Glowing Balance Scale
    const sx = 1140, sy = FLOOR_Y - 205;
    ctx.save();
    ctx.globalAlpha = enter;
    // Vertical stand & base
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(sx, FLOOR_Y); ctx.lineTo(sx, sy);
    ctx.moveTo(sx - 76, FLOOR_Y); ctx.lineTo(sx + 76, FLOOR_Y);
    ctx.stroke();

    // Tilted Beam
    const arm = 275;
    const lx = sx - Math.cos(angle) * arm, ly = sy - Math.sin(angle) * arm;
    const rx = sx + Math.cos(angle) * arm, ry = sy + Math.sin(angle) * arm;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.4;
    ctx.shadowColor = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();

    // Left heavy sunken pan: stacked blocks ("OBEDIENT / BLIND WORK")
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 46); ctx.stroke();
    ctx.fillStyle = '#07070B';
    ctx.fillRect(lx - 66, ly + 46, 132, 34); ctx.strokeRect(lx - 66, ly + 46, 132, 34);
    ctx.fillRect(lx - 52, ly + 12, 104, 34); ctx.strokeRect(lx - 52, ly + 12, 104, 34);

    // Right elevated pan: blazing Diamond ("FORTUNE")
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, ry + 42); ctx.stroke();
    ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry - 48); ctx.lineTo(rx + 28, ry - 12); ctx.lineTo(rx, ry + 26); ctx.lineTo(rx - 28, ry - 12);
    ctx.closePath(); ctx.stroke();
    ctx.restore();

    drawOutlinedPill(ctx, lx, ly + 114, t > tHard ? 'BLIND WORK' : 'BEING NICE', enter, 0.90, 15);
    drawOutlinedPill(ctx, rx, ry - 76, t > tGame ? 'THE REAL GAME' : 'FORTUNE', enter, 0.98, 17);

    // Left: Stickman looking up at the rigged scale with clarity
    drawStickman(ctx, {
      t, x: 470, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0.04, headTilt: -0.14, aura: 0.85, seed: 2,
      leftArm:  { tx: -18, ty: 54, bend: -1 },
      rightArm: { tx: 46, ty: -6, bend: 1, handRing: t > tGame }
    });
  }

  // =========================================================================
  // SCENE 3: LEVERAGE — Archimedes Fulcrum Launching "RESULTS" Skyward!
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const tLev = findWordTime(3, 'LEVERAGE', sc.start + 2.4);
    const tRes = findWordTime(3, 'RESULTS',  sc.start + 9.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const pushP = easeInOutCubic(clamp((t - (tLev - 0.25)) / Math.max(2.2, tRes - tLev + 0.4), 0, 1));

    // Far Left: Dashed "BEGGING FOR FAIRNESS" phantom stuck pushing an immovable heavy cube
    drawStickman(ctx, {
      t, x: 310, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter * 0.48,
      dashed: true, headPill: 'WAITING', lean: 0.22, seed: 31,
      leftArm: { tx: 46, ty: 4, bend: 1 }, rightArm: { tx: 48, ty: 12, bend: 1 }
    });
    ctx.save();
    ctx.globalAlpha = enter * 0.40;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(380, FLOOR_Y - 125, 118, 125);
    ctx.setLineDash([]);
    ctx.restore();

    // Center-Right: Sleek Archimedes Lever Fulcrum!
    const fx = 1140;
    const beamAngle = lerp(0.18, -0.24, pushP); // left end pushes DOWN, right end launches UP!
    const lArm = 290, rArm = 230;
    const pivY = FLOOR_Y - 68;
    const lx = fx - Math.cos(beamAngle) * lArm, ly = pivY - Math.sin(beamAngle) * lArm;
    const rx = fx + Math.cos(beamAngle) * rArm, ry = pivY + Math.sin(beamAngle) * rArm;

    ctx.save();
    ctx.globalAlpha = enter;
    // Fulcrum triangle
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(fx, pivY); ctx.lineTo(fx - 42, FLOOR_Y); ctx.lineTo(fx + 42, FLOOR_Y); ctx.closePath();
    ctx.stroke();
    // Glowing Lever Beam
    ctx.lineWidth = 5.0;
    ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); ctx.stroke();

    // Massive "RESULTS" Monolith launching skyward on right end!
    const boxY = ry - 64;
    ctx.fillStyle = '#07070C';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.roundRect(rx - 86, boxY - 46, 172, 92, 10); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = '900 28px "Outfit", "Segoe UI Black", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RESULTS', rx, boxY + 1);
    ctx.restore();

    drawOutlinedPill(ctx, fx, FLOOR_Y + 52, 'LEVERAGE', enter, 0.96, 17);
    if (t >= tRes - 0.08 && t < tRes + 0.85) {
      drawStarburst(ctx, rx, ry - 64, (t - (tRes - 0.08)) / 0.93, 145, 16);
    }

    // Hero leaning onto left lever end with smooth downward force!
    const hx = lx - 44;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      stance: 22, lean: lerp(0.10, 0.20, pushP), spineCurve: 2, aura: 1.0, seed: 3,
      leftArm:  { tx: lx - hx + 6, ty: ly - (FLOOR_Y - 160), bend: 1, abs: false },
      rightArm: { tx: lx - hx + 12, ty: ly - (FLOOR_Y - 156), bend: 1, handRing: true }
    });
  }

  // =========================================================================
  // SCENE 4: COMPOUND IT — Spinning 3-Node Asset Loop ("MAKE MORE MONEY!")
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const tReinv = findWordTime(4, 'REINVEST', sc.start + 6.8);
    const tMake  = findWordTime(4, 'MAKE',     sc.start + 9.2);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const spinP = smoothstep(tReinv - 0.35, tReinv + 0.85, t);
    const cx = 1190, cy = FLOOR_Y - 195, R = 136;
    const rot = t * lerp(0.55, 2.2, spinP);

    ctx.save();
    ctx.globalAlpha = enter;
    // Glowing orbital ring
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 3.0;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -t * 70 * (1 + spinP);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Blazing center "$" emblem
    ctx.font = '900 72px "Outfit", "Segoe UI Black", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 24;
    ctx.fillText('$', cx, cy + 2);
    ctx.restore();

    // 3 Orbiting Compounding Nodes
    const labels = ['CAPITAL', 'ASSETS', 'MORE MONEY'];
    for (let i = 0; i < 3; i++) {
      const a = rot + (i / 3) * Math.PI * 2 - Math.PI * 0.5;
      const nx = cx + Math.cos(a) * R;
      const ny = cy + Math.sin(a) * R;
      drawOutlinedPill(ctx, nx, ny, labels[i], enter, 0.92, 15);
    }

    if (t >= tMake - 0.08 && t < tMake + 0.85) {
      drawStarburst(ctx, cx, cy, (t - (tMake - 0.08)) / 0.93, 170, 16);
    }

    // Hero commanding the asset loop from left
    drawStickman(ctx, {
      t, x: 560, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0.06, spineCurve: -4, aura: 0.95, pulseRings: spinP * 0.75, seed: 4,
      leftArm:  { tx: -18, ty: 54, bend: -1 },
      rightArm: { tx: 54, ty: -14, bend: 1, handRing: true }
    });
    drawOutlinedPill(ctx, 560, FLOOR_Y + 54, 'COMPOUNDING', enter, 0.94, 16);
  }

  // =========================================================================
  // SCENE 5: MULTIPLY — Exponential Skyscrapers (1X -> 10X -> 100X -> FREEDOM!)
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const tMake1 = findWordTime(5, 'MAKE',    sc.start + 2.2);
    const tEven  = findWordTime(5, 'EVEN',    sc.start + 4.8);
    const tFree  = findWordTime(5, 'FREEDOM', sc.start + 9.2);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const cols = [
      { x: 640,  h: 95,  tAt: sc.start + 0.3, label: '1X' },
      { x: 920,  h: 165, tAt: tMake1 - 0.1,   label: '10X' },
      { x: 1200, h: 245, tAt: tEven - 0.15,   label: '100X' },
      { x: 1500, h: 315, tAt: tFree - 1.2,    label: 'FREEDOM' }
    ];

    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      const gp = easeOutQuart(clamp((t - c.tAt) / 0.65, 0, 1));
      const ch = c.h * gp;
      if (ch > 2) {
        ctx.save();
        ctx.globalAlpha = enter;
        const grad = ctx.createLinearGradient(c.x, FLOOR_Y - ch, c.x, FLOOR_Y);
        grad.addColorStop(0, i === 3 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)');
        grad.addColorStop(1, 'rgba(255,255,255,0.02)');
        ctx.fillStyle = grad;
        ctx.strokeStyle = i === 3 ? '#FFFFFF' : 'rgba(255,255,255,0.80)';
        ctx.lineWidth = i === 3 ? 4.0 : 2.8;
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = i === 3 ? 20 : 10;
        ctx.fillRect(c.x - 58, FLOOR_Y - ch, 116, ch);
        ctx.strokeRect(c.x - 58, FLOOR_Y - ch, 116, ch);
        ctx.restore();
        drawOutlinedPill(ctx, c.x, FLOOR_Y - ch - 30, c.label, enter * gp, i === 3 ? 1.0 : 0.90, i === 3 ? 17 : 15);
      }
      if (t >= c.tAt && t < c.tAt + 0.60) {
        drawStarburst(ctx, c.x, FLOOR_Y - c.h, (t - c.tAt) / 0.60, 72, 10);
      }
    }

    // Stickman walks proudly FORWARD along the rising wealth skyline!
    const hx = lerp(340, 1280, easeInOutCubic(p));
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (hx - 340) / 26,
      lean: 0.12, spineCurve: -4, aura: 1.0, seed: 5
    });
  }

  // =========================================================================
  // SCENE 6: OWN YOUR LIFE — Dashed Critics Left Behind -> Crowned Empire Shield!
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const tEmp  = findWordTime(6, 'EMPIRE', sc.start + 5.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const strideP = easeInOutCubic(clamp(p / 0.58, 0, 1));
    const crownP  = easeOutBack(clamp((t - (tEmp - 0.35)) / 0.75, 0, 1));

    // Left: Two fading dashed critics ("OBSESSED?")
    const critA = enter * lerp(0.82, 0.28, strideP);
    drawStickman(ctx, {
      t, x: 350, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: critA * 0.85,
      dashed: true, lean: 0, seed: 61,
      leftArm: { tx: -16, ty: 54, bend: -1 }, rightArm: { tx: 16, ty: 54, bend: 1 }
    });
    drawStickman(ctx, {
      t, x: 470, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: critA,
      dashed: true, headPill: '"OBSESSED?"', lean: 0.04, seed: 62,
      leftArm: { tx: -16, ty: 54, bend: -1 }, rightArm: { tx: 44, ty: 8, bend: 1 }
    });

    // Hero strides boldly forward into center command beneath Crown + Dual Hex Shield!
    const hx = lerp(700, W * 0.5, strideP);
    const isMoving = strideP > 0.02 && strideP < 0.96;

    if (crownP > 0.02) {
      drawHexShield(ctx, hx, FLOOR_Y - 122, 148, t * 0.42, clamp(crownP, 0, 1), enter);
      drawCrown(ctx, hx, FLOOR_Y - 325, clamp(crownP, 0, 1), enter);
      drawOutlinedPill(ctx, hx, FLOOR_Y - 382, 'OWN YOUR FREEDOM', clamp(crownP, 0, 1) * enter, 1.04, 19);
    }
    if (t >= tEmp - 0.10 && t < tEmp + 0.95) {
      drawStarburst(ctx, hx, FLOOR_Y - 325, (t - (tEmp - 0.10)) / 1.05, 130, 14);
    }

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 700) / 26,
      lean: isMoving ? 0.12 : 0, spineCurve: -6,
      aura: 1.0, pulseRings: clamp(crownP, 0, 1) * 0.75, seed: 6,
      leftArm:  isMoving ? undefined : { tx: -44, ty: -32, bend: -1, handRing: crownP > 0.4 },
      rightArm: isMoving ? undefined : { tx:  44, ty: -32, bend:  1, handRing: crownP > 0.4 }
    });
  }

  // =========================================================================
  // PER-SCENE CINEMATIC CAMERA CHOREOGRAPHY (Download (6).mp4 Style!)
  // =========================================================================
  function getSceneCamera(sc, t) {
    const tc = clamp(t, sc.start, sc.end);
    const p = clamp((tc - sc.start) / Math.max(0.01, sc.duration), 0, 1);
    let zoom = 1.0, focusX = W * 0.5, focusY = 680;

    if (sc.id === 1) {
      const tMil = findWordTime(1, 'MILLIONAIRE', sc.start + 3.0);
      const wideP = easeInOutCubic(clamp((tc - (tMil - 0.4)) / 1.6, 0, 1));
      zoom = lerp(1.24, 1.00, wideP);
      focusX = lerp(650, 960, wideP);
    } else if (sc.id === 2) {
      const pushP = easeInOutCubic(p);
      zoom = lerp(1.04, 1.16, pushP);
      focusX = lerp(900, 1080, pushP);
    } else if (sc.id === 3) {
      const tLev = findWordTime(3, 'LEVERAGE', sc.start + 2.4);
      const levP = easeInOutCubic(clamp((tc - (tLev - 0.3)) / 2.2, 0, 1));
      zoom = lerp(1.02, 1.18, levP);
      focusX = lerp(860, 1140, levP);
    } else if (sc.id === 4) {
      const tReinv = findWordTime(4, 'REINVEST', sc.start + 6.8);
      const spinP = easeInOutCubic(clamp((tc - (tReinv - 0.4)) / 1.6, 0, 1));
      zoom = lerp(1.04, 1.18, spinP);
      focusX = lerp(920, 1080, spinP);
    } else if (sc.id === 5) {
      const trackP = easeInOutCubic(p);
      zoom = lerp(1.14, 1.00, trackP);
      focusX = lerp(740, 1060, trackP);
    } else if (sc.id === 6) {
      const tEmp = findWordTime(6, 'EMPIRE', sc.start + 5.2);
      const outP = easeInOutCubic(clamp((tc - (tEmp - 0.3)) / 1.5, 0, 1));
      zoom = lerp(1.16, 0.98, outP);
      focusX = lerp(840, W * 0.5, outP);
    }
    return { zoom, focusX, focusY };
  }

  mountCinematicStage({
    width: W,
    height: 1080,
    floorY: FLOOR_Y,
    enableCaptions: true,
    captionY: 204,
    getSceneCamera,
    renderers: {
      1: renderScene1,
      2: renderScene2,
      3: renderScene3,
      4: renderScene4,
      5: renderScene5,
      6: renderScene6
    }
  });
})(window);
