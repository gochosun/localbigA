'use strict';

const contactEmail = '';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const header = $('#head');
const toggle = $('#toggle');
const links = all('#menu a');
const targets = links.map(a => $(a.hash));

function menu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) {
    $('#menu').scrollTop = 0;
    links[0].focus({preventScroll:true});
  }
  syncPlayback();
}

toggle.addEventListener('click', () => menu(!header.classList.contains('open')));
document.addEventListener('click', e => {
  if (!header.contains(e.target) || e.target.closest('a')) menu(false);
});
document.addEventListener('focusin', e => {
  if (!header.contains(e.target)) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});

function currentSection() {
  const last = targets[targets.length - 1];
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  // On tall screens the FAQ link can hit the end of the page well before the
  // section reaches the header. Opening answers then moves the page end down.
  if (atEnd || (location.hash === '#' + last.id && last.getBoundingClientRect().top <= innerHeight / 2)) return last;
  const line = header.offsetHeight + 64;
  return targets.filter(el => el.getBoundingClientRect().top <= line).pop();
}

function setHeader() {
  header.classList.toggle('solid', window.scrollY > 36);
  const current = currentSection();
  links.forEach((a, i) => {
    if (targets[i] === current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  syncPlayback();
}
window.addEventListener('scroll', setHeader, {passive:true});
window.addEventListener('resize', () => {
  if (innerWidth > 880) menu(false);
  setHeader();
});
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const home = $('#home');
const storyline = home.querySelector('.storyline');
const slideLinks = storyline.querySelectorAll('.btn');
const scenery = home.querySelector('.scenery');
const photos = scenery.querySelectorAll('img');
const charts = all('.chart');
const playback = $('#playback');
const fill = home.querySelector('.rail span');
const slideDuration = 5000;
// The photos already have a src. Wait for these same resources, including cached loads.
const photoReady = Array.from(photos, async photo => {
  if (!photo.complete) await new Promise(resolve => {
    photo.onload = photo.onerror = () => {
      photo.onload = photo.onerror = null;
      resolve();
    };
  });
  if (!photo.naturalWidth) return false;
  if (photo.decode) {
    try { await photo.decode(); }
    catch { return false; }
  }
  return true;
});
let slideIndex = 0;
let pendingSlide = null;
let paused = motion.matches;
let hoveringLink = false;
let start = null;
let elapsed = 0;
let lastFrame = 0;
let frame = null;

// One clock drives both the line and the slide. A hold preserves the remaining time.
function tick(now) {
  if (!pendingSlide && photos[slideIndex].naturalWidth) {
    elapsed = Math.min(slideDuration, elapsed + Math.max(0, now - lastFrame));
    fill.style.transform = 'scaleX(' + elapsed / slideDuration + ')';
    if (elapsed >= slideDuration) slide(1, true);
  }
  lastFrame = now;
  frame = requestAnimationFrame(tick);
}

function syncPlayback() {
  const running = !paused && !hoveringLink && !start && !document.hidden &&
    !header.classList.contains('open') && !storyline.contains(document.activeElement) &&
    home.getBoundingClientRect().bottom > Math.min(innerHeight, home.offsetHeight) / 2;
  if (running === (frame !== null)) return;
  storyline.setAttribute('aria-live', running ? 'off' : 'polite');
  if (running) {
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  } else {
    if (pendingSlide?.automatic) pendingSlide = null;
    cancelAnimationFrame(frame);
    frame = null;
  }
}

function labelPlayback() {
  const en = document.documentElement.lang === 'en';
  const label = paused ? (en ? 'Play slideshow' : '자동 전환 재생')
                       : (en ? 'Pause slideshow' : '자동 전환 일시 정지');
  playback.dataset.paused = String(paused);
  playback.setAttribute('aria-label', label);
  playback.title = label;
}

async function slide(delta, automatic = false) {
  const base = pendingSlide && !pendingSlide.automatic ? pendingSlide.index : slideIndex;
  const request = {index:(base + delta + photos.length) % photos.length, automatic};
  pendingSlide = request;
  // A newer gesture or a playback hold supersedes an outstanding automatic change.
  // Keep the old photo, graph and link together until the replacement can be painted.
  while (request.index !== slideIndex) {
    const ready = await photoReady[request.index];
    if (pendingSlide !== request) return;
    if (ready) break;
    request.index = (request.index + delta + photos.length) % photos.length;
  }
  pendingSlide = null;
  elapsed = 0;
  lastFrame = performance.now();
  fill.style.transform = 'scaleX(0)';
  if (request.index === slideIndex) return;
  // Enable fading only on navigation so the other photos never fade out on page load.
  scenery.classList.add('has-navigated');
  slideIndex = request.index;
  home.dataset.scene = String(slideIndex);
  slideLinks.forEach((link,i) => {
    link.hidden = i !== slideIndex;
    charts[i].hidden = i !== slideIndex;
    photos[i].classList.toggle('current',i === slideIndex);
  });
  $('.number').textContent = String(slideIndex + 1).padStart(2,'0');
}
playback.addEventListener('click', () => {
  paused = !paused;
  labelPlayback();
  syncPlayback();
});
// Keep the destination stable while the pointer is over the changing link.
slideLinks.forEach(link => {
  link.addEventListener('pointerenter', e => {
    if (e.pointerType !== 'mouse') return;
    hoveringLink = true;
    syncPlayback();
  });
  link.addEventListener('pointerleave', () => {
    hoveringLink = false;
    syncPlayback();
  });
});
storyline.addEventListener('focusout', () => queueMicrotask(syncPlayback));
document.addEventListener('visibilitychange', syncPlayback);
motion.addEventListener('change', () => {
  paused = motion.matches;
  labelPlayback();
  syncPlayback();
});
labelPlayback();
playback.hidden = false;
setHeader();
photoReady[0].then(ready => {
  if (!ready && slideIndex === 0 && !pendingSlide) slide(1);
});
$('#prev').addEventListener('click', () => slide(-1));
$('#next').addEventListener('click', () => slide(1));
home.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const dir = e.key === 'ArrowRight' ? 1 : -1;
  slide(dir);
  $(dir > 0 ? '#next' : '#prev').focus({preventScroll:true});
});
home.addEventListener('touchstart',e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
  syncPlayback();
}, {passive:true});
home.addEventListener('touchcancel', () => { start = null; syncPlayback(); });
home.addEventListener('touchend',e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(55,Math.abs(dy)*1.6)) slide(dx < 0 ? 1 : -1);
  start = null;
  syncPlayback();
},{passive:true});

const labels = all('[data-label]').map(el => [el, el.getAttribute('aria-label')]);
const texts = all('[data-en]').map(el => [el, Array.from(el.childNodes)]);
const koreanTitle = document.title;
const description = document.querySelector('meta[name="description"]');
const koreanDescription = description.content;
function readingAnchor() {
  const top = header.offsetHeight;
  const section = currentSection() || home;
  // Anchor the particular answer, tile or demo already being read on long sections.
  const parts = section.querySelectorAll('details, article, .journey, .banner, .features, .visual');
  return Array.from(parts).find(el => {
    const box = el.getBoundingClientRect();
    return box.top <= top && box.bottom > top;
  }) || section;
}
$('#lang').addEventListener('click', () => {
  settleFaq();
  const anchor = readingAnchor();
  const offset = anchor.getBoundingClientRect().top;
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const en = document.documentElement.lang === 'ko';
  document.documentElement.lang = en ? 'en' : 'ko';
  document.title = en ? 'MINTH — A new way to use hotel memberships' : koreanTitle;
  description.content = en ? description.dataset.descriptionEn : koreanDescription;
  for (const [el, original] of texts) {
    if (en) el.textContent = el.dataset.en;
    else el.replaceChildren(...original);
  }
  for (const [el, original] of labels) el.setAttribute('aria-label', en ? el.dataset.label : original);
  labelPlayback();
  document.dispatchEvent(new Event('minth:languagechange'));
  const top = atEnd ? document.documentElement.scrollHeight :
    window.scrollY + anchor.getBoundingClientRect().top - offset;
  window.scrollTo({top, behavior:'instant'});
  setHeader();
});

if (/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(contactEmail)) {
  $('#contact').href = 'mailto:' + contactEmail;
  $('#contact').hidden = false;
}

const questions = all('#faq-list details');
const faqToggle = $('#faq-toggle');
const faqMotion = new Map();
const isExpanded = item => item.open && !item.classList.contains('closing');

function updateFaqToggle() {
  faqToggle.setAttribute('aria-expanded', String(questions.every(isExpanded)));
}

function finishFaq(item) {
  item.open = isExpanded(item);
  item.classList.remove('closing', 'moving');
  faqMotion.get(item).forEach(animation => animation.cancel());
  faqMotion.delete(item);
}

function showAnswer(item, open, duration) {
  if (open === isExpanded(item)) return;
  if (motion.matches || !item.animate) {
    item.open = open;
    return;
  }
  item.classList.toggle('closing', !open);
  if (faqMotion.has(item)) {
    faqMotion.get(item).forEach(animation => animation.reverse());
    return;
  }

  // Move the whole row boundary while the uncut text glides into view.
  item.open = true;
  item.classList.add('moving');
  const answer = item.querySelector('p');
  const full = item.getBoundingClientRect().height;
  const folded = full - answer.getBoundingClientRect().height;
  const timing = {duration, easing:'cubic-bezier(.37,0,.31,1)', fill:'both'};
  const heights = [{height:folded+'px'}, {height:full+'px'}];
  const text = [{opacity:0, transform:'translateY(-12px)'}, {opacity:1, transform:'none'}];
  const row = item.animate(open ? heights : heights.reverse(), timing);
  const copy = answer.animate(open ? text : text.reverse(), timing);
  faqMotion.set(item, [row, copy]);
  row.onfinish = () => {
    if (faqMotion.get(item)?.[0] === row) finishFaq(item);
  };
}

for (const item of questions) {
  item.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    showAnswer(item, !isExpanded(item), 760);
    updateFaqToggle();
  });
  item.addEventListener('toggle', updateFaqToggle);
}
faqToggle.addEventListener('click', () => {
  const open = !questions.every(isExpanded);
  questions.forEach(item => showAnswer(item, open, 900));
  updateFaqToggle();
});
function settleFaq() {
  for (const item of faqMotion.keys()) finishFaq(item);
}
motion.addEventListener('change', settleFaq);
updateFaqToggle();
faqToggle.hidden = false;

const panels = all('.purpose,.visual,#platform .label,#platform h2,#platform .desc,.journey,.member-art,.features h2,.features .desc,.points article,#hotels h2,.banner,.operations article,.faqs>div');
const backgrounds = all('#about,#platform,.member-art');
function reveal(el) {
  if (panels.includes(el)) {
    el.classList.remove('waiting');
    el.classList.add('seen');
  }
  if (backgrounds.includes(el)) el.classList.add('shade-on');
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, {rootMargin:'0px 0px -3% 0px',threshold:0});
  const observe = () => {
    observer.disconnect();
    const nodes = new Set([...panels,...backgrounds]);
    for (const el of nodes) {
      if (motion.matches || el.getBoundingClientRect().bottom < 0) {
        el.classList.remove('waiting','seen','shade-on');
        continue;
      }
      if (panels.includes(el) && el.getBoundingClientRect().top > innerHeight * .96) el.classList.add('waiting');
      observer.observe(el);
    }
  };
  observe();
  motion.addEventListener('change', observe);
  document.addEventListener('focusin', e => {
    const pane = e.target.closest('.waiting');
    if (pane) {reveal(pane);observer.unobserve(pane);}
  });
}


;(() => {
  for (const trigger of document.querySelectorAll('.policies button[aria-controls]')) {
    const sheet = document.getElementById(trigger.getAttribute('aria-controls'));
    const body = sheet.querySelector('.policy-body');
    const head = sheet.querySelector('.policy-head');
    let startY = null;
    function dismiss() {
      if (!sheet.open || sheet.classList.contains('leaving')) return;
      sheet.classList.add('leaving');
      const finish = () => {
        sheet.close();
        sheet.classList.remove('leaving');
        document.documentElement.classList.remove('policy-open');
        trigger.focus({preventScroll:true});
      };
      const slide = sheet.getAnimations().find(a => a.animationName === 'policy-out');
      if (slide) slide.finished.then(finish, finish);
      else finish();
    }
    trigger.addEventListener('click', () => {
      document.documentElement.classList.add('policy-open');
      sheet.showModal();
      body.scrollTop = 0;
    });
    sheet.querySelector('.policy-dismiss').addEventListener('click', dismiss);
    sheet.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    sheet.addEventListener('click', e => {
      if (e.target !== sheet) return;
      const box = sheet.getBoundingClientRect();
      if (e.clientY < box.top || e.clientX < box.left || e.clientX > box.right) dismiss();
    });
    head.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !e.isPrimary || e.target.closest('button')) return;
      startY = e.clientY;
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener('pointerup', e => {
      if (!e.isPrimary) return;
      if (startY !== null && e.clientY - startY > 60) dismiss();
      startY = null;
    });
    head.addEventListener('pointercancel', () => { startY = null; });
  }
})();

// Reserve space for text reflow independently of the decorative animations.
if ('ResizeObserver' in window) {
  const chart = $('.glance');
  const art = $('.demo-art');
  const phone = $('.demo-phone');
  const guest = $('.demo-guest');
  const desk = $('.demo-desk');
  const fit = new ResizeObserver(() => {
    const chartHeight = chart.offsetHeight;
    const guestEnd = phone.offsetTop + phone.clientTop + guest.offsetTop + guest.offsetHeight;
    const deskEnd = desk.offsetTop + desk.offsetHeight;
    $('.cover').style.setProperty('--chart-h', chartHeight + 'px');
    art.style.minHeight = (Math.max(guestEnd, deskEnd) + 3) + 'px';
  });
  [chart,guest,desk,phone,$('.demo-phone .demo-device-name')].forEach(el => fit.observe(el));
}
