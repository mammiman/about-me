// Bölümlerdeki sabit CSS iplerinin yerine geçen, esintiyle sallanan ipler.
// "Hareketi azalt" açıksa bu dosya hiç çalışmaz, sabit ipler kalır.
const NS = 'http://www.w3.org/2000/svg';
const EYELETS = [42, 310]; // site.css içindeki halkaların merkezleri
const wave = (t, speed, phase) => Math.sin(t * speed + phase) * 0.75 + Math.sin(t * speed * 0.53 + phase * 1.7) * 0.25;

const addRopes = (host, count) => {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'canli-ip');
  svg.setAttribute('aria-hidden', 'true');
  const ropes = Array.from({ length: count }, () => ['ip', 'ip-kat'].map(name => {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('class', name);
    svg.append(path);
    return path;
  }));
  host.prepend(svg);
  return ropes;
};
const draw = (rope, d) => rope.forEach(path => path.setAttribute('d', d));

export function mountRopes(root) {
  const narrow = matchMedia('(max-width: 1000px)');
  const works = [...root.querySelectorAll('.is')].map(el => ({ el, photo: el.querySelector('.is-gorsel'), ropes: addRopes(el, 2) }));
  const knots = [...root.querySelectorAll('.dugum')].map(el => ({ el, ropes: addRopes(el, 1) }));
  if (!works.length && !knots.length) return;
  root.classList.add('canli');

  const measure = () => {
    for (const w of works) {
      w.top = w.el.offsetTop;
      w.height = w.el.offsetHeight;
      w.photoTop = w.photo.offsetTop;
      w.photoHeight = w.photo.offsetHeight;
      w.photoWidth = w.photo.offsetWidth;
    }
    knots.forEach((k, i) => {
      k.height = k.el.offsetHeight;
      k.last = !knots.slice(i + 1).some(o => o.el.parentNode === k.el.parentNode && o.el.offsetLeft === k.el.offsetLeft);
    });
  };

  // Düğümden düğüme inen ip; sonuncunun ucu boştadır
  const side = (rope, from, to, loose, t, phase, push) => {
    const bend = wave(t, 0.9, phase) * 5 + push * 3;
    const end = loose ? wave(t, 0.7, phase + 1) * 5 + push * 3 : 0;
    const length = to - from;
    draw(rope, `M8 ${from}C${8 + bend} ${from + length * 0.33} ${8 - bend * 0.7 + end * 0.6} ${from + length * 0.67} ${8 + end} ${to}`);
  };

  const step = (t, push) => {
    if (narrow.matches) {
      works.forEach((w, i) => {
        const last = i === works.length - 1;
        w.photo.style.transform = '';
        side(w.ropes[0], w.photoTop + 33, last ? w.height : w.height + w.photoTop + 33, last, t, i * 0.9, push);
        draw(w.ropes[1], '');
      });
    } else {
      let above;
      works.forEach((w, i) => {
        const turn = wave(t, 0.7, -i * 0.6) * 0.7 + push * 0.5;
        const shift = wave(t, 0.7, -i * 0.6 - 0.4) * (2.5 + Math.min(i, 3)) + push * 2.5;
        w.photo.style.transform = `translateX(${shift.toFixed(2)}px) rotate(${turn.toFixed(3)}deg)`;
        const angle = (turn * Math.PI) / 180;
        // Görüntü üst kenarının ortasından döner
        const place = (x, y) => {
          const dx = x - w.photoWidth / 2;
          return [w.photoWidth / 2 + shift + dx * Math.cos(angle) - y * Math.sin(angle), w.photoTop + dx * Math.sin(angle) + y * Math.cos(angle)];
        };
        EYELETS.forEach((x, k) => {
          const [bx, by] = place(x, 4);
          if (!above) return draw(w.ropes[k], `M${w.photoWidth / 2} ${w.photoTop - 47}L${bx} ${by}`);
          const [ax, ay] = above.place(x, above.height - 10);
          const y = ay + above.top - w.top;
          const bend = wave(t, 1.1, i + k * 0.8) * 5 + push * 3;
          draw(w.ropes[k], `M${ax} ${y}C${ax + bend} ${y + (by - y) * 0.35} ${bx - bend} ${y + (by - y) * 0.65} ${bx} ${by}`);
        });
        above = { place, top: w.top, height: w.photoHeight };
      });
    }
    knots.forEach((k, i) => side(k.ropes[0], 11, k.last ? k.height : k.height + 11, k.last, t, i * 1.1 + 2, push));
  };

  let push = 0;
  let speed = 0;
  let lastY = scrollY;
  let last = 0;
  let raf = 0;
  let visible = false;
  const tick = now => {
    if (now - last < 12.5) {
      raf = visible ? requestAnimationFrame(tick) : 0;
      return;
    }
    const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
    last = now;
    speed += (-40 * push - 2.6 * speed) * dt;
    push = Math.max(-1.5, Math.min(1.5, push + speed * dt));
    step(now / 1000, push);
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('scroll', () => {
    speed += Math.max(-2, Math.min(2, (scrollY - lastY) * 0.04));
    lastY = scrollY;
  }, { passive: true });

  measure();
  step(performance.now() / 1000, 0);
  new ResizeObserver(() => {
    measure();
    step(performance.now() / 1000, push);
  }).observe(root);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }).observe(root);
}
