import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { build } from 'esbuild';
import { tabIcon } from './src/logo.mjs';
import { render, validate } from './src/render.mjs';

const draft = process.argv.includes('--taslak');
const content = JSON.parse(await readFile('content.json', 'utf8'));
const errors = validate(content, { exists: path => existsSync(`icerik/${path}`) });
if (errors.length && !draft) {
  console.error(`Site yayına hazır değil. content.json içinde ${errors.length} eksik var:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await build({
  entryPoints: ['src/site.js', 'src/site.css'],
  outdir: 'dist',
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  legalComments: 'linked',
  loader: { '.woff2': 'file' },
  assetNames: 'yazi/[name]-[hash]',
  chunkNames: 'parca/[name]-[hash]'
});
if (existsSync('icerik')) await cp('icerik', 'dist/icerik', { recursive: true });
await cp('LICENSE-react-bits.md', 'dist/LICENSE-react-bits.txt');
await writeFile('dist/simge.svg', tabIcon);
await cp('src/simge-180.png', 'dist/simge-180.png');
await writeFile('dist/index.html', render(content, { draft }));
console.log(draft ? `Taslak hazır: dist/index.html (${errors.length} eksik)` : 'Yayın çıktısı hazır: dist/');
