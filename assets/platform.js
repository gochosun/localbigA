// Local preview. The illustration never receives input or changes the demo state.
(() => {
  const section = document.querySelector('#platform');
  const card = section.querySelector('.journey');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !('IntersectionObserver' in window)) return;
  canvas.className = 'wire-flow platform-wave';
  canvas.setAttribute('aria-hidden', 'true');
  section.prepend(canvas);

  let visible = false, frame = 0, last = 0, time = 0, pulse = -5;
  const tau = Math.PI * 2;
  const bell = x => Math.exp(-x * x);

  function glow(x, y, size, color, alpha) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = light;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }

  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3600000 / (w * h)));
    const width = Math.round(w * ratio), height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const narrow = w <= 620;
    const top = card.offsetTop, bottom = h - top - card.offsetHeight;
    const drift = .46 * Math.sin(.43 * time);
    const spacing = 1 / Math.min(290, Math.hypot(w, top) / (narrow ? 6 : 8));
    const sweep = (time - pulse) / 1.6;

    function ribbon(low) {
      const count = low ? 10 : 16;
      const depth = low ? bottom : top;
      const col = low ? '#f4d9a2' : '#72ffcd';
      const fade = ctx.createLinearGradient(0, 0, w, 0);
      fade.addColorStop(0, low ? '#efd6a9' : '#77ebbf');
      fade.addColorStop(.55, low ? '#85dcb0' : '#45d7bb');
      fade.addColorStop(1, low ? '#52cdb4' : '#baf3e1');
      const center = low ? .21 : .78;
      glow(w * (center + drift * .11), low ? h - bottom * .42 : top * .42,
        Math.min(w * .19, depth), col, low ? .055 : .085);

      for (let row = 0; row < count; row++) {
        const v = row / (count - 1) - .5;
        const wave = new Path2D();
        const shift = (time * 1.65 + row * .38) % 1;
        for (let x = spacing * (shift - 2); x < 1 + spacing * 2; x += spacing) {
          const u = low ? 1 - x : x;
          const bend = Math.cos(12 * u + drift);
          const twist = Math.sin(11 * u - .45 * time + .6);
          const y = narrow
            ? (low ? .34 : .204) + .068 * Math.cos(6.8 * u + drift)
              + v * (.055 + .138 * twist) + .024 * Math.sin(10 * u - .75 * time)
            : .544 + .214 * bend + v * (.11 + .34 * twist)
              + .043 * Math.sin(16 * u - .59 * time + 2 * v);
          const px = x * w, py = low ? h - y * depth : y * depth;
          wave.lineTo(px, py);
          const shine = (.5 + .5 * Math.cos((narrow ? 10 : 20) * u - 1.32 * time + 2.8 * v)) ** 4;
          const highlight = bell((u - sweep) * 12) * (1 - Math.abs(v));
          const power = Math.min(1, shine + highlight);
          ctx.globalAlpha = (.11 + .63 * power) * (low ? .66 : 1);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(px, py, (.67 + power * 1.07) * (narrow ? .69 : 1), 0, tau);
          ctx.fill();
        }
        ctx.strokeStyle = fade;
        ctx.lineWidth = narrow ? .55 : .75;
        ctx.globalAlpha = (low ? .105 : .16) + .035 * Math.sin(.5 * time + v * 4);
        ctx.stroke(wave);
      }

      // Let the line fade behind the heading and the simulation disclaimer.
      const veil = narrow ? ctx.createLinearGradient(0, low ? h : 0, 0, low ? h - depth : depth)
        : ctx.createLinearGradient(low ? w : 0, 0, low ? 0 : w, 0);
      if (narrow) {
        veil.addColorStop(0, 'transparent');
        veil.addColorStop(low ? .28 : .16, 'transparent');
        veil.addColorStop(low ? .56 : .28, 'rgba(0,0,0,.86)');
      } else {
        veil.addColorStop(0, 'rgba(0,0,0,.35)');
        veil.addColorStop(.075, 'rgba(0,0,0,.86)');
        veil.addColorStop(Math.min(.72, Math.max(.34, 500 / w)), 'rgba(0,0,0,.86)');
        veil.addColorStop(Math.min(.91, Math.max(.57, 710 / w)), 'transparent');
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = veil;
      ctx.fillRect(0, low ? h - depth - 10 : 0, w, depth + 10);
      ctx.globalCompositeOperation = 'source-over';
    }
    ribbon(false);
    ribbon(true);
  }
  function tick(now) {
    if (!last || now - last >= 32) {
      if (last) time += Math.min(now - last, 80) / 1000;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  card.addEventListener('click', event => {
    if (event.target.closest('button') && !motion.matches) pulse = time;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(section);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
})();
