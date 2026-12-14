// Story #4: "Lock In: Chase Your Dreams" (Script from Download (5).mp4)
// Pure Action-Only Mode (ZERO top captions/pills, centered FLOOR_Y = 795, scale = 1.0 sleek stickman)
// Word-locked physical acting + essential in-scene action labels only!
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawOutlinedPill, drawStarburst, drawProgressBar, drawHexShield, drawStickman
  } = S;

  const W = 1920, H = 1080;
  const FLOOR_Y = 795;

  const STARS = [];
  for (let i = 0; i < 90; i++) {
    STARS.push({
      x: hash(i * 19.1 + 7) * W,
      y: hash(i * 29.3 + 11) * H,
      r: 0.9 + hash(i * 13.3 + 5) * 1.8,
      vx: (hash(i * 7.9 + 3) - 0.5) * 15,
      vy: -(6 + hash(i * 15.7 + 9) * 18),
      ph: hash(i * 23.7 + 2) * Math.PI * 2,
      a: 0.16 + hash(i * 31.9 + 6) * 0.42
    });
  }

  const WIND = [];
  for (let i = 0; i < 42; i++) {
    WIND.push({
      x: hash(i * 11.7 + 1) * W,
      y: 260 + hash(i * 17.3 + 2) * (FLOOR_Y - 270),
      len: 75 + hash(i * 23.1 + 3) * 130,
      spd: 720 + hash(i * 13.9 + 4) * 520,
      a: 0.18 + hash(i * 29.3 + 5) * 0.34
    });
  }

  function drawStageBackdrop(ctx, t) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    const vg = ctx.createRadialGradient(W * 0.5, H * 0.54, 45, W * 0.5, H * 0.54, 900);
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
  }

  // Infinite glowing horizon floor drawn INSIDE the world camera so zooms & whip-pans stay grounded!
  function drawWorldFloor(ctx) {
    ctx.save();
    const hg = ctx.createLinearGradient(-1200, FLOOR_Y, W + 1200, FLOOR_Y);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.18, 'rgba(255,255,255,0.24)');
    hg.addColorStop(0.50, 'rgba(255,255,255,0.42)');
    hg.addColorStop(0.82, 'rgba(255,255,255,0.24)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = hg;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-1200, FLOOR_Y); ctx.lineTo(W + 1200, FLOOR_Y); ctx.stroke();
    ctx.restore();
  }

  // Exact word timestamp lookup inside a scene
  function findWordTime(sceneId, prefix, fallback) {
    const words = (global.STORY_DATA && global.STORY_DATA.words) || [];
    const up = prefix.toUpperCase();
    for (let i = 0; i < words.length; i++) {
      if (words[i].sceneId === sceneId && words[i].upper.startsWith(up)) return words[i].start;
    }
    return fallback;
  }

  // Helper: Glowing 4-point Star ("YOUR DREAM")
  function drawDreamStar(ctx, cx, cy, r, rot, alpha, label, labelAbove) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    const ag = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.8);
    ag.addColorStop(0, 'rgba(255,255,255,0.38)');
    ag.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.8, 0, Math.PI * 2); ctx.fill();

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
      drawOutlinedPill(ctx, cx, ly, label, alpha, 0.96, 17);
    }
  }

  // Helper: Glowing Smartphone Prop (Scene 1)
  function drawGlowingPhone(ctx, x, y, t, alpha) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(-0.26);
    // Faint screen light cone hitting face
    const cg = ctx.createRadialGradient(0, 0, 4, -20, -25, 110);
    cg.addColorStop(0, 'rgba(255,255,255,0.22)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(-18, -22, 110, 0, Math.PI * 2); ctx.fill();

    // Crisp phone rectangle
    ctx.fillStyle = '#08080C';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.2;
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.roundRect(-14, -24, 28, 48, 5); ctx.fill(); ctx.stroke();

    // Animated scrolling feed lines inside screen
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 3; i++) {
      const sy = -14 + (((t * 32 + i * 14) % 30));
      ctx.beginPath(); ctx.moveTo(-8, sy); ctx.lineTo(8, sy); ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: THE FAKEOUT TWIST ("IT WORKED!" -> "IF YOU LOCKED IN!" -> "SCROLLING?!")
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const tLock   = findWordTime(1, 'LOCKED', sc.start + 5.6);
    const tScroll = findWordTime(1, 'SCROLL', sc.start + 9.2);
    const enter   = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const twist   = smoothstep(tLock - 0.15, tLock + 0.45, t);
    const scrollP = smoothstep(tScroll - 0.35, tScroll + 0.45, t);

    const hx = lerp(W * 0.5, 620, easeInOutCubic(twist));

    // PHASE 1A: Celebratory Jump & Fireworks ("IT WORKED! MY DREAMS CAME TRUE!")
    const celebA = enter * (1 - twist);
    if (celebA > 0.01) {
      const jump = Math.abs(Math.sin((t - sc.start) * 5.2)) * 46 * celebA;
      drawDreamStar(ctx, hx, FLOOR_Y - 325 - jump * 0.35, 34, t * 0.9, celebA, 'DREAMS CAME TRUE!', true);
      drawStarburst(ctx, hx - 210, FLOOR_Y - 260, ((t * 0.9) % 1), 78, 12);
      drawStarburst(ctx, hx + 210, FLOOR_Y - 280, ((t * 0.9 + 0.45) % 1), 82, 12);

      drawStickman(ctx, {
        t, x: hx, y: FLOOR_Y - jump, scale: 1.0, facing: 1, alpha: celebA,
        spotlight: jump < 8, lean: 0, spineCurve: -6, aura: 1.0, seed: 1,
        leftArm:  { tx: -46, ty: -38, bend: -1, handRing: true },
        rightArm: { tx:  46, ty: -38, bend:  1, handRing: true }
      });
    }

    // SHATTER BURST right on "LOCKED IN!"
    if (t >= tLock - 0.08 && t < tLock + 0.72) {
      drawStarburst(ctx, W * 0.5, FLOOR_Y - 190, (t - (tLock - 0.08)) / 0.80, 195, 16);
    }

    // PHASE 1B: Reality Snap — Slumped over glowing PHONE ("SCROLLING...") + "1 SHOT AT LIFE"!
    if (twist > 0.01) {
      // Stickman slumped staring down at phone
      const thumbOsc = Math.sin(t * 9) * 3;
      drawStickman(ctx, {
        t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: twist,
        lean: 0.14, spineCurve: 14, headTilt: 0.28, hipDrop: 10,
        pulseRings: scrollP * 0.75, aura: 0.55, seed: 11,
        leftArm:  { tx: 42, ty: 24, bend: 1 },
        rightArm: { tx: 44, ty: 20 + thumbOsc, bend: 1 }
      });

      drawGlowingPhone(ctx, hx + 68, FLOOR_Y - 134, t, twist);
      drawOutlinedPill(ctx, hx + 68, FLOOR_Y - 210, scrollP > 0.3 ? 'SCROLLING?!' : 'DISTRACTED', twist, 0.96, 17);

      // Right side: Stark "1 SHOT AT LIFE" giant glowing visual + ticking life bar!
      ctx.save();
      ctx.globalAlpha = twist;
      ctx.font = '900 116px "Outfit", "Segoe UI Black", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255,255,255,0.88)';
      ctx.shadowBlur = 26;
      ctx.fillText('1 SHOT', 1320, FLOOR_Y - 210);
      ctx.restore();

      const lifeDrain = lerp(0.88, 0.58, clamp((t - tLock) / Math.max(2, sc.end - tLock), 0, 1));
      drawProgressBar(ctx, 1140, FLOOR_Y - 115, 360, 28, lifeDrain, 'ONLY ONE LIFE', 'LOCK IN NOW', twist, false);
    }
  }

  // =========================================================================
  // SCENE 2: WASTED TIME — Trapped in "SAME DAY · REPEAT" Wheel + Draining Battery + Fading Dream
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const tSame = findWordTime(2, 'SAME', sc.start + 5.5);
    const tFade = findWordTime(2, 'FADE', sc.start + 8.5);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    // Left: Draining LIFE TIME battery bar
    const batPct = lerp(0.82, 0.18, easeOutCubic(p));
    drawProgressBar(ctx, 195, FLOOR_Y - 185, 290, 28, batPct, 'TIME OFF YOUR LIFE', `${Math.round(batPct * 100)}% LEFT`, enter, batPct < 0.35);

    // Center: Glowing Circular Repeat Wheel trapping our walking-in-place stickman!
    const wx = 860, wy = FLOOR_Y - 145, wr = 152;
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();

    // Rotating dashed wheel spokes / loop arrows
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(t * 1.45);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.8;
    ctx.setLineDash([42, 34]);
    ctx.shadowColor = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(0, 0, wr, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    drawOutlinedPill(ctx, wx, wy - wr - 34, t > tSame ? 'SAME STUFF · REPEAT' : 'NO GOING BACK', enter, 0.95, 17);
    ctx.restore();

    // Stickman walking endlessly in place inside the wheel
    drawStickman(ctx, {
      t, x: wx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (t - sc.start) * 4.4,
      lean: 0.08, spineCurve: 8, aura: 0.58, seed: 2
    });

    // Right: Floating Dream Star slowly drifting UPWARD and FADING AWAY!
    const fadeP = smoothstep(tFade - 1.5, sc.end - 0.2, t);
    const dreamY = lerp(FLOOR_Y - 165, FLOOR_Y - 345, easeInOutCubic(p));
    const dreamA = enter * lerp(0.95, 0.16, fadeP);
    drawDreamStar(ctx, 1460, dreamY, 34, t * 0.7, dreamA, fadeP > 0.45 ? 'DREAM FADING...' : 'YOUR DREAM');
  }

  // =========================================================================
  // SCENE 3: NO MORE "TOMORROW" EXCUSES — Shatter Excuse Walls -> Surge Forward TODAY!
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const tTom  = findWordTime(3, 'TOMORROW', sc.start + 3.6);
    const tMove = findWordTime(3, 'MOVING',   sc.start + 7.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const breakP = clamp((t - tTom + 0.1) / 0.75, 0, 1);
    const moveP  = clamp((t - tMove + 0.25) / Math.max(2.0, sc.end - tMove), 0, 1);

    // Excuse wall blocks ("AFTER SCHOOL", "TOMORROW") -> shattered by glowing X on "TOMORROW IS NEVER GUARANTEED!"
    const wallX = 960;
    const wallFade = 1 - smoothstep(0.25, 0.95, breakP);
    if (wallFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = enter * wallFade;
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 3.6;
      ctx.strokeRect(wallX - 18, FLOOR_Y - 270, 36, 270);
      drawOutlinedPill(ctx, wallX, FLOOR_Y - 305, '"AFTER SCHOOL"', 1, 0.92, 16);
      drawOutlinedPill(ctx, wallX, FLOOR_Y - 140, '"TOMORROW"', 1, 0.96, 17);
      ctx.restore();
    }
    if (breakP > 0.02 && breakP < 0.85) {
      drawStarburst(ctx, wallX, FLOOR_Y - 150, breakP / 0.85, 130, 14);
    }

    // Blazing "TODAY" Launch Beacon on the right!
    const todayA = smoothstep(tTom + 0.35, tTom + 1.1, t) * enter;
    if (todayA > 0.01) {
      const tx = 1480;
      ctx.save();
      ctx.globalAlpha = todayA;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(tx, FLOOR_Y); ctx.lineTo(tx, FLOOR_Y - 245); ctx.stroke();
      ctx.restore();
      drawDreamStar(ctx, tx, FLOOR_Y - 265, 28, t * 1.1, todayA, 'MAKE THE MOST OF TODAY');
    }

    // Stickman waits behind wall -> breaks out into distance-locked forward sprint on "JUST START MOVING!"
    const hx = lerp(520, 1260, easeInOutCubic(moveP));
    const isMoving = moveP > 0.02;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 520) / 26,
      lean: isMoving ? 0.16 : 0.02,
      aura: lerp(0.55, 1.0, moveP), seed: 3
    });

    if (isMoving) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 52, 'MOVE FORWARD', smoothstep(0.05, 0.25, moveP), 0.96, 17);
    }
  }

  // =========================================================================
  // SCENE 4: STRUGGLE TO WIN — Pushing Through Resistance Wind + Mountain Struggle Curve
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const tStrug = findWordTime(4, 'STRUGGLE', sc.start + 6.5);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    // Fierce diagonal glowing wind / resistance streaks blowing right-to-left
    ctx.save();
    ctx.globalAlpha = enter * 0.72;
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    for (const w of WIND) {
      const wx = ((w.x - t * w.spd) % (W + 300) + (W + 300)) % (W + 300) - 150;
      ctx.beginPath();
      ctx.moveTo(wx, w.y);
      ctx.lineTo(wx + w.len, w.y - w.len * 0.18);
      ctx.stroke();
    }
    ctx.restore();

    // Determined stickman leaning hard into the wind & marching forward anyway!
    const hx = lerp(390, 620, easeInOutCubic(p));
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: 'walking', walkPhase: (hx - 390) / 24 + (t - sc.start) * 1.9,
      lean: 0.22, spineCurve: 6, aura: 0.85, seed: 4
    });
    drawOutlinedPill(ctx, hx, FLOOR_Y - 245, 'PUSHING THROUGH', enter, 0.92, 16);

    // Right: Jagged "STRUGGLE -> WON" Mountain Reality Graph!
    const gx = 980, gy = FLOOR_Y - 335, gw = 720, gh = 310;
    const gProg = easeOutCubic(clamp(p * 1.15, 0, 1));
    const pts = [
      { f: 0.00, v: 0.10 }, { f: 0.16, v: 0.34 }, { f: 0.28, v: 0.14 },
      { f: 0.46, v: 0.52 }, { f: 0.58, v: 0.28 }, { f: 0.76, v: 0.68 },
      { f: 0.85, v: 0.54 }, { f: 1.00, v: 0.96 }
    ];

    ctx.save();
    ctx.globalAlpha = enter;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    let lx = gx, ly = gy + gh;
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      if (pt.f <= gProg) {
        lx = gx + pt.f * gw; ly = gy + gh - pt.v * gh;
        if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
      } else if (i > 0 && pts[i - 1].f < gProg) {
        const sub = (gProg - pts[i - 1].f) / (pt.f - pts[i - 1].f);
        lx = gx + lerp(pts[i - 1].f, pt.f, sub) * gw;
        ly = gy + gh - lerp(pts[i - 1].v, pt.v, sub) * gh;
        ctx.lineTo(lx, ly);
        break;
      }
    }
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(lx, ly, 7.5, 0, Math.PI * 2); ctx.fill();

    drawOutlinedPill(ctx, gx + gw * 0.28, gy + gh - 34, 'STRUGGLE', smoothstep(0.25, 0.45, gProg) * 0.78, 0.88, 15);
    drawOutlinedPill(ctx, gx + gw * 0.58, gy + gh - 75, 'FAILED',   smoothstep(0.55, 0.72, gProg) * 0.78, 0.88, 15);
    drawOutlinedPill(ctx, gx + gw * 0.92, gy + 16,      'WON',      smoothstep(0.84, 0.98, gProg), 1.0, 18);
    ctx.restore();

    if (t > tStrug && t < tStrug + 0.65) {
      drawStarburst(ctx, lx, ly, (t - tStrug) / 0.65, 58, 10);
    }
  }

  // =========================================================================
  // SCENE 5: BELIEVE IN YOURSELF · FINAL DAYS LEFT · CHASE YOUR DREAM
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const tTwo   = findWordTime(5, 'DAYS',  sc.start + 4.8);
    const tChase = findWordTime(5, 'DREAM', sc.start + 8.8);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const beliefP = easeOutQuart(clamp((t - sc.start) / 2.4, 0, 1));
    const twoP    = smoothstep(tTwo - 0.25, tTwo + 0.45, t);
    const chaseP  = clamp((t - tChase + 0.35) / Math.max(1.8, sc.end - tChase), 0, 1);

    // Left: SELF-BELIEF meter surging 20% -> 100%
    const bPct = lerp(0.22, 1.0, beliefP);
    drawProgressBar(ctx, 180, FLOOR_Y - 195, 310, 28, bPct, 'SELF-BELIEF', `${Math.round(bPct * 100)}%`, enter, false);

    // Stickman ignites radiant belief rings -> sprints forward chasing the Dream Star!
    const hx = lerp(740, 1180, easeInOutCubic(chaseP));
    const isChasing = chaseP > 0.03;

    // Radiant concentric self-belief rings around hero
    ctx.save();
    ctx.globalAlpha = enter * beliefP;
    for (let i = 1; i <= 3; i++) {
      const rr = 95 + i * 44 + Math.sin(t * 2.6 - i) * 6;
      ctx.strokeStyle = `rgba(255,255,255,${(0.24 - i * 0.06).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(hx, FLOOR_Y - 110, rr, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isChasing ? 'walking' : 'standing',
      walkPhase: (hx - 740) / 26,
      lean: isChasing ? 0.14 : 0,
      spineCurve: -4, aura: 1.0, seed: 5,
      leftArm:  isChasing ? undefined : { tx: -20, ty: 52, bend: 1 },
      rightArm: isChasing ? undefined : { tx: 46, ty: -14, bend: 1, handRing: true }
    });

    // Right: "FINAL DAYS LEFT" sprint badge + blazing Dream Star to chase!
    if (twoP > 0.01) {
      drawOutlinedPill(ctx, 1480, FLOOR_Y - 315, 'FINAL DAYS LEFT', twoP * enter, 1.06, 20);
    }
    drawDreamStar(ctx, 1480, FLOOR_Y - 175, 42, t * 1.1, enter * lerp(0.55, 1.0, twoP), chaseP > 0.1 ? 'CHASE YOUR DREAM' : 'MAKE IT HAPPEN');
  }

  // =========================================================================
  // SCENE 6: SET A GOAL, HIT IT, ONE STEP AT A TIME — Bullseye Strike + Dual Shield Finale
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const tHit  = findWordTime(6, 'HIT',  sc.start + 1.2);
    const tStep = findWordTime(6, 'STEP', sc.start + 3.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const beamP = clamp((t - tHit + 0.1) / 0.65, 0, 1);
    const stepP = clamp((t - tStep + 0.2) / Math.max(2.2, sc.end - tStep - 0.6), 0, 1);

    // 3 Glowing Stepping Stones across center floor (camera handled by unified getSceneCamera)
    const stones = [
      { x: 560, label: 'STEP 1' },
      { x: 780, label: 'STEP 2' },
      { x: 1000, label: 'STEP 3' }
    ];
    for (let i = 0; i < stones.length; i++) {
      const lit = stepP >= i / 3;
      drawOutlinedPill(ctx, stones[i].x, FLOOR_Y + 82, stones[i].label, enter * (lit ? 1 : 0.36), 0.90, 16);
    }

    // Stickman advances forward across stepping stones inside calm rotating shield
    const hx = lerp(560, 1000, easeInOutCubic(stepP));
    const isMoving = stepP > 0.02 && stepP < 0.94;

    drawHexShield(ctx, hx, FLOOR_Y - 122, 144, t * 0.45, clamp(p * 2.2, 0, 1), enter);
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 560) / 26,
      lean: isMoving ? 0.08 : 0, spineCurve: -4, aura: 1.0, seed: 6,
      leftArm:  isMoving ? undefined : { tx: -20, ty: 52, bend: 1 },
      rightArm: isMoving ? undefined : { tx: 54, ty: -6, bend: 1, handRing: true }
    });

    // Right: Crisp Glowing Concentric Target Bullseye ("YOUR GOAL" -> "GOAL HIT!")
    const tx = 1485, ty = FLOOR_Y - 150;
    ctx.save();
    ctx.globalAlpha = enter;
    for (let i = 3; i >= 1; i--) {
      ctx.strokeStyle = i === 1 ? '#FFFFFF' : `rgba(255,255,255,${(0.28 + (3 - i) * 0.22).toFixed(2)})`;
      ctx.lineWidth = i === 1 ? 4.0 : 2.2;
      ctx.shadowColor = 'rgba(255,255,255,0.85)';
      ctx.shadowBlur = i === 1 ? 18 : 8;
      ctx.beginPath(); ctx.arc(tx, ty, i * 38, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(tx, ty, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Blazing goal-strike laser hitting bullseye dead-center right on "AND HIT IT!"
    if (beamP > 0.02) {
      const bx1 = hx + 58;
      const bx2 = lerp(bx1, tx, easeOutQuart(beamP));
      const bFade = 1 - smoothstep(0.65, 1.0, clamp((t - tHit) / 1.4, 0, 1));
      if (bFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = bFade * enter;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4.6;
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.moveTo(bx1, ty); ctx.lineTo(bx2, ty); ctx.stroke();
        ctx.restore();
      }
      if (beamP > 0.65 && t < tHit + 1.4) {
        drawStarburst(ctx, tx, ty, clamp((t - (tHit + 0.42)) / 0.85, 0, 1), 135, 16);
      }
    }

    drawOutlinedPill(ctx, tx, ty + 148, beamP > 0.7 ? 'GOAL HIT!' : 'YOUR GOAL', enter, 1.0, 18);
    if (stepP > 0.65) {
      drawOutlinedPill(ctx, hx, FLOOR_Y - 318, 'BELIEVE IN YOURSELF', smoothstep(0.65, 0.95, stepP), 1.04, 19);
    }
  }

  // =========================================================================
  // EMBEDDED LUMINOUS KINETIC CAPTION ENGINE (Outfit Variable, Atmospheric & Smooth)
  // =========================================================================
  let CAPTION_BEATS = null;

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

      // Scene boundary or clear dramatic pause
      if (prev && (w.sceneId !== prev.sceneId || (gap >= 0.38 && cur.length >= 2))) {
        flush();
      }

      // Keep crisp 2-6 word cinematic thoughts together without cramming
      const nextChars = curChars + (cur.length ? 1 : 0) + w.upper.length;
      if (cur.length >= 6 || (cur.length >= 3 && nextChars > 34)) {
        flush();
      }

      cur.push(w);
      curChars += (cur.length > 1 ? 1 : 0) + w.upper.length;

      // Natural punctuation breaks
      const lastChar = w.upper.slice(-1);
      const isTerminal = lastChar === '!' || lastChar === '?' || lastChar === '.' || w.upper.endsWith('?!"') || w.upper.endsWith('."');
      const isComma = lastChar === ',' || w.upper.endsWith(',"');
      if (isTerminal || (isComma && cur.length >= 3)) {
        flush();
      }
    }
    flush();

    // Balance any awkward 1-word leftover (only if previous beat in same scene has >= 3 words and wasn't terminal)
    const beats = [];
    for (let i = 0; i < rawBeats.length; i++) {
      const b = rawBeats[i];
      const prev = beats.length ? beats[beats.length - 1] : null;
      if (b.words.length === 1 && prev && prev.sceneId === b.sceneId && prev.words.length >= 3) {
        const prevLast = prev.words[prev.words.length - 1].upper;
        const prevTerm = /[.!?]"?$/.test(prevLast);
        if (!prevTerm && (b.start - prev.end) < 0.28) {
          const moved = prev.words.pop();
          prev.end = prev.words[prev.words.length - 1].end;
          b.words.unshift(moved);
          b.start = b.words[0].start;
        }
      }
      beats.push(b);
    }

    // Avoid dangling conjunctions/prepositions at the end of a non-terminal beat (e.g. "... YOU AND" -> "AND YOU SHOULD TOO!")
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

    // Compute smooth non-overlapping display windows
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

  function drawEmbeddedCaptions(ctx, t, sc) {
    if (!CAPTION_BEATS) CAPTION_BEATS = buildCaptionBeats(global.STORY_DATA);
    if (!CAPTION_BEATS || !CAPTION_BEATS.length) return;

    // Find active beat(s) — includes crisp brief cross-dissolve if adjacent
    let beat = null;
    for (let i = 0; i < CAPTION_BEATS.length; i++) {
      const b = CAPTION_BEATS[i];
      if (b.sceneId !== sc.id) continue;
      if (t >= b.displayStart && t <= b.displayEnd) { beat = b; break; }
    }
    if (!beat) return;

    const enterP = easeOutQuart(clamp((t - beat.displayStart) / 0.22, 0, 1));
    const exitP  = easeOutCubic(clamp((beat.displayEnd - t) / 0.18, 0, 1));
    const beatAlpha = enterP * exitP;
    if (beatAlpha <= 0.004) return;

    const baseY = 204;
    const beatDriftY = lerp(16, 0, enterP) - lerp(10, 0, exitP);
    const breathY = Math.sin(t * 1.9) * 2.2;
    const cy = baseY + beatDriftY + breathY;

    // Identify currently active emphasis word for deep background ghost echo
    let activeEmpWord = null;
    let activeEmpP = 0;
    for (let i = 0; i < beat.words.length; i++) {
      const w = beat.words[i];
      if (!w.emphasis) continue;
      const inP = smoothstep(w.start - 0.06, w.start + 0.10, t);
      const outP = 1 - smoothstep(w.end + 0.05, w.end + 0.38, t);
      const ep = inP * outP;
      if (ep > activeEmpP) { activeEmpP = ep; activeEmpWord = w; }
    }

    // 1. Soft atmospheric light field behind caption (blends into starfield void)
    ctx.save();
    ctx.globalAlpha = beatAlpha;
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

    // 2. Deep architectural ghost watermark echo on power words (pure cinema depth)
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

    // 3. Pre-measure fixed word slots at peak active scale so swelling NEVER crowds neighbors
    const baseSize = 54;
    const empSize  = 60;
    const wordGap  = 30;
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

    const maxLineW = 1540;
    const fitScale = totalW > maxLineW ? (maxLineW / totalW) : 1.0;

    // 4. Render each word with silky luminous progressive lighting
    ctx.save();
    ctx.translate(W * 0.5, cy);
    ctx.scale(fitScale, fitScale);

    let cursorX = -totalW * 0.5;
    for (let i = 0; i < slots.length; i++) {
      const sl = slots[i];
      const w = sl.w;
      const cxWord = cursorX + sl.slotW * 0.5;
      cursorX += sl.slotW + wordGap;

      // Smooth arrival into spoken state & gentle settle into past state
      const arriveP = easeOutCubic(clamp((t - (w.start - 0.05)) / 0.14, 0, 1));
      const activeIn  = smoothstep(w.start - 0.05, w.start + 0.08, t);
      const activeOut = 1 - smoothstep(w.end + 0.02, w.end + 0.22, t);
      const activeP   = activeIn * activeOut;

      // Typography state: sleek Light 300 (upcoming) -> Medium 500 (spoken) -> Bold 700 / Black 900 (active!)
      let weight = 300;
      if (activeP > 0.25) weight = w.emphasis ? 900 : 700;
      else if (arriveP > 0.5) weight = w.emphasis ? 700 : 500;

      // Alpha & glow progression
      const restingAlpha = lerp(0.25, 0.78, arriveP);
      const wordAlpha = clamp(lerp(restingAlpha, 1.0, activeP), 0, 1);

      // Silky vertical glide & gentle optical swell on active word
      const liftY = lerp(5, 0, arriveP) - activeP * (w.emphasis ? 5.5 : 3.0);
      const popScale = 1.0 + activeP * (w.emphasis ? 0.13 : 0.06);

      ctx.save();
      ctx.translate(cxWord, liftY);
      ctx.scale(popScale, popScale);
      ctx.font = `${weight} ${sl.fs}px "Outfit", "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Outer optical neon mist pass for active words
      if (activeP > 0.04) {
        ctx.shadowColor = `rgba(255, 255, 255, ${(0.88 * activeP).toFixed(3)})`;
        ctx.shadowBlur = w.emphasis ? (30 * activeP) : (20 * activeP);
        ctx.fillStyle = `rgba(255, 255, 255, ${(wordAlpha * beatAlpha).toFixed(4)})`;
        ctx.fillText(w.upper, 0, 0);
      }

      // Crisp inner core pass (always razor-sharp)
      ctx.shadowColor = arriveP > 0.2 ? `rgba(255, 255, 255, ${(0.34 + activeP * 0.45).toFixed(3)})` : 'transparent';
      ctx.shadowBlur = arriveP > 0.2 ? (6 + activeP * 8) : 0;
      ctx.fillStyle = `rgba(255, 255, 255, ${(wordAlpha * beatAlpha).toFixed(4)})`;
      ctx.fillText(w.upper, 0, 0);

      // Glowing light-beam underline sweep directly under active emphasis words!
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

    // 5. Whisper-thin ambient horizon light thread beneath the beat (mirrors FLOOR_Y horizon)
    const threadW = Math.min(540, Math.max(190, totalW * fitScale * 0.52));
    const threadY = cy + 52;
    const beatProg = clamp((t - beat.start) / Math.max(0.18, beat.end - beat.start), 0, 1);

    const tg = ctx.createLinearGradient(W * 0.5 - threadW * 0.5, threadY, W * 0.5 + threadW * 0.5, threadY);
    tg.addColorStop(0, 'rgba(255,255,255,0)');
    tg.addColorStop(0.5, 'rgba(255,255,255,0.20)');
    tg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - threadW * 0.5, threadY);
    ctx.lineTo(W * 0.5 + threadW * 0.5, threadY);
    ctx.stroke();

    // Flowing luminous highlight along the thread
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
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - litHalf, threadY);
      ctx.lineTo(W * 0.5 + litHalf, threadY);
      ctx.stroke();
    }

    ctx.restore();
  }

  // =========================================================================
  // CINEMATIC CAMERA & WHIP-SLIDE TRANSITION ENGINE (Download (6).mp4 Style!)
  // =========================================================================
  const RENDERERS = {
    1: renderScene1,
    2: renderScene2,
    3: renderScene3,
    4: renderScene4,
    5: renderScene5,
    6: renderScene6
  };

  function easeInOutQuart(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  }

  // Dynamic per-scene camera choreography (smooth dolly zoom-in/out + tracking pan!)
  function getSceneCamera(sc, t) {
    const tc = clamp(t, sc.start, sc.end);
    const p = clamp((tc - sc.start) / Math.max(0.01, sc.duration), 0, 1);
    let zoom = 1.0, focusX = W * 0.5, focusY = 680;

    if (sc.id === 1) {
      const tLock   = findWordTime(1, 'LOCKED', sc.start + 5.6);
      const tScroll = findWordTime(1, 'SCROLL', sc.start + 9.2);
      const openOut = easeInOutCubic(clamp((tc - sc.start) / Math.max(1.5, tLock - sc.start), 0, 1));
      const snapOut = easeInOutCubic(clamp((tc - (tLock - 0.15)) / 0.85, 0, 1));
      const pushPhone = easeInOutCubic(clamp((tc - (tScroll - 0.65)) / 1.45, 0, 1));
      // Tight intimate opening zoom on celebrating stickman -> crisp pull-out on "LOCKED IN!" -> push-in on phone!
      zoom = lerp(1.30, 1.18, openOut);
      zoom = lerp(zoom, 1.00, snapOut);
      zoom = lerp(zoom, 1.22, pushPhone);
      focusX = lerp(W * 0.5, 750, pushPhone);
      focusY = lerp(668, 695, pushPhone);
    } else if (sc.id === 2) {
      const tFade = findWordTime(2, 'FADE', sc.start + 8.5);
      const pullP = easeInOutCubic(clamp(p / 0.52, 0, 1));
      const fadePan = easeInOutCubic(clamp((tc - (tFade - 1.6)) / 2.6, 0, 1));
      // Medium-tight on repeat wheel -> pull wide to show draining battery + dream -> glide right toward fading star!
      zoom = lerp(1.16, 0.98, pullP);
      zoom = lerp(zoom, 1.14, fadePan);
      focusX = lerp(860, 960, pullP);
      focusX = lerp(focusX, 1185, fadePan);
      focusY = lerp(675, 635, fadePan);
    } else if (sc.id === 3) {
      const tTom  = findWordTime(3, 'TOMORROW', sc.start + 3.6);
      const tMove = findWordTime(3, 'MOVING',   sc.start + 7.2);
      const wallPush = easeInOutCubic(clamp((tc - (tTom - 0.35)) / 0.90, 0, 1));
      const trackP   = easeInOutCubic(clamp((tc - (tMove - 0.10)) / Math.max(2.0, sc.end - tMove), 0, 1));
      // Frame excuse wall -> punchy zoom onto shattering wall -> smooth tracking glide following forward sprint!
      zoom = lerp(1.10, 1.24, wallPush);
      zoom = lerp(zoom, 1.06, trackP);
      focusX = lerp(780, 945, wallPush);
      focusX = lerp(focusX, 1140, trackP);
      focusY = 678;
    } else if (sc.id === 4) {
      const pullWide = easeInOutCubic(clamp(p / 0.55, 0, 1));
      const peakPush = easeInOutCubic(clamp((p - 0.62) / 0.35, 0, 1));
      // Tight on stickman leaning into wind -> pull wide revealing struggle mountain -> gentle push onto WON summit!
      zoom = lerp(1.24, 0.99, pullWide);
      zoom = lerp(zoom, 1.10, peakPush);
      focusX = lerp(560, 960, pullWide);
      focusX = lerp(focusX, 1100, peakPush);
      focusY = lerp(692, 668, pullWide);
    } else if (sc.id === 5) {
      const tTwo   = findWordTime(5, 'DAYS',  sc.start + 4.8);
      const tChase = findWordTime(5, 'DREAM', sc.start + 8.8);
      const wideP  = easeInOutCubic(clamp((tc - (tTwo - 0.45)) / 1.25, 0, 1));
      const chaseP = easeInOutCubic(clamp((tc - (tChase - 0.25)) / Math.max(1.8, sc.end - tChase), 0, 1));
      // Intimate on Self-Belief rings -> pull wide revealing 2 MONTHS LEFT + Dream Star -> glide forward chasing star!
      zoom = lerp(1.22, 1.00, wideP);
      zoom = lerp(zoom, 1.15, chaseP);
      focusX = lerp(755, 960, wideP);
      focusX = lerp(focusX, 1175, chaseP);
      focusY = lerp(685, 672, wideP);
    } else if (sc.id === 6) {
      const tHit  = findWordTime(6, 'HIT',  sc.start + 1.2);
      const tStep = findWordTime(6, 'STEP', sc.start + 3.2);
      const hitZoom = easeInOutCubic(clamp((tc - (tHit - 0.20)) / 0.90, 0, 1));
      const finaleOut = easeInOutCubic(clamp((tc - (tStep - 0.20)) / Math.max(2.6, sc.end - tStep - 0.4), 0, 1));
      // Dramatic push-in toward bullseye strike ("GOAL HIT!") -> serene wide pull-back centering shielded hero!
      zoom = lerp(1.04, 1.20, hitZoom);
      zoom = lerp(zoom, 0.98, finaleOut);
      focusX = lerp(980, 1180, hitZoom);
      focusX = lerp(focusX, 985, finaleOut);
      focusY = 682;
    }

    return { zoom, focusX, focusY };
  }

  // Draw one complete scene layer with camera transform + genuine optical blur during whip-slides!
  function drawSceneWithCamera(ctx, sc, t, layerAlpha, slideX, transZoom, blurPx, includeFloor) {
    if (layerAlpha <= 0.004) return;
    const fn = RENDERERS[sc.id];
    if (!fn) return;
    const tc = clamp(t, sc.start, sc.end);
    const cam = getSceneCamera(sc, tc);
    const z = cam.zoom * (transZoom || 1.0);

    ctx.save();
    ctx.globalAlpha = clamp(layerAlpha, 0, 1);
    if (blurPx && blurPx > 0.35) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    }
    ctx.translate(W * 0.5 + slideX, 680);
    ctx.scale(z, z);
    ctx.translate(-cam.focusX, -cam.focusY);
    if (includeFloor) drawWorldFloor(ctx);
    fn(ctx, tc, sc);
    ctx.restore();
  }

  let canvas, ctx;

  function renderAt(t) {
    const data = global.STORY_DATA;
    if (!ctx || !data) return;
    t = clamp(t, 0, data.duration);

    drawStageBackdrop(ctx, t);

    let scIdx = data.scenes.length - 1;
    for (let i = 0; i < data.scenes.length; i++) {
      if (t >= data.scenes[i].start && t < data.scenes[i].end) { scIdx = i; break; }
    }
    const sc = data.scenes[scIdx];

    // Subtle smooth kinetic micro-punch on hard emphasis words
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

    // Check if we are inside a smooth 0.42s whip-slide transition window between two scenes!
    const TRANS_HALF = 0.21;
    let transPrev = null, transNext = null, transU = 0;
    for (let i = 0; i < data.scenes.length - 1; i++) {
      const bnd = data.scenes[i].end;
      if (t >= bnd - TRANS_HALF && t <= bnd + TRANS_HALF) {
        transPrev = data.scenes[i];
        transNext = data.scenes[i + 1];
        transU = clamp((t - (bnd - TRANS_HALF)) / (TRANS_HALF * 2), 0, 1);
        break;
      }
    }

    // 1. WORLD STAGE LAYER (Camera zooms + tracking pans + silky blurred whip-slide transitions!)
    ctx.save();
    if (punchZoom !== 1.0) {
      ctx.translate(W * 0.5 + punchX, H * 0.5 + punchY);
      ctx.scale(punchZoom, punchZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
    }

    if (transPrev && transNext) {
      const p = easeInOutQuart(transU);
      const vel = Math.sin(transU * Math.PI); // smooth velocity bell peaking at 0.5
      const blurPx = vel * 9.5;
      const outAlpha = 1 - smoothstep(0.18, 0.72, p);
      const inAlpha  = smoothstep(0.28, 0.82, p);

      // Single continuous floor line smoothly interpolated between outgoing & incoming camera horizons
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
      ctx.strokeStyle = hg;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, floorScreenY); ctx.lineTo(W, floorScreenY); ctx.stroke();
      ctx.restore();

      // Full-width clean whip-slide (zero mid-screen collision, genuine silky optical blur!)
      drawSceneWithCamera(ctx, transPrev, t, outAlpha, -p * 1920, 1.0 - p * 0.05, blurPx, false);
      drawSceneWithCamera(ctx, transNext, t, inAlpha,  (1 - p) * 1920, 0.95 + p * 0.05, blurPx, false);
    } else {
      drawSceneWithCamera(ctx, sc, t, 1.0, 0, 1.0, 0, true);
    }
    ctx.restore();

    // 2. EMBEDDED LUMINOUS CAPTIONS (Gentle 15% camera parallax coupling — always cleanly framed!)
    const activeCam = getSceneCamera(sc, t);
    const capZoom = lerp(1.0, activeCam.zoom, 0.14) * punchZoom;
    const capPanX = (W * 0.5 - activeCam.focusX) * 0.06 + punchX * 0.6;
    ctx.save();
    ctx.translate(W * 0.5 + capPanX, 204 + punchY * 0.5);
    ctx.scale(capZoom, capZoom);
    ctx.translate(-W * 0.5, -204);
    drawEmbeddedCaptions(ctx, t, sc);
    ctx.restore();

    // Clean opening fade-in & serene closing fade-out (NO harsh black cuts between scenes!)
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

  global.SQStory = {
    ready,
    get duration() { return (global.STORY_DATA && global.STORY_DATA.duration) || 68; },
    get fps() { return (global.STORY_DATA && global.STORY_DATA.fps) || 60; },
    renderAt, renderFrame
  };
})(window);
