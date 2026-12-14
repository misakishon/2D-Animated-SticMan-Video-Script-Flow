// Story #6: "Nothing To Lose: Bet On You" (Original Rewrite Inspired by Download (9).mp4)
// Built on glowing-stickman-motivation v2: SQ.mountCinematicStage (Outfit embedded captions,
// Download (6) dynamic dolly zooms & optical-blur whip-slide transitions, ground-flush stickman, true forward walk!)
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawOutlinedPill, drawStarburst, drawProgressBar, drawHexShield, drawStickman, mountCinematicStage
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

  // Helper: Minimalist Watching Eye (Scene 2 — "Strangers Laughing")
  function drawWatchingEye(ctx, cx, cy, r, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255,255,255,0.58)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.quadraticCurveTo(0, -r * 0.72, r, 0);
    ctx.quadraticCurveTo(0, r * 0.72, -r, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Helper: Minimalist Padlock Icon (Scene 2 — "Locking Away Brilliant Ideas")
  function drawPadlockCube(ctx, cx, cy, alpha, pulse) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    // Cube outline
    ctx.fillStyle = '#06060A';
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 3.0;
    ctx.shadowColor = 'rgba(255,255,255,0.5)';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.roundRect(-58, -58, 116, 116, 12); ctx.fill(); ctx.stroke();
    // Glowing trapped spark inside
    ctx.fillStyle = `rgba(255,255,255,${(0.45 + 0.35 * pulse).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(0, -4, 14 + pulse * 4, 0, Math.PI * 2); ctx.fill();
    // Lock shackle on top
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, -58, 22, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }

  // Helper: Glowing Steering Wheel (Scene 6 — "Handing The Steering Wheel To Fear")
  function drawSteeringWheel(ctx, cx, cy, r, rot, alpha, bright) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = bright ? '#FFFFFF' : 'rgba(255,255,255,0.72)';
    ctx.lineWidth = bright ? 5.2 : 3.8;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = bright ? 22 : 10;
    // Outer rim
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    // Hub
    ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.stroke();
    // 3 spokes
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI * 0.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: NOTHING TO LOSE — Eggshells & Shattering The "INVISIBLE" Safe Box
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const tSafe = findWordTime(1, 'SAFE',      sc.start + 6.4);
    const tInv  = findWordTime(1, 'INVISIBLE', sc.start + 9.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const breakP = clamp((t - (tInv - 0.15)) / 0.85, 0, 1);
    const hx = W * 0.5;

    // Jagged glowing eggshell triangles along floor around feet (fades cleanly on break!)
    const shellA = enter * (1 - smoothstep(0.15, 0.70, breakP));
    if (shellA > 0.01) {
      ctx.save();
      ctx.globalAlpha = shellA;
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2.4;
      const sxPts = [-155, -108, -62, 62, 108, 155];
      for (const ox of sxPts) {
        ctx.beginPath();
        ctx.moveTo(hx + ox - 14, FLOOR_Y);
        ctx.lineTo(hx + ox, FLOOR_Y - 18);
        ctx.lineTo(hx + ox + 14, FLOOR_Y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Dashed "PLAYING SAFE / INVISIBLE" glass box enclosing stickman -> SHATTERS on "INVISIBLE!"
    const boxA = enter * (1 - smoothstep(0.15, 0.75, breakP));
    if (boxA > 0.01) {
      ctx.save();
      ctx.globalAlpha = boxA;
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
      ctx.lineWidth = 3.0;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -t * 24;
      ctx.strokeRect(hx - 155, FLOOR_Y - 268, 310, 268);
      ctx.setLineDash([]);
      ctx.restore();
      drawOutlinedPill(ctx, hx, FLOOR_Y - 298, t > tSafe ? 'PLAYING SAFE = INVISIBLE' : 'NOTHING TO LOSE', boxA, 0.96, 17);
    }

    // Shattering fragments + starburst when hero breaks free!
    if (breakP > 0.02 && breakP < 0.96) {
      drawStarburst(ctx, hx, FLOOR_Y - 145, breakP, 180, 16);
      ctx.save();
      ctx.globalAlpha = (1 - smoothstep(0.45, 0.96, breakP)) * enter;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const d = easeOutQuart(breakP) * (160 + hash(i * 19.3) * 140);
        ctx.beginPath();
        ctx.moveTo(hx + Math.cos(a) * d, FLOOR_Y - 145 + Math.sin(a) * d * 0.7);
        ctx.lineTo(hx + Math.cos(a) * (d + 24), FLOOR_Y - 145 + Math.sin(a) * (d + 24) * 0.7);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Stickman shifts from cautious crouched stance -> bold commanding power stance!
    const boldP = easeOutQuart(breakP);
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      stance: lerp(12, 24, boldP),
      hipDrop: lerp(8, 0, boldP),
      lean: lerp(0.08, -0.02, boldP),
      spineCurve: lerp(8, -6, boldP),
      aura: lerp(0.55, 1.0, boldP),
      pulseRings: boldP * 0.85, seed: 1,
      leftArm:  boldP > 0.25 ? { tx: -46, ty: -14, bend: -1, handRing: true } : { tx: -26, ty: 26, bend: -1 },
      rightArm: boldP > 0.25 ? { tx:  46, ty: -14, bend:  1, handRing: true } : { tx:  26, ty: 26, bend:  1 }
    });

    if (boldP > 0.35) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 56, 'BREAK FREE', smoothstep(0.35, 0.85, boldP) * enter, 0.96, 17);
    }
  }

  // =========================================================================
  // SCENE 2: STOP HIDING — Locked Talent Vault + Watching Eyes vs Blazing Open Door
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const tTal  = findWordTime(2, 'TALENT', sc.start + 4.4);
    const tDoor = findWordTime(2, 'OPEN',   sc.start + 7.4);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const doorP = smoothstep(tDoor - 0.35, tDoor + 0.75, t);
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);

    // Left: Locked Talent Vault Cube ("LOCKED IDEAS")
    drawPadlockCube(ctx, 410, FLOOR_Y - 120, enter, pulse);
    drawOutlinedPill(ctx, 410, FLOOR_Y - 222, t > tTal ? 'HIDDEN TALENT' : 'LOCKED IDEAS', enter, 0.92, 16);

    // Overhead faint watching eyes ("JUDGMENT / STRANGERS")
    const eyeA = enter * lerp(0.85, 0.32, doorP);
    drawWatchingEye(ctx, 690, FLOOR_Y - 305, 28, eyeA);
    drawWatchingEye(ctx, 830, FLOOR_Y - 335, 22, eyeA * 0.82);
    drawWatchingEye(ctx, 970, FLOOR_Y - 298, 26, eyeA * 0.90);

    // Right: Blazing Luminous OPEN DOORWAY casting light rays across the stage!
    const dx = 1450, dw = 128, dh = 258;
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.45, 1.0, doorP);
    // Light spill cone onto floor
    const lg = ctx.createRadialGradient(dx, FLOOR_Y - 120, 15, dx, FLOOR_Y - 80, 290);
    lg.addColorStop(0, `rgba(255,255,255,${(0.28 + doorP * 0.22).toFixed(3)})`);
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(dx, FLOOR_Y - 100, 290, 0, Math.PI * 2); ctx.fill();

    // Door frame + ajar swinging inner panel
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.2;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 20;
    ctx.strokeRect(dx - dw * 0.5, FLOOR_Y - dh, dw, dh);
    // Open interior bright core
    ctx.fillStyle = `rgba(255,255,255,${(0.14 + doorP * 0.20).toFixed(3)})`;
    ctx.fillRect(dx - dw * 0.5 + 3, FLOOR_Y - dh + 3, dw - 6, dh - 6);
    ctx.restore();
    drawOutlinedPill(ctx, dx, FLOOR_Y - dh - 36, 'OPEN DOOR', enter, 0.98, 18);

    // Center stickman hesitating looking toward the open door
    const hx = lerp(790, 940, easeInOutCubic(doorP));
    const isStepping = doorP > 0.04 && doorP < 0.92;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isStepping ? 'walking' : 'standing',
      walkPhase: (hx - 790) / 26,
      lean: 0.06, spineCurve: 6, aura: lerp(0.55, 0.95, doorP), seed: 2,
      leftArm:  isStepping ? undefined : { tx: -18, ty: 54, bend: -1 },
      rightArm: isStepping ? undefined : { tx: 42, ty: 8, bend: 1, handRing: doorP > 0.2 }
    });
  }

  // =========================================================================
  // SCENE 3: TAKE THE SHOT — Smash "PERMISSION?" Barrier + 3 Action Launch Cards
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const tPub  = findWordTime(3, 'PUBLISH',    sc.start + 2.2);
    const tRoom = findWordTime(3, 'ROOM',       sc.start + 4.4);
    const tPerm = findWordTime(3, 'PERMISSION', sc.start + 8.0);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const runP   = easeInOutCubic(clamp((t - (tPub - 0.35)) / Math.max(2.5, sc.end - tPub), 0, 1));
    const smashP = clamp((t - (tPerm - 0.15)) / 0.85, 0, 1);

    // 3 Rising Action Launch Milestones high above the track (clean clearance above stickman!)
    const cards = [
      { x: 540,  tAt: tPub,  label: 'HIT PUBLISH' },
      { x: 960,  tAt: tRoom, label: 'STEP IN THE ROOM' },
      { x: 1380, tAt: tPerm - 1.2, label: 'TAKE THE CHANCE' }
    ];
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const cp = easeOutBack(clamp((t - (c.tAt - 0.15)) / 0.45, 0, 1));
      const lit = t >= c.tAt - 0.15;
      drawOutlinedPill(ctx, c.x, FLOOR_Y - 318 - (1 - clamp(cp, 0, 1)) * 22, c.label, enter * (lit ? 1 : 0.28), lit ? 1.0 : 0.90, 17);
      if (t >= c.tAt - 0.05 && t < c.tAt + 0.60) {
        drawStarburst(ctx, c.x, FLOOR_Y - 318, (t - (c.tAt - 0.05)) / 0.65, 68, 10);
      }
    }

    // "PERMISSION?" glowing barrier wall on right -> SHATTERS on "PERMISSION TO BEGIN!"
    const bx = 1320;
    const barA = enter * (1 - smoothstep(0.15, 0.75, smashP));
    if (barA > 0.01) {
      ctx.save();
      ctx.globalAlpha = barA;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.6;
      ctx.strokeRect(bx - 16, FLOOR_Y - 245, 32, 245);
      ctx.restore();
      drawOutlinedPill(ctx, bx, FLOOR_Y - 140, 'PERMISSION?', barA, 0.96, 17);
    }
    if (smashP > 0.02 && smashP < 0.92) {
      drawStarburst(ctx, bx, FLOOR_Y - 140, smashP / 0.92, 155, 16);
    }

    // Distance-locked forward-sprinting stickman charging straight through!
    const hx = lerp(420, 1500, runP);
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (hx - 420) / 25,
      lean: 0.18, spineCurve: 2, aura: 1.0, seed: 3
    });
    drawOutlinedPill(ctx, hx, FLOOR_Y + 56, smashP > 0.2 ? 'NO PERMISSION NEEDED' : 'BEGIN NOW', enter, 0.94, 16);
  }

  // =========================================================================
  // SCENE 4: EXPECT THE MISS — Slamming Doors -> Ascending "LEVEL UP" Staircase!
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const tStum = findWordTime(4, 'STUMBLE',  sc.start + 3.2);
    const tSlam = findWordTime(4, 'SLAM',     sc.start + 4.8);
    const tGood = findWordTime(4, 'GOOD',     sc.start + 8.6);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const climbP = easeInOutCubic(clamp((t - (tGood - 0.55)) / Math.max(1.8, sc.end - tGood + 0.3), 0, 1));

    // Left: Two Slamming Rejection Doors ("STUMBLE" / "REJECTED")
    const doors = [
      { x: 350, tAt: tStum, label: 'STUMBLE' },
      { x: 580, tAt: tSlam, label: 'REJECTED' }
    ];
    for (const d of doors) {
      const hit = smoothstep(d.tAt - 0.15, d.tAt + 0.25, t);
      ctx.save();
      ctx.globalAlpha = enter * lerp(0.35, 0.72, hit);
      ctx.fillStyle = '#08080D';
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
      ctx.lineWidth = 3.0;
      ctx.fillRect(d.x - 42, FLOOR_Y - 190, 84, 190);
      ctx.strokeRect(d.x - 42, FLOOR_Y - 190, 84, 190);
      // Bold X slam mark
      if (hit > 0.1) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(d.x - 22, FLOOR_Y - 125); ctx.lineTo(d.x + 22, FLOOR_Y - 75);
        ctx.moveTo(d.x + 22, FLOOR_Y - 125); ctx.lineTo(d.x - 22, FLOOR_Y - 75);
        ctx.stroke();
      }
      ctx.restore();
      drawOutlinedPill(ctx, d.x, FLOOR_Y - 224, d.label, enter * lerp(0.30, 0.85, hit), 0.88, 15);
      if (t >= d.tAt - 0.05 && t < d.tAt + 0.55) {
        drawStarburst(ctx, d.x, FLOOR_Y - 100, (t - (d.tAt - 0.05)) / 0.60, 72, 10);
      }
    }

    // Center -> Right: Glowing 3-Step Ascending Staircase ("LEVEL UP!")
    const steps = [
      { x: 960,  y: FLOOR_Y - 46,  w: 190 },
      { x: 1150, y: FLOOR_Y - 96,  w: 190 },
      { x: 1340, y: FLOOR_Y - 146, w: 230 }
    ];
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.shadowColor = 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(960, FLOOR_Y);
    for (const st of steps) {
      ctx.lineTo(st.x, st.y);
      ctx.lineTo(st.x + st.w, st.y);
    }
    ctx.lineTo(1570, FLOOR_Y);
    ctx.stroke();
    ctx.restore();

    drawOutlinedPill(ctx, 1455, FLOOR_Y - 72, 'LEVEL UP', enter * smoothstep(0.2, 0.75, climbP), 1.02, 19);

    // Stickman walks smoothly across ground & ascends cleanly onto the steps!
    const preWalk = easeInOutCubic(clamp((t - sc.start) / Math.max(1.8, tGood - sc.start - 0.4), 0, 1));
    let hx = lerp(740, 910, preWalk);
    let hy = FLOOR_Y;
    if (climbP > 0.01) {
      hx = lerp(910, 1435, climbP);
      // Smooth continuous stair elevation matching the 3 steps
      if (hx < 960) hy = FLOOR_Y;
      else if (hx < 1150) hy = lerp(FLOOR_Y, FLOOR_Y - 46, smoothstep(955, 1005, hx));
      else if (hx < 1340) hy = lerp(FLOOR_Y - 46, FLOOR_Y - 96, smoothstep(1145, 1195, hx));
      else hy = lerp(FLOOR_Y - 96, FLOOR_Y - 146, smoothstep(1335, 1385, hx));
    }
    const isMoving = (preWalk < 0.98) || (climbP > 0.01 && climbP < 0.96);
    drawStickman(ctx, {
      t, x: hx, y: hy, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 740) / 26,
      lean: isMoving ? 0.14 : 0, spineCurve: -4, aura: 1.0, seed: 4
    });
  }

  // =========================================================================
  // SCENE 5: BUILD IN SILENCE — 0% Crowd Noise vs Blazing Forged Diamond Crystal
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const tCraft = findWordTime(5, 'CRAFT', sc.start + 4.2);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    // Left: CROWD APPLAUSE meter stuck near 0% ("DEAD SILENCE")
    drawProgressBar(ctx, 190, FLOOR_Y - 190, 290, 28, 0.04, 'CROWD APPLAUSE', 'NOBODY WATCHING', enter, true);

    // Right: Rising CRAFT MASTERY bar surging 25% -> 100%
    const mPct = lerp(0.25, 1.0, easeOutCubic(p));
    drawProgressBar(ctx, 1430, FLOOR_Y - 190, 300, 28, mPct, 'YOUR CRAFT', `${Math.round(mPct * 100)}% SHARPENED`, enter, false);

    // Center-Right: Blazing Forged Diamond Crystal pulsing with rhythmic strike sparks!
    const dx = 1090, dy = FLOOR_Y - 140;
    const hitCycle = (t * 2.2) % 1;
    const glowScale = 1.0 + Math.sin(hitCycle * Math.PI) * 0.08;
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(dx, dy);
    ctx.scale(glowScale, glowScale);
    const ag = ctx.createRadialGradient(0, 0, 6, 0, 0, 130);
    ag.addColorStop(0, `rgba(255,255,255,${(0.18 + p * 0.28).toFixed(3)})`);
    ag.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 18 + p * 12;
    ctx.beginPath();
    ctx.moveTo(0, -64); ctx.lineTo(46, -12); ctx.lineTo(0, 64); ctx.lineTo(-46, -12); ctx.closePath();
    ctx.moveTo(-46, -12); ctx.lineTo(46, -12);
    ctx.moveTo(0, -64); ctx.lineTo(0, 64);
    ctx.stroke();
    ctx.restore();

    if (hitCycle < 0.55) {
      drawStarburst(ctx, dx - 32, dy - 10, hitCycle / 0.55, 76, 10);
    }
    drawOutlinedPill(ctx, dx, FLOOR_Y - 265, t > tCraft ? 'FORGED IN THE DARK' : 'KEEP SWINGING', enter, 0.96, 17);

    // Stickman steadily swinging & sharpening craft right beside the diamond!
    const swing = Math.sin(t * 2.2 * Math.PI * 2);
    drawStickman(ctx, {
      t, x: 920, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      stance: 20, lean: 0.10 + swing * 0.04, spineCurve: -2, aura: 0.95, seed: 5,
      leftArm:  { tx: 36, ty: 10, bend: 1 },
      rightArm: { tx: lerp(42, 62, 0.5 + 0.5 * swing), ty: lerp(-34, 6, 0.5 + 0.5 * swing), bend: 1, handRing: true }
    });
  }

  // =========================================================================
  // SCENE 6: BET ON YOU — Shatter Fear's Steering Wheel -> Take Control!
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const tBet  = findWordTime(6, 'BET',   sc.start + 4.4);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const shatP = clamp((t - (tBet - 0.18)) / 0.90, 0, 1);
    const ownP  = easeOutQuart(clamp((t - (tBet - 0.05)) / 0.95, 0, 1));

    // Dashed FEAR phantom gripping the wheel on the right -> SHATTERS on "BET EVERYTHING ON YOURSELF!"
    const fearA = enter * (1 - smoothstep(0.12, 0.68, shatP));
    if (fearA > 0.01) {
      drawStickman(ctx, {
        t, x: 1180, y: FLOOR_Y, scale: 1.0, facing: -1, alpha: fearA,
        dashed: true, headPill: 'FEAR', lean: -0.08, seed: 61,
        leftArm:  { tx: -46, ty: -4, bend: -1 },
        rightArm: { tx: -42, ty: 10, bend: -1 }
      });
    }
    if (shatP > 0.02 && shatP < 0.95) {
      drawStarburst(ctx, 1160, FLOOR_Y - 125, shatP, 185, 18);
    }

    // Center Glowing Steering Wheel -> smoothly slides into Hero's full command!
    const wheelX = lerp(1030, W * 0.5 + 78, ownP);
    const wheelY = FLOOR_Y - 138;
    const wheelRot = lerp(Math.sin(t * 2.5) * 0.35, t * 0.65, ownP);

    if (ownP > 0.08) {
      drawHexShield(ctx, W * 0.5, FLOOR_Y - 122, 152, t * 0.40, ownP, enter);
    }
    drawSteeringWheel(ctx, wheelX, wheelY, 54, wheelRot, enter, ownP > 0.25);

    // Hero steps cleanly into center command & takes the wheel!
    const hx = lerp(820, W * 0.5, ownP);
    const isMoving = ownP > 0.02 && ownP < 0.88;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 820) / 26,
      lean: isMoving ? 0.12 : 0, spineCurve: -5,
      aura: lerp(0.75, 1.0, ownP), pulseRings: ownP * 0.85, seed: 6,
      leftArm:  isMoving ? undefined : { tx: 46, ty: -8, bend: 1 },
      rightArm: isMoving ? undefined : { tx: 54, ty: -14, bend: 1, handRing: true }
    });

    if (ownP > 0.30) {
      drawOutlinedPill(ctx, W * 0.5, FLOOR_Y - 328, 'BET ON YOURSELF', smoothstep(0.30, 0.80, ownP) * enter, 1.04, 19);
    }
  }

  // =========================================================================
  // PER-SCENE CINEMATIC CAMERA CHOREOGRAPHY (Download (6).mp4 Style!)
  // =========================================================================
  function getSceneCamera(sc, t) {
    const tc = clamp(t, sc.start, sc.end);
    const p = clamp((tc - sc.start) / Math.max(0.01, sc.duration), 0, 1);
    let zoom = 1.0, focusX = W * 0.5, focusY = 680;

    if (sc.id === 1) {
      const tInv = findWordTime(1, 'INVISIBLE', sc.start + 9.2);
      const breakP = easeInOutCubic(clamp((tc - (tInv - 0.2)) / 1.1, 0, 1));
      zoom = lerp(1.26, 1.02, breakP);
      focusX = W * 0.5;
    } else if (sc.id === 2) {
      const tDoor = findWordTime(2, 'OPEN', sc.start + 7.4);
      const panP  = easeInOutCubic(clamp((tc - (tDoor - 0.8)) / 2.2, 0, 1));
      zoom = lerp(1.06, 1.16, panP);
      focusX = lerp(800, 1180, panP);
    } else if (sc.id === 3) {
      const tPub  = findWordTime(3, 'PUBLISH',    sc.start + 2.2);
      const tPerm = findWordTime(3, 'PERMISSION', sc.start + 8.0);
      const runP  = easeInOutCubic(clamp((tc - (tPub - 0.3)) / Math.max(2.5, sc.end - tPub), 0, 1));
      const popP  = easeInOutCubic(clamp((tc - (tPerm - 0.2)) / 0.9, 0, 1));
      zoom = lerp(1.16, 1.04, runP);
      zoom = lerp(zoom, 1.18, popP);
      focusX = lerp(660, 1260, runP);
    } else if (sc.id === 4) {
      const tGood = findWordTime(4, 'GOOD', sc.start + 8.6);
      const climbP = easeInOutCubic(clamp((tc - (tGood - 0.6)) / 2.4, 0, 1));
      zoom = lerp(1.14, 1.04, climbP);
      focusX = lerp(680, 1160, climbP);
    } else if (sc.id === 5) {
      const pushP = easeInOutCubic(p);
      zoom = lerp(1.00, 1.20, pushP);
      focusX = lerp(960, 1020, pushP);
    } else if (sc.id === 6) {
      const tBet = findWordTime(6, 'BET', sc.start + 4.4);
      const ownP = easeInOutCubic(clamp((tc - (tBet - 0.2)) / 1.4, 0, 1));
      zoom = lerp(1.22, 0.98, ownP);
      focusX = lerp(1020, W * 0.5, ownP);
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
