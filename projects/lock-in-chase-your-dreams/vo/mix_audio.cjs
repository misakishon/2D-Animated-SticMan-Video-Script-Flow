// Blends background music at 50% volume with 100% voice narration (default: bundled bgm_themaritimo.mp3)
// Usage:
//   node vo/mix_audio.cjs [--bgm path/to/music.mp3] [--bgm-vol 0.50] [--mux final_name.mp4]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FFMPEG = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffmpeg.exe';
const FFPROBE = 'C:\\Users\\Shon\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0.1-essentials_build\\bin\\ffprobe.exe';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };

const voDir = __dirname;
const projDir = path.resolve(voDir, '..');
const seg = JSON.parse(fs.readFileSync(path.join(voDir, 'segments.json'), 'utf8'));
const dur = seg.duration;
const bgmVol = parseFloat(arg('bgm-vol', '0.50'));
const targetLufs = parseFloat(arg('lufs', '-10.0'));
const bgmPath = arg('bgm', path.join(voDir, 'bgm_themaritimo.mp3'));

if (!fs.existsSync(bgmPath)) {
  console.error('BGM file not found:', bgmPath);
  process.exit(1);
}

const bgmDur = parseFloat(execFileSync(FFPROBE, [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', bgmPath
], { encoding: 'utf8' }).trim());

const voWav = path.join(voDir, 'vo_master.wav');
const audOut = path.join(voDir, 'audio_final.wav');
const fadeOutStart = Math.max(0.5, +(dur - 2.2).toFixed(2));

// Build seamless loop chain if BGM is shorter than video duration
let bgmFilter;
if (bgmDur < dur + 0.5) {
  const copies = Math.ceil((dur + 3) / Math.max(4, bgmDur - 2.4));
  const splits = Array.from({ length: copies }, (_, i) => `[b${i}]`).join('');
  let chain = `[1:a]aresample=48000,aformat=channel_layouts=stereo,asplit=${copies}${splits};`;
  let prev = '[b0]';
  for (let i = 1; i < copies; i++) {
    const outLabel = i === copies - 1 ? '[bloop]' : `[bx${i}]`;
    chain += `${prev}[b${i}]acrossfade=d=2.4:c1=tri:c2=tri${outLabel};`;
    prev = outLabel;
  }
  bgmFilter = `${chain}[bloop]atrim=0:${dur.toFixed(3)},afade=t=in:st=0:d=0.45,afade=t=out:st=${fadeOutStart}:d=2.2,loudnorm=I=-13.0:TP=-1.5:LRA=6,volume=${bgmVol.toFixed(2)}[bgm50];`;
} else {
  bgmFilter = `[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:${dur.toFixed(3)},afade=t=in:st=0:d=0.45,afade=t=out:st=${fadeOutStart}:d=2.2,loudnorm=I=-13.0:TP=-1.5:LRA=6,volume=${bgmVol.toFixed(2)}[bgm50];`;
}

// Punchy TikTok-ready broadcast mastering:
// - Vocal presence EQ (+2.4dB @ 3kHz) + crisp 2.6:1 vocal compression for loud mobile speakers
// - 50% BGM / 100% VO blend with smooth 1.8:1 glue ducking
// - Loud TikTok-ready master (-10.0 LUFS, -1.0 dBFS true peak ceiling, zero clipping)
const fc =
  bgmFilter +
  '[0:a]highpass=f=80,equalizer=f=3000:t=q:w=1.2:g=2.4,acompressor=threshold=-16dB:ratio=2.6:attack=8:release=110:makeup=2.8,asplit=2[vo100][vo_sc];' +
  '[bgm50][vo_sc]sidechaincompress=threshold=0.03:ratio=1.8:attack=35:release=320:makeup=1[bgm_blend];' +
  `[vo100][bgm_blend]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,loudnorm=I=${targetLufs.toFixed(1)}:TP=-1.5:LRA=5,alimiter=limit=0.85:level=false:attack=5:release=50[out]`;

execFileSync(FFMPEG, [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-i', voWav, '-i', bgmPath,
  '-filter_complex', fc,
  '-map', '[out]',
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
  '-t', dur.toFixed(3),
  audOut
], { stdio: 'inherit' });

console.log(`Mixed ${audOut} (${dur.toFixed(2)}s, BGM ${Math.round(bgmVol * 100)}% / VO 100%, TikTok-loud ${targetLufs.toFixed(1)} LUFS)`);

// Optional direct mux into final/<name>
const muxName = arg('mux', null);
if (muxName) {
  const finalDir = path.join(projDir, 'final');
  fs.mkdirSync(finalDir, { recursive: true });
  const vidIn = path.join(projDir, 'anim', arg('video', 'video_only.mp4'));
  const mp4Out = path.join(finalDir, muxName);
  execFileSync(FFMPEG, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', vidIn, '-i', audOut,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
    '-movflags', '+faststart', '-shortest',
    mp4Out
  ], { stdio: 'inherit' });
  console.log(`Muxed final MP4: ${mp4Out}`);
}
