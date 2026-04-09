(function () {
  const canvas = document.getElementById('starfield');
  const ctx    = canvas.getContext('2d');

  const STAR_COUNT  = 300;
  const SHINE_COUNT = 18;    // stars that get the sparkle cross
  const DRIFT_SPEED = 0.012;

  let stars   = [];
  let planets = [];
  let W, H;

  // ── Resize ──────────────────────────────────────────────────────────────────

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildPlanets();
  }

  // ── Stars ───────────────────────────────────────────────────────────────────

  function randomStar(shine) {
    return {
      x:         Math.random() * W,
      y:         Math.random() * H,
      r:         shine ? Math.random() * 1.0 + 1.2 : Math.random() * 1.4 + 0.3,
      baseAlpha: shine ? Math.random() * 0.4 + 0.55 : Math.random() * 0.45 + 0.12,
      alpha:     0,
      phase:     Math.random() * Math.PI * 2,
      speed:     Math.random() * 0.008 + 0.003,
      dy:        (Math.random() - 0.5) * DRIFT_SPEED,
      dx:        (Math.random() - 0.5) * DRIFT_SPEED * 0.4,
      shine,
      // sparkle arm length pulses independently
      armPhase:  Math.random() * Math.PI * 2,
      armSpeed:  Math.random() * 0.012 + 0.006,
    };
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < SHINE_COUNT; i++)  stars.push(randomStar(true));
    for (let i = 0; i < STAR_COUNT; i++)   stars.push(randomStar(false));
  }

  function drawStar(s) {
    s.alpha = s.baseAlpha * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));

    s.x += s.dx;
    s.y += s.dy;
    if (s.x < -4)  s.x = W + 4;
    if (s.x > W+4) s.x = -4;
    if (s.y < -4)  s.y = H + 4;
    if (s.y > H+4) s.y = -4;

    // Core dot
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(230, 237, 243, ${s.alpha})`;
    ctx.fill();

    if (s.shine) {
      // Soft glow halo
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 7);
      glow.addColorStop(0,   `rgba(200, 220, 255, ${s.alpha * 0.5})`);
      glow.addColorStop(1,   `rgba(200, 220, 255, 0)`);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 7, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // 4-point sparkle cross
      const armAlpha = s.alpha * (0.5 + 0.5 * Math.sin(t * s.armSpeed + s.armPhase));
      const armLen   = s.r * (8 + 5 * Math.sin(t * s.armSpeed + s.armPhase));

      ctx.save();
      ctx.translate(s.x, s.y);
      [[0, 1], [1, 0], [0.7, 0.7], [-0.7, 0.7]].forEach(([nx, ny]) => {
        const grad = ctx.createLinearGradient(0, 0, nx * armLen, ny * armLen);
        grad.addColorStop(0,   `rgba(220, 235, 255, ${armAlpha})`);
        grad.addColorStop(1,   `rgba(220, 235, 255, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 0.8;
        ctx.beginPath();
        ctx.moveTo(-nx * 2, -ny * 2);
        ctx.lineTo( nx * armLen,  ny * armLen);
        ctx.stroke();
        // mirror arm
        ctx.beginPath();
        ctx.moveTo( nx * 2,  ny * 2);
        ctx.lineTo(-nx * armLen, -ny * armLen);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  // ── Planets ─────────────────────────────────────────────────────────────────

  const PLANET_DEFS = [
    // [relX, relY, radius, color1, color2, hasRing, ringColor]
    { rx: 0.04, ry: 0.18, r: 38, c1: '#5a3e2b', c2: '#c97a3a', ring: true,  ringColor: 'rgba(190, 140, 70, 0.35)' },
    { rx: 0.93, ry: 0.12, r: 26, c1: '#1a3a5c', c2: '#4a8cbf', ring: false, ringColor: null },
    { rx: 0.06, ry: 0.82, r: 18, c1: '#2a4a2a', c2: '#5aa05a', ring: false, ringColor: null },
    { rx: 0.88, ry: 0.75, r: 32, c1: '#3a2a4a', c2: '#8a5abf', ring: true,  ringColor: 'rgba(140, 90, 200, 0.28)' },
    { rx: 0.50, ry: 0.04, r: 14, c1: '#4a3a2a', c2: '#bf8a5a', ring: false, ringColor: null },
  ];

  function buildPlanets() {
    planets = PLANET_DEFS.map((def, i) => {
      const p = {
        ...def,
        x:         def.rx * W,
        y:         def.ry * H,
        angle:     (i / PLANET_DEFS.length) * Math.PI * 2,
        wobbleAmp: def.r * 0.08,
      };
      // Pre-build gradients once — canvas interprets coords relative to CTM at draw time,
      // so 0,0-based coords work correctly after ctx.translate(px, py) each frame.
      const sphere = ctx.createRadialGradient(-p.r * 0.3, -p.r * 0.3, p.r * 0.05, 0, 0, p.r);
      sphere.addColorStop(0,   def.c2);
      sphere.addColorStop(0.6, def.c1);
      sphere.addColorStop(1,   '#050810');
      p.sphereGrad = sphere;

      const atm = ctx.createRadialGradient(0, 0, p.r * 0.75, 0, 0, p.r * 1.15);
      atm.addColorStop(0,   'rgba(0,0,0,0)');
      atm.addColorStop(0.7, 'rgba(0,0,0,0)');
      atm.addColorStop(1,   `${def.c2}22`);
      p.atmGrad = atm;

      return p;
    });
  }

  function drawPlanet(p) {
    const wx = Math.sin(t * 0.0008 + p.angle) * p.wobbleAmp;
    const wy = Math.cos(t * 0.0006 + p.angle) * p.wobbleAmp * 0.5;

    ctx.save();
    ctx.translate(p.x + wx, p.y + wy);

    if (p.ring) {
      ctx.save();
      ctx.scale(1, 0.28);
      ctx.beginPath();
      ctx.arc(0, 0, p.r * 1.85, 0, Math.PI * 2);
      ctx.strokeStyle = p.ringColor;
      ctx.lineWidth   = p.r * 0.55;
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.sphereGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, p.r * 1.15, 0, Math.PI * 2);
    ctx.fillStyle = p.atmGrad;
    ctx.fill();

    ctx.restore();
  }

  // ── Loop ────────────────────────────────────────────────────────────────────

  let t = 0;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 1;

    planets.forEach(drawPlanet);
    stars.forEach(drawStar);

    requestAnimationFrame(draw);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });
  resize();
  initStars();
  draw();
})();
