// Story #5: "Don't Give Up On Your Dream" (Verbatim Script from Download (8).mp4)
// Built on glowing-stickman-motivation v2: SQ.mountCinematicStage (Outfit embedded captions,
// dynamic Download (6) camera zooms & blurred whip-slide transitions, ground-flush stickman, true forward walk!)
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

  // Reusable Glowing 4-Point Star
  function drawDreamStar(ctx, cx, cy, r, rot, alpha, label, labelAbove) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    const ag = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.9);
    ag.addColorStop(0, 'rgba(255,255,255,0.40)');
    ag.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.9, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(rot);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.34;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();

    if (label) {
      const ly = labelAbove ? (cy - r - 38) : (cy + r + 34);
      drawOutlinedPill(ctx, cx, ly, label, alpha, 0.94, 17);
    }
  }

  // Custom Minimalist Vector Emblems for Scenes 4 & 5
  function drawTrophyIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.4 : 2.2;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    // Cup bowl
    ctx.beginPath();
    ctx.moveTo(-22, -26); ctx.lineTo(22, -26);
    ctx.quadraticCurveTo(22, 6, 0, 12);
    ctx.quadraticCurveTo(-22, 6, -22, -26);
    ctx.stroke();
    // Handles
    ctx.beginPath(); ctx.arc(-22, -14, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(22, -14, 9, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    // Stem & base
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 26); ctx.moveTo(-16, 26); ctx.lineTo(16, 26); ctx.stroke();
    ctx.restore();
  }

  function drawSealStarIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.0 : 2.0;
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
    // 5-point star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
      const r = i % 2 === 0 ? 20 : 8.5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  function drawCrownIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.4 : 2.2;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath();
    ctx.moveTo(-28, 18); ctx.lineTo(-32, -16); ctx.lineTo(-12, 2);
    ctx.lineTo(0, -24); ctx.lineTo(12, 2); ctx.lineTo(32, -16);
    ctx.lineTo(28, 18); ctx.closePath();
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 26); ctx.lineTo(26, 26); ctx.stroke();
    ctx.restore();
  }

  function drawLionCrestIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.2 : 2.0;
    ctx.lineJoin = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    // Geometric spiky mane octagon
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI * 0.5;
      const r = i % 2 === 0 ? 32 : 22;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
    // Fierce geometric lion brow / triangle nose
    ctx.beginPath();
    ctx.moveTo(-11, -5); ctx.lineTo(-4, -1);
    ctx.moveTo(11, -5); ctx.lineTo(4, -1);
    ctx.moveTo(-5, 6); ctx.lineTo(5, 6); ctx.lineTo(0, 12); ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawLaurelIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.2 : 2.0;
    ctx.lineCap = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath(); ctx.arc(0, 0, 28, Math.PI * 0.65, Math.PI * 1.42); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 28, -Math.PI * 0.42, Math.PI * 0.35); ctx.stroke();
    // Checkmark / victory emblem inside
    ctx.beginPath(); ctx.moveTo(-10, 1); ctx.lineTo(-2, 10); ctx.lineTo(13, -9); ctx.stroke();
    ctx.restore();
  }

  function drawSoldierShieldIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.2 : 2.0;
    ctx.lineJoin = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.lineTo(24, -18); ctx.lineTo(20, 8);
    ctx.lineTo(0, 30); ctx.lineTo(-20, 8); ctx.lineTo(-24, -18);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.moveTo(-12, -2); ctx.lineTo(12, -2); ctx.stroke();
    ctx.restore();
  }

  function drawSummitIcon(ctx, cx, cy, s, lit) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = lit ? 3.2 : 2.0;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = lit ? '#FFFFFF' : 'transparent';
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.beginPath();
    ctx.moveTo(-30, 22); ctx.lineTo(-6, -18); ctx.lineTo(8, 4);
    ctx.lineTo(18, -10); ctx.lineTo(32, 22); ctx.closePath();
    ctx.stroke();
    // Flag on peak
    ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(-6, -34); ctx.lineTo(8, -28); ctx.lineTo(-6, -23); ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: NEVER GIVE UP — Unstoppable Destiny Beam ("IT WILL NOT MISS YOU!")
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const tMeant = findWordTime(1, 'MEANT', sc.start + 6.2);
    const tMiss  = findWordTime(1, 'MISS',  sc.start + 8.6);
    const tBel   = findWordTime(1, 'BELIEVE', sc.start + 10.4);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const beamP  = easeInOutCubic(clamp((t - (tMeant - 0.15)) / Math.max(1.2, tMiss - tMeant + 0.2), 0, 1));
    const hitP   = smoothstep(tMiss - 0.15, tMiss + 0.35, t);
    const belP   = smoothstep(tBel - 0.20, tBel + 0.55, t);

    const hx = 630;
    const chestX = hx + 8, chestY = FLOOR_Y - 135;
    const starX = 1460, starY = FLOOR_Y - 270;

    // Distant Dream Star pulsing on right
    drawDreamStar(ctx, starX, starY, 36 + hitP * 6, t * 0.9, enter, hitP > 0.3 ? 'LOCKED ON' : 'MEANT FOR YOU', true);

    // Arching Destiny Light Trajectory curving cleanly from Star -> Hero's Chest!
    if (beamP > 0.01) {
      const ctrlX = (starX + chestX) * 0.5;
      const ctrlY = FLOOR_Y - 365;
      ctx.save();
      ctx.globalAlpha = enter;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255,255,255,0.92)';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      const steps = 40;
      let px = starX, py = starY;
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * beamP;
        const inv = 1 - u;
        px = inv * inv * starX + 2 * inv * u * ctrlX + u * u * chestX;
        py = inv * inv * starY + 2 * inv * u * ctrlY + u * u * chestY;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Blazing comet head along curve
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Impact starburst right when "IT WILL NOT MISS YOU!" locks into the chest
    if (t >= tMiss - 0.05 && t < tMiss + 1.0) {
      drawStarburst(ctx, chestX, chestY, (t - (tMiss - 0.05)) / 1.05, 138, 16);
    }

    // Radiant self-belief rings expanding on "SO YOU MUST BELIEVE IN YOURSELF!"
    if (belP > 0.01) {
      ctx.save();
      ctx.globalAlpha = enter * belP;
      for (let i = 1; i <= 3; i++) {
        const rr = 82 + i * 40 + Math.sin(t * 2.8 - i) * 5;
        ctx.strokeStyle = `rgba(255,255,255,${(0.26 - i * 0.06).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(hx, FLOOR_Y - 115, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Resolute Stickman welcoming destiny with outstretched glowing hand
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: lerp(0.04, -0.04, hitP), spineCurve: -4,
      aura: lerp(0.65, 1.0, hitP), pulseRings: hitP * 0.7, seed: 1,
      leftArm:  { tx: -20, ty: 52, bend: -1 },
      rightArm: { tx: lerp(38, 56, beamP), ty: lerp(18, -14, beamP), bend: 1, handRing: beamP > 0.2 }
    });

    if (belP > 0.1) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 56, 'BELIEVE IN YOURSELF', belP * enter, 0.96, 17);
    }
  }

  // =========================================================================
  // SCENE 2: VISIONARY — Dashed Skeptics vs Glowing Constellation Vision Bridge
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const tConf = findWordTime(2, 'CONFIDENCE', sc.start + 3.2);
    const tSee  = findWordTime(2, 'SEEING',     sc.start + 7.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const walkP   = easeInOutCubic(clamp((t - (sc.start + 1.2)) / Math.max(2.5, sc.duration - 1.8), 0, 1));
    const visionP = easeOutQuart(clamp((t - (tSee - 0.6)) / 2.2, 0, 1));

    // Left: Two blind dashed skeptics staring into empty space
    const skAlpha = enter * lerp(0.85, 0.42, walkP);
    drawStickman(ctx, {
      t, x: 355, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: skAlpha * 0.85,
      dashed: true, lean: -0.02, seed: 21,
      leftArm: { tx: -16, ty: 54, bend: -1 }, rightArm: { tx: 16, ty: 54, bend: 1 }
    });
    drawStickman(ctx, {
      t, x: 475, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: skAlpha,
      dashed: true, headPill: t > tConf ? '"DELUSIONAL?"' : 'DOUBTERS', lean: 0.04, seed: 22,
      leftArm: { tx: -16, ty: 54, bend: -1 }, rightArm: { tx: 46, ty: 6, bend: 1 }
    });

    // Center -> Right: Materializing Constellation Vision Nodes only the Hero can see!
    const nodes = [
      { x: 900,  y: FLOOR_Y - 195 },
      { x: 1080, y: FLOOR_Y - 265 },
      { x: 1270, y: FLOOR_Y - 220 },
      { x: 1470, y: FLOOR_Y - 295 },
      { x: 1630, y: FLOOR_Y - 240 }
    ];
    const hx = lerp(740, 1340, walkP);

    ctx.save();
    ctx.globalAlpha = enter;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const reveal = smoothstep(i * 0.14, i * 0.14 + 0.30, lerp(walkP * 0.85, 1.0, visionP));
      if (reveal <= 0.01) continue;
      if (i > 0) {
        const prev = nodes[i - 1];
        ctx.strokeStyle = `rgba(255,255,255,${(0.55 * reveal).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 6]);
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(n.x, n.y); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = `rgba(255,255,255,${reveal.toFixed(3)})`;
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 16 * reveal;
      ctx.beginPath(); ctx.arc(n.x, n.y, 5.5 + reveal * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (visionP > 0.1) {
      drawDreamStar(ctx, 1470, FLOOR_Y - 295, 30, t * 1.1, visionP * enter, 'YOUR VISION', true);
    }

    // Distance-locked forward-walking hero striding boldly toward their vision!
    const isWalking = walkP > 0.01 && walkP < 0.98;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isWalking ? 'walking' : 'standing',
      walkPhase: (hx - 740) / 26,
      lean: 0.11, spineCurve: -4, aura: 1.0, seed: 2
    });
    drawOutlinedPill(ctx, hx, FLOOR_Y + 56, t > tConf ? 'CONFIDENCE' : 'VISIONARY', enter, 0.94, 16);
  }

  // =========================================================================
  // SCENE 3: FIGHT FOR YOU — Step Off The Sidelines Into The Arena!
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const tSide  = findWordTime(3, 'SIDELINES', sc.start + 1.8);
    const tFight = findWordTime(3, 'FIGHT',     sc.start + 4.8);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const strideP = easeInOutCubic(clamp((t - (tSide - 0.15)) / Math.max(1.8, tFight - tSide - 0.1), 0, 1));
    const fightP  = smoothstep(tFight - 0.15, tFight + 0.35, t);

    // Left: Minimalist SIDELINES bench + glowing vertical boundary line
    const lineX = 760;
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.85, 0.38, fightP);
    // Bench silhouette
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(410, FLOOR_Y - 58); ctx.lineTo(540, FLOOR_Y - 58);
    ctx.moveTo(430, FLOOR_Y - 58); ctx.lineTo(430, FLOOR_Y);
    ctx.moveTo(520, FLOOR_Y - 58); ctx.lineTo(520, FLOOR_Y);
    ctx.stroke();
    // Vertical Sideline boundary laser
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath(); ctx.moveTo(lineX, FLOOR_Y); ctx.lineTo(lineX, FLOOR_Y - 300); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    drawOutlinedPill(ctx, lineX, FLOOR_Y - 328, 'SIDELINES', enter * lerp(0.95, 0.40, fightP), 0.92, 16);

    // Right: Blazing Geometric Arena Ring ("IN THE ARENA" -> "FIGHT FOR YOU!")
    const ax = 1280, ay = FLOOR_Y - 125;
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.42, 1.0, fightP);
    for (let i = 1; i <= 2; i++) {
      ctx.strokeStyle = i === 1 ? '#FFFFFF' : 'rgba(255,255,255,0.36)';
      ctx.lineWidth = i === 1 ? 3.2 : 1.8;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = i === 1 ? 18 : 6;
      ctx.beginPath(); ctx.arc(ax, ay, 132 + i * 32, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    drawOutlinedPill(ctx, ax, FLOOR_Y - 328, fightP > 0.3 ? 'FIGHT FOR YOU!' : 'THE ARENA', enter, 1.0, 18);

    // Impact starburst right on "FIGHT FOR YOU!"
    if (t >= tFight - 0.05 && t < tFight + 0.95) {
      drawStarburst(ctx, ax + 55, FLOOR_Y - 145, (t - (tFight - 0.05)) / 1.0, 135, 16);
    }

    // Stickman steps off sidelines -> walks forward into arena -> plants into fierce fighter stance!
    const hx = lerp(520, ax - 15, strideP);
    const isWalking = strideP > 0.02 && strideP < 0.96;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isWalking ? 'walking' : 'standing',
      walkPhase: (hx - 520) / 26,
      stance: fightP > 0.3 ? 24 : 14,
      hipDrop: fightP > 0.3 ? 8 : 0,
      lean: isWalking ? 0.15 : (fightP > 0.3 ? 0.14 : 0.02),
      spineCurve: -4, aura: lerp(0.65, 1.0, fightP), pulseRings: fightP * 0.85, seed: 3,
      leftArm:  isWalking ? undefined : (fightP > 0.3 ? { tx: 34, ty: -4, bend: 1 } : { tx: -18, ty: 52, bend: -1 }),
      rightArm: isWalking ? undefined : (fightP > 0.3 ? { tx: 54, ty: -16, bend: 1, handRing: true } : { tx: 18, ty: 52, bend: 1 })
    });
  }

  // =========================================================================
  // SCENE 4: EVERY LEGEND — Champion · President · King · Lion
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const tChamp = findWordTime(4, 'CHAMPION',  sc.start + 0.6);
    const tPres  = findWordTime(4, 'PRESIDENT', sc.start + 2.8);
    const tKing  = findWordTime(4, 'KING',      sc.start + 5.0);
    const tLion  = findWordTime(4, 'LION',      sc.start + 7.0);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const icons = [
      { x: 420,  tAt: tChamp, label: 'CHAMPION',  draw: drawTrophyIcon },
      { x: 780,  tAt: tPres,  label: 'PRESIDENT', draw: drawSealStarIcon },
      { x: 1140, tAt: tKing,  label: 'KING',      draw: drawCrownIcon },
      { x: 1500, tAt: tLion,  label: 'LION',      draw: drawLionCrestIcon }
    ];

    const iy = FLOOR_Y - 335;
    for (let i = 0; i < icons.length; i++) {
      const ic = icons[i];
      const litP = easeOutBack(clamp((t - (ic.tAt - 0.12)) / 0.42, 0, 1));
      const lit = t >= ic.tAt - 0.12;
      // Subtle vertical spotlight pillar down to floor when lit
      if (litP > 0.05) {
        ctx.save();
        const lg = ctx.createLinearGradient(ic.x, iy + 36, ic.x, FLOOR_Y);
        lg.addColorStop(0, `rgba(255,255,255,${(0.24 * litP * enter).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(ic.x, iy + 36); ctx.lineTo(ic.x, FLOOR_Y); ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = enter * lerp(0.32, 1.0, clamp(litP, 0, 1));
      ic.draw(ctx, ic.x, iy, lerp(0.86, 1.08, clamp(litP, 0, 1)), lit);
      ctx.restore();
      drawOutlinedPill(ctx, ic.x, iy + 64, ic.label, enter * lerp(0.30, 1.0, clamp(litP, 0, 1)), 0.90, 15);

      if (t >= ic.tAt - 0.05 && t < ic.tAt + 0.65) {
        drawStarburst(ctx, ic.x, iy, (t - (ic.tAt - 0.05)) / 0.70, 74, 10);
      }
    }

    // Stickman marches steadily FORWARD beneath all 4 legend icons!
    const hx = lerp(380, 1460, easeInOutCubic(p));
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (hx - 380) / 26,
      lean: 0.12, spineCurve: 2, aura: 0.92, seed: 4
    });
  }

  // =========================================================================
  // SCENE 5: UNBROKEN — Winner · Soldier · Victorious (Pushing Through Shockwaves)
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const tWin  = findWordTime(5, 'WINNER',     sc.start + 0.6);
    const tSold = findWordTime(5, 'SOLDIER',    sc.start + 3.0);
    const tVict = findWordTime(5, 'VICTORIOUS', sc.start + 5.6);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const crests = [
      { x: 490,  tAt: tWin,  label: 'WINNER',     draw: drawLaurelIcon },
      { x: 960,  tAt: tSold, label: 'SOLDIER',    draw: drawSoldierShieldIcon },
      { x: 1430, tAt: tVict, label: 'VICTORIOUS', draw: drawSummitIcon }
    ];

    // Incoming resistance shockwave arcs pushing right-to-left (hero marches right through!)
    ctx.save();
    ctx.globalAlpha = enter * 0.42;
    for (let i = 0; i < 4; i++) {
      const rx = 1850 - (((t * 360 + i * 440) % 1650));
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(rx + 120, FLOOR_Y - 120, 115, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke();
    }
    ctx.restore();

    const iy = FLOOR_Y - 335;
    for (let i = 0; i < crests.length; i++) {
      const cr = crests[i];
      const litP = easeOutBack(clamp((t - (cr.tAt - 0.12)) / 0.42, 0, 1));
      const lit = t >= cr.tAt - 0.12;
      ctx.save();
      ctx.globalAlpha = enter * lerp(0.32, 1.0, clamp(litP, 0, 1));
      cr.draw(ctx, cr.x, iy, lerp(0.90, 1.14, clamp(litP, 0, 1)), lit);
      ctx.restore();
      drawOutlinedPill(ctx, cr.x, iy + 68, cr.label, enter * lerp(0.30, 1.0, clamp(litP, 0, 1)), 0.94, 16);

      if (t >= cr.tAt - 0.05 && t < cr.tAt + 0.65) {
        drawStarburst(ctx, cr.x, iy, (t - (cr.tAt - 0.05)) / 0.70, 84, 12);
      }
    }

    // Stickman leans hard forward & marches straight through the shockwaves!
    const hx = lerp(450, 1380, easeInOutCubic(p));
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (hx - 450) / 26,
      lean: 0.18, spineCurve: 5, aura: 1.0, pulseRings: 0.55, seed: 5
    });
  }

  // =========================================================================
  // SCENE 6: SHATTER "THE URGE TO QUIT" -> CLAIM YOUR DREAM!
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const tGive = findWordTime(6, 'GIVE', sc.start + 2.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const shatP = clamp((t - (tGive - 0.18)) / 0.95, 0, 1);
    const riseP = easeOutQuart(clamp((t - (tGive - 0.05)) / 0.75, 0, 1));
    const hx = W * 0.5;

    // PHASE 6A: Heavy "QUIT" block pressing down on hero -> SHATTERS on "DON'T YOU GIVE UP!"
    const blockAlpha = enter * (1 - smoothstep(0.15, 0.65, shatP));
    if (blockAlpha > 0.01) {
      const by = FLOOR_Y - 265 + Math.sin(t * 7) * 2.5;
      ctx.save();
      ctx.globalAlpha = blockAlpha;
      // Twin vertical chains holding block
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(hx - 62, by - 120); ctx.lineTo(hx - 62, by - 36);
      ctx.moveTo(hx + 62, by - 120); ctx.lineTo(hx + 62, by - 36);
      ctx.stroke();
      ctx.setLineDash([]);
      // Heavy outlined dark weight block
      ctx.fillStyle = '#07070A';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.6;
      ctx.shadowColor = 'rgba(255,255,255,0.55)';
      ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.roundRect(hx - 108, by - 36, 216, 72, 10); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = '900 30px "Outfit", "Segoe UI Black", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('QUIT', hx, by + 1);
      ctx.restore();
    }

    // Flying shattered geometric fragments bursting outward!
    if (shatP > 0.02 && shatP < 0.98) {
      drawStarburst(ctx, hx, FLOOR_Y - 255, shatP, 185, 18);
      ctx.save();
      ctx.globalAlpha = (1 - smoothstep(0.45, 0.98, shatP)) * enter;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.25;
        const dist = easeOutQuart(shatP) * (150 + hash(i * 17.3) * 140);
        const sx = hx + Math.cos(a) * dist;
        const sy = FLOOR_Y - 255 + Math.sin(a) * dist * 0.72;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(shatP * 5 * (i % 2 ? 1 : -1));
        ctx.strokeRect(-10, -7, 20, 14);
        ctx.restore();
      }
      ctx.restore();
    }

    // PHASE 6B: Serene Rotating Hex Shield + Blazing Dream Star + Triumphant Raised Arms!
    if (riseP > 0.02) {
      drawHexShield(ctx, hx, FLOOR_Y - 122, 146, t * 0.42, riseP, enter);
      drawDreamStar(ctx, hx, FLOOR_Y - 344, 38, t * 0.95, riseP * enter, 'NEVER GIVE UP', true);
    }

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      hipDrop: lerp(14, 0, riseP),
      lean: lerp(0.14, 0, riseP),
      spineCurve: lerp(14, -6, riseP),
      aura: lerp(0.55, 1.0, riseP),
      pulseRings: riseP * 0.8, seed: 6,
      leftArm:  riseP > 0.25
        ? { tx: lerp(-22, -46, riseP), ty: lerp(-12, -38, riseP), bend: -1, handRing: riseP > 0.5 }
        : { tx: -26, ty: -16, bend: -1 },
      rightArm: riseP > 0.25
        ? { tx: lerp(22, 46, riseP), ty: lerp(-12, -38, riseP), bend: 1, handRing: riseP > 0.5 }
        : { tx: 26, ty: -16, bend: 1 }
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
      const tMeant = findWordTime(1, 'MEANT', sc.start + 6.2);
      const tMiss  = findWordTime(1, 'MISS',  sc.start + 8.6);
      const wideP  = easeInOutCubic(clamp((tc - (tMeant - 0.5)) / 1.4, 0, 1));
      const hitP   = easeInOutCubic(clamp((tc - (tMiss - 0.2)) / 1.1, 0, 1));
      zoom = lerp(1.24, 1.00, wideP);
      zoom = lerp(zoom, 1.16, hitP);
      focusX = lerp(700, 960, wideP);
      focusX = lerp(focusX, 820, hitP);
    } else if (sc.id === 2) {
      const trackP = easeInOutCubic(p);
      zoom = lerp(1.06, 1.18, trackP);
      focusX = lerp(800, 1180, trackP);
    } else if (sc.id === 3) {
      const tSide  = findWordTime(3, 'SIDELINES', sc.start + 1.8);
      const tFight = findWordTime(3, 'FIGHT',     sc.start + 4.8);
      const glideP = easeInOutCubic(clamp((tc - (tSide - 0.2)) / Math.max(1.8, tFight - tSide), 0, 1));
      const punchP = easeInOutCubic(clamp((tc - (tFight - 0.1)) / 0.85, 0, 1));
      zoom = lerp(1.20, 1.04, glideP);
      zoom = lerp(zoom, 1.22, punchP);
      focusX = lerp(600, 1080, glideP);
      focusX = lerp(focusX, 1220, punchP);
    } else if (sc.id === 4) {
      const sweepP = easeInOutCubic(clamp(p / 0.82, 0, 1));
      const outP   = easeInOutCubic(clamp((p - 0.80) / 0.20, 0, 1));
      zoom = lerp(1.16, 1.14, sweepP);
      zoom = lerp(zoom, 0.99, outP);
      focusX = lerp(560, 1340, sweepP);
      focusX = lerp(focusX, 960, outP);
    } else if (sc.id === 5) {
      const rampP = easeInOutCubic(p);
      zoom = lerp(1.02, 1.20, rampP);
      focusX = lerp(740, 1240, rampP);
    } else if (sc.id === 6) {
      const tGive = findWordTime(6, 'GIVE', sc.start + 2.2);
      const outP  = easeInOutCubic(clamp((tc - (tGive - 0.1)) / 1.4, 0, 1));
      zoom = lerp(1.24, 0.98, outP);
      focusX = W * 0.5;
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
