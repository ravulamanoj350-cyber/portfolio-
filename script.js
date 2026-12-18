// 3D background: points in space, rotated and projected onto a canvas.
const canvas = document.getElementById('bg3d');
const ctx = canvas.getContext('2d');
const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let w, h, points = [], angle = 0, frame, mouseX = 0, mouseY = 0;

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth;
  h = window.innerHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = w < 700 ? 60 : 130;
  points = Array.from({ length: count }, () => ({
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: Math.random() * 2 - 1
  }));
  draw();
}

function draw() {
  ctx.clearRect(0, 0, w, h);
  const turn = angle + mouseX * 0.4;
  const tilt = mouseY * 0.25;
  const flat = points.map(p => {
    const x = p.x * Math.cos(turn) - p.z * Math.sin(turn);
    const z = p.x * Math.sin(turn) + p.z * Math.cos(turn);
    const y = p.y * Math.cos(tilt) - z * Math.sin(tilt);
    const depth = p.y * Math.sin(tilt) + z * Math.cos(tilt);
    const scale = 2.6 / (2.6 + depth); // nearer points look bigger
    return { x: w / 2 + x * scale * w * 0.55, y: h / 2 + y * scale * h * 0.55, s: scale };
  });
  ctx.strokeStyle = ctx.fillStyle = '#55d6be';
  const reach = Math.min(150, w * 0.22);
  flat.forEach((a, i) => {
    for (let j = i + 1; j < flat.length; j++) {
      const b = flat[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < reach) {
        ctx.globalAlpha = (1 - d / reach) * 0.22;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.min(0.6, a.s * 0.35);
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.s * 1.8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function animate() {
  angle += 0.0015;
  draw();
  frame = requestAnimationFrame(animate);
}

function start() {
  cancelAnimationFrame(frame);
  if (!still.matches) animate();
}

window.addEventListener('resize', () => resize());
window.addEventListener('pointermove', e => {
  mouseX = e.clientX / w - 0.5;
  mouseY = e.clientY / h - 0.5;
});
still.addEventListener('change', start);
resize();
start();
