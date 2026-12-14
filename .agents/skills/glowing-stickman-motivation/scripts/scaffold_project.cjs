// Scaffolds a new glowing-stickman-motivation project under C:\TrainAi\VideoEdit\projects\<slug>
// Usage: node .agents/skills/glowing-stickman-motivation/scripts/scaffold_project.cjs <slug> [--title "Story Title"]
const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const slug = argv.find(a => !a.startsWith('--'));
if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  console.error('Usage: node scaffold_project.cjs <lowercase-hyphen-slug> [--title "Story Title"]');
  process.exit(1);
}
const titleIdx = argv.indexOf('--title');
const title = titleIdx >= 0 ? argv[titleIdx + 1] : slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

const skillDir = path.resolve(__dirname, '..');
const resDir = path.join(skillDir, 'resources');
const repoRoot = path.resolve(skillDir, '..', '..', '..');
const projDir = path.join(repoRoot, 'projects', slug);

if (fs.existsSync(projDir)) {
  console.error('Project directory already exists:', projDir);
  process.exit(1);
}

const animDir = path.join(projDir, 'anim');
const fontsDir = path.join(animDir, 'fonts');
const voDir = path.join(projDir, 'vo');
const finalDir = path.join(projDir, 'final');
fs.mkdirSync(fontsDir, { recursive: true });
fs.mkdirSync(voDir, { recursive: true });
fs.mkdirSync(finalDir, { recursive: true });

// Copy battle-tested animation, Outfit variable fonts & audio templates
fs.copyFileSync(path.join(resDir, 'graphics.js'), path.join(animDir, 'graphics.js'));
fs.copyFileSync(path.join(resDir, 'index.html'), path.join(animDir, 'index.html'));
fs.copyFileSync(path.join(resDir, 'render.cjs'), path.join(animDir, 'render.cjs'));
const resFontsDir = path.join(resDir, 'fonts');
if (fs.existsSync(resFontsDir)) {
  for (const f of fs.readdirSync(resFontsDir)) {
    fs.copyFileSync(path.join(resFontsDir, f), path.join(fontsDir, f));
  }
}
fs.copyFileSync(path.join(resDir, 'generate_vo.cjs'), path.join(voDir, 'generate_vo.cjs'));
fs.copyFileSync(path.join(resDir, 'build_segments.cjs'), path.join(voDir, 'build_segments.cjs'));
fs.copyFileSync(path.join(resDir, 'mix_audio.cjs'), path.join(voDir, 'mix_audio.cjs'));
fs.copyFileSync(path.join(resDir, 'bgm_themaritimo.mp3'), path.join(voDir, 'bgm_themaritimo.mp3'));

// Seed starter narration.txt & BRIEF.md placeholders
fs.writeFileSync(path.join(projDir, 'BRIEF.md'), `# Director's Brief — ${title}\n\n- **Format:** 1920x1080, 60fps CFR, H.264 bt709 + AAC -14.0 LUFS\n- **Voice:** ElevenLabs Sarah (EXAVITQu4vr4xnSDxMaL), eleven_v4 intense tough-love\n- **BGM:** bgm_themaritimo.mp3 (50% BGM / 100% VO blend)\n\n## Six Custom Visual Metaphor Scenes\n1. Scene 1 — TODO\n2. Scene 2 — TODO\n3. Scene 3 — TODO\n4. Scene 4 — TODO\n5. Scene 5 — TODO\n6. Scene 6 — TODO\n`);
fs.writeFileSync(path.join(projDir, 'narration.txt'), `Paragraph 1 hook...\n\nParagraph 2 problem...\n\nParagraph 3 truth...\n\nParagraph 4 shift...\n\nParagraph 5 action triad...\n\nParagraph 6 closing punch...\n`);

console.log(`Scaffolded glowing-stickman-motivation project at: ${projDir}`);
console.log('Next steps:');
console.log('  1. Write 6-paragraph script in narration.txt & update SCENE_META / EMPHASIS_WORDS in vo/build_segments.cjs');
console.log('  2. Run: node vo/generate_vo.cjs && node vo/build_segments.cjs && node vo/mix_audio.cjs');
console.log('  3. Write 6 custom scenes in anim/scenes.js');
console.log('  4. Run QA stills: node anim/render.cjs --stills <timestamps> and inspect every still!');
console.log('  5. Render & mux: node anim/render.cjs --workers 6 --out video_only.mp4 && node vo/mix_audio.cjs --mux ' + slug.replace(/-/g, '_') + '.mp4');
