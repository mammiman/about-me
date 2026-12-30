import { logo } from './logo.mjs';

const ROLE = 'Bilgisayar mühendisiyim, web siteleri yapıyorum.';
const STATUS = 'Yeni iş ve projelere açığım.';
const LINKS = [['github', 'GitHub'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['whatsapp', 'WhatsApp']];

// Lucide ikonları (ISC lisansı)
const ICONS = {
  isler: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.01M9 6.5h.01"/>',
  deneyim: '<rect x="2" y="7" width="20" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
  hakkimda: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  beceriler: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  iletisim: '<path d="m22 2-7 20-4-9-9-4ZM22 2 11 13"/>',
  eposta: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>`;

const text = value => (typeof value === 'string' ? value.trim() : '');
const list = value => (Array.isArray(value) ? value : []);
const lines = value => list(value).map(text).filter(Boolean);
const esc = value => text(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isWeb = value => {
  try {
    return ['https:', 'http:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
};

export function validate(content, { exists }) {
  const errors = [];
  const file = (value, label) => {
    const path = text(value);
    if (!path) return;
    if (/^[/\\]|^[a-z]:|(^|[/\\])\.\.([/\\]|$)/i.test(path)) errors.push(`${label}: dosya "icerik" klasörünün içinde olmalı (${path})`);
    else if (!exists(path)) errors.push(`${label}: dosya bulunamadı (icerik/${path})`);
  };
  const link = (value, label) => {
    if (text(value) && !isWeb(text(value))) errors.push(`${label}: bağlantı https:// ile başlamalı (${value})`);
  };

  if (!text(content.ad)) errors.push('ad: sitede görünecek ad eksik');
  if (!text(content.eposta)) errors.push('eposta: e-posta adresi eksik');
  else if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(text(content.eposta))) errors.push('eposta: adres geçerli görünmüyor');
  if (!list(content.projeler).length) errors.push('projeler: en az bir proje gerekli');

  list(content.projeler).forEach((p, i) => {
    const label = `projeler[${i + 1}]`;
    for (const key of ['ad', 'aciklama', 'yaptigim']) if (!text(p[key])) errors.push(`${label}.${key}: eksik`);
    if (text(p.gorsel) && !text(p.gorselAciklama)) errors.push(`${label}.gorselAciklama: eksik`);
    file(p.gorsel, `${label}.gorsel`);
    link(p.adres, `${label}.adres`);
    if (p.baskasinin && p.izin !== true) errors.push(`${label}: başkasına ait iş, sahibinin izni olmadan yayınlanamaz`);
  });
  list(content.deneyim).forEach((d, i) => {
    for (const key of ['gorev', 'yer', 'tarih']) if (!text(d[key])) errors.push(`deneyim[${i + 1}].${key}: eksik`);
  });
  for (const [key] of LINKS) link(content.baglantilar?.[key], `baglantilar.${key}`);
  file(content.cv, 'cv');
  file(content.foto, 'foto');
  file(content.paylasimGorseli, 'paylasimGorseli');
  link(content.siteAdresi, 'siteAdresi');
  return errors;
}

const heading = (id, label) => `<h2><span class="kap">${icon(id)}</span>${label}</h2>`;

const job = d => `
      <li class="dugum">
        <h3>${esc(d.gorev)}</h3>
        <p class="deneyim-yer">${esc(d.yer)}<span>${esc(d.tarih)}</span></p>
        ${text(d.yaptigim) ? `<p>${esc(d.yaptigim)}</p>` : ''}
      </li>`;

const projectText = (p, tag) => `
          <${tag}>${esc(p.ad)}</${tag}>
          <p>${esc(p.aciklama)}</p>
          <p>${esc(p.yaptigim)}</p>
          ${text(p.araclar) ? `<p class="araclar">${esc(p.araclar)}</p>` : ''}
          ${text(p.adres) ? `<a href="${esc(p.adres)}" target="_blank" rel="noopener">${new URL(p.adres).hostname === 'github.com' ? "GitHub'da aç" : 'Siteyi aç'}<span class="gizli-yazi">: ${esc(p.ad)} (yeni sekmede açılır)</span></a>` : ''}`;

// İlk ekran görüntüsünün asıldığı çivi ve ip
const NAIL = `
      <svg class="civi" viewBox="0 0 352 56" aria-hidden="true"><path class="ip" d="M42 58 176 9 310 58"/><path class="ip-kat" d="M42 58 176 9 310 58"/><circle cx="176" cy="9" r="6"/></svg>`;

const project = p => `
      <article class="is">
        <div class="is-gorsel"><img src="icerik/${esc(p.gorsel)}" alt="${esc(p.gorselAciklama)}" loading="lazy"></div>
        <div class="is-metin">${projectText(p, 'h3')}
        </div>
      </article>`;

// Ekran görüntüsü olmayan projeler ipe düğümlü, yan yana
const smallProjects = (projects, tag) => `
      <div class="kucuk-isler">${projects.map(p => `
        <article class="is-metin dugum">${projectText(p, tag)}
        </article>`).join('')}
      </div>`;

export function render(content, { draft }) {
  const missing = draft ? validate(content, { exists: () => true }) : [];
  const name = text(content.ad) || (draft ? 'Adın Soyadın' : '');
  const email = text(content.eposta) || (draft ? 'eposta@example.com' : '');
  const about = lines(content.hakkimda);
  const jobs = list(content.deneyim);
  const skills = lines(content.beceriler);
  const links = LINKS.filter(([key]) => text(content.baglantilar?.[key]));
  const projects = [...list(content.projeler)];
  if (draft) {
    if (!projects.length) projects.push({ ad: 'Projenin adı', aciklama: 'Bu projenin ne olduğu ve kimin için yapıldığı.', yaptigim: 'Bu projede senin ne yaptığın.' });
    if (!about.length) about.push('Buraya seni anlatan birkaç cümle gelecek.');
    if (!skills.length) skills.push('Kullandığın araç', 'Bir diğeri', 'Bir diğeri');
  }
  const shown = projects.filter(p => text(p.gorsel));
  const others = projects.filter(p => !text(p.gorsel));
  const sections = [
    projects.length && ['isler', 'İşlerim'],
    jobs.length && ['deneyim', 'Deneyim'],
    about.length && ['hakkimda', 'Hakkımda'],
    skills.length && ['beceriler', 'Beceriler'],
    ['iletisim', 'İletişim']
  ].filter(Boolean);
  const site = text(content.siteAdresi).replace(/\/$/, '');
  const photo = text(content.foto) ? `icerik/${esc(content.foto)}` : '';

  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${esc(name)}, web sitesi geliştirici</title>
<meta name="description" content="${ROLE} ${STATUS}">
<meta name="theme-color" content="#101a3a">
<meta property="og:type" content="profile">
<meta property="og:locale" content="tr_TR">
<meta property="og:title" content="${esc(name)}">
<meta property="og:description" content="${ROLE} ${STATUS}">
${site ? `<link rel="canonical" href="${esc(site)}/">\n<meta property="og:url" content="${esc(site)}/">` : ''}
${site && text(content.paylasimGorseli) ? `<meta property="og:image" content="${esc(site)}/icerik/${esc(content.paylasimGorseli)}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(name)}, web sitesi geliştirici">\n<meta name="twitter:card" content="summary_large_image">` : ''}
${draft ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="simge-180.png">
<link rel="stylesheet" href="site.css">
<script type="module" src="site.js"></script>
</head>
<body>
<a class="atla" href="#icerik">İçeriğe geç</a>
<div class="zemin" aria-hidden="true"></div>
<header class="ust">
  <a class="ust-ad" href="#giris">${logo}<span>${esc(name)}</span></a>
  <nav aria-label="Bölümler">${sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}<span class="serit" aria-hidden="true"></span></nav>
</header>
<main id="icerik">
  <section class="giris" id="giris">
    <div class="giris-metin">
      <h1>${esc(name)}</h1>
      <p class="giris-is">${ROLE}</p>
      <p class="giris-durum">${STATUS}</p>
      <div class="dugmeler">
        <a class="dugme" href="#iletisim">Bana ulaş</a>
        ${text(content.cv) ? `<a class="dugme ikinci" href="icerik/${esc(content.cv)}" download>CV'mi indir</a>` : ''}
      </div>
      <ul class="sosyal">
        <li><a href="mailto:${esc(email)}" aria-label="E-posta gönder" title="E-posta">${icon('eposta')}</a></li>
        ${links.map(([key, label]) => `<li><a href="${esc(content.baglantilar[key])}" target="_blank" rel="me noopener" aria-label="${label} (yeni sekmede açılır)" title="${label}">${icon(key)}</a></li>`).join('')}
      </ul>
    </div>
    <div class="sahne">
      <div class="aski" data-ad="${esc(name)}" data-eposta="${esc(email)}" data-foto="${photo}" data-baglantilar="${esc(links.map(([key]) => text(content.baglantilar[key]).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')).join('\n'))}">
        <div class="yedek-kart">
          ${photo ? `<img src="${photo}" alt="">` : ''}
          <strong>${esc(name)}</strong>
          <span>Web sitesi yapıyorum</span>
        </div>
      </div>
      <button class="cevir" type="button" aria-pressed="false" hidden>Kartı çevir</button>
    </div>
  </section>
${projects.length ? `
  <section class="isler" id="isler">
    <div class="ic">
      ${heading('isler', 'İşlerim')}${shown.length ? NAIL : ''}${shown.map(project).join('')}${others.length ? `${shown.length ? '\n      <h3 class="ara">Diğer projeler</h3>' : ''}${smallProjects(others, shown.length ? 'h4' : 'h3')}` : ''}
    </div>
  </section>` : ''}
${jobs.length ? `
  <section class="ic iki" id="deneyim">
    ${heading('deneyim', 'Deneyim')}
    <ol class="deneyim">${jobs.map(job).join('')}
    </ol>
  </section>` : ''}
${about.length ? `
  <section class="ic iki" id="hakkimda">
    ${heading('hakkimda', 'Hakkımda')}
    <div class="metin">${about.map(p => `<p>${esc(p)}</p>`).join('')}</div>
  </section>` : ''}
${skills.length ? `
  <section class="ic iki" id="beceriler">
    ${heading('beceriler', 'Beceriler')}
    <ul class="beceri">${skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  </section>` : ''}
  <section class="iletisim" id="iletisim">
    <div class="ic">
      ${heading('iletisim', 'İletişim')}
      <p>Bir iş ya da proje için bana yaz.</p>
      <a class="eposta" href="mailto:${esc(email)}">${esc(email)}</a>
      <div class="dugmeler">
        <button class="dugme kopyala" type="button" hidden>Adresi kopyala</button>
        ${links.map(([key, label]) => `<a class="dugme ikinci" href="${esc(content.baglantilar[key])}" target="_blank" rel="me noopener">${icon(key)}${label}<span class="gizli-yazi"> (yeni sekmede açılır)</span></a>`).join('')}
      </div>
      <p class="durum" role="status"></p>
    </div>
  </section>
</main>
<a class="dugme sabit" href="#iletisim">Bana ulaş</a>
${missing.length ? `<details class="taslak"><summary>Taslak: ${missing.length} eksik</summary><ul>${missing.map(m => `<li>${esc(m)}</li>`).join('')}</ul></details>` : ''}
</body>
</html>
`;
}
