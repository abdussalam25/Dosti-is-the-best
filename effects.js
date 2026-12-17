// Stars everywhere; rose petals on the greeting page; floating emojis after login.
const canvas = document.getElementById('sky'), ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let petalsOn = false;
const rand = (a, b) => a + Math.random() * (b - a);
const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rand(.4, 1.6), p: rand(0, 6) }));
const petals = Array.from({ length: 28 }, () => ({ x: Math.random(), y: rand(-1, 0), s: rand(6, 12), v: rand(.0007, .0018), p: rand(0, 6) }));

function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

function draw(t = 0) {
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  for (const s of stars) {
    ctx.globalAlpha = .4 + .4 * Math.sin(t / 900 + s.p);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, 7); ctx.fill();
  }
  if (petalsOn) for (const p of petals) {
    p.y = p.y > 1.05 ? -.05 : p.y + p.v;
    ctx.save();
    ctx.translate(p.x * w + Math.sin(t / 1100 + p.p) * 30, p.y * h);
    ctx.rotate(t / 1400 + p.p);
    ctx.scale(1, .4 + .6 * Math.abs(Math.sin(t / 700 + p.p)));
    ctx.globalAlpha = .85; ctx.fillStyle = p.s > 9 ? '#c8245f' : '#ff6fa5';
    ctx.beginPath(); ctx.moveTo(0, -p.s);
    ctx.bezierCurveTo(p.s * 1.3, -p.s, p.s, p.s, 0, p.s);
    ctx.bezierCurveTo(-p.s, p.s, -p.s * 1.3, -p.s, 0, -p.s);
    ctx.fill(); ctx.restore();
  }
  if (!still) requestAnimationFrame(draw);
}
draw();

export function setScene(page) {
  petalsOn = page === 'greeting';
  const icons = { login: [], greeting: ['❤️', '✨', '💗', '⭐'], thanks: ['❤️', '🥀', '🫂', '✨', '🥹', '🌸'] }[page];
  const box = document.getElementById('floaters');
  box.replaceChildren(...Array.from({ length: icons.length ? 18 : 0 }, (_, i) => {
    const el = document.createElement('span');
    el.textContent = icons[i % icons.length];
    el.style.cssText = `left:${rand(0, 95)}%;font-size:${rand(14, 30)}px;opacity:.7;animation-duration:${rand(9, 18)}s;animation-delay:-${rand(0, 18)}s`;
    return el;
  }));
}
