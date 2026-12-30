import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { build } from 'esbuild';
import { tabIcon } from './src/logo.mjs';
import { render, translate, validate } from './src/render.mjs';

const draft = process.argv.includes('--taslak');
const content = JSON.parse(await readFile('content.json', 'utf8'));
const english = translate(content, JSON.parse(await readFile('content.en.json', 'utf8')));
const exists = path => existsSync(`icerik/${path}`);
const errors = [...validate(content, { exists }), ...[...english.errors, ...validate(english.content, { exists })].map(e => `İngilizce, ${e}`)];
if (errors.length && !draft) {
  console.error(`Site yayına hazır değil. content.json içinde ${errors.length} eksik var:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
const { metafile } = await build({
  metafile: true,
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
// Yazı tipleri ve kart, sayfa okunurken inmeye başlar
const preload = Object.keys(metafile.outputs).map(path => path.replace(/^dist\//, ''))
  .filter(path => /^yazi\/|^parca\/(lanyard|faces)-[^/]*\.js$/.test(path));
await writeFile('dist/index.html', render(content, { draft, preload }));
await mkdir('dist/en');
await writeFile('dist/en/index.html', render(english.content, { draft, lang: 'en', preload }));
console.log(draft ? `Taslak hazır: dist/index.html (${errors.length} eksik)` : 'Yayın çıktısı hazır: dist/');
