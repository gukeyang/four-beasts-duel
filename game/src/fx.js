// Canvas particles + floating numbers: the hit-feel layer.
const canvas = document.getElementById('fx'), ctx = canvas.getContext('2d');
let parts = [], raf = 0;
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();
export function burst(x, y, color, n = 42, power = 7) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, decay: 0.014 + Math.random() * 0.02, r: 2 + Math.random() * 4.5, color });
  }
  if (!raf) tick();
}
function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= p.decay;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  raf = parts.length ? requestAnimationFrame(tick) : 0;
}
export function floater(text, x, y, color) {
  const el = document.createElement('div');
  el.className = 'floater'; el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.color = color;
  document.getElementById('stage').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
export function centerOf(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
