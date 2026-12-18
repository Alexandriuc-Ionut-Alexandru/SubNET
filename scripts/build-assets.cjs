// Pasii auxiliari ai build-ului de productie (Lab8):
//   node scripts/build-assets.cjs clean -> sterge dist/ inainte de compilare
//   node scripts/build-assets.cjs copy  -> copiaza fisierele statice (CSS) langa codul compilat
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const step = process.argv[2];

if (step === 'clean') {
  fs.rmSync(dist, { recursive: true, force: true });
  console.log('dist/ sters');
} else if (step === 'copy') {
  fs.cpSync(path.join(root, 'src', 'WebApp', 'public'), path.join(dist, 'WebApp', 'public'), { recursive: true });
  console.log('src/WebApp/public -> dist/WebApp/public');
} else {
  console.error('Folosire: node scripts/build-assets.cjs clean|copy');
  process.exit(1);
}
