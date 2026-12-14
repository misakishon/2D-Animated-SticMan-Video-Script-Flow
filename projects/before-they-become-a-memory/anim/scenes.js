// Story #8: "Before They Become A Memory" (Emotional Psychology Story inspired by Download (11).mp4)
// Built on glowing-stickman-motivation v2: SQ.mountCinematicStage (Outfit embedded captions,
// Download (6) dynamic dolly zooms & optical-blur whip-slide transitions, ground-flush stickman, true forward walk!)
(function (global) {
  'use strict';

  const S = global.SQ;
  const {
    clamp, lerp, smoothstep, easeOutCubic, easeInOutCubic, easeOutQuart, easeOutBack, hash,
    drawOutlinedPill, drawStarburst, drawStickman, mountCinematicStage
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

  // Helper: Glowing Minimalist Memory Portrait Medallion (Scenes 2 & 3)
  function drawMemoryPortrait(ctx, cx, cy, r, clarity, t, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    // Outer frame ring (breaks into subtle dash as clarity drops)
    ctx.strokeStyle = `rgba(255,255,255,${lerp(0.28, 0.92, clarity).toFixed(3)})`;
    ctx.lineWidth = lerp(2.0, 3.6, clarity);
    if (clarity < 0.75) ctx.setLineDash([12 * clarity + 4, 14 * (1 - clarity) + 4]);
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 18 * clarity;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Minimalist glowing silhouette (head + shoulders) inside medallion
    ctx.strokeStyle = `rgba(255,255,255,${lerp(0.18, 1.0, clarity).toFixed(3)})`;
    ctx.lineWidth = lerp(2.2, 4.0, clarity);
    ctx.beginPath(); ctx.arc(0, -r * 0.22, r * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, r * 0.56, r * 0.44, Math.PI * 1.16, Math.PI * 1.84);
    ctx.stroke();

    // Dissolving dust particles drifting upward when clarity fades (< 0.9)
    if (clarity < 0.92) {
      const fade = 1 - clarity;
      ctx.shadowBlur = 6;
      for (let i = 0; i < 24; i++) {
        const ang = hash(i * 17.1) * Math.PI * 2;
        const rad = hash(i * 23.7) * r * 0.9;
        const drift = fade * (35 + hash(i * 31.3) * 125);
        const px = Math.cos(ang) * rad + Math.sin(t * 1.6 + i) * 10 * fade;
        const py = Math.sin(ang) * rad - drift;
        ctx.fillStyle = `rgba(255,255,255,${(0.70 * fade * (1 - fade * 0.4)).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, 1.8 + hash(i * 11.9) * 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Helper: Glowing Audio Voiceprint Waveform (Scenes 2 & 3)
  function drawVoiceWave(ctx, cx, cy, w, amp, t, alpha) {
    if (alpha <= 0.01) return;
    const bars = 27;
    const step = w / (bars - 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.6;
    ctx.shadowColor = 'rgba(255,255,255,0.85)';
    ctx.shadowBlur = 14 * amp;

    for (let i = 0; i < bars; i++) {
      const x = cx - w * 0.5 + i * step;
      const env = Math.sin((i / (bars - 1)) * Math.PI);
      const wave = 0.35 + 0.65 * Math.abs(Math.sin(t * 5.8 + i * 0.68) * Math.cos(t * 3.1 - i * 0.42));
      const h = Math.max(3, env * wave * 76 * amp);
      ctx.beginPath(); ctx.moveTo(x, cy - h); ctx.lineTo(x, cy + h); ctx.stroke();
    }
    ctx.restore();
  }

  // Helper: Minimalist Dropped Phone on Floor (Scene 5)
  function drawFloorPhone(ctx, x, y, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#07070B';
    ctx.beginPath(); ctx.roundRect(-24, -10, 48, 10, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // SCENE 1: TOO LATE — Walking Past A Glowing Companion -> Empty Room
  // =========================================================================
  function renderScene1(ctx, t, sc) {
    const tWalk  = findWordTime(1, 'WALK',  sc.start + 2.2);
    const tEmpty = findWordTime(1, 'EMPTY', sc.start + 10.6);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const walkP = easeInOutCubic(clamp((t - (tWalk - 0.2)) / Math.max(2.5, tEmpty - tWalk - 0.6), 0, 1));
    const goneP = smoothstep(tEmpty - 1.2, tEmpty + 0.5, t);

    // Left Companion: Starts bright solid reaching gently -> fades into hollow dashed silhouette on "EMPTY ROOM!"
    const compX = 640;
    const isGone = goneP > 0.45;
    drawStickman(ctx, {
      t, x: compX, y: FLOOR_Y, scale: 1.0, facing: 1,
      alpha: enter * lerp(0.95, 0.34, goneP),
      dashed: isGone,
      headPill: isGone ? 'EMPTY ROOM' : 'WAITING FOR YOU',
      lean: 0.02, aura: lerp(0.85, 0, goneP), seed: 11,
      leftArm:  { tx: -16, ty: 54, bend: -1 },
      rightArm: { tx: 44, ty: 6, bend: 1, handRing: !isGone }
    });

    // Hero walks past looking ahead, then stops and turns back toward the empty space too late!
    const hx = lerp(810, 1280, walkP);
    const isMoving = walkP > 0.02 && walkP < 0.96;
    const turnedBack = goneP > 0.25 && !isMoving;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: turnedBack ? -1 : 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 810) / 26,
      lean: isMoving ? 0.12 : (turnedBack ? -0.04 : 0),
      spineCurve: turnedBack ? 8 : 0,
      aura: 0.92, seed: 1,
      leftArm:  isMoving ? undefined : (turnedBack ? { tx: -46, ty: 4, bend: -1, handRing: true } : { tx: -18, ty: 54, bend: -1 }),
      rightArm: isMoving ? undefined : { tx: 18, ty: 54, bend: 1 }
    });

    if (goneP > 0.3) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 56, '"THANK YOU..."', smoothstep(0.3, 0.85, goneP) * enter, 0.94, 17);
    }
  }

  // =========================================================================
  // SCENE 2: I REMEMBER — Blazing Portrait Medallion + Live Voice Waveform
  // =========================================================================
  function renderScene2(ctx, t, sc) {
    const tFace  = findWordTime(2, 'FACE',       sc.start + 2.4);
    const tVoice = findWordTime(2, 'VOICE',      sc.start + 5.2);
    const tEvery = findWordTime(2, 'EVERYTHING', sc.start + 10.0);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const faceP  = easeOutBack(clamp((t - (tFace - 0.35)) / 0.65, 0, 1));
    const voiceP = easeOutQuart(clamp((t - (tVoice - 0.35)) / 0.65, 0, 1));
    const peakP  = smoothstep(tEvery - 0.3, tEvery + 0.4, t);

    // Center Hero standing firm with emotional conviction
    const hx = W * 0.5;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0, spineCurve: -4, aura: lerp(0.8, 1.0, peakP), pulseRings: peakP * 0.75, seed: 2,
      leftArm:  { tx: -36, ty: 10, bend: -1, handRing: faceP > 0.3 },
      rightArm: { tx:  36, ty: 10, bend:  1, handRing: voiceP > 0.3 }
    });

    // Left: Crisp Glowing Portrait Medallion ("THEIR FACE")
    if (faceP > 0.02) {
      drawMemoryPortrait(ctx, 520, FLOOR_Y - 195, 86 * clamp(faceP, 0, 1), 1.0, t, enter * clamp(faceP, 0, 1));
      drawOutlinedPill(ctx, 520, FLOOR_Y - 70, 'THEIR FACE', enter * clamp(faceP, 0, 1), 0.96, 17);
    }

    // Right: Crisp Live Pulsing Voiceprint ("THEIR VOICE")
    if (voiceP > 0.02) {
      drawVoiceWave(ctx, 1400, FLOOR_Y - 195, 290, lerp(0.55, 1.05, peakP) * voiceP, t, enter * voiceP);
      drawOutlinedPill(ctx, 1400, FLOOR_Y - 70, 'THEIR VOICE', enter * voiceP, 0.96, 17);
    }

    if (t >= tEvery - 0.08 && t < tEvery + 0.85) {
      drawStarburst(ctx, hx, FLOOR_Y - 140, (t - (tEvery - 0.08)) / 0.93, 155, 16);
    }
  }

  // =========================================================================
  // SCENE 3: FADING MEMORY — Portrait Fractures To Dust & Voice Flattens To Silence
  // =========================================================================
  function renderScene3(ctx, t, sc) {
    const tBlur  = findWordTime(3, 'BLUR',    sc.start + 4.4);
    const tSil   = findWordTime(3, 'SILENCE', sc.start + 8.6);
    const enter  = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const clarity  = lerp(1.0, 0.20, easeInOutCubic(clamp((t - (tBlur - 0.9)) / 3.8, 0, 1)));
    const waveAmp  = lerp(0.95, 0.06, easeInOutCubic(clamp((t - (tSil - 1.2)) / 3.2, 0, 1)));

    // Left: Dissolving Portrait Medallion fracturing into drifting starlight dust!
    drawMemoryPortrait(ctx, 530, FLOOR_Y - 195, 86, clarity, t, enter);
    drawOutlinedPill(ctx, 530, FLOOR_Y - 70, clarity < 0.6 ? 'EDGES BLURRING...' : 'THEIR SMILE', enter * lerp(0.45, 0.95, clarity), 0.92, 16);

    // Right: Voice Waveform slowly flattening down to a quiet flat line!
    drawVoiceWave(ctx, 1390, FLOOR_Y - 195, 290, waveAmp, t, enter);
    drawOutlinedPill(ctx, 1390, FLOOR_Y - 70, waveAmp < 0.3 ? 'SILENCE' : 'THEIR LAUGH', enter * lerp(0.50, 0.95, waveAmp), 0.92, 16);

    // Center Hero reaching gently toward the fading memories
    drawStickman(ctx, {
      t, x: W * 0.5, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0.04, spineCurve: 10, hipDrop: 6, aura: 0.65, seed: 3,
      leftArm:  { tx: -46, ty: -8, bend: -1 },
      rightArm: { tx:  46, ty: -8, bend:  1 }
    });
  }

  // =========================================================================
  // SCENE 4: SAY IT NOW — Unspoken "THANK YOU" Messages Drifting Out Of Reach
  // =========================================================================
  function renderScene4(ctx, t, sc) {
    const tUnsp = findWordTime(4, 'UNSPOKEN', sc.start + 6.8);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const hx = W * 0.5;
    // Floating glowing unspoken messages drifting slowly upward out of reach into the dark sky!
    const msgs = [
      { ox: -250, base: FLOOR_Y - 210, rise: 110, text: '"THANK YOU"',    phase: 0.0 },
      { ox:  0,   base: FLOOR_Y - 255, rise: 115, text: '"YOU MATTERED"', phase: 0.2 },
      { ox:  255, base: FLOOR_Y - 215, rise: 105, text: '"I LOVE YOU"',   phase: 0.4 }
    ];
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      const mp = easeInOutCubic(clamp((p - m.phase * 0.35) / 0.85, 0, 1));
      const my = m.base - mp * m.rise;
      const ma = enter * lerp(0.95, 0.26, mp);
      // Faint dotted tether breaking below each floating pill
      ctx.save();
      ctx.globalAlpha = ma * 0.45;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.moveTo(hx + m.ox, my + 24); ctx.lineTo(hx + m.ox * 0.55, FLOOR_Y - 125); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawOutlinedPill(ctx, hx + m.ox, my, m.text, ma, 0.94, 16);
    }

    // Hero reaching upward under the heavy weight of unspoken words
    const reachP = smoothstep(tUnsp - 1.2, tUnsp + 0.5, t);
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0.02, headTilt: -0.22, spineCurve: 6, hipDrop: 6, aura: 0.78, seed: 4,
      leftArm:  { tx: -34, ty: lerp(-18, -42, reachP), bend: -1 },
      rightArm: { tx:  34, ty: lerp(-18, -42, reachP), bend:  1, handRing: true }
    });
    drawOutlinedPill(ctx, hx, FLOOR_Y + 56, 'UNSPOKEN REGRET', enter, 0.94, 17);
  }

  // =========================================================================
  // SCENE 5: CHERISH NOW — Drop The Phone & Stride Forward To Meet Them!
  // =========================================================================
  function renderScene5(ctx, t, sc) {
    const tCall = findWordTime(5, 'CALL', sc.start + 2.0);
    const tEyes = findWordTime(5, 'EYES', sc.start + 4.8);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));

    const walkP = easeInOutCubic(clamp((t - (tCall - 0.25)) / Math.max(2.6, sc.duration - 2.6), 0, 1));
    const meetP = smoothstep(0.84, 1.0, walkP);

    // Left: Dimmed dropped phone left behind on floor ("PHONE DOWN")
    drawFloorPhone(ctx, 430, FLOOR_Y, enter * lerp(0.9, 0.35, walkP));
    drawOutlinedPill(ctx, 430, FLOOR_Y - 56, 'PHONE DOWN', enter * lerp(0.92, 0.30, walkP), 0.88, 15);

    // Right: Bright Solid Living Companion waiting warmly!
    const compX = 1360;
    drawStickman(ctx, {
      t, x: compX, y: FLOOR_Y, scale: 1.0, facing: -1, alpha: enter,
      lean: -0.02, aura: 1.0, pulseRings: meetP * 0.7, seed: 52,
      leftArm:  { tx: -46, ty: 2, bend: -1, handRing: true },
      rightArm: { tx:  16, ty: 54, bend: 1 }
    });

    // Hero strides boldly FORWARD across the room to meet them face-to-face!
    const hx = lerp(520, compX - 118, walkP);
    const isMoving = walkP > 0.02 && walkP < 0.96;
    drawStickman(ctx, {
      t, x: hx, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      posture: isMoving ? 'walking' : 'standing',
      walkPhase: (hx - 520) / 26,
      lean: isMoving ? 0.14 : 0.02, spineCurve: -4, aura: 1.0, seed: 5,
      leftArm:  isMoving ? undefined : { tx: -16, ty: 54, bend: -1 },
      rightArm: isMoving ? undefined : { tx:  46, ty: 2, bend: 1, handRing: true }
    });

    if (meetP > 0.25) {
      drawStarburst(ctx, (hx + compX) * 0.5, FLOOR_Y - 140, (meetP - 0.25) / 0.75, 115, 14);
      drawOutlinedPill(ctx, (hx + compX) * 0.5, FLOOR_Y - 255, 'BE HERE NOW', smoothstep(0.25, 0.85, meetP) * enter, 1.0, 18);
    } else if (t > tEyes) {
      drawOutlinedPill(ctx, hx, FLOOR_Y + 56, 'SHOW UP TODAY', enter, 0.94, 16);
    }
  }

  // =========================================================================
  // SCENE 6: LOVE NOW — Morning Light Rays Illuminating Both Glowing Figures Together!
  // =========================================================================
  function renderScene6(ctx, t, sc) {
    const tLoud = findWordTime(6, 'LOUD', sc.start + 7.2);
    const enter = easeOutQuart(clamp((t - sc.start) / 0.45, 0, 1));
    const p = clamp((t - sc.start) / sc.duration, 0, 1);

    const glowP = smoothstep(tLoud - 1.2, tLoud + 0.8, t);
    const cx = W * 0.5;

    // Soft Architectural Morning Light Rays streaming seamlessly from off-screen sky!
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.55, 1.0, glowP);
    for (let i = 0; i < 4; i++) {
      const topX = 1480 + i * 175;
      const botX = 520 + i * 240;
      const rg = ctx.createLinearGradient(topX, -80, botX, FLOOR_Y);
      rg.addColorStop(0, 'rgba(255,255,255,0)');
      rg.addColorStop(0.32, `rgba(255,255,255,${(0.052 + glowP * 0.032).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(topX - 42, -80); ctx.lineTo(topX + 46, -80);
      ctx.lineTo(botX + 115, FLOOR_Y); ctx.lineTo(botX - 115, FLOOR_Y);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // Serene Dual-Ring Harmony Halo enclosing both figures standing together!
    ctx.save();
    ctx.globalAlpha = enter * lerp(0.45, 0.92, p);
    for (let i = 1; i <= 2; i++) {
      const rr = 148 + i * 32 + Math.sin(t * 2.0 - i) * 4;
      ctx.strokeStyle = i === 1 ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.26)';
      ctx.lineWidth = i === 1 ? 2.6 : 1.6;
      if (i === 2) ctx.setLineDash([12, 10]);
      ctx.shadowColor = 'rgba(255,255,255,0.65)';
      ctx.shadowBlur = i === 1 ? 16 : 0;
      ctx.beginPath(); ctx.arc(cx, FLOOR_Y - 122, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Both glowing stickmen standing together face-to-face in presence & gratitude!
    drawStickman(ctx, {
      t, x: cx - 54, y: FLOOR_Y, scale: 1.0, facing: 1, alpha: enter,
      lean: 0.03, spineCurve: -4, aura: 1.0, seed: 61,
      leftArm:  { tx: -18, ty: 54, bend: -1 },
      rightArm: { tx:  46, ty: 8, bend: 1, handRing: true }
    });
    drawStickman(ctx, {
      t, x: cx + 54, y: FLOOR_Y, scale: 1.0, facing: -1, alpha: enter,
      lean: -0.03, spineCurve: -4, aura: 1.0, seed: 62,
      leftArm:  { tx: -46, ty: 8, bend: -1, handRing: true },
      rightArm: { tx:  18, ty: 54, bend: 1 }
    });

    drawOutlinedPill(ctx, cx, FLOOR_Y - 332, glowP > 0.3 ? 'LOVE THEM OUT LOUD' : 'WHILE YOU STILL CAN', enter, 1.04, 19);
  }

  // =========================================================================
  // PER-SCENE CINEMATIC CAMERA CHOREOGRAPHY (Download (6).mp4 Style!)
  // =========================================================================
  function getSceneCamera(sc, t) {
    const tc = clamp(t, sc.start, sc.end);
    const p = clamp((tc - sc.start) / Math.max(0.01, sc.duration), 0, 1);
    let zoom = 1.0, focusX = W * 0.5, focusY = 680;

    if (sc.id === 1) {
      const tEmpty = findWordTime(1, 'EMPTY', sc.start + 10.6);
      const wideP  = easeInOutCubic(clamp((tc - (tEmpty - 2.0)) / 2.6, 0, 1));
      zoom = lerp(1.20, 1.00, wideP);
      focusX = lerp(840, 960, wideP);
    } else if (sc.id === 2) {
      const pushP = easeInOutCubic(p);
      zoom = lerp(1.00, 1.14, pushP);
      focusX = W * 0.5;
    } else if (sc.id === 3) {
      const pullP = easeInOutCubic(p);
      zoom = lerp(1.16, 1.00, pullP);
      focusX = W * 0.5;
    } else if (sc.id === 4) {
      const riseP = easeInOutCubic(p);
      zoom = lerp(1.16, 1.02, riseP);
      focusX = W * 0.5;
      focusY = lerp(690, 655, riseP);
    } else if (sc.id === 5) {
      const trackP = easeInOutCubic(p);
      zoom = lerp(1.16, 1.10, trackP);
      focusX = lerp(640, 1180, trackP);
    } else if (sc.id === 6) {
      const outP = easeInOutCubic(p);
      zoom = lerp(1.22, 0.98, outP);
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
