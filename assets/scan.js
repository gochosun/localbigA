(() => {
  const section = document.querySelector('#about');
  const figure = section.querySelector('.visual');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'scan-mosaic';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx || !('Path2D' in window)) return;
  section.prepend(canvas);
  let cells = [], width, height, inView = false, figureVisible = false;
  let frame = 0, lastDraw = 0, time = 0;
  // Fine plus signs brighten in sequence across the section. Keep a quiet area under the copy.
  function layout() {
    width = section.clientWidth;
    height = section.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const unit = Math.max(13, Math.min(24, Math.round(width / 70)));
    const step = unit * .9;
    const box = section.getBoundingClientRect();
    const text = section.querySelector('.purpose').getBoundingClientRect();
    const stacks = width < 881;
    const zones = stacks ?
      [[.02,.02,.36,.15],[.98,.35,.28,.23],[.13,.61,.29,.13],[.99,.96,.57,.14]] :
      [[.035,.04,.23,.275],[.03,.95,.23,.31],[.46,.18,.165,.24],[.48,.81,.21,.26],[.98,.38,.18,.52],[.88,.99,.24,.15]];
    let seed = 432;
    const rand = () => ((seed = 16807 * seed % 2147483647) / 2147483647);
    cells = [];
    for(let x = -step/2; x < width; x += step) {
      for(let y = -step/2; y < height; y += step) {
        const dist = Math.min(...zones.map(([a,b,w,h]) => Math.hypot((x/width-a)/w,(y/height-b)/h)));
        if (dist >= 1.12 || rand() > .6 - .41*dist) continue;
        const edge = Math.max(text.left-box.left-x-step, x-text.right+box.left, text.top-box.top-y-step, y-text.bottom+box.top);
        const mask = .08 + .92*Math.min(1, Math.max(0,edge/60));
        const alpha = Math.pow(1-dist/1.12,1.3)*(.3+.7*rand())*mask;
        const small = rand() < .22;
        const phase = x/width*.84+y/height*.43+rand()*.10;
        const tint = rand()<.1 ? '#b69152' : '#159d7c';
        const length = Math.round(unit * (small ? .39 : .56)) * .85;
        const weight = small ? 1.1 : (stacks ? 1.35 : 1.6);
        const cx = Math.round(x+step/2), cy = Math.round(y+step/2);
        const arm = (length-weight)/2;
        if (Math.min(cx,cy,width-cx,height-cy) < length/2) continue;
        const plus = new Path2D();
        plus.moveTo(cx-arm,cy);
        plus.lineTo(cx+arm,cy);
        plus.moveTo(cx,cy-arm);
        plus.lineTo(cx,cy+arm);
        cells.push({plus,weight,alpha,phase,tint});
      }
    }
    draw();
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.lineCap = 'round';
    for (const c of cells) {
      const light = reduced.matches ? .24 : Math.pow((1+Math.cos(2*Math.PI*(time/7600-c.phase)))/2,8);
      ctx.globalAlpha = c.alpha*(.36+.60*light);
      ctx.strokeStyle = c.tint;
      ctx.lineWidth = c.weight;
      ctx.stroke(c.plus);
    }
  }
  function tick(now) {
    if (now-lastDraw > 45) {
      time += Math.min(90,now-lastDraw);
      lastDraw = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const live = !document.hidden && !reduced.matches;
    section.classList.toggle('scanning',live && figureVisible);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (live && inView) frame = requestAnimationFrame(tick);
    else draw();
  }
  layout();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (item.target === section) inView = item.isIntersecting;
        if (item.target === figure) figureVisible = item.isIntersecting;
      }
      sync();
    });
    observer.observe(section);
    observer.observe(figure);
  } else {inView = figureVisible = true; sync();}
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(layout);
    resize.observe(section);
    resize.observe(section.querySelector('.purpose'));
  } else window.addEventListener('resize',layout);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
})();
