# Visual, IK, and Audio Reference — `glowing-stickman-motivation`

## 1. Visual Design Tokens (`1920x1080`, `60fps` CFR)
- **Canvas & Infinite Horizon:** Pure black `#000000` with subtle center radial charcoal spotlight (`rgba(44,46,54,0.36)` at `(960, 583)`, `r = 900`) + 90 drifting starlight dust particles + infinite world horizon line (`SQ.drawWorldFloor`) at `FLOOR_Y = 795`.
- **Bundled Font Family (`Outfit` Variable `300 / 500 / 700 / 900`):** Loaded locally from `anim/fonts/Outfit-*.woff2` via `@font-face` in `index.html` and pre-warmed via `document.fonts.load(...)` inside `SQ.mountCinematicStage` before frame 0. Unified across embedded captions and all HUD badges/bars.
- **Embedded Luminous Captions (`SQ.drawEmbeddedCaptions`):** Boxless 2–6 word poetic beats centered at `y = 204` (`14%` camera parallax coupling, never zoomed off-screen). Fixed peak-scale word slots (`1.13x` emphasis / `1.05x` normal + `30px` gap) prevent horizontal twitching. Words glide smoothly from ethereal `Outfit 300` (`alpha 0.25`) → blazing `#FFFFFF` `Outfit 700/900` neon bloom → silver `Outfit 500` (`alpha 0.78`), with a hairline light underline sweep + translucent `148px` architectural watermark echo on `emphasis` words and a whisper-thin horizon progress thread below (`y = 256`).
- **Dynamic Camera & Whip-Slide Transitions (`SQ.mountCinematicStage`):** Per-scene `{ zoom, focusX, focusY }` choreography (`0.96x..1.30x` anchored at `screenY = 680`) + full-width `0.42s` eased whip-slide transitions (`easeInOutQuart`) with GPU `ctx.filter = blur(...)` peaking at `9.5px` across one single smoothly interpolated horizon floor line.
- **Kinetic Micro-Punch:** On `emphasis` word start, apply a decaying `0.20s` micro-zoom (`+0.008`) + tiny damped shake (`2.2px / 1.4px`).

## 2. Stickman IK Conventions (`SQ.drawStickman`)
All coordinates passed to `SQ.drawStickman(ctx, opts)` are anchored at **ground foot-center `(x, y)`** (`y = FLOOR_Y = 795`, total height `~212px` at `scale = 1.0`):
- **Clean Ground Contact (Zero Floor Spotlight Oval):** No ellipse/disc is drawn under the feet. Grounded feet plant at `groundY = -2.6` so the bottom edge of the `5.2px` round-capped stroke sits dead-flush on `FLOOR_Y`.
- **True Forward-Walking Biomechanics:** `fx = hipX + fDir * Math.sin(ph) * stride`, `fy = groundY - Math.max(0, Math.cos(ph)) * lift` (`walkDir: +1` default, `-1` if walking backward). When `cos(ph) > 0`, the foot lifts and swings forward (`+fDir`); when `cos(ph) <= 0`, the foot plants flat on the floor and pushes backward (`-fDir`). Includes natural hip bounce (`-Math.abs(Math.sin(walkPhase)) * 4.5`) and contralateral arm swing. Distance-lock `walkPhase` to horizontal travel (`(hx - hxStart) / 26`) whenever translating across the floor.
- **Head:** Hollow glowing circle `r = 24`, opaque `#030305` fill, `5.4px` crisp white stroke.
- **Spine:** Ergonomic quadratic Bézier curve (`lean`, `spineCurve`).
- **Arm Targets (`leftArm`, `rightArm`):** Always **relative offsets from the shoulder `(dx, dy)`** unless `abs: true` is explicitly set! Never pass `shX + dx` without `abs: true`.
- **Elbow Bend Signs in Canvas2D (`+y` is downward):**
  - Right-pointing / reaching / shield / triumph arm (`dx > 0`): use **`bend: 1`** so the elbow bends naturally **downward** (using `-1` bends the elbow upward through the head!).
  - Left-pointing / reaching arm (`dx < 0`): use **`bend: -1`** so the elbow bends naturally **downward**.
  - Hands gripping sides of head (overthinking): `leftArm: { tx: -22, ty: -22, bend: -1 }`, `rightArm: { tx: 22, ty: -22, bend: 1 }` so both elbows flare cleanly outward.
  - Walking arms: handled automatically when `leftArm`/`rightArm` are omitted (`posture: 'walking'`).
  - True stair-climbing: pass `posture: 'custom_feet'` with local `footL` and `footR` offsets relative to `(rootX, rootY)` so feet plant solidly on individual steps while knees bend forward via `solveForwardKneeIK`.
- **Dashed Phantoms:** Pass `dashed: true` and `headPill: 'FEAR OF JUDGMENT'` (or `'OPINIONS'`, `'EXCUSES'`) for sleek glowing dashed-outline antagonists at the exact same `scale: 1.0`.

## 3. Built-In HUD & Cinematic Stage API (`window.SQ`)
- `drawTopPill(ctx, text, cx, cy, scale, alpha)`
- `drawOutlinedPill(ctx, x, y, text, alpha, scale, fontSize)`
- `drawStarburst(ctx, x, y, prog, maxR, count)`
- `drawProgressBar(ctx, x, y, w, h, pct, topLabel, bottomPill, alpha, dim)`
- `drawHexShield(ctx, cx, cy, r, rot, expandProg, alpha)`
- `drawStickman(ctx, opts)`
- `drawWorldFloor(ctx, floorY, W)`
- `buildCaptionBeats(storyData)` / `drawEmbeddedCaptions(ctx, t, sc, beats, opts)`
- `mountCinematicStage({ floorY, renderers, getSceneCamera, enableCaptions, captionY })`

Custom per-episode vector metaphors belong in `anim/scenes.js` (e.g., hourglass, spinning spiral, descending cage bars, empty doorway, ascending staircase, dual comparison graphs, balance scale, radar scope, diverging future fork).

## 4. Audio & Voice Rules
- **ElevenLabs API key:** Loaded from `C:\TrainAi\VideoEdit\.env` (`ELEVEN_LABS_API`).
- **Default Intense Female Voice:** `Sarah` (`EXAVITQu4vr4xnSDxMaL`), `model_id: 'eleven_v4'`, `language_code: 'en'`, `stability: 0.22`, `similarity_boost: 0.82`, `style: 0.78`.
- **Alternate Intense Male Voice:** `Adam` (`pNInz6obpgDQGcFmaJgB`), `model_id: 'eleven_v4'`, `stability: 0.24`, `style: 0.74`.
- **50/100 BGM + Voice TikTok-Loud Blend (`vo/mix_audio.cjs`):**
  1. Crossfade-loops the BGM seamlessly (`acrossfade=d=2.4:c1=tri:c2=tri`) to match `segments.json` duration with `0.45s` fade-in and `2.2s` fade-out.
  2. Loudness-normalizes BGM to `-13.0 LUFS`, scales BGM to `0.50` (`50%`) against `1.00` (`100%`) voice enhanced with `highpass=80`, `+2.4 dB` vocal presence EQ at `3 kHz`, and crisp `2.6:1` vocal compression.
  3. Applies gentle glue sidechain (`threshold=0.03:ratio=1.8:attack=35:release=320`) and TikTok-loud master `loudnorm=I=-10.0:TP=-1.0:LRA=5,alimiter=limit=0.89` (exported at `256 kbps` AAC so audio stays loud and punchy even after TikTok/Reels mobile re-encoding).
- **Phrase Wrapping:** `build_segments.cjs` caps phrases cleanly without ever stranding a 1–2 word orphan before punctuation.
