// Story #2: Stitches 6 intense female VO clips -> vo_master.wav, segments.json, anim/data.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FFMPEG = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffmpeg.exe';
const FFPROBE = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffprobe.exe';

const voDir = __dirname;
const clipsDir = path.join(voDir, 'clips');
const animDir = path.resolve(voDir, '..', 'anim');
fs.mkdirSync(animDir, { recursive: true });

const data = JSON.parse(fs.readFileSync(path.join(voDir, 'alignment_scenes.json'), 'utf8'));

const SCENE_META = [
  { id: 1, pill: 'NOTHING TO LOSE', title: 'Stop Playing Invisible' },
  { id: 2, pill: 'STOP HIDING',     title: 'Walk Through The Door' },
  { id: 3, pill: 'TAKE THE SHOT',   title: 'No Permission Needed' },
  { id: 4, pill: 'EXPECT THE MISS', title: 'Price Of Leveling Up' },
  { id: 5, pill: 'BUILD IN SILENCE',title: 'Show Up In The Dark' },
  { id: 6, pill: 'BET ON YOU',      title: 'Take The Steering Wheel' }
];

const EMPHASIS_WORDS = new Set([
  'WAKE', 'UP!', 'NOTHING', 'LOSE!', 'LIFE?!', 'SAFE', 'INVISIBLE!',
  'IDEAS', 'TERRIFIED', 'TALENT', 'READY!', 'OPEN', 'DOORS',
  'WAITING', 'PUBLISH', 'ROOM!', 'PERMISSION', 'BEGIN!',
  'STUMBLE!', 'SLAM', 'SILENT!', 'GOOD!', 'LEVELING',
  'FAILURE!', 'SWINGING!', 'CRAFT!', 'DARK', 'CLAPPING!',
  'STEERING', 'FEAR!', 'RISK!', 'BET', 'YOURSELF', 'WATCH!'
]);

const LEAD_IN = 0.42;
const SCENE_GAP = 0.48;
const TAIL_OUT = 2.15;

const clips = data.scenes.map((sc, idx) => {
  const filePath = path.join(clipsDir, sc.file);
  const dur = parseFloat(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath], { encoding: 'utf8' }).trim());
  const trimmedDur = Math.min(dur, +(sc.speechEnd + 0.24).toFixed(3));
  return { ...sc, ...SCENE_META[idx], filePath, rawDur: dur, trimmedDur };
});

let cursor = LEAD_IN;
const allWords = [];
const scenes = [];

for (let i = 0; i < clips.length; i++) {
  const c = clips[i];
  const clipStart = +cursor.toFixed(3);
  const sceneStart = i === 0 ? 0.0 : +(clipStart - 0.22).toFixed(3);
  const wStartIdx = allWords.length;

  for (const w of c.words) {
    const upper = w.word.toUpperCase();
    allWords.push({
      idx: allWords.length,
      sceneId: c.id,
      word: w.word,
      upper,
      emphasis: EMPHASIS_WORDS.has(upper),
      start: +(clipStart + w.start).toFixed(3),
      end: +(clipStart + w.end).toFixed(3)
    });
  }
  const wEndIdx = allWords.length - 1;

  cursor += c.trimmedDur;
  const clipEnd = +cursor.toFixed(3);
  if (i < clips.length - 1) cursor += SCENE_GAP;

  scenes.push({
    id: c.id,
    pill: c.pill,
    title: c.title,
    clipStart,
    clipEnd,
    start: sceneStart,
    end: 0,
    duration: 0,
    text: c.text,
    wordStartIdx: wStartIdx,
    wordEndIdx: wEndIdx
  });
}

const TOTAL_DURATION = Math.ceil((cursor + TAIL_OUT) * 2) / 2;
for (let i = 0; i < scenes.length; i++) {
  scenes[i].end = i + 1 < scenes.length ? scenes[i + 1].start : TOTAL_DURATION;
  scenes[i].duration = +(scenes[i].end - scenes[i].start).toFixed(3);
}

// Assemble 48kHz stereo vo_master.wav
const inputs = [], filters = [], labels = [];
for (let i = 0; i < clips.length; i++) {
  inputs.push('-i', clips[i].filePath);
  const delayMs = Math.round(scenes[i].clipStart * 1000);
  const trimDur = clips[i].trimmedDur.toFixed(3);
  const fadeOutStart = Math.max(0, clips[i].trimmedDur - 0.04).toFixed(3);
  filters.push(`[${i}:a]atrim=0:${trimDur},afade=t=out:st=${fadeOutStart}:d=0.04,aresample=48000,aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs}[a${i}]`);
  labels.push(`[a${i}]`);
}
filters.push(`${labels.join('')}amix=inputs=${clips.length}:duration=longest:dropout_transition=0:normalize=0,apad=whole_dur=${TOTAL_DURATION.toFixed(3)},loudnorm=I=-15.2:TP=-1.5:LRA=8[out]`);

const voWav = path.join(voDir, 'vo_master.wav');
execFileSync(FFMPEG, [
  '-y', '-hide_banner', '-loglevel', 'error',
  ...inputs,
  '-filter_complex', filters.join(';'),
  '-map', '[out]',
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
  '-t', TOTAL_DURATION.toFixed(3),
  voWav
], { stdio: 'inherit' });

// Clean balanced kinetic phrases (never strand a 1-2 word orphan!)
const phrases = [];
for (const sc of scenes) {
  const scWords = allWords.slice(sc.wordStartIdx, sc.wordEndIdx + 1);
  let cur = [];
  for (let i = 0; i < scWords.length; i++) {
    const w = scWords[i];
    cur.push(w);
    const endsPunct = /[.!?…]$/.test(w.word);
    const isLast = i === scWords.length - 1;
    const nextIsEnd = !isLast && /[.!?…]$/.test(scWords[i + 1].word);
    const textSoFar = cur.map(x => x.upper).join(' ');
    const remaining = scWords.length - 1 - i;
    const breakClause = endsPunct || (!nextIsEnd && remaining >= 3 && cur.length >= 13) || (!nextIsEnd && remaining >= 3 && textSoFar.length >= 62 && /[,:]$/.test(w.word));
    if (isLast || breakClause) {
      phrases.push({
        sceneId: sc.id,
        text: textSoFar,
        start: cur[0].start,
        end: cur[cur.length - 1].end,
        words: cur
      });
      cur = [];
    }
  }
}

for (let i = 0; i < phrases.length; i++) {
  const p = phrases[i];
  const sc = scenes.find(x => x.id === p.sceneId);
  const nextSame = (i + 1 < phrases.length && phrases[i + 1].sceneId === p.sceneId) ? phrases[i + 1] : null;
  p.displayStart = +(Math.max(sc.start + 0.04, p.start - 0.08)).toFixed(3);
  if (nextSame) {
    p.displayEnd = +(Math.min(nextSame.start - 0.05, p.end + 0.25)).toFixed(3);
  } else {
    p.displayEnd = sc.id === 6 ? +(TOTAL_DURATION - 0.42).toFixed(3) : +(sc.end - 0.10).toFixed(3);
  }
}

const payload = {
  title: 'Story #2: Stop Waiting. Start Today.',
  voice: `${data.voiceName} (${data.modelId}, en)`,
  duration: TOTAL_DURATION,
  fps: 60,
  width: 1920,
  height: 1080,
  scenes,
  phrases,
  words: allWords
};

fs.writeFileSync(path.join(voDir, 'segments.json'), JSON.stringify(payload, null, 2));
fs.writeFileSync(path.join(animDir, 'data.js'), 'window.STORY_DATA = ' + JSON.stringify(payload) + ';\n');

console.log(`Built vo_master.wav (${TOTAL_DURATION.toFixed(2)}s), ${scenes.length} scenes, ${phrases.length} kinetic phrases, ${allWords.length} words.`);
for (const sc of scenes) {
  console.log(`  S${sc.id} [${sc.start.toFixed(2)}s -> ${sc.end.toFixed(2)}s] (${sc.duration.toFixed(2)}s) | [${sc.pill}] ${sc.title}`);
}
console.log('\nKinetic phrases:');
for (const p of phrases) {
  console.log(`  [S${p.sceneId} ${p.displayStart.toFixed(2)}s -> ${p.displayEnd.toFixed(2)}s] ${p.text}`);
}
