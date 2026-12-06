#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = __dirname;
const SRC_DIR = path.join(ROOT, 'src');
const OUT_FILE = path.join(ROOT, 'knight-empire.html');

const MODULE_ORDER = [
  'math.js',
  'perf.js',
  'input.js',
  'audio.js',
  'webgl.js',
  'mesh.js',
  'weapons.js',
  'inventory.js',
  'checkpoints.js',
  'quests.js',
  'story.js',
  'worlds.js',
  'player.js',
  'camera.js',
  'enemies.js',
  'bosses.js',
  'combat.js',
  'ui.js',
  'game.js'
];

function build() {
  const NL = String.fromCharCode(10);
  const chunks = [];
  for (const file of MODULE_ORDER) {
    const full = path.join(SRC_DIR, file);
    if (!fs.existsSync(full)) {
      throw new Error(`Missing source module: src/${file}`);
    }
    const code = fs.readFileSync(full, 'utf8');
    chunks.push(`// === src/${file} ===` + NL + code);
  }

  const combinedJS = [
    "'use strict';",
    '(function(globalScope){',
    'var KE = globalScope.KE = globalScope.KE || {};',
    chunks.join(NL + NL),
    '})(typeof window !== "undefined" ? window : globalThis);'
  ].join(NL);

  // Verify JS parses cleanly
  new vm.Script(combinedJS, { filename: 'knight-empire.bundle.js' });

  // Static GigenLite & PROJECT.md safety checks
  if (/https?:\/\//i.test(combinedJS)) {
    throw new Error('Build failed: external URL detected in JS bundle.');
  }
  if (/buttons\s*\[\s*(9|16)\s*\]/.test(combinedJS)) {
    throw new Error('Build failed: forbidden M2 (button 9) or H (button 16) reference detected.');
  }

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8">
<title>إمبراطورية الفارس</title>
<meta name="gl:desc" content="مغامرة أكشن ثلاثية الأبعاد عبر خمسة عوالم لهزيمة مالاكور واستعادة التاج">
<meta name="gl:icon" content="⚔️">
<meta name="gl:color" content="#3b82f6">
<meta name="gl:genre" content="أكشن">
<meta name="gl:players" content="1">
<style>
html,body{margin:0;padding:0;height:100%;width:100%;background:#000;overflow:hidden}
canvas{display:block;width:100vw;height:100vh;object-fit:contain;background:#000}
</style>
</head><body><canvas id="c" width="1280" height="720"></canvas>
<script>
${combinedJS}
</script></body></html>
`;

  if (/<(audio|video)\b/i.test(html)) {
    throw new Error('Build failed: <audio> or <video> tag detected.');
  }

  fs.writeFileSync(OUT_FILE, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${path.basename(OUT_FILE)} successfully (${kb} KB, ${MODULE_ORDER.length} modules).`);
}

if (require.main === module) {
  build();
}

module.exports = { build, MODULE_ORDER, OUT_FILE };
