const canvas = document.getElementById('matrix-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const matrixChars = '0101010123456789';

let fontSize = 16;
let columns = 0;
let drops = [];
let matrixTimer = null;
let resizeTimeout = null;

function getResponsiveFontSize() {
  if (window.innerWidth < 480) return 12;
  if (window.innerWidth < 900) return 14;
  return 16;
}

function initMatrix() {
  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  fontSize = getResponsiveFontSize();
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  columns = Math.max(1, Math.floor(width / fontSize));
  drops = Array.from({ length: columns }, () => Math.random() * -50);
}

function drawMatrix() {
  if (!canvas || !ctx) return;

  const width = window.innerWidth;
  const height = window.innerHeight;

  ctx.fillStyle = 'rgba(5, 8, 15, 0.08)';
  ctx.fillRect(0, 0, width, height);

  ctx.font = `bold ${fontSize}px monospace`;

  for (let i = 0; i < drops.length; i++) {
    const char = matrixChars.charAt(Math.floor(Math.random() * matrixChars.length));
    const x = i * fontSize;
    const y = drops[i] * fontSize;

    if (Math.random() > 0.92) {
      ctx.fillStyle = '#ffffff';
    } else if (Math.random() > 0.25) {
      ctx.fillStyle = '#2dd4bf';
    } else {
      ctx.fillStyle = '#818cf8';
    }

    ctx.fillText(char, x, y);

    if (y > height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }
}

function startMatrixLoop() {
  if (prefersReducedMotion || document.hidden || matrixTimer) return;
  matrixTimer = setInterval(drawMatrix, 40);
}

function stopMatrixLoop() {
  if (!matrixTimer) return;
  clearInterval(matrixTimer);
  matrixTimer = null;
}

initMatrix();
startMatrixLoop();

window.addEventListener('resize', () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(initMatrix, 120);
});

document.addEventListener('visibilitychange', () => {
  if (prefersReducedMotion) return;
  if (document.hidden) {
    stopMatrixLoop();
  } else {
    initMatrix();
    startMatrixLoop();
  }
});