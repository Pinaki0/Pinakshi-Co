(function () {
  const style = document.createElement("style");
  style.id = "ny27-style";
  style.textContent = `
    #ny27-preloader {
      position: fixed; inset: 0; z-index: 9999999;
      background: radial-gradient(circle at 50% 45%, #121224 0%, #05050a 78%);
      display: flex; align-items: center; justify-content: center;
      overflow: hidden; touch-action: manipulation;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      transition: opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #ny27-preloader.ny27-hide { opacity: 0; transform: scale(1.05); pointer-events: none; }
    #ny27-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    .ny27-content { position: relative; z-index: 2; text-align: center; padding: 0 24px; user-select: none; pointer-events: none; }
    .ny27-brand { margin: 0 0 12px; font-size: clamp(0.72rem, 2.2vw, 0.92rem); letter-spacing: 0.44em; color: rgba(255,255,255,0.72); opacity: 0; animation: ny27Up 0.75s ease forwards 1.65s; }
    .ny27-title { margin: 0; font-size: clamp(1.45rem, 4.8vw, 2.6rem); font-weight: 300; letter-spacing: 0.16em; text-transform: uppercase; color: #fff; text-shadow: 0 0 22px rgba(255,255,255,0.25); opacity: 0; animation: ny27Up 0.85s ease forwards 1.95s; }
    .ny27-year { font-size: clamp(4.4rem, 19vw, 9.8rem); font-weight: 800; line-height: 1; margin: 8px 0 14px; letter-spacing: 0.06em; background: linear-gradient(120deg, #b8860b 0%, #fff3b0 35%, #f5c542 60%, #fff 80%, #d4af37 100%); background-size: 220% auto; -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 28px rgba(245,197,66,0.4)); opacity: 0; animation: ny27Up 0.95s cubic-bezier(0.22,1,0.36,1) forwards 2.25s, ny27Shimmer 3s linear infinite 2.25s; }
    .ny27-sub { margin: 0 auto 24px; font-size: clamp(0.82rem, 2.4vw, 1.02rem); color: rgba(255,255,255,0.68); letter-spacing: 0.08em; opacity: 0; animation: ny27Up 0.8s ease forwards 2.6s; }
    .ny27-bar { width: min(230px, 62vw); height: 2px; margin: 0 auto; background: rgba(255,255,255,0.14); border-radius: 99px; overflow: hidden; opacity: 0; animation: ny27Fade 0.5s ease forwards 1.65s; }
    .ny27-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #00f5d4, #ff2a85, #f5c542, #fff3b0); animation: ny27Load 5.4s linear forwards; }
    #ny27-skip { position: absolute; bottom: 26px; right: 22px; z-index: 3; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.24); color: rgba(255,255,255,0.88); padding: 8px 16px; border-radius: 999px; font-size: 0.78rem; letter-spacing: 0.08em; cursor: pointer; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
    @keyframes ny27Up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes ny27Fade { from { opacity: 0; } to { opacity: 1; } }
    @keyframes ny27Shimmer { to { background-position: 220% center; } }
    @keyframes ny27Load { from { width: 0%; } to { width: 100%; } }
  `;
  document.head.appendChild(style);
  const overlay = document.createElement("div");
  overlay.id = "ny27-preloader";
  overlay.setAttribute("aria-label", "Happy New Year 2027");
  overlay.innerHTML = `
    <canvas id="ny27-canvas"></canvas>
    <div class="ny27-content">
      <p class="ny27-brand">PINAKSHI &amp; CO.</p>
      <h1 class="ny27-title">Happy New Year</h1>
      <div class="ny27-year">2027</div>
      <p class="ny27-sub">Crafting bold digital experiences ahead</p>
      <div class="ny27-bar"><div class="ny27-fill"></div></div>
    </div>
    <button id="ny27-skip" type="button">Enter Site &rarr;</button>
  `;
  document.body.prepend(overlay);

  const canvas = document.getElementById("ny27-canvas");
  const skipBtn = document.getElementById("ny27-skip");
  const ctx = canvas.getContext("2d");
  const prevBodyOverflow = document.body.style.overflow;
  const prevHtmlOverflow = document.documentElement.style.overflow;
  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  let w = 0, h = 0, rafId = null, closed = false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rockets = [], particles = [], flashes = [];
  const palettes = [
    ["#00f5d4", "#72efdd", "#ffffff"],
    ["#ff2a85", "#ff75b5", "#ffffff"],
    ["#ffd166", "#fff3b0", "#f5c542"],
    ["#06d6a0", "#80ffdb", "#ffffff"],
    ["#9b5de5", "#c77dff", "#ffffff"],
    ["#ff7b00", "#ffb703", "#ffffff"]
  ];

  function resize() {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  function launchRocket(targetX, targetY, paletteIdx) {
    const pal = palettes[paletteIdx !== undefined ? paletteIdx % palettes.length : Math.floor(Math.random() * palettes.length)];
    const startX = targetX + (Math.random() - 0.5) * 90;
    const startY = h + 10;
    const steps = 26 + Math.random() * 12;
    rockets.push({ x: startX, y: startY, vx: (targetX - startX) / steps, vy: (targetY - startY) / steps, targetY, palette: pal, trail: [] });
  }

  function explode(x, y, palette) {
    flashes.push({ x, y, radius: 10, alpha: 0.55, color: palette[0] });
    const count = 54 + Math.floor(Math.random() * 20);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 5.2;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        alpha: 1, decay: 0.011 + Math.random() * 0.014,
        size: 1.4 + Math.random() * 2.4,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }
  const timers = [
    setTimeout(() => launchRocket(w * 0.25, h * 0.28, 0), 60),
    setTimeout(() => launchRocket(w * 0.74, h * 0.26, 1), 220),
    setTimeout(() => launchRocket(w * 0.50, h * 0.22, 2), 480),
    setTimeout(() => launchRocket(w * 0.32, h * 0.42, 4), 780),
    setTimeout(() => launchRocket(w * 0.68, h * 0.40, 3), 980),
    setTimeout(() => launchRocket(w * 0.48, h * 0.34, 5), 1280),
    setTimeout(() => launchRocket(w * 0.20, h * 0.30, 1), 2100),
    setTimeout(() => launchRocket(w * 0.80, h * 0.32, 0), 2750),
    setTimeout(() => launchRocket(w * 0.30, h * 0.62, 2), 3450),
    setTimeout(() => launchRocket(w * 0.72, h * 0.60, 4), 4150)
  ];

  function onTap(e) {
    if (e.target === skipBtn) return;
    explode(e.clientX || w * 0.5, e.clientY || h * 0.35, palettes[Math.floor(Math.random() * palettes.length)]);
  }
  overlay.addEventListener("pointerdown", onTap);

  function animate() {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(5, 5, 10, 0.22)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 7) r.trail.shift();
      r.x += r.vx; r.y += r.vy;
      for (let t = 0; t < r.trail.length; t++) {
        ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.75;
        ctx.fillStyle = r.palette[0];
        ctx.beginPath(); ctx.arc(r.trail[t].x, r.trail[t].y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      if (r.y <= r.targetY) { explode(r.x, r.y, r.palette); rockets.splice(i, 1); }
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.radius += 6; f.alpha -= 0.045;
      if (f.alpha <= 0) { flashes.splice(i, 1); continue; }
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, f.color); grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = f.alpha; ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.982; p.vy *= 0.982; p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.alpha; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(animate);
  }
  animate();

  function closePreloader() {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    overlay.classList.add("ny27-hide");
    document.body.style.overflow = prevBodyOverflow;
    document.documentElement.style.overflow = prevHtmlOverflow;
    setTimeout(() => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      overlay.removeEventListener("pointerdown", onTap);
      overlay.remove(); style.remove();
    }, 900);
  }

  skipBtn.addEventListener("click", closePreloader);
  setTimeout(closePreloader, 5500);
})();
