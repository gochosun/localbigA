(() => {
  const player = document.querySelector('.journey');
  const find = selector => player.querySelector(selector);
  const chapterIcons = ['qr','coupon','renew'];
  const chapters = [...player.querySelectorAll('.demo-tracks button')];
  const play = find('#demo-play');
  const heading = find('.demo-story h3');
  const tracks = find('.demo-tracks');
  const header = document.querySelector('#head');
  const story = find('.demo-story');
  const slide = find('.demo-scene');
  const guest = find('.demo-guest');
  const hotel = find('.demo-team');
  const packets = find('.demo-packets');
  const limited = matchMedia('(prefers-reduced-motion: reduce)');
  const isEnglish = () => document.documentElement.lang === 'en';
  const t = (ko,en) => isEnglish() ? en : ko;
  const icon = id => `<svg class="ico"><use href="#${id}"/></svg>`;

  // Illustrations only. No camera, membership data or scannable payload.
  const card = '<div class="pass midnight"><span>DINING</span><span lang="en">Privilege Membership</span></div>';
  const qr = `<svg class="demo-qr" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3">
    <path d="M5 5h12v12H5zM31 5h12v12H31zM5 31h12v12H5z"/>
    <path d="M22 4v6h4v6m-4 4v7h5v5h5v-9h-5m8-2h8v7m-39-6h7v4h5v-4h2m4 9v6h5v6m5-1v-5h5v-5h6m-1 6v6h-5"/>
    <path stroke-width="4" d="M9 11h4m22 0h4M9 37h4"/>
  </svg>`;
  const viewfinder = `<div class="demo-scan demo-standby">
    <svg class="ico" viewBox="0 0 24 24"><path d="M3.5 6.5H7L9 4h6l2 2.5h3.5a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>
  </div>`;
  const scan = () => `<div class="demo-scan">${qr}<i></i></div>`;
  const dining = `<svg class="ico" viewBox="0 0 40 32">
    <path d="M5 22a15 15 0 0 1 30 0M2 22h36l-4 5H6zM18 3h4m-2 0v4M10 18q1.1-4 5.5-6"/>
  </svg>`;
  const calendar = `<svg class="ico" viewBox="0 0 24 24">
    <rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>
  </svg>`;
  const voucher = () => `<div class="demo-dining">
    <div>${dining}<b>${t('다이닝 바우처','Dining voucher')}</b></div>
    ${ends()}
  </div>`;
  const ok = () => `<div class="demo-stamp">${icon('check')}</div>`;
  const chip = (label, glyph='check') => `<small class="demo-chip">${icon(glyph)}${label}</small>`;
  const row = (key,value) => `<div class="demo-row"><span>${key}</span><b>${value}</b></div>`;
  const list = (...rows) => `<div class="demo-list">${rows.join('')}</div>`;
  const panel = (title,content) => `<h4>${title}</h4>${content}`;
  const plan = () => row(t('멤버십','Plan'),'DINING');
  const outlet = () => row(t('이용 업장','Outlet'),t('레스토랑','Restaurant'));
  const ends = () => row(t('유효기간','Valid until'),'2027.04.30');
  const extendedDates = () => row(t('기존 기한','Original'),'2027.04.30') +
    row(t('연장 기한','Extended'),'2027.06.30');
  const retention = () => t('리텐션 전용 바우처','Renewal-only voucher');
  const unused = () => t('기존 미사용 바우처','Unused vouchers');
  const benefits = (issued=false) =>
    row(retention(),issued ? chip(t('1장 지급 완료','1 issued')) : t('1장 추가 지급','1 extra')) +
    row(unused(),issued ? chip(t('2개월 연장 완료','+2 months')) : t('2개월 연장','+2 months'));
  const invite = () => `<div class="demo-invite">
    <div class="demo-gift">${icon('gift')}${icon('offer')}${icon('offer')}</div>
    <b>${t('갱신 혜택 2가지','2 renewal benefits')}</b>
    ${row(t('멤버십 만료일','Expires'),'2027.04.30')}
  </div>`;
  const offer = issued => `<div class="demo-receipt">
    <div class="demo-award">${icon('coupon')}<div>
      <span>${t('리텐션 바우처','Renewal voucher')}</span>
      <b>${issued ? t('1장 지급 완료','1 issued') : t('1장 추가 지급','1 extra voucher')}</b>
    </div></div>
    <div class="demo-award">${calendar}<div>
      <span>${t('미사용 바우처','Unused vouchers')}</span>
      <b>${issued ? t('2개월 연장 완료','+2 months') : t('2개월 연장','2 extra months')}</b>
    </div></div>
    ${issued ? extendedDates() : ''}
  </div>`;
  const joined = () => chip(t('가입 완료','Joined'));
  const redeemed = () => chip(t('사용 완료','Redeemed'));

  // Each frame keeps the guest and hotel in the same moment.
  const scenes = [
    {
      ko:['안내 데스크에서','멤버십을 선택해요','원하는 멤버십을 직원에게 알려 주세요. 직원이 해당 멤버십의 가입용 QR\u00a0코드를 보여 드려요.'],
      en:['Choose a membership','at the front desk','Tell the staff which membership you’d like, and they’ll show you a QR\u00a0code to sign up.'],
      guest:()=>panel(t('스캔 대기 중','Ready to scan'),viewfinder),
      desk:()=>panel(t('QR 발행','Issue QR code'),`<div class="demo-issue"><div>${qr}</div><div><b>DINING</b><span>${t('멤버십 가입 QR','Sign-up QR code')}</span></div></div>`),
      direction:'left'
    },{
      ko:['QR 코드를 스캔해','가입을 시작해요','MINTH\u00a0앱으로 QR\u00a0코드를 스캔한 뒤, 멤버십 혜택과 이용 조건을 확인하고 가입을 진행하세요.'],
      en:['Scan the QR code','to get started','Scan the code with the MINTH\u00a0app. Review the membership benefits and terms before you join.'],
      guest:()=>panel(t('가입 QR 스캔','Scan to join'),scan()),
      desk:()=>panel(t('가입 상품 확인','Selected plan'),list(plan(),row(t('가입 경로','Channel'),t('안내 데스크 QR','Front desk QR code')),row(t('진행 상태','Status'),chip(t('가입 진행 중','In progress'),'user')))),
      direction:'left'
    },{
      ko:['가입을 마치면','멤버십 카드가 발급돼요','멤버십 카드와 혜택이 MINTH\u00a0월렛에 담겨요. 호텔에서는 가입 상품과 가입 장소를 확인할 수 있어요.'],
      en:['Your membership card','is ready','Once you join, your card and benefits appear in your MINTH\u00a0wallet. Hotel staff can see which plan you chose and where you signed up.'],
      guest:()=>panel(t('MINTH 월렛','MINTH wallet'),card+'<div class="demo-issued">'+icon('check')+t('카드 발급 완료','Card issued')+'</div>'),
      desk:()=>panel(t('멤버십 가입 내역','New membership'),list(plan(),row(t('가입 장소','Location'),t('안내 데스크','Front desk')),row(t('가입 상태','Status'),joined()))),
      direction:'done'
    },{
      ko:['사용할 다이닝','바우처를 선택해요','MINTH\u00a0앱에서 다이닝 바우처를 선택하고, 이용 가능한 레스토랑과 유효기간을 확인하세요.'],
      en:['Choose a','dining voucher','Select a dining voucher in the MINTH\u00a0app to see which restaurants accept it and when it expires.'],
      guest:()=>panel(t('나의 바우처','My vouchers'),voucher()),
      desk:()=>panel(t('고객 QR 스캔','Scan guest QR code'),`<div class="demo-ready">${icon('qr')}<span>${t('스캔 대기 중','Ready to scan')}</span></div>`),
      direction:'right'
    },{
      ko:['바우처 QR 코드를','직원에게 보여 주세요','직원이 QR\u00a0코드를 스캔하면 호텔 운영 시스템에서 선택한 바우처의 사용 가능 여부를 확인할 수 있어요.'],
      en:['Show your','voucher QR code','Hotel staff scan the QR\u00a0code from your app to verify that your voucher can be used at the restaurant.'],
      guest:()=>panel(t('혜택 사용 QR','Voucher QR'),scan()),
      desk:()=>panel(t('사용할 혜택 확인','Benefit check'),list(row(t('혜택','Benefit'),t('다이닝 바우처','Dining voucher')),outlet(),row(t('확인 결과','Result'),chip(t('사용 가능','Eligible'))))),
      direction:'right'
    },{
      ko:['바우처 사용 내역이','자동으로 기록돼요','사용한 바우처는 앱의 ‘이용 내역’에 남아요. 호텔에서는 업장별로 혜택 이용 실적을 확인할 수 있어요.'],
      en:['Your voucher use is','automatically recorded','Redeemed vouchers appear under Activity in the app. Hotels can track benefit usage by outlet.'],
      guest:()=>panel(t('이용 내역','Activity'),ok()+'<b>'+t('다이닝 바우처','Dining voucher')+'</b>'+redeemed()),
      desk:()=>panel(t('바우처 사용 내역','Voucher activity'),list(row(t('혜택','Benefit'),t('다이닝 바우처','Dining voucher')),outlet(),row(t('처리 결과','Result'),redeemed()))),
      direction:'done'
    },{
      ko:['멤버십 만료 전,','갱신 혜택을 확인해요','이 호텔에서는 멤버십을 갱신하면 리텐션 전용 바우처를 추가로 받고, 미사용 바우처의 기한도 연장할 수 있어요.'],
      en:['Discover your','renewal benefits','Renew your membership at this hotel to receive an extra voucher and more time to use your remaining vouchers.'],
      guest:()=>panel('DINING',invite()),
      desk:()=>panel(t('갱신 혜택 설정','Renewal settings'),list(plan(),benefits())),
      direction:'left'
    },{
      ko:['갱신 혜택을 받을 수 있는','기간을 확인해요','3월\u00a030일부터 5월\u00a030일까지 다이닝 멤버십을 갱신하면 두 가지 혜택을 모두 받을 수 있어요.'],
      en:['Check your','renewal window','Renew your dining membership between March\u00a030 and May\u00a030 to receive both renewal benefits.'],
      guest:()=>panel(t('갱신 신청 기간','Renewal window'),`<b class="demo-dates">${t('3월 30일 – 5월 30일','Mar 30 – May 30')}</b>`+offer(false)),
      desk:()=>panel(t('다이닝 갱신 조건','Dining renewal terms'),list(row(t('신청 기간','Offer window'),t('3월 30일 – 5월 30일','Mar 30 – May 30')),benefits())),
      direction:'left'
    },{
      ko:['바우처 한 장 더,','사용 기한은 두 달 더','리텐션 전용 바우처 1장이 추가로 발급되고, 미사용 바우처의 기한이 4월\u00a030일에서 6월\u00a030일로 연장됐어요.'],
      en:['One more voucher,','two more months','You’ve received an extra renewal voucher. Your unused vouchers now expire on June\u00a030 instead of April\u00a030.'],
      guest:()=>panel(`<span class="demo-renewed">${icon('check')}${t('갱신 완료','Renewed')}</span>`,offer(true)),
      desk:()=>panel(t('멤버십 갱신 내역','Renewal history'),list(plan(),benefits(true))),
      direction:'done'
    }
  ];

  const interval = 6000;
  const perChapter = scenes.length / chapters.length;
  const segments = chapters.flatMap(el => {
    const rail = el.querySelector('i');
    return Array.from({length:perChapter}, () => rail.appendChild(document.createElement('b')));
  });
  const renewalStart = 2 * perChapter;
  let current = location.hash === '#renewal' ? renewalStart : 0;
  let reduced = limited.matches;
  let elapsed = 0, paused = reduced, ended = false;
  let manualPlay = false;
  let visible = false, request = null, last = 0;
  function progress() {
    // Follow the player clock so a pause, seek or hidden tab also stops the signal.
    if (!reduced) {
      const cycle = (elapsed * 2 / interval) % 1;
      const t = Math.min(1, Math.max(0, (cycle - .08) / .80));
      const travel = .5 - .5 * Math.cos(Math.PI * t);
      const done = scenes[current].direction === 'done';
      packets.style.setProperty('--travel', done ? .5 + travel / 2 : travel);
      packets.style.setProperty('--power', Math.min(1, t * 8, (1 - t) * 8));
    }
    segments[current].style.setProperty('--progress', elapsed / interval);
  }
  function render() {
    const item = scenes[current], part = Math.floor(current / perChapter);
    const [line1,line2,note] = isEnglish() ? item.en : item.ko;
    chapters.forEach((el,i) => {
      el.classList.toggle('past',i < part);
      el.querySelector('use').setAttribute('href','#'+(i < part ? 'check' : chapterIcons[i]));
      if (i === part) el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
    });
    segments.forEach((segment,i) => {
      segment.classList.toggle('past',i < current);
      segment.classList.toggle('now',i === current);
    });
    find('.demo-chapter use').setAttribute('href','#'+chapterIcons[part]);
    find('.demo-chapter span').textContent = chapters[part].textContent;
    find('.demo-count b').textContent = String(current+1).padStart(2,'0');
    heading.replaceChildren(line1,document.createElement('br'),line2);
    find('.demo-note').textContent = note;
    guest.innerHTML = item.guest();
    hotel.innerHTML = item.desk();
    slide.dataset.direction = item.direction;
    slide.dataset.chapter = part;
    slide.dataset.step = current+1;
    // Keep focus in the transport when a boundary button becomes unavailable.
    if ((current === 0 && document.activeElement === find('#demo-prev')) ||
        (current === scenes.length - 1 && document.activeElement === find('#demo-next'))) {
      play.focus({preventScroll:true});
    }
    find('#demo-prev').disabled = current===0;
    find('#demo-next').disabled = current===scenes.length-1;
    if (!reduced) [story,guest,hotel].forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      el.animate([{transform:'translateY(7px)',opacity:.25},{transform:'none',opacity:1}],
        {duration:410,delay:i*45,easing:'cubic-bezier(.18,.72,.21,1)',fill:'backwards'});
    });
    progress();
  }
  function sync() {
    const waiting = paused || !visible;
    const running = !waiting && !ended && !document.hidden && !header.classList.contains('open');
    const label = ended ? t('처음부터 다시 보기','Replay from start') :
                  waiting ? t('재생','Play') : t('일시 정지','Pause');
    play.setAttribute('aria-label',label);
    play.title = label;
    play.dataset.mode = ended ? 'replay' : waiting ? 'play' : 'pause';
    story.setAttribute('aria-live',running ? 'off':'polite');
    player.classList.toggle('demo-running',running);
    if (running === (request !== null)) return;
    if (running) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(request);
      request = null;
    }
  }
  function tick(now) {
    elapsed += Math.max(0,Math.min(now-last,250));
    last = now;
    if (elapsed >= interval) {
      if (current === scenes.length-1) {
        elapsed = interval;
        ended = true;
        progress();
        sync();
        return;
      }
      current++;
      elapsed = 0;
      render();
    } else progress();
    request = requestAnimationFrame(tick);
  }
  function seek(index) {
    if (index<0 || index>=scenes.length) return;
    current = index;
    ended = false;
    elapsed = 0;
    last = performance.now();
    sync();
    render();
  }
  play.addEventListener('click',()=>{
    manualPlay = ended || paused || !visible;
    paused = !manualPlay;
    onView();
    if (ended) seek(0);
    else sync();
  });
  find('#demo-prev').addEventListener('click',()=>seek(current-1));
  find('#demo-next').addEventListener('click',()=>seek(current+1));
  chapters.forEach((el,i)=>el.addEventListener('click',()=>seek(i*perChapter)));
  player.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.preventDefault();
      paused=true;
      sync();
      seek(current + (e.key==='ArrowLeft'?-1:1));
    }
  });
  let finger = null;
  slide.addEventListener('touchstart',e=>{finger=e.touches.length===1 ? e.touches[0]:null;},{passive:true});
  slide.addEventListener('touchcancel',()=>{finger=null;},{passive:true});
  slide.addEventListener('touchend',e=>{
    if (!finger) return;
    const dx=e.changedTouches[0].clientX-finger.clientX, dy=e.changedTouches[0].clientY-finger.clientY;
    finger=null;
    if (Math.abs(dx)>Math.max(48,Math.abs(dy)*1.65)) seek(current+(dx<0?1:-1));
  },{passive:true});

  document.querySelector('[data-explore]').addEventListener('click',()=>seek(0));
  document.querySelector('.story .btn').addEventListener('click',()=>seek(0));
  window.addEventListener('hashchange',()=>{if (location.hash==='#renewal') seek(renewalStart);});
  document.addEventListener('minth:languagechange',()=>{render();sync();});
  document.querySelector('#lang').addEventListener('click',onView);
  limited.addEventListener('change',({matches})=>{
    reduced = matches;
    if (reduced) { paused = true; manualPlay = false; }
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(header,{attributes:true,attributeFilter:['class']});
  function onView() {
    const viewport = window.visualViewport;
    const top = Math.max(header.getBoundingClientRect().bottom, viewport?.offsetTop || 0);
    const bottom = viewport ? viewport.offsetTop + viewport.height : innerHeight;
    const box = player.getBoundingClientRect();
    const controlsBottom = Math.max(play.getBoundingClientRect().bottom, tracks.getBoundingClientRect().bottom);
    // Never start unattended with the story or transport off screen. Short landscape
    // windows can still play explicitly while the user looks around the demo.
    if (box.bottom <= top || box.top >= bottom) manualPlay = false;
    const next = manualPlay || (heading.getBoundingClientRect().top >= top && controlsBottom <= bottom);
    if (next !== visible) {visible=next;sync();}
  }
  render();
  sync();
  onView();
  window.addEventListener('scroll',onView,{passive:true});
  window.addEventListener('resize',onView);
  window.visualViewport?.addEventListener('resize',onView);
  window.visualViewport?.addEventListener('scroll',onView);
  player.addEventListener('animationend',onView);
  if ('ResizeObserver' in window) new ResizeObserver(onView).observe(player);
})();
