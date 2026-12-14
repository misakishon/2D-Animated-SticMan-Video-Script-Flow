// Story #2: Driving dark-cinema synth-pulse (D minor -> F major victorious lift, 108 BPM) + sub-booms + crisp SFX
// Sidechain-ducked under intense female VO -> audio_final.wav (-14 LUFS)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FFMPEG = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffmpeg.exe';

const voDir = __dirname;
const seg = JSON.parse(fs.readFileSync(path.join(voDir, 'segments.json'), 'utf8'));
const SR = 48000;
const DUR = seg.duration;
const N = Math.ceil(DUR * SR);

const L = new Float32Array(N);
const R = new Float32Array(N);

function midiToHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
let seed = 202612149;
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

function addSynthKeys(tStart, midi, dur, vel, pan = 0) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor((dur + 1.2) * SR));
  if (len <= 0) return;
  const f0 = midiToHz(midi);
  const gL = vel * Math.cos((pan + 1) * Math.PI / 4);
  const gR = vel * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = t < 0.012 ? t / 0.012 : 1.0;
    const rel = t > dur ? Math.exp(-(t - dur) * 3.0) : 1.0;
    const body = Math.exp(-t * 0.9);
    const sL = body * (Math.sin(2 * Math.PI * f0 * t) + 0.28 * Math.sin(4 * Math.PI * f0 * t) + 0.10 * Math.sin(6 * Math.PI * f0 * t));
    const sR = body * (Math.sin(2 * Math.PI * (f0 * 1.0014) * t + 0.4) + 0.26 * Math.sin(4 * Math.PI * (f0 * 1.0014) * t));
    const e = att * rel * 0.14;
    L[s0 + i] += sL * e * gL;
    R[s0 + i] += sR * e * gR;
  }
}

function addPulseBass(tStart, midi, dur, amp) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor((dur + 0.4) * SR));
  if (len <= 0) return;
  const f = midiToHz(midi);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const att = t < 0.04 ? t / 0.04 : 1.0;
    const rel = t > dur ? Math.exp(-(t - dur) * 5.5) : 1.0;
    const v = (0.78 * Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(4 * Math.PI * f * t)) * att * rel * amp;
    L[s0 + i] += v;
    R[s0 + i] += v;
  }
}

function addKick(tStart, amp) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor(0.24 * SR));
  if (len <= 0) return;
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    ph += 2 * Math.PI * (46 + 82 * Math.exp(-t * 30)) / SR;
    const v = Math.sin(ph) * Math.exp(-t * 15) * (t < 0.004 ? t / 0.004 : 1) * amp;
    L[s0 + i] += v; R[s0 + i] += v;
  }
}

function addSnap(tStart, amp, pan) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor(0.06 * SR));
  if (len <= 0) return;
  const gL = amp * Math.cos((pan + 1) * Math.PI / 4);
  const gR = amp * Math.sin((pan + 1) * Math.PI / 4);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    lp = lp * 0.7 + (rand() * 2 - 1) * 0.3;
    const v = (lp + Math.sin(2 * Math.PI * 1750 * t) * Math.exp(-t * 80) * 0.35) * Math.exp(-t * 60);
    L[s0 + i] += v * gL; R[s0 + i] += v * gR;
  }
}

function addCineBoom(tStart, amp) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor(0.9 * SR));
  if (len <= 0) return;
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    ph += 2 * Math.PI * (34 + 60 * Math.exp(-t * 9.5)) / SR;
    const v = (Math.sin(ph) + 0.25 * Math.sin(ph * 2)) * Math.exp(-t * 3.5) * (t < 0.008 ? t / 0.008 : 1) * amp;
    L[s0 + i] += v; R[s0 + i] += v;
  }
}

function addWhoosh(tCenter, amp) {
  const dur = 0.42;
  const s0 = Math.max(0, Math.floor((tCenter - dur * 0.5) * SR));
  const len = Math.min(N - s0, Math.floor(dur * SR));
  if (len <= 0) return;
  let lp1 = 0, lp2 = 0;
  for (let i = 0; i < len; i++) {
    const p = i / len, env = Math.sin(p * Math.PI);
    const cut = 0.04 + 0.14 * env;
    lp1 += ((rand() * 2 - 1) - lp1) * cut;
    lp2 += (lp1 - lp2) * cut;
    const v = lp2 * env * env * amp;
    L[s0 + i] += v * (1 - p * 0.35);
    R[s0 + i] += v * (0.65 + p * 0.35);
  }
}

function addPop(tStart, amp) {
  const s0 = Math.max(0, Math.floor(tStart * SR));
  const len = Math.min(N - s0, Math.floor(0.12 * SR));
  if (len <= 0) return;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const v = (0.7 * Math.sin(2 * Math.PI * 1040 * t) + 0.3 * Math.sin(2 * Math.PI * 2080 * t)) * Math.exp(-t * 38) * amp;
    L[s0 + i] += v; R[s0 + i] += v;
  }
}

// Key: D minor (Dm9 -> Bbmaj7 -> Gm9 -> Asus4 -> lifting to Fmaj9 victory drive!) at 108 BPM
const BPM = 108;
const beat = 60 / BPM;
const barDur = beat * 4;
const tS4 = seg.scenes.find(s => s.id === 4).start;

const tenseProg = [
  { bass: 38, chord: [57, 62, 64, 65, 69] }, // Dm9
  { bass: 34, chord: [53, 58, 62, 65, 69] }, // Bbmaj7
  { bass: 43, chord: [55, 58, 62, 65, 69] }, // Gm9
  { bass: 45, chord: [57, 62, 64, 67, 69] }  // A7sus4
];

const driveProg = [
  { bass: 34, chord: [53, 58, 62, 65, 69] }, // Bbmaj7
  { bass: 36, chord: [55, 60, 64, 67, 72] }, // Cadd9
  { bass: 41, chord: [57, 60, 64, 67, 72] }, // Fmaj9
  { bass: 38, chord: [57, 62, 64, 65, 69] }  // Dm9
];

const totalBars = Math.ceil((DUR - 1.0) / barDur);
for (let b = 0; b < totalBars; b++) {
  const t = 0.08 + b * barDur;
  if (t > DUR - 1.5) break;
  const isDrive = t >= tS4 - 0.3;
  const isEnd = t >= DUR - 2.6;
  const ch = isDrive ? driveProg[b % driveProg.length] : tenseProg[b % tenseProg.length];

  addPulseBass(t, ch.bass, barDur * 0.92, isEnd ? 0.16 : 0.25);
  for (let k = 0; k < ch.chord.length; k++) {
    addSynthKeys(t + k * 0.018, ch.chord[k], barDur * 0.88, 0.25, (k - 2) * 0.24);
  }
  if (!isEnd) {
    addSynthKeys(t + beat * 2.5, ch.chord[ch.chord.length - 1] + 12, beat * 1.2, 0.15, 0.28);
    addKick(t, 0.33);
    addSnap(t + beat * 1, 0.11, -0.15);
    addKick(t + beat * 1.75, 0.19);
    addKick(t + beat * 2.5, 0.27);
    addSnap(t + beat * 3, 0.12, 0.18);
  }
}

addCineBoom(0.32, 0.26);
for (const sc of seg.scenes) {
  if (sc.id > 1) { addWhoosh(sc.start, 0.16); addCineBoom(sc.start + 0.03, 0.25); }
}
let lastPop = -2;
for (const w of seg.words) {
  if (w.emphasis && w.start - lastPop > 1.5) { addPop(w.start, 0.055); lastPop = w.start; }
}

const d1 = Math.floor(0.035 * SR), d2 = Math.floor(0.059 * SR);
const outL = new Float32Array(N), outR = new Float32Array(N);
let peak = 0;
const fIn = Math.floor(0.6 * SR), fOut = Math.floor(1.7 * SR);
for (let i = 0; i < N; i++) {
  let sL = L[i] + (i >= d1 ? L[i - d1] * 0.23 : 0) + (i >= d2 ? R[i - d2] * 0.15 : 0);
  let sR = R[i] + (i >= d1 ? R[i - d1] * 0.21 : 0) + (i >= d2 ? L[i - d2] * 0.17 : 0);
  let g = 1.0;
  if (i < fIn) g *= i / fIn;
  if (i > N - fOut) g *= Math.max(0, (N - i) / fOut);
  outL[i] = sL * g; outR[i] = sR * g;
  peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
}
const norm = peak > 0 ? 0.78 / peak : 1;

const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);

let off = 44;
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outL[i] * norm)) * 32767), off); off += 2;
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outR[i] * norm)) * 32767), off); off += 2;
}

const bgmWav = path.join(voDir, 'bgm_score.wav');
fs.writeFileSync(bgmWav, buf);
console.log(`Generated ${bgmWav} (${DUR.toFixed(2)}s)`);

const voWav = path.join(voDir, 'vo_master.wav');
const finalWav = path.join(voDir, 'audio_final.wav');
execFileSync(FFMPEG, [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-i', voWav, '-i', bgmWav,
  '-filter_complex',
  '[0:a]asplit=2[vo_main][vo_sc];' +
  '[1:a]lowpass=f=6800,volume=0.28[bgm_raw];' +
  '[bgm_raw][vo_sc]sidechaincompress=threshold=0.018:ratio=3.8:attack=28:release=320:makeup=1[bgm_duck];' +
  '[vo_main][bgm_duck]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=-14.0:TP=-1.5:LRA=8[out]',
  '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
  finalWav
], { stdio: 'inherit' });
console.log(`Mastered ${finalWav} (-14 LUFS)`);
