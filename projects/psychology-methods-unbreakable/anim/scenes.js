// Story #3 (Caption-Free Action-Driven Edition): "3 Psychology Methods That Make You Unbreakable"
// ZERO running subtitle captions — pure expressive 60fps stickman acting + ONLY essential visual callouts!
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawTopPill, drawOutlinedPill, drawStarburst, drawProgressBar,
    drawHexShield, drawStickman
  } = S;

  const W = 1920, H = 1080;
  const FLOOR_Y = 795; // Centered gracefully in 1920x1080 with zero top caption clutter!

  const STARS = [];
  for (let i = 0; i < 90; i++) {
    STARS.push({
      x: hash(i * 17.9 + 11) * W,
      y: hash(i * 27.3 + 13) * H,
      r: 0.9 + hash(i * 13.7 + 7) * 1.8,
      vx: (hash(i * 9.1 + 5) - 0.5) * 15,
      vy: -(6 + hash(i * 15.3 + 9) * 18),
      ph: hash(i * 23.1 + 3) * Math.PI * 2,
      a: 0.16 + hash(i * 33.7 + 4) * 0.42
    });
  }

  // Deterministic explosion shards for Scene 5c (MANIPULATION shatters into vector pieces!)
  const SHARDS = [];
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + (hash(i * 7.3) - 0.5) * 0.35;
    SHARDS.push({
      ang,
      spd: 95 + hash(i * 13.1 + 2) * 210,
      len: 14 + hash(i * 5.9 + 4) * 24,
      rotSpd: (hash(i * 11.7) - 0.5) * 8,
      yOff: (hash(i * 19.3) - 0.5) * 150
    });
  }

  function drawStageBackdrop(ctx, t) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const vg = ctx.createRadialGradient(W * 0.5, H * 0.55, 45, W * 0.5, H * 0.55, 900);
    vg.addColorStop(0, 'rgba(44, 46, 54, 0.36)');
    vg.addColorStop(0.55, 'rgba(18, 19, 24, 0.18)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    for (let i = 0; i < STARS.length; i++) {
      const p = STARS[i];
      const x = ((p.x + t * p.vx + Math.sin(t * 0.55 + p.ph) * 16) % W + W) % W;
      const y = ((p.y + t * p.vy) % H + H) % H;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + p.ph);
      ctx.fillStyle = `rgba(255, 255, 255, ${(p.a * tw).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    ctx.save();
    const hg = ctx.createLinearGradient(0, FLOOR_Y, W, FLOOR_Y);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.10, 'rgba(255,255,255,0.22)');
    hg.addColorStop(0.50, 'rgba(255,255,255,0.38)');
    hg.addColorStop(0.90, 'rgba(255,255,255,0.22)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, FLOOR_Y); ctx.lineTo(W, FLOOR_Y); ctx.stroke();
    ctx.restore();
  }

  function getScenePhrases(sceneId) {
    return (global.STORY_DATA && global.STORY_DATA.phrases || []).filter(p => p.sceneId === sceneId);
  }

  // Action-only mode: NO top captions or title headers — only in-scene action labels!
  function drawActionTitle() { /* intentionally empty: pure in-scene visual action */ }

  // ---------------------------------------------------------------------------
  // ACTION VISUAL METAPHORS (Clear & Readable Even With Sound Off!)
  // ---------------------------------------------------------------------------

  // Scene 1: Puppet Controller + Snapping Strings + Slash Arc
  function drawPuppetControl(ctx, hx, floorY, snapProg, t, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const barY = floorY - 378;
    const tilt = Math.sin(t * 3.4) * 18 * (1 - snapProg);

    ctx.strokeStyle = `rgba(255,255,255,${lerp(0.86, 0.22, snapProg).toFixed(3)})`;
    ctx.lineWidth = 4.0;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.68)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(hx - 102, barY - tilt);
    ctx.lineTo(hx + 102, barY + tilt);
    ctx.stroke();

    drawOutlinedPill(ctx, hx, barY - 36, snapProg > 0.35 ? 'STRINGS BROKEN' : 'OTHERS CONTROLLING YOU', alpha * lerp(1, 0.55, snapProg), 0.92, 16);

    const anchors = [
      { topX: hx - 70, topY: barY - tilt * 0.7, botX: hx - 30, botY: floorY - 146 },
      { topX: hx,      topY: barY,              botX: hx,      botY: floorY - 200 },
      { topX: hx + 70, topY: barY + tilt * 0.7, botX: hx + 30, botY: floorY - 146 }
    ];

    ctx.lineWidth = 2.4;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      if (snapProg < 0.04) {
        ctx.strokeStyle = 'rgba(255,255,255,0.78)';
        ctx.setLineDash([7, 6]);
        ctx.beginPath(); ctx.moveTo(a.topX, a.topY); ctx.lineTo(a.botX, a.botY); ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const sp = easeOutCubic(snapProg);
        const fade = 1 - smoothstep(0.32, 1.0, snapProg);
        if (fade > 0.01) {
          const midX = (a.topX + a.botX) * 0.5;
          const midY = (a.topY + a.botY) * 0.5;
          ctx.strokeStyle = `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.topX, a.topY);
          ctx.quadraticCurveTo(midX + (i - 1) * 34 * sp, midY - 42 * sp, midX + (i - 1) * 18 * sp, midY - 64 * sp);
          ctx.stroke();
        }
      }
    }

    // Crisp luminous slash arc right as stickman snaps the strings!
    if (snapProg > 0.02 && snapProg < 0.48) {
      const sl = snapProg / 0.48;
      ctx.save();
      ctx.globalAlpha = (1 - sl) * 0.95;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5.0 * (1 - sl * 0.6);
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(hx, floorY - 175, 118, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Scene 2: 3-Second Silence Field + Incoming Provocation Waves -> Rebound!
  function drawSilenceAction(ctx, hx, px, cy, silProg, reboundProg, t, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    const r = 162;
    const secCount = Math.min(3, Math.floor(silProg * 3.15) + 1);

    // Outer subtle track + blazing 00:03 ring
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(hx, cy, r, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.5;
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(hx, cy, r, -Math.PI * 0.5, -Math.PI * 0.5 + clamp(silProg, 0.04, 1) * Math.PI * 2);
    ctx.stroke();

    drawOutlinedPill(ctx, hx, cy - r - 34, `00:0${secCount}  SILENCE`, 1, 0.98, 18);

    // Jagged provocation wave -> flattens dead at barrier -> rebounds back to expose provoker!
    const xStart = px - 72;
    const xEnd = hx + r + 16;
    const pts = 72;

    ctx.strokeStyle = `rgba(255,255,255,${lerp(0.88, 0.35, reboundProg).toFixed(2)})`;
    ctx.lineWidth = 3.0;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const f = i / pts;
      const wx = lerp(xStart, xEnd, f);
      const damp = (1 - smoothstep(0.45, 0.92, f)) * lerp(1.0, 0.08, reboundProg);
      const wy = cy - 16 + Math.sin(f * 28 - t * 16) * (46 * damp) * Math.sin(f * Math.PI);
      if (i === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Expanding rebound shockwave ring traveling from barrier back to the rattled provoker!
    if (reboundProg > 0.02) {
      const rx = lerp(xEnd, xStart, easeOutCubic(reboundProg));
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.6;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(rx, cy - 16, 48, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      drawOutlinedPill(ctx, (xStart + xEnd) * 0.5, cy + 72, '0 REACTION', smoothstep(0.05, 0.35, reboundProg), 0.95, 17);
    } else {
      drawOutlinedPill(ctx, (xStart + xEnd) * 0.5, cy + 72, 'PROVOCATION', 1, 0.90, 16);
    }
    ctx.restore();
  }

  // Scene 3: Materializing Vertical Mirror Wall + Reflected Disrespect Beam
  function drawMirrorAction(ctx, mx, px, cy, wallProg, reflectProg, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    const fullH = 330;
    const curH = fullH * easeOutQuart(clamp(wallProg, 0, 1));
    const topY = FLOOR_Y - curH;

    // Glass shimmer
    const mg = ctx.createLinearGradient(mx - 10, topY, mx + 10, FLOOR_Y);
    mg.addColorStop(0, 'rgba(255,255,255,0.18)');
    mg.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    mg.addColorStop(1, 'rgba(255,255,255,0.16)');
    ctx.fillStyle = mg;
    ctx.fillRect(mx - 6, topY, 12, curH);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.4;
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(mx, FLOOR_Y); ctx.lineTo(mx, topY); ctx.stroke();

    if (wallProg > 0.5) drawOutlinedPill(ctx, mx, topY - 34, 'CALM MIRROR', smoothstep(0.5, 0.9, wallProg), 0.94, 16);

    const inP = clamp(reflectProg * 2.2, 0, 1);
    const outP = clamp((reflectProg - 0.36) * 2.1, 0, 1);

    // Incoming disrespect arrow
    if (inP > 0.01) {
      const ix = lerp(px - 62, mx + 8, inP);
      const iy = lerp(cy - 44, cy - 10, inP);
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(px - 62, cy - 44); ctx.lineTo(ix, iy); ctx.stroke();
      ctx.setLineDash([]);
      if (inP > 0.3 && outP < 0.3) {
        drawOutlinedPill(ctx, (px + mx) * 0.5, cy - 72, 'DISRESPECT', 0.85, 0.88, 15);
      }
    }

    // Blazing solid reflected question beam
    if (outP > 0.01) {
      const rx = lerp(mx + 8, px - 62, easeOutCubic(outP));
      const ry = lerp(cy - 10, cy + 28, easeOutCubic(outP));
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4.8;
      ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.moveTo(mx + 8, cy - 10); ctx.lineTo(rx, ry); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(rx, ry, 7, 0, Math.PI * 2); ctx.fill();
      drawOutlinedPill(ctx, (mx + px) * 0.5, cy + 78, '"EXPLAIN THAT?"', smoothstep(0.12, 0.5, outP), 0.98, 17);
    }

    if (reflectProg > 0.34 && reflectProg < 0.74) {
      drawStarburst(ctx, mx, cy - 10, (reflectProg - 0.34) / 0.40, 66, 12);
    }
    ctx.restore();
  }

  // Scene 4: Loud vs Calm Wave + Expanding Floor Presence Wave ("OWN THE ROOM")
  function drawCalmVsLoud(ctx, x, y, w, h, t, calmP, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const pts = 90;

    // Top row: LOUD = WEAK
    const y1 = y + 58;
    ctx.strokeStyle = `rgba(255,255,255,${lerp(0.65, 0.28, calmP).toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const f = i / pts;
      const gx = x + f * w;
      const noise = (Math.sin(f * 46 + t * 18) * 0.6 + Math.cos(f * 73 - t * 22) * 0.4) * 44 * Math.sin(f * Math.PI);
      if (i === 0) ctx.moveTo(gx, y1 + noise); else ctx.lineTo(gx, y1 + noise);
    }
    ctx.stroke();
    drawOutlinedPill(ctx, x + w * 0.5, y1 - 54, 'LOUD = WEAK', lerp(0.85, 0.45, calmP), 0.88, 15);

    // Bottom row: CALM = POWER
    const y2 = y + h - 54;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.95)';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const f = i / pts;
      const gx = x + f * w;
      const wave = Math.sin(f * Math.PI * 3.0 - t * 2.5) * 26 * Math.sin(f * Math.PI);
      if (i === 0) ctx.moveTo(gx, y2 + wave); else ctx.lineTo(gx, y2 + wave);
    }
    ctx.stroke();
    drawOutlinedPill(ctx, x + w * 0.5, y2 + 54, 'CALM = POWER', 1, 1.0, 18);
    ctx.restore();
  }

  // Scene 5a: ECG Heart Rate dropping 142 -> 60 BPM
  function drawPulseMonitor(ctx, x, y, w, h, prog, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const midY = y + h * 0.54;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, midY); ctx.lineTo(x + w, midY); ctx.stroke();

    const steps = 140;
    const maxS = Math.max(2, Math.floor(steps * clamp(prog, 0, 1)));
    let lx = x, ly = midY;

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (let i = 0; i <= maxS; i++) {
      const f = i / steps;
      const gx = x + f * w;
      const freq = lerp(18, 5, f);
      const ph = (f * freq) % 1;
      let spike = 0;
      if (ph > 0.42 && ph < 0.48) spike = -lerp(96, 28, f);
      else if (ph >= 0.48 && ph < 0.54) spike = lerp(46, 12, f);
      const gy = midY + spike;
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
      lx = gx; ly = gy;
    }
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(lx, ly, 7.5, 0, Math.PI * 2); ctx.fill();

    const bpm = Math.round(lerp(142, 60, easeOutCubic(prog)));
    drawOutlinedPill(ctx, x + w * 0.5, y + 16, `HEART RATE: ${bpm} BPM`, 1, 1.0, 19);
    drawOutlinedPill(ctx, x + w * 0.5, y + h - 8, 'ZERO EMOTIONAL REACTION', smoothstep(0.35, 0.75, prog), 0.92, 16);
    ctx.restore();
  }

  // Scene 5b: Hypnotic Metronome Pendulum
  function drawMetronome(ctx, cx, baseY, t, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const h = 275;
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - 92, baseY); ctx.lineTo(cx, baseY - h); ctx.lineTo(cx + 92, baseY); ctx.closePath();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, baseY - 26, 205, -Math.PI * 0.72, -Math.PI * 0.28); ctx.stroke();

    const ang = Math.sin(t * 2.8) * 0.44;
    const px = cx + Math.sin(ang) * 218;
    const py = baseY - 26 - Math.cos(ang) * 218;

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.8;
    ctx.shadowColor = 'rgba(255,255,255,0.92)';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(cx, baseY - 26); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
    drawOutlinedPill(ctx, cx, baseY - h - 36, 'YOUR PACE · YOUR CONTROL', 1, 0.96, 17);
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: PSYCHOLOGY — Struggle Against Strings -> Upward Slash Snaps Them!
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const ph = getScenePhrases(1);
    const tSnap = ph[2] ? ph[2].start : sc.start + 5.2;
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const snapP = clamp((t - tSnap + 0.12) / 0.78, 0, 1);

    drawActionTitle(ctx, '3 PSYCHOLOGY METHODS', 'STOP LETTING OTHERS CONTROL YOUR MOOD', (t - sc.start) / 0.55, enter, true);

    const hx = 635;
    // Before snap: stickman visibly jerked side-to-side by the puppet strings!
    const sway = Math.sin(t * 3.4) * 0.14 * (1 - snapP);
    const tugX = Math.sin(t * 3.4) * 18 * (1 - snapP);
    const slice = smoothstep(0, 0.42, snapP);

    drawPuppetControl(ctx, hx + tugX * 0.5, FLOOR_Y, snapP, t, enter);

    drawStickman(ctx, {
      t, x: hx + tugX, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: sway + slice * 0.04,
      spineCurve: lerp(10, -4, slice),
      hipDrop: Math.abs(Math.sin(t * 3.4)) * 7 * (1 - snapP),
      aura: lerp(0.45, 1.0, slice), seed: 1,
      leftArm:  { tx: lerp(-34, -22, slice), ty: lerp(-8, 50, slice), bend: -1 },
      rightArm: { tx: lerp(34, 54, slice),   ty: lerp(-8, -28, slice), bend: 1, handRing: slice > 0.25 }
    });

    if (snapP > 0.03 && snapP < 0.72) {
      drawStarburst(ctx, hx, FLOOR_Y - 258, (snapP - 0.03) / 0.69, 92, 16);
    }

    // 3 glowing method cards popping in cleanly on the right (centered vertically with stage)
    const methods = [
      { n: '01', label: '3-SECOND SILENCE', y: FLOOR_Y - 260, at: sc.start + 2.6 },
      { n: '02', label: 'MIRROR QUESTION',  y: FLOOR_Y - 165, at: sc.start + 3.4 },
      { n: '03', label: 'CALM DOMINANCE',   y: FLOOR_Y - 70,  at: sc.start + 4.2 }
    ];
    for (const m of methods) {
      const pop = easeOutBack(clamp((t - m.at) / 0.36, 0, 1));
      if (pop > 0.01) {
        drawOutlinedPill(ctx, 1345, m.y, `${m.n}  ·  ${m.label}`, clamp(pop, 0, 1) * enter, lerp(0.75, 1.04, pop), 20);
      }
    }
  }

  // =========================================================================
  // SCENE 2: METHOD #1 — 3 SECONDS OF SILENCE
  // Provoker steps in aggressively -> Silence flattens wave -> Rebound exposes them!
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const ph = getScenePhrases(2);
    const tSilence = ph[1] ? ph[1].start : sc.start + 3.8;
    const tExpose  = ph[2] ? ph[2].start : sc.start + 7.0;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const silP = clamp((t - tSilence + 0.45) / Math.max(2.6, tExpose - tSilence + 1.4), 0, 1);
    const rebound = clamp((t - tExpose + 0.25) / 1.15, 0, 1);

    drawActionTitle(ctx, '3 SECONDS OF SILENCE', 'SAY NOTHING — LET THEM EXPOSE THEMSELVES', (t - sc.start) / 0.55, enter, true);

    const hx = 560;
    // Provoker steps aggressively IN during provocation, then stumbles BACKWARD when exposed!
    const stepIn = easeOutCubic(clamp((t - sc.start) / 2.2, 0, 1));
    const stepBack = easeOutQuart(rebound);
    const px = lerp(1520, 1365, stepIn) + stepBack * 110;
    const shakeX = stepBack * Math.sin(t * 32) * 4 * (1 - stepBack * 0.6);

    drawSilenceAction(ctx, hx, px, FLOOR_Y - 115, silP, rebound, t, enter);

    // Calm completely motionless stickman inside glowing silence ring
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0, spineCurve: -4, aura: 0.96, seed: 2,
      leftArm:  { tx: -18, ty: 54, bend: 1 },
      rightArm: { tx: 18,  ty: 54, bend: -1 }
    });

    // Dashed PROVOKER gesturing aggressively -> throwing hands up awkwardly exposed!
    const shoutOsc = Math.sin(t * 14) * 10 * (1 - stepBack);
    drawStickman(ctx, {
      t, x: px + shakeX, y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true,
      alpha: enter * 0.88, headPill: stepBack > 0.35 ? 'EXPOSED' : 'PROVOKER',
      lean: lerp(-0.14, 0.12, stepBack),
      pulseRings: stepBack * 0.85, seed: 22,
      leftArm:  { tx: lerp(-58, -36, stepBack), ty: lerp(-8 + shoutOsc, -22, stepBack), bend: -1 },
      rightArm: { tx: lerp(-44, 28, stepBack),  ty: lerp(14 - shoutOsc, -18, stepBack), bend: stepBack > 0.4 ? 1 : -1 }
    });
  }

  // =========================================================================
  // SCENE 3: METHOD #2 — MIRROR THEIR WORDS
  // Stickman raises hand -> Mirror Wall rises -> Disrespect bounces back -> Power drains 95% -> 0%!
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const ph = getScenePhrases(3);
    const tStrip = ph[1] ? ph[1].start : sc.start + 4.8;
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const wallP = clamp((t - sc.start - 0.35) / 0.9, 0, 1);
    const reflectP = clamp((t - sc.start - 1.0) / 4.2, 0, 1);
    const drain = easeOutCubic(clamp((t - tStrip + 0.55) / 2.4, 0, 1));

    drawActionTitle(ctx, 'MIRROR THEIR WORDS', 'REPEAT DISRESPECT BACK AS A CALM QUESTION', (t - sc.start) / 0.55, enter, true);

    const hx = 515, mx = 845, px = 1270;
    drawMirrorAction(ctx, mx, px, FLOOR_Y - 125, wallP, reflectP, enter);

    // Stickman raises calm hand to summon mirror
    const raise = easeOutQuart(wallP);
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0, spineCurve: -3, aura: 0.96, seed: 3,
      leftArm:  { tx: -18, ty: 54, bend: 1 },
      rightArm: { tx: lerp(20, 52, raise), ty: lerp(52, 0, raise), bend: 1, handRing: raise > 0.5 }
    });

    // Dashed figure slumps visibly as their reflected disrespect drains their power to 0%!
    drawStickman(ctx, {
      t, x: px + drain * 35, y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true,
      alpha: enter * lerp(0.90, 0.40, drain),
      headPill: drain > 0.6 ? 'POWERLESS' : 'DISRESPECT',
      lean: lerp(-0.10, 0.14, drain),
      spineCurve: drain * 12,
      hipDrop: drain * 10, seed: 33,
      leftArm:  { tx: lerp(-56, -18, drain), ty: lerp(-6, 52, drain), bend: -1 },
      rightArm: { tx: lerp(-38, 18, drain),  ty: lerp(16, 54, drain), bend: -1 }
    });

    const pwr = lerp(0.95, 0.02, drain);
    drawProgressBar(ctx, 1480, FLOOR_Y - 195, 270, 26, pwr, 'THEIR POWER', `${Math.round(pwr * 100)}%`, enter, pwr < 0.25);
  }

  // =========================================================================
  // SCENE 4: METHOD #3 — EYE CONTACT & LOWER VOICE
  // Calm stickman steps slowly forward locking Eye-Contact beam -> Owns the entire room!
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const ph = getScenePhrases(4);
    const tLoud = ph[1] ? ph[1].start : sc.start + 4.8;
    const tCalm = ph[2] ? ph[2].start : sc.start + 7.2;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const stepFwd = easeInOutCubic(clamp((t - sc.start - 0.5) / 1.8, 0, 1));
    const beamP = easeOutCubic(clamp((t - sc.start - 1.2) / 1.2, 0, 1));
    const calmP = smoothstep(tCalm - 0.4, tCalm + 0.9, t);

    drawActionTitle(ctx, 'EYE CONTACT & LOWER VOICE', 'LOUD BEGS FOR DOMINANCE · CALM OWNS THE ROOM', (t - sc.start) / 0.55, enter, true);

    const hx = lerp(380, 485, stepFwd);
    const isStepping = stepFwd > 0.02 && stepFwd < 0.96;

    // Expanding radiant floor presence rings when "CALM PEOPLE OWN THE ENTIRE ROOM!" hits!
    if (calmP > 0.02) {
      ctx.save();
      for (let i = 1; i <= 3; i++) {
        const rx = lerp(60, 460 + i * 160, calmP);
        ctx.strokeStyle = `rgba(255,255,255,${((0.32 - i * 0.08) * calmP).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(hx, FLOOR_Y, rx, rx * 0.085, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Laser-straight Eye-Contact Focus Beam
    const eyeY = FLOOR_Y - 188;
    const bx1 = hx + 32, bx2 = lerp(bx1, 965, beamP);
    ctx.save();
    ctx.globalAlpha = enter * 0.90;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t * 58;
    ctx.shadowColor = 'rgba(255,255,255,0.88)';
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(bx1, eyeY); ctx.lineTo(bx2, eyeY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(bx2, eyeY, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawOutlinedPill(ctx, (bx1 + 965) * 0.5, eyeY - 34, 'STEADY EYE CONTACT', enter * beamP, 0.92, 15);

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isStepping ? 'walking' : 'standing',
      walkPhase: (t - sc.start) * 3.8,
      lean: 0, spineCurve: -4, aura: lerp(0.72, 1.0, calmP), seed: 4
    });

    drawCalmVsLoud(ctx, 1020, FLOOR_Y - 335, 675, 295, t, calmP, enter);
  }

  // =========================================================================
  // SCENE 5: MIND CONTROL — 3 Punchy Action Beats (NO running captions!)
  //   5a: "CONTROL YOUR REACTION" -> Deep visible breath drops ECG 142 -> 60 BPM
  //   5b: "CONTROL YOUR PACE"     -> Calm hypnotic Metronome Pendulum
  //   5c: "MANIPULATION DIES"     -> Dashed phantom SHATTERS into 24 flying vector shards!
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const p5 = getScenePhrases(5);
    const tB2 = p5[1] ? p5[1].start : sc.start + 1.8;
    const tB3 = p5[2] ? p5[2].start : sc.start + 3.4;

    const a1 = smoothstep(sc.start, sc.start + 0.22, t) * (1 - smoothstep(tB2 - 0.14, tB2 + 0.10, t));
    const a2 = smoothstep(tB2 - 0.10, tB2 + 0.16, t) * (1 - smoothstep(tB3 - 0.14, tB3 + 0.10, t));
    const a3 = smoothstep(tB3 - 0.10, tB3 + 0.22, t);

    // Beat 5a: CONTROL YOUR REACTION
    if (a1 > 0.01) {
      const prog1 = clamp((t - sc.start) / Math.max(0.5, tB2 - sc.start), 0, 1);
      drawActionTitle(ctx, 'CONTROL YOUR REACTION', null, prog1 * 2.5, a1, true);
      // Visible calming deep breath (chest expands & settles calmly!)
      drawStickman(ctx, {
        t, x: 520, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a1,
        hipDrop: Math.sin(prog1 * Math.PI) * -6,
        pulseRings: (1 - prog1) * 0.85, aura: 0.82, seed: 51
      });
      drawPulseMonitor(ctx, 880, FLOOR_Y - 360, 760, 320, easeOutCubic(clamp(prog1 * 1.15, 0, 1)), a1);
    }

    // Beat 5b: CONTROL YOUR PACE
    if (a2 > 0.01) {
      const prog2 = clamp((t - tB2) / Math.max(0.5, tB3 - tB2), 0, 1);
      drawActionTitle(ctx, 'CONTROL YOUR PACE', null, prog2 * 2.5, a2, true);
      drawStickman(ctx, {
        t, x: 640, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a2,
        aura: 0.88, seed: 52,
        leftArm:  { tx: -18, ty: 54, bend: 1 },
        rightArm: { tx: 48,  ty: 8,  bend: 1, handRing: true }
      });
      drawMetronome(ctx, 1270, FLOOR_Y, t, a2);
    }

    // Beat 5c: MANIPULATION DIES (Shattering Vector Shards!)
    if (a3 > 0.01) {
      const prog3 = clamp((t - tB3) / Math.max(0.8, sc.end - tB3), 0, 1);
      const ctrlPct = lerp(0.24, 1.0, easeOutQuart(clamp(prog3 * 1.15, 0, 1)));
      const shatter = clamp((prog3 - 0.30) / 0.58, 0, 1);

      drawActionTitle(ctx, 'MANIPULATION DIES', 'STOP REACTING EMOTIONALLY', prog3 * 2.5, a3, true);
      drawProgressBar(ctx, 200, FLOOR_Y - 195, 320, 28, ctrlPct, 'EMOTIONAL CONTROL', `${Math.round(ctrlPct * 100)}%`, a3, false);

      drawStickman(ctx, {
        t, x: 860, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: a3,
        spineCurve: -4, aura: 1.0, seed: 53,
        leftArm:  { tx: -18, ty: 54, bend: 1 },
        rightArm: { tx: 54,  ty: -4, bend: 1, handRing: true }
      });

      const px = 1380;
      const phantomA = a3 * (1 - smoothstep(0.0, 0.35, shatter)) * 0.90;
      if (phantomA > 0.01) {
        drawStickman(ctx, {
          t, x: px, y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true,
          alpha: phantomA, headPill: 'MANIPULATION', seed: 54,
          leftArm:  { tx: -56, ty: -4, bend: -1 },
          rightArm: { tx: -40, ty: 16, bend: -1 }
        });
      }

      // 24 flying glowing vector shards blasting outward as MANIPULATION shatters!
      if (shatter > 0.01) {
        const sp = easeOutQuart(shatter);
        const sf = (1 - smoothstep(0.45, 1.0, shatter)) * a3;
        ctx.save();
        ctx.globalAlpha = sf;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255,255,255,0.9)';
        ctx.shadowBlur = 14;
        for (const sh of SHARDS) {
          const sx = px + Math.cos(sh.ang) * sh.spd * sp;
          const sy = (FLOOR_Y - 115 + sh.yOff * 0.5) + Math.sin(sh.ang) * sh.spd * sp + sp * sp * 65;
          const a = sh.ang + sh.rotSpd * shatter;
          ctx.beginPath();
          ctx.moveTo(sx - Math.cos(a) * sh.len * 0.5, sy - Math.sin(a) * sh.len * 0.5);
          ctx.lineTo(sx + Math.cos(a) * sh.len * 0.5, sy + Math.sin(a) * sh.len * 0.5);
          ctx.stroke();
        }
        ctx.restore();
        drawStarburst(ctx, px, FLOOR_Y - 115, shatter, 145, 16);
      }
    }
  }

  // =========================================================================
  // SCENE 6: UNBREAKABLE — Iconic Minimal Closer (NO sentence captions!)
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const ph = getScenePhrases(6);
    const tMaster = ph[1] ? ph[1].start : sc.start + 3.8;

    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const unlock = easeOutQuart(clamp((t - tMaster + 0.15) / 1.0, 0, 1));
    const camZ = lerp(1.03, 0.98, easeInOutCubic(clamp((t - sc.start) / sc.duration, 0, 1)));

    // Two clean iconic motto cards (first half -> final punch)
    const aFirst = enter * (1 - smoothstep(tMaster - 0.25, tMaster + 0.08, t));
    const aFinal = smoothstep(tMaster - 0.08, tMaster + 0.30, t);
    if (aFirst > 0.01) drawActionTitle(ctx, 'WHOEVER TRIGGERS YOU, OWNS YOU.', null, (t - sc.start) / 0.55, aFirst, true);
    if (aFinal > 0.01) drawActionTitle(ctx, 'BECOME UNTOUCHABLE.', 'MASTER YOUR MIND', (t - tMaster) / 0.55, aFinal, true);

    ctx.save();
    ctx.translate(W * 0.5, H * 0.56);
    ctx.scale(camZ, camZ);
    ctx.translate(-W * 0.5, -H * 0.56);

    const hx = W * 0.5;
    drawHexShield(ctx, hx, FLOOR_Y - 108, 192, t * 0.48, clamp((t - sc.start) / 0.95, 0, 1), enter);

    const mPct = lerp(0.72, 1.0, easeOutQuart(clamp((t - sc.start) / 2.2, 0, 1)));
    drawProgressBar(ctx, 225, FLOOR_Y - 195, 315, 28, mPct, 'MIND CONTROL', `${Math.round(mPct * 100)}%`, enter, false);
    // Clean in-scene action badge directly beneath the dual shield on unlock
    if (unlock > 0.25) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 56, 'UNTOUCHABLE', smoothstep(0.25, 0.75, unlock), 1.08, 20);
    }

    // Dashed TRIGGERS fades cleanly out on the right
    const trigA = enter * (1 - smoothstep(0.25, 0.85, unlock)) * 0.78;
    if (trigA > 0.01) {
      drawStickman(ctx, {
        t, x: lerp(1465, 1595, unlock), y: FLOOR_Y, scale: 1.0, facing: -1, dashed: true,
        alpha: trigA, headPill: 'TRIGGERS', seed: 62,
        leftArm:  { tx: -52, ty: 0, bend: -1 },
        rightArm: { tx: -36, ty: 18, bend: -1 }
      });
    }

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0, spineCurve: -4, aura: 1.0, seed: 6,
      leftArm:  { tx: -22, ty: 52, bend: 1 },
      rightArm: { tx: lerp(22, 48, unlock), ty: lerp(52, -18, unlock), bend: 1, handRing: unlock > 0.4 }
    });

    if (t > tMaster && t < tMaster + 0.95) {
      drawStarburst(ctx, hx, FLOOR_Y - 108, (t - tMaster) / 0.95, 245, 16);
    }
    ctx.restore();
  }

  // =========================================================================
  // MASTER STAGE ENGINE (Top Context Pill Only — Zero Subtitle Captions!)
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

    // Subtle smooth kinetic micro-punch on hard vocal hits
    let punchZoom = 1.0, punchX = 0, punchY = 0;
    const allWords = data.words || [];
    for (let i = 0; i < allWords.length; i++) {
      const w = allWords[i];
      if (!w.emphasis) continue;
      const dt = t - w.start;
      if (dt >= 0 && dt < 0.20) {
        const decay = Math.exp(-dt * 20);
        punchZoom += 0.008 * decay;
        punchX += Math.sin(dt * 85) * 2.4 * decay;
        punchY += Math.cos(dt * 72) * 1.6 * decay;
        break;
      }
    }

    ctx.save();
    if (punchZoom !== 1.0) {
      ctx.translate(W * 0.5 + punchX, H * 0.5 + punchY);
      ctx.scale(punchZoom, punchZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
    }

    // Pure action-only stage — ZERO top pill, ZERO top captions!
    const fn = RENDERERS[sc.id];
    if (fn) fn(ctx, t, sc);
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
    get duration() { return (global.STORY_DATA && global.STORY_DATA.duration) || 57.5; },
    get fps() { return (global.STORY_DATA && global.STORY_DATA.fps) || 60; },
    renderAt, renderFrame
  };
})(window);
