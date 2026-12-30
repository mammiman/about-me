import test from 'node:test';
import assert from 'node:assert/strict';
import { render, translate, validate } from '../src/render.mjs';

const full = () => ({
  ad: 'Deniz Örnek',
  eposta: 'deniz@example.com',
  hakkimda: ['Kısa bir paragraf.'],
  beceriler: ['HTML', 'CSS'],
  baglantilar: { github: 'https://github.com/ornek', linkedin: '', whatsapp: '' },
  cv: 'cv.pdf',
  foto: '',
  projeler: [{ ad: 'Örnek site', aciklama: 'Ne olduğu', yaptigim: 'Ne yaptığım', gorsel: 'a.png', gorselAciklama: 'Ana sayfa', adres: 'https://example.com', baskasinin: false, izin: false }]
});
const exists = () => true;

test('eksiksiz içerik hata vermez', () => assert.deepEqual(validate(full(), { exists }), []));

test('ad, e-posta ve proje zorunludur', () => {
  const errors = validate({ ...full(), ad: ' ', eposta: '', projeler: [] }, { exists }).join('\n');
  assert.match(errors, /ad/);
  assert.match(errors, /eposta/);
  assert.match(errors, /projeler/);
});

test('geçersiz e-posta reddedilir', () => assert.equal(validate({ ...full(), eposta: 'deniz' }, { exists }).length, 1));

test('javascript: bağlantısı reddedilir', () => {
  const c = full();
  c.projeler[0].adres = 'javascript:alert(1)';
  c.baglantilar.github = 'JavaScript:alert(1)';
  assert.equal(validate(c, { exists }).length, 2);
});

test('olmayan veya klasör dışındaki dosya reddedilir', () => {
  assert.equal(validate(full(), { exists: () => false }).length, 2);
  assert.equal(validate({ ...full(), cv: '../gizli.pdf' }, { exists }).length, 1);
});

test('başkasına ait proje izinsiz yayınlanmaz', () => {
  const c = full();
  c.projeler[0].baskasinin = true;
  assert.equal(validate(c, { exists }).length, 1);
  c.projeler[0].izin = true;
  assert.equal(validate(c, { exists }).length, 0);
});

test('boş bölümler ve düğmeler yazılmaz', () => {
  const html = render({ ...full(), hakkimda: [], beceriler: [], cv: '', baglantilar: {} }, { draft: false });
  for (const absent of ['hakkimda', 'beceriler', 'CV', 'GitHub', 'LinkedIn', 'WhatsApp']) assert.ok(!html.includes(`${absent}"`) && !html.includes(`>${absent}`), absent);
  assert.match(html, /id="iletisim"/);
});

test('metin kaçışlanır', () => {
  const html = render({ ...full(), ad: '<img src=x> & "Ad"' }, { draft: false });
  assert.ok(!html.includes('<img src=x>'));
  assert.ok(html.includes('&lt;img src=x&gt; &amp; &quot;Ad&quot;'));
});

test('yayın çıktısında taslak izi yoktur, taslakta eksikler görünür', () => {
  assert.doesNotMatch(render(full(), { draft: false }), /taslak/i);
  const html = render({ projeler: [] }, { draft: true });
  assert.match(html, /Taslak/);
  assert.match(html, /Adın Soyadın/);
});

test('kararlaştırılan metinler ve bölüm sırası', () => {
  const html = render(full(), { draft: false });
  assert.match(html, /<html lang="tr">/);
  assert.match(html, /Bilgisayar mühendisiyim, web siteleri yapıyorum\./);
  assert.match(html, /Yeni iş ve projelere açığım\./);
  const order = ['isler', 'hakkimda', 'beceriler', 'iletisim'].map(id => html.indexOf(`id="${id}"`));
  assert.ok(order.every(i => i > 0));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test('girişte ikonlu iletişim düğmeleri adlarıyla yer alır', () => {
  const html = render(full(), { draft: false });
  assert.match(html, /class="sosyal">[\s\S]*href="mailto:deniz@example\.com" aria-label="E-posta gönder"/);
  assert.match(html, /href="https:\/\/github\.com\/ornek"[^>]*aria-label="GitHub \(yeni sekmede açılır\)"/);
  assert.doesNotMatch(html, /aria-label="LinkedIn/);
});

test('deneyimler yazılır, eksik alan bildirilir, boşsa bölüm çıkmaz', () => {
  const c = { ...full(), deneyim: [{ gorev: 'Stajyer', yer: 'Örnek A.Ş.', tarih: '2025', yaptigim: 'Arayüz geliştirdim.' }] };
  const html = render(c, { draft: false });
  assert.match(html, /href="#deneyim"/);
  assert.match(html, /<h3>Stajyer<\/h3>[\s\S]*Örnek A\.Ş\.<span>2025<\/span>/);
  assert.doesNotMatch(render(full(), { draft: false }), /deneyim/);
  c.deneyim[0].tarih = '';
  assert.equal(validate(c, { exists }).length, 1);
});

test('her bölüm başlığının ikonu vardır', () => {
  const html = render({ ...full(), deneyim: [{ gorev: 'a', yer: 'b', tarih: 'c' }] }, { draft: false });
  assert.equal(html.match(/<h2><span class="kap"><svg/g).length, 5);
  assert.doesNotMatch(html, /undefined/);
});

test('görseli olmayan proje küçük kutuda çıkar, görselin açıklaması zorunludur', () => {
  const c = full();
  c.projeler.push({ ad: 'Araç', aciklama: 'Ne', yaptigim: 'Yaptım', araclar: 'Node.js', adres: 'https://github.com/a/b' });
  assert.deepEqual(validate(c, { exists }), []);
  const html = render(c, { draft: false });
  assert.match(html, /Diğer projeler[\s\S]*<h4>Araç<\/h4>[\s\S]*Node\.js[\s\S]*GitHub'da aç/);
  assert.equal(html.match(/<img src="icerik/g).length, 1);
  c.projeler[0].gorselAciklama = '';
  assert.equal(validate(c, { exists }).length, 1);
});

test('logo menüde adla birlikte durur, sekme simgesi bağlıdır', () => {
  const html = render(full(), { draft: false });
  assert.match(html, /<a class="ust-ad" href="#giris"><svg class="logo"[^>]*aria-hidden="true">.*?<\/svg><span>Deniz Örnek<\/span><\/a>/);
  assert.match(html, /<link rel="icon" href="simge\.svg" type="image\/svg\+xml">/);
});

test('dış bağlantılar yeni sekmede, sayfa içi bağlantılar aynı sekmede açılır', () => {
  const links = render(full(), { draft: false }).match(/<a [^>]*>/g);
  const outside = links.filter(a => a.includes('href="http'));
  assert.ok(outside.length >= 3);
  for (const a of outside) assert.match(a, /target="_blank" rel="[^"]*noopener"/);
  for (const a of links.filter(a => !outside.includes(a))) assert.doesNotMatch(a, /target=/);
});

const english = () => ({ cv: 'cv-en.pdf', hakkimda: ['A short paragraph.'], projeler: { 'Örnek site': { ad: 'Sample site', aciklama: 'What it is', yaptigim: 'What I did', gorselAciklama: 'Home page' } } });

test('İngilizce sayfa çevrilmiş yazılarla ve üst klasördeki dosyalarla çıkar', () => {
  const { content, errors } = translate(full(), english());
  assert.deepEqual(errors, []);
  const html = render(content, { draft: false, lang: 'en' });
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h3>Sample site<\/h3>/);
  assert.match(html, /href="\.\.\/icerik\/cv-en\.pdf" download>Download my CV/);
  assert.match(html, /src="\.\.\/icerik\/a\.png" alt="Home page"/);
  assert.match(html, /src="\.\.\/site\.js"/);
  assert.match(html, /href="https:\/\/example\.com"/);
  assert.doesNotMatch(html.replace(/<a class="dil".*<\/a>/, ''), /Deneyim|Beceriler|İletişim|Bana ulaş|açılır|undefined/);
});

test('eksik veya fazla çeviri bildirilir', () => {
  const en = english();
  delete en.projeler['Örnek site'].yaptigim;
  en.projeler['Olmayan'] = {};
  en.hakkimda = [];
  assert.equal(translate(full(), en).errors.length, 3);
});

test('iki sayfa birbirine ve arama motorlarına bağlanır', () => {
  const c = { ...full(), siteAdresi: 'https://example.org/x' };
  const tr = render(c, { draft: false });
  const en = render(c, { draft: false, lang: 'en' });
  assert.match(tr, /class="dil" href="en\/" lang="en"/);
  assert.match(en, /class="dil" href="\.\.\/" lang="tr"/);
  assert.match(en, /rel="canonical" href="https:\/\/example\.org\/x\/en\/"/);
  for (const html of [tr, en]) for (const [code, path] of [['tr', ''], ['en', 'en/'], ['x-default', '']]) assert.ok(html.includes(`hreflang="${code}" href="https://example.org/x/${path}"`));
});

test('başa dön düğmesi iki dilde de girişe bağlıdır', () => {
  assert.match(render(full(), { draft: false }), /class="yukari gizli" href="#giris" aria-label="Başa dön"/);
  assert.match(render(full(), { draft: false, lang: 'en' }), /class="yukari gizli" href="#giris" aria-label="Back to top"/);
});

test('yazı tipleri ve kart önceden istenir, İngilizce sayfada üst klasörden', () => {
  const preload = ['yazi/a.woff2', 'parca/kart.js'];
  const html = render(full(), { draft: false, lang: 'en', preload });
  assert.match(html, /<link rel="preload" href="\.\.\/yazi\/a\.woff2" as="font" type="font\/woff2" crossorigin>/);
  assert.match(html, /<link rel="modulepreload" href="\.\.\/parca\/kart\.js">/);
});
