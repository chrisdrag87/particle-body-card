import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('package.json'));
await build({ entryPoints: ['src/card.js'], bundle: true, format: 'esm', target: 'es2021', charset: 'utf8', outfile: 'dist/particle-body-card.js', loader: { '.woff2': 'dataurl' }, define: { VERSION: JSON.stringify(version) }, banner: { js: `/* particle-body-card ${version}, MIT. Fonts: subsets of Saira and Big Shoulders, SIL Open Font License 1.1 (see src/fonts/OFL.txt). */` } });
