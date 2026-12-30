import { mountCrosshair } from './crosshair.js';
import { mountRopes } from './ropes.js';
import { shine } from './shiny.js';

const email = document.querySelector('.eposta');
const copy = document.querySelector('.kopyala');
const status = document.querySelector('.durum');

copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    status.textContent = copy.dataset.tamam;
  } catch {
    getSelection().selectAllChildren(email);
    status.textContent = copy.dataset.secildi;
  }
});

const contact = document.querySelector('#iletisim');
const sticky = document.querySelector('.sabit');
new IntersectionObserver(([entry]) => sticky.classList.toggle('gizli', entry.isIntersecting)).observe(contact);
const up = document.querySelector('.yukari');
new IntersectionObserver(([entry]) => up.classList.toggle('gizli', entry.isIntersecting)).observe(document.querySelector('.giris'));

const links = [...document.querySelectorAll('.ust nav a')];
const sections = links.map(link => document.querySelector(link.hash));
const strap = document.querySelector('.serit');
let chosen = -1;
const markSection = () => {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const current = chosen >= 0 ? chosen : atEnd ? sections.length - 1 : sections.findLastIndex(s => s.getBoundingClientRect().top <= innerHeight * 0.4);
  links.forEach((link, i) => (i === current ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
  const link = links[current];
  strap.classList.toggle('indi', Boolean(link));
  if (link) strap.style.setProperty('--x', `${link.offsetLeft + link.offsetWidth / 2}px`);
};
links.forEach((link, i) => link.addEventListener('click', () => {
  chosen = i;
  markSection();
}));
for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(type, () => { chosen = -1; }, { passive: true });
addEventListener('scroll', markSection, { passive: true });
addEventListener('scrollend', () => {
  const box = sections[chosen]?.getBoundingClientRect();
  if (box && box.top < innerHeight && box.bottom > 0) return;
  chosen = -1;
  markSection();
});
addEventListener('resize', markSection);
document.fonts.ready.then(markSection);
markSection();

shine(document.querySelector('.giris h1'), { color: '#eef1fa', shineColor: '#ffc629', speed: 2.4, delay: 3 });
shine(document.querySelector('.giris-durum'), { color: '#b4c0e4', shineColor: '#ffc629', speed: 2.4, delay: 3 });

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  mountCrosshair({ color: '#ffc629', thickness: 3, gap: 7, opacity: 0.4, fade: 0.3, smoothing: 0.25, hideCursor: true, targetSelector: 'a, button' });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const id of ['isler', 'deneyim']) {
    const section = document.getElementById(id);
    if (section) mountRopes(section);
  }
}

const stage = document.querySelector('.aski');
const flip = document.querySelector('.cevir');

const showCard = async () => {
  const [{ mountLanyard }, { drawFaces }] = await Promise.all([import('./lanyard.js'), import('./faces.js')]);
  const { ad, eposta, foto, baglantilar, is, durum, ulas } = stage.dataset;
  const css = getComputedStyle(document.documentElement);
  const color = key => css.getPropertyValue(key).trim();
  const colors = { ink: color('--kart-yazi'), paper: color('--kart'), strap: color('--aski'), strapInk: color('--aski-yazi') };
  const faces = await drawFaces({ colors, name: ad, email: eposta, photo: foto, role: is, status: durum, reach: ulas, links: baglantilar.split('\n').filter(Boolean) });
  const wide = matchMedia('(min-width: 1001px)');
  // Kart, ortadaki içerik sütununun sağ yarısına asılır (site.css içindeki --orta ile aynı)
  const anchor = () => (wide.matches ? 0.5 + Math.min(296, innerWidth * 0.24) / innerWidth : 'center');
  const card = mountLanyard(stage, {
    frontImage: faces.front,
    backImage: faces.back,
    frontMask: faces.frontMask,
    backMask: faces.backMask,
    strapImage: faces.strap,
    strapColor: colors.strap,
    cardColor: colors.paper,
    anchor: anchor(),
    size: 0.58,
    strapLength: 0.5,
    strapWidth: 0.8,
    cornerRadius: 0.35,
    onFlip: turned => {
      flip.setAttribute('aria-pressed', String(turned));
    }
  });
  if (!card) return;
  await card.ready;
  stage.classList.add('hazir');
  addEventListener('resize', () => card.update({ anchor: anchor() }));
  flip.hidden = false;
  flip.addEventListener('click', card.flip);
};

const showTerminal = () => import('./terminal.js')
  .then(({ mountTerminal }) => mountTerminal(document.querySelector('.zemin'), {
    tint: '#5b78e0', heat: '#ffc629', brightness: 0.42, scale: 1.3, gridMul: [2, 1],
    digitSize: 1.4, timeScale: 0.35, scanlineIntensity: 0.25, curvature: 0.08, glow: 0.4, mouseGlow: 0.7,
    mouseStrength: 0.15, vignette: 0.1, dpr: 1
  }))
  .catch(error => console.warn('Arka plan gösterilemedi.', error));

// Sırayla: ikisi birden derlenirse sayfa takılıyor.
// Önce yazılar ekrana gelir, kart ondan sonra hazırlanır
new Promise(done => requestAnimationFrame(() => setTimeout(done))).then(showCard).catch(error => console.warn('Kart gösterilemedi, sade kart kullanılıyor.', error))
  .then(showTerminal);
