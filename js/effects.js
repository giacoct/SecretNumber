// Confetti burst on a full-screen canvas. Callers skip it when reduced motion is requested.

const COLORS = ['#C9A227', '#F2D675', '#1F4D4A', '#4F9C8C', '#F3E9C6', '#C8443A'];
const DURATION = 2600;

export function confetti(canvas, origin) {
  const ctx = canvas.getContext('2d');
  const ratio = window.devicePixelRatio || 1;
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  ctx.scale(ratio, ratio);

  const pieces = Array.from({ length: 160 }, () => ({
    x: origin.x,
    y: origin.y,
    vx: (Math.random() - 0.5) * 16,
    vy: -4 - Math.random() * 14,
    size: 6 + Math.random() * 7,
    angle: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.35,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }));

  const start = performance.now();
  const frame = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (elapsed > DURATION) return;

    ctx.globalAlpha = Math.min(1, 2 - (2 * elapsed) / DURATION);
    for (const p of pieces) {
      p.vy += 0.35;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
