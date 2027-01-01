(() => {
  const player = document.querySelector('.journey');
  const find = selector => player.querySelector(selector);
  const chapters = [...player.querySelectorAll('.demo-tracks button')];
  const play = find('#demo-play');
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
  const card = '<div class="pass midnight"><span>DINING</span><span>Privilege Membership</span></div>';
  const qr = `<svg class="demo-qr" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3">
    <path d="M5 5h12v12H5zM31 5h12v12H31zM5 31h12v12H5z"/>
    <path d="M22 4v6h4v6m-4 4v7h5v5h5v-9h-5m8-2h8v7m-39-6h7v4h5v-4h2m4 9v6h5v6m5-1v-5h5v-5h6m-1 6v6h-5"/>
    <path stroke-width="4" d="M9 11h4m22 0h4M9 37h4"/>
  </svg>`;
  const viewfinder = `<div class="demo-scan demo-standby">
    <svg class="ico" viewBox="0 0 24 24"><path d="M3.5 6.5H7L9 4h6l2 2.5h3.5a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>
  </div>`;
  const scan = () => `<div class="demo-scan">${qr}<i></i></div>`;
  const voucher = () => `<div class="demo-ticket">${icon('coupon')}<small>DINING</small><b>${t('다이닝 바우처','Dining voucher')}</b></div>`;
  const ok = () => `<div class="demo-stamp">${icon('check')}</div>`;
  const chip = (label, glyph='check') => `<small class="demo-chip">${icon(glyph)}${label}</small>`;
  const row = (key,value) => `<div class="demo-row"><span>${key}</span><b>${value}</b></div>`;
  const list = (...rows) => `<div class="demo-list">${rows.join('')}</div>`;
  const panel = (title,content) => `<h4>${title}</h4>${content}`;
  const plan = () => row(t('멤버십','Plan'),'DINING');
  const outlet = () => row(t('이용 업장','Outlet'),t('레스토랑','Restaurant'));
  const ends = () => row(t('유효기간','Valid until'),'2027.04.30');
  const extra = () => row(t('기한 연장','Extended to'),'2027.06.30');
  const retention = () => t('리텐션 전용 바우처','Renewal voucher');
  const unused = () => t('기존 미사용 바우처','Unused vouchers');
  const benefits = (issued=false) =>
    row(retention(),issued ? chip(t('1장 지급 완료','1 issued')) : t('1장 추가 지급','1 extra')) +
    row(unused(),issued ? chip(t('2개월 연장 완료','+2 months')) : t('2개월 연장','+2 months'));
  const bonusTicket = issued => `<div class="demo-ticket demo-bonus">${icon('coupon')}<div>
    <span>${retention()}</span><b>${issued ? t('1장 지급 완료','1 issued') : t('1장 추가 지급','1 extra voucher')}</b>
  </div></div>`;
  const offer = issued => bonusTicket(issued) + `<div class="demo-extension">
    ${issued ? `<b>${unused()}</b>${ends()}${extra()}` : `${icon('renew')}<div><span>${unused()}</span><b>${t('2개월 연장','2 extra months')}</b></div>`}
  </div>`;
  const membership = () => panel(t('나의 멤버십','My membership'),card);
  const joined = () => chip(t('가입 완료','Joined'));
  const redeemed = () => chip(t('사용 완료','Redeemed'));

  // Each frame keeps the guest and hotel in the same moment.
  const scenes = [
    {
      ko:['프런트에서','가입 QR을 확인해요','다이닝 멤버십을 고르면 직원이 가입 QR을 보여줘요. 앱에서 QR 스캐너를 열어주세요.'],
      en:['Get the QR code','at the front desk','Choose the dining plan. When the hotel shows you the sign-up QR code, open the scanner in your app.'],
      guest:()=>panel(t('스캔 대기 중','Ready to scan'),viewfinder),
      desk:()=>panel(t('현장 가입 안내','Join at the desk'),`<div class="demo-issue"><div>${qr}</div><div><b>DINING</b><span>${t('멤버십 가입 QR','Sign-up QR code')}</span></div></div>`),
      direction:'left'
    },{
      ko:['가입 QR을 스캔하면','상품이 바로 열려요','호텔에서 보여준 QR을 스마트폰으로 스캔해요. 앱에서 혜택과 이용 조건을 확인한 뒤 가입해요.'],
      en:['Scan to open','the right plan','Scan the hotel’s QR code with your phone. Review the benefits and terms in the app before joining.'],
      guest:()=>panel(t('가입 QR 스캔','Scan to join'),scan()),
      desk:()=>panel(t('가입 상품 확인','Selected plan'),list(plan(),row(t('가입 경로','Channel'),t('프런트 QR','Front desk QR')),row(t('진행 상태','Status'),chip(t('가입 진행 중','In progress'),'user')))),
      direction:'left'
    },{
      ko:['가입을 마치면','카드가 발급돼요','멤버십 카드와 혜택이 앱 지갑에 담겨요. 호텔은 가입한 상품과 가입 장소를 확인할 수 있어요.'],
      en:['Your card arrives','after you join','Once you finish signing up, your card and benefits appear in your app. The hotel sees which plan you joined and where.'],
      guest:()=>membership()+joined(),
      desk:()=>panel(t('멤버십 가입 내역','New membership'),list(plan(),row(t('가입 장소','Location'),t('프런트','Front desk')),row(t('가입 상태','Status'),joined()))),
      direction:'done'
    },{
      ko:['레스토랑에서 쓸','바우처를 골라요','오늘 쓸 수 있는 바우처인지 앱에서 사용처와 유효기간을 살펴봐요. 직원은 QR 스캔을 준비합니다.'],
      en:['Pick a dining','voucher','Check the restaurant and expiry date in the app. The restaurant team opens the scanner.'],
      guest:()=>panel(t('나의 바우처','My vouchers'),voucher()+ends()),
      desk:()=>panel(t('고객 QR 스캔','Scan a guest code'),`<div class="demo-ready">${icon('qr')}<span>${t('스캔 대기 중','Ready to scan')}</span></div>`),
      direction:'right'
    },{
      ko:['앱에서 발급한 QR을','직원에게 보여주세요','직원이 고객의 QR을 스캔하면 선택한 다이닝 바우처가 표시돼요. 사용할 수 있는 혜택인지 함께 확인해요.'],
      en:['Show the QR code','to the team','Staff scan the code, see the dining voucher you selected and check that it’s valid.'],
      guest:()=>panel(t('혜택 사용 QR','Voucher QR'),scan()),
      desk:()=>panel(t('사용할 혜택 확인','Benefit check'),list(row(t('혜택','Benefit'),t('다이닝 바우처','Dining voucher')),outlet(),row(t('확인 결과','Result'),chip(t('사용 가능','Eligible'))))),
      direction:'right'
    },{
      ko:['사용한 혜택이','이용내역에 남아요','고객은 앱에서 이용내역을 다시 볼 수 있어요. 호텔은 업장별로 어떤 혜택이 쓰였는지 확인합니다.'],
      en:['Your visit appears','in your history','Look up your voucher in the app anytime. The hotel can review redemptions by outlet and benefit.'],
      guest:()=>panel(t('이용내역','Activity'),ok()+'<b>'+t('다이닝 바우처','Dining voucher')+'</b>'+redeemed()),
      desk:()=>panel(t('바우처 사용 내역','Voucher activity'),list(row(t('혜택','Benefit'),t('다이닝 바우처','Dining voucher')),outlet(),row(t('처리 결과','Result'),redeemed()))),
      direction:'done'
    },{
      ko:['만료일이 다가오면','갱신 혜택을 살펴봐요','이 호텔은 갱신 고객에게 리텐션 전용 바우처를 추가로 드리고, 기존 미사용 바우처의 기한도 연장해 드려요.'],
      en:['See your offer','before expiry','This hotel offers a bonus voucher on renewal and more time to use your existing unused vouchers.'],
      guest:()=>membership()+chip(t('갱신 혜택 2가지','2 renewal benefits'),'gift'),
      desk:()=>panel(t('갱신 혜택 설정','Renewal settings'),list(plan(),benefits())),
      direction:'left'
    },{
      ko:['갱신할 상품과','신청 기간을 확인해요','3월 30일부터 5월 30일까지 다이닝 멤버십을 갱신하면 바우처 1장과 2개월 연장 혜택을 함께 받아요.'],
      en:['Check your plan','and renewal dates','Renew the dining plan from March 30 to May 30 for a bonus voucher and two extra months on unused vouchers.'],
      guest:()=>panel(t('갱신 혜택','Renewal offer'),offer(false)),
      desk:()=>panel(t('다이닝 갱신 조건','Dining renewal terms'),list(row(t('신청 기간','Offer window'),t('3월 30일 – 5월 30일','Mar 30 – May 30')),benefits())),
      direction:'left'
    },{
      ko:['바우처 한 장 더,','사용 기한은 두 달 더','리텐션 전용 바우처 1장이 추가됐어요. 기존 미사용 바우처의 기한은 4월 30일에서 6월 30일로 연장됐어요.'],
      en:['One more voucher,','two more months','Your renewal voucher is in your wallet. Unused vouchers originally valid until April 30 now expire on June 30.'],
      guest:()=>panel(t('갱신 완료','Renewal complete'),offer(true)),
      desk:()=>panel(t('멤버십 갱신 내역','Renewal history'),list(plan(),benefits(true))),
      direction:'done'
    }
  ];

  const interval = 6000;
  const perChapter = scenes.length / chapters.length;
  const renewalStart = 2 * perChapter;
  let current = location.hash === '#renewal' ? renewalStart : 0;
  let reduced = limited.matches;
  let elapsed = 0, paused = reduced, ended = false;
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
    const pos = (current + elapsed / interval) / perChapter;
    chapters.forEach((el,i) => {
      const n = Math.max(0,Math.min(1,pos-i));
      el.lastElementChild.style.setProperty('--progress',n);
    });
  }
  function render() {
    const item = scenes[current], part = Math.floor(current / perChapter);
    const [line1,line2,note] = isEnglish() ? item.en : item.ko;
    chapters.forEach((el,i) => {
      if (i === part) el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
    });
    find('.demo-chapter use').setAttribute('href','#'+['qr','coupon','renew'][part]);
    find('.demo-chapter span').textContent = chapters[part].textContent;
    find('.demo-count b').textContent = String(current+1).padStart(2,'0');
    find('.demo-story h3').replaceChildren(line1,document.createElement('br'),line2);
    find('.demo-note').textContent = note;
    guest.innerHTML = item.guest();
    hotel.innerHTML = item.desk();
    slide.dataset.direction = item.direction;
    slide.dataset.chapter = part;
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
    const running = !paused && !ended && !document.hidden && visible && !document.querySelector('#head.open');
    const label = ended ? t('처음부터 다시 보기','Replay from start') :
                  paused ? t('재생','Play') : t('일시 정지','Pause');
    play.setAttribute('aria-label',label);
    play.title = label;
    play.dataset.mode = ended ? 'replay' : paused ? 'play' : 'pause';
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
    if (ended) { paused = false; seek(0); }
    else { paused = !paused; sync(); }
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
  document.querySelector('#lang').addEventListener('click',()=>{render();sync();});
  limited.addEventListener('change',({matches})=>{
    reduced = matches;
    if (reduced) paused = true;
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.querySelector('#head'),{attributes:true,attributeFilter:['class']});
  function onView() {
    const box=player.getBoundingClientRect(), top=document.querySelector('#head').offsetHeight;
    const next = Math.min(innerHeight,box.bottom)-Math.max(top,box.top) >= Math.min(box.height,innerHeight-top)*.64;
    if (next !== visible) {visible=next;sync();}
  }
  render();
  sync();
  onView();
  window.addEventListener('scroll',onView,{passive:true});
  window.addEventListener('resize',onView);
})();
