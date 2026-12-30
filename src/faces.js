import { LOGO } from './logo.mjs';

const W = 1024;
const H = 1440;
const FACE = '"Sofia Sans Condensed Variable", sans-serif';
const PANEL = { x: 72, y: 230, w: W - 144, h: 720, r: 28 };

const sheet = (w, h, color) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  return ctx;
};

const box = (ctx, { x, y, w, h, r }) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

const write = (ctx, value, x, y, { size, weight, width, min = 30 }) => {
  let px = size;
  do ctx.font = `${weight} ${px}px ${FACE}`;
  while (ctx.measureText(value).width > width && (px -= 2) >= min);
  while (value.length > 1 && ctx.measureText(value).width > width) value = `${value.replace(/…$/, '').slice(0, -1)}…`;
  ctx.fillText(value, x, y);
  return px;
};

const loadPhoto = src => new Promise(resolve => {
  if (!src) return resolve(null);
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

const sparkleEdge = ctx => {
  ctx.strokeStyle = '#00ff00';
  ctx.lineWidth = 116;
  ctx.strokeRect(0, 0, W, H);
  ctx.fillStyle = '#00ff00';
  ctx.fillRect(0, 0, W, 206);
};

export async function drawFaces({ name, email, links, photo, colors }) {
  const { ink: INK, paper: PAPER, strap: STRAP, strapInk: STRAP_INK } = colors;
  const [image] = await Promise.all([
    loadPhoto(photo),
    document.fonts.load(`800 100px ${FACE}`, `${name}şğıİaA`),
    document.fonts.load(`500 100px ${FACE}`, `${name}şğıİaA`)
  ]);

  const front = sheet(W, H, PAPER);
  front.fillStyle = INK;
  box(front, PANEL);
  front.fill();
  const frontMask = sheet(W, H, '#000');
  sparkleEdge(frontMask);
  frontMask.fillStyle = '#ff0000';
  box(frontMask, PANEL);
  frontMask.fill();

  if (image) {
    front.save();
    box(front, PANEL);
    front.clip();
    const scale = Math.max(PANEL.w / image.width, PANEL.h / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    front.drawImage(image, PANEL.x + (PANEL.w - w) / 2, PANEL.y + (PANEL.h - h) * 0.3, w, h);
    front.restore();
    frontMask.fillStyle = '#000';
    frontMask.fill();
    const cx = W / 2;
    const cy = PANEL.y + PANEL.h * 0.46;
    const edge = frontMask.createRadialGradient(cx, cy, 230, cx, cy, 520);
    edge.addColorStop(0, 'rgba(255, 0, 0, 0)');
    edge.addColorStop(1, 'rgba(255, 0, 0, 0.9)');
    frontMask.fillStyle = edge;
    box(frontMask, PANEL);
    frontMask.fill();
  } else {
    // Folyo panelin ince çerçevesinde parlar, içine pul serpilir; logonun üstü ve çevresi temiz kalır
    const rim = 26;
    frontMask.fillStyle = '#009900';
    box(frontMask, { x: PANEL.x + rim, y: PANEL.y + rim, w: PANEL.w - rim * 2, h: PANEL.h - rim * 2, r: 12 });
    frontMask.fill();
    const size = 610;
    front.save();
    front.translate((W - size) / 2, PANEL.y + (PANEL.h - size) / 2);
    front.scale(size / 64, size / 64);
    LOGO.forEach(([color, d], i) => {
      // Kartın ışığı renkleri koyulttuğu için bacaklar burada daha açık
      front.fillStyle = i ? color : '#cf8f12';
      front.fill(new Path2D(d));
    });
    front.restore();
    frontMask.save();
    frontMask.translate((W - size) / 2, PANEL.y + (PANEL.h - size) / 2);
    frontMask.scale(size / 64, size / 64);
    frontMask.fillStyle = frontMask.strokeStyle = '#000';
    frontMask.lineWidth = 3;
    for (const [, d] of LOGO) {
      const shape = new Path2D(d);
      frontMask.fill(shape);
      frontMask.stroke(shape);
    }
    frontMask.restore();
  }

  front.fillStyle = INK;
  write(front, name, PANEL.x, 1110, { size: 150, weight: 800, width: PANEL.w, min: 64 });
  write(front, 'Web sitesi yapıyorum', PANEL.x, 1204, { size: 82, weight: 600, width: PANEL.w });
  front.fillStyle = STRAP;
  box(front, { x: PANEL.x, y: 1254, w: PANEL.w, h: 118, r: 20 });
  front.fill();
  front.fillStyle = STRAP_INK;
  write(front, 'Yeni iş ve projelere açığım', PANEL.x + 32, 1336, { size: 74, weight: 700, width: PANEL.w - 64 });

  const back = sheet(W, H, INK);
  const backMask = sheet(W, H, '#000');
  sparkleEdge(backMask);
  const strip = { x: PANEL.x, y: 230, w: PANEL.w, h: 480, r: 28 };
  backMask.fillStyle = '#ff0000';
  box(backMask, strip);
  backMask.fill();
  back.fillStyle = PAPER;
  write(back, 'Bana ulaş', PANEL.x, 868, { size: 130, weight: 800, width: PANEL.w });
  [email, ...links].slice(0, 4).forEach((line, i) => write(back, line, PANEL.x, 982 + i * 100, { size: 66, weight: 500, width: PANEL.w }));

  const label = sheet(10, 10, STRAP);
  label.font = `800 92px ${FACE}`;
  const strapWidth = Math.ceil(Math.max(420, label.measureText(name).width + 140));
  const strap = sheet(strapWidth, 192, STRAP);
  strap.fillStyle = STRAP_INK;
  strap.font = `800 92px ${FACE}`;
  strap.textBaseline = 'middle';
  strap.fillText(name, 70, 100);

  return { front: front.canvas, back: back.canvas, frontMask: frontMask.canvas, backMask: backMask.canvas, strap: strap.canvas };
}
