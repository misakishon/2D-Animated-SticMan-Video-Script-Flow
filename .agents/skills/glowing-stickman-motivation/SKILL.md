---
name: glowing-stickman-motivation
description: >-
  Creates 45-90s 1920x1080 60fps glowing monochrome stickman psychological motivation
  videos with fierce tough-love ElevenLabs voiceover (default: intense female Sarah on eleven_v4),
  custom animated neon-white vector infographics, dynamic dolly camera zooms and blurred whip-slide
  transitions, embedded Outfit luminous captions, true forward-walking ground-flush stickman physics,
  and a 50/100 BGM+VO audio blend mastered loud for TikTok/Reels (-10.0 LUFS / -1.0 dBFS). Use whenever the user asks to create a new
  glowing stickman motivational video, dark-psychology short, tough-love mindset story, or a new
  episode in the same style as Lock In Chase Your Dreams / Stop Waiting Start Today.
---

# Glowing Stickman Motivation Pipeline

End-to-end deterministic studio workflow for `1920x1080` (`16:9` Windows Full HD), `60fps` CFR glowing neon-white stickman psychological motivation films.

**Core formula:** Intense 6-beat tough-love script → ElevenLabs `eleven_v4` word-timed VO → 50/100 BGM+VO TikTok-loud master (`-10.0 LUFS`) → 6 custom glowing monochrome vector scenes (`scale = 1.0` compact stickman flush on the ground) + `SQ.mountCinematicStage(...)` (dynamic camera zooms, blurred whip-slide transitions, embedded `Outfit` luminous captions) → Visual & Audio QA → 6-worker `60fps` H.264 render & lossless mux.

For detailed stickman IK conventions, HUD components, and audio mastering rules, read [visual-and-audio.md](./references/visual-and-audio.md).

---

## Step 1: Scaffold the Project

Run the scaffolder from `C:\TrainAi\VideoEdit`:

```powershell
node .agents/skills/glowing-stickman-motivation/scripts/scaffold_project.cjs <slug> --title "Story Title"
```

This creates `projects/<slug>/` with battle-tested `anim/graphics.js` (including `SQ.mountCinematicStage`), `anim/fonts/Outfit-*.woff2`, `anim/index.html`, `anim/render.cjs`, `vo/generate_vo.cjs`, `vo/build_segments.cjs`, `vo/mix_audio.cjs`, and the bundled default music `vo/bgm_themaritimo.mp3`.

---

## Step 2: Write the 6-Beat Tough-Love Script (`narration.txt`)

Write **exactly 6 paragraphs** separated by blank lines (~110–125 words total → ~47–54s runtime):

| Scene | Role | Top Pill Example | Target Feel |
|---|---|---|---|
| 1 | Confrontational Hook | `WAKE UP` | Direct snap-out-of-it truth |
| 2 | Expose the Pattern | `OVERTHINKING` | Name the painful trap vividly |
| 3 | Uncomfortable Reality | `THE TRUTH` | No-BS wake-up call |
| 4 | The Mental Shift | `MOVE NOW` | Flip fear/excuses into action |
| 5 | 3-Part Action Triad | `DISCIPLINE` | Three punchy commands synced to 3 micro-beats |
| 6 | Unforgettable Closer | `DO IT NOW` | Contrasting future + 2-word final command |

Update `SCENE_META` (`pill`, `title`) and `EMPHASIS_WORDS` (power words that get animated underlines, spark bursts, and camera micro-punch) in `projects/<slug>/vo/build_segments.cjs`.

---

## Step 3: Generate Intense VO, Word Timings & 50/100 Audio Master

- **Default voice:** `Sarah` (`EXAVITQu4vr4xnSDxMaL`), `eleven_v4`, `stability: 0.22`, `similarity_boost: 0.82`, `style: 0.78`, with fierce audio tags (`[angry, intense, commanding]`, `[frustrated, fierce, urgent]`, `[angry, shouting slightly, tough love]`). Switch to `Adam` (`pNInz6obpgDQGcFmaJgB`) if the user requests a male voice.
- **Bracket stripping:** `generate_vo.cjs` automatically strips `[...]` tags from word alignment so vocal tags never appear on screen.

Run the audio chain:

```powershell
node projects\<slug>\vo\generate_vo.cjs
node projects\<slug>\vo\build_segments.cjs
node projects\<slug>\vo\mix_audio.cjs
```

- Pass `--bgm <path>` to `mix_audio.cjs` if the user supplies custom music (default: bundled `bgm_themaritimo.mp3` at `--bgm-vol 0.50` = **50% BGM / 100% VO**).
- **Audio QA (mandatory):** Spot-check `vo/clips/scene_01.mp3` and `vo/clips/scene_06.mp3` with `read_file` to verify intense tone and zero spoken brackets. Inspect the printed `Kinetic phrases` list from `build_segments.cjs` to ensure zero 1-word orphans.

---

## Step 4: Build 6 Fresh Custom Motion-Graphics Scenes (`anim/scenes.js`)

Use [projects/lock-in-chase-your-dreams/anim/scenes.js](../../../projects/lock-in-chase-your-dreams/anim/scenes.js) as the reference and mount your 6 custom scene renderers with `SQ.mountCinematicStage({ floorY: 795, renderers, getSceneCamera, enableCaptions: true })` (invent **6 fresh monochrome vector metaphors** tailored to the new script — avoid reusing previous episodes' diagrams verbatim).

Strict rules:
1. **Consistent compact stickman flush on the ground:** Keep `SQ.drawStickman(..., { scale: 1.0, y: FLOOR_Y })` across all 6 scenes (`~210px` tall). **Never draw a floor spotlight oval/circle under the feet** — feet plant flush directly onto `FLOOR_Y` (`groundY = -2.6`) with zero extra color puddle underneath.
2. **True forward walking & text-driven direction:** `SQ.drawStickman` uses true forward-walk biomechanics (`walkDir: +1` default; lifted foot swings forward `+fDir`, planted foot pushes backward `-fDir`). Whenever the stickman moves horizontally (`hx` moving forward), distance-lock `walkPhase` (e.g. `(hx - hxStart) / 26`) so feet never slide or back-walk.
3. **Dynamic camera zooms & blurred whip-slide transitions (default):** Choreograph per-scene `{ zoom, focusX, focusY }` inside `getSceneCamera(sc, t)` (`0.96x..1.30x` dolly zoom-ins, wide pull-outs, and tracking pans along the infinite horizon). `SQ.mountCinematicStage` automatically applies full-width `0.42s` eased optical-blur whip-slide transitions (`ctx.filter = blur(...)`) across one single unbroken interpolated floor line — no harsh fade-to-black cuts between scenes.
4. **Embedded luminous `Outfit` captions (default — toggleable):** Bundled `Outfit` (`300 / 500 / 700 / 900`) renders boxless 2–6 word poetic beats centered at `y = 204` with peak-scale zero-jitter word slots, soft sky mist, active glow, emphasis underline sweep + translucent background watermark echo, whisper-thin horizon thread, and `14%` camera parallax coupling. Keep all scene props at `y >= 380` (at `1.0x`) and `zoom <= 1.30` so nothing ever touches the caption band. *(Pass `enableCaptions: false` only if the user explicitly asks for zero captions.)*
5. **Word-locked choreography & IK bend signs:** Query exact word timestamps from `window.STORY_DATA.words` so visual impacts hit dead-on the spoken word, and verify Canvas2D arm bend directions (see [visual-and-audio.md](./references/visual-and-audio.md#2-stickman-ik-conventions-sqdrawstickman)).

---

## Step 5: Mandatory Visual QA Stills Loop

Never render all 3,000 frames blind. Render 8–10 key timestamps first:

```powershell
node projects\<slug>\anim\render.cjs --stills 1.8,5.4,12.2,19.8,25.8,29.8,32.2,36.0,46.8
```

Inspect **every still** with `read_file` (including 3 sequential walk frames `0.20s` apart and 1–3 frames across a whip-slide transition) and verify:
- [ ] Compact stickman proportions are uniform (`scale: 1.0`), feet rest flush on the floor line with **zero** floor spotlight circle, and walking legs visibly advance forward (zero moonwalk).
- [ ] Zero awkward arm/elbow flips (pointing elbows bend downward; walking arms swing contralaterally; hands-on-head elbows flare cleanly outward).
- [ ] Embedded `Outfit` captions have crisp breathing room even at peak emphasis swell, zero dangling conjunctions, and zero overlap with zoomed scene props.
- [ ] Whip-slide transitions render with clean optical blur over one unbroken horizon floor line (zero double-vision stamps or dual floor lines).

Fix any visual blemishes and re-check the affected stills before rendering the full video.

---

## Step 6: Full `60fps` Render, Mux & Final Verification

```powershell
node projects\<slug>\anim\render.cjs --workers 6 --out video_only.mp4
node projects\<slug>\vo\mix_audio.cjs --mux <slug_underscored>.mp4
```

Verify the final MP4 with `ffprobe` and `ebur128`:
- `1920x1080`, `h264`, `yuv420p`, `bt709`, `60/1` CFR exact
- `aac`, `48000 Hz`, `256 kbps` stereo, integrated loudness `-10.0 ± 0.8 LUFS` (TikTok/Reels loud master; configurable via `--lufs`), true peak `<= -1.0 dBFS`
- `+faststart` enabled, duration matches `segments.json`.
