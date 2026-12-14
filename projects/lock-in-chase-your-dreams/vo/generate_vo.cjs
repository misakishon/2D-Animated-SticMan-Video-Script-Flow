// Story #2: Scene-by-scene ElevenLabs eleven_v4 Intense Angry Tough-Love Female VO (Sarah)
const fs = require('fs');
const path = require('path');

function loadEnv(envPath) {
  const txt = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of txt.split(/\r?\n/)) {
    const idx = line.indexOf('=');
    if (idx > 0) env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^"|"$/g, '');
  }
  return env;
}

function extractWords(alignment) {
  const chars = alignment.characters || [];
  const starts = alignment.character_start_times_seconds || [];
  const ends = alignment.character_end_times_seconds || [];
  const words = [];
  let cur = '', wStart = null, wEnd = null, inBracket = false;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '[') { inBracket = true; continue; }
    if (ch === ']') { inBracket = false; continue; }
    if (inBracket) continue;

    if (/\s/.test(ch)) {
      if (cur) {
        words.push({ word: cur, start: wStart, end: wEnd });
        cur = ''; wStart = null; wEnd = null;
      }
    } else {
      if (!cur) wStart = starts[i];
      cur += ch;
      wEnd = ends[i];
    }
  }
  if (cur) words.push({ word: cur, start: wStart, end: wEnd });
  return words.filter(w => w.word && w.word !== '—' && w.word !== '-');
}

const SCENE_TAGS = [
  '[excited, then suddenly intense, angry tough love]',
  '[frustrated, fierce, urgent]',
  '[angry, shouting slightly, tough love]',
  '[intense, passionate, commanding]',
  '[fierce, inspiring, passionate]',
  '[intense, heartfelt, powerful]'
];

(async () => {
  const env = loadEnv('C:\\TrainAi\\VideoEdit\\.env');
  const key = env.ELEVEN_LABS_API;
  if (!key) throw new Error('ELEVEN_LABS_API missing in .env');

  const voiceId = 'EXAVITQu4vr4xnSDxMaL';
  const voiceName = 'Sarah - Intense Angry Tough-Love (Female)';
  const modelId = 'eleven_v4';

  const projectDir = path.resolve(__dirname, '..');
  const rawTxt = fs.readFileSync(path.join(projectDir, 'narration.txt'), 'utf8').trim();
  const paragraphs = rawTxt.split(/\r?\n\s*\r?\n/).map(s => s.trim()).filter(Boolean);
  if (paragraphs.length !== 6) throw new Error(`Expected 6 paragraphs, got ${paragraphs.length}`);

  const clipsDir = path.join(__dirname, 'clips');
  fs.mkdirSync(clipsDir, { recursive: true });

  const onlyIdx = process.argv.indexOf('--only');
  const onlySet = onlyIdx >= 0 ? new Set(process.argv[onlyIdx + 1].split(',').map(n => parseInt(n, 10))) : null;
  const alignPath = path.join(__dirname, 'alignment_scenes.json');
  const prevAlign = (onlySet && fs.existsSync(alignPath)) ? JSON.parse(fs.readFileSync(alignPath, 'utf8')) : null;

  const results = [];
  for (let i = 0; i < paragraphs.length; i++) {
    if (onlySet && !onlySet.has(i + 1) && prevAlign && prevAlign.scenes[i]) {
      results.push(prevAlign.scenes[i]);
      console.log(`[S${String(i + 1).padStart(2, '0')}/6] Keeping existing clip ${prevAlign.scenes[i].file}`);
      continue;
    }
    const cleanText = paragraphs[i];
    const taggedText = `${SCENE_TAGS[i]} ${cleanText}`;
    const body = {
      text: taggedText,
      model_id: modelId,
      language_code: 'en',
      voice_settings: {
        stability: 0.22,
        similarity_boost: 0.82,
        style: 0.78,
        use_speaker_boost: true
      }
    };
    if (i > 0) body.previous_text = paragraphs[i - 1];
    if (i + 1 < paragraphs.length) body.next_text = paragraphs[i + 1];

    console.log(`[S${String(i + 1).padStart(2, '0')}/6] Generating INTENSE FEMALE VO: ${taggedText.slice(0, 72)}...`);
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      console.error(`ELEVENLABS ERROR on S${i + 1}:`, res.status, await res.text());
      process.exit(1);
    }

    const data = await res.json();
    const audioBuf = Buffer.from(data.audio_base64, 'base64');
    const clipName = `scene_${String(i + 1).padStart(2, '0')}.mp3`;
    fs.writeFileSync(path.join(clipsDir, clipName), audioBuf);

    const alignment = data.normalized_alignment || data.alignment;
    const words = extractWords(alignment);
    const speechEnd = words.length ? words[words.length - 1].end : 0;
    results.push({ id: i + 1, file: clipName, text: cleanText, tag: SCENE_TAGS[i], speechEnd, words });
    console.log(`   -> saved ${clipName} (${audioBuf.length} bytes, ${words.length} words, speechEnd=${speechEnd.toFixed(2)}s)`);
  }

  fs.writeFileSync(
    path.join(__dirname, 'alignment_scenes.json'),
    JSON.stringify({ voiceId, voiceName, modelId, language_code: 'en', scenes: results }, null, 2)
  );
  console.log(`\nALL 6 INTENSE FEMALE CLIPS GENERATED cleanly for Story #2!`);
})().catch(err => { console.error(err); process.exit(1); });
