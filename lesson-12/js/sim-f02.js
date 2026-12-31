/* ============================================================
   실전 2 (F02) · 도서관 안내 두 건을 확인해요
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '도서관 안내 두 건 확인하기',
  title: '도서관 안내 두 건 확인하기',
  loc: '도서관', time: '오후 4:10', world: 'img/w-f02.jpg',
  note: '📱 문자·도서관 앱을 눌러 조작해요',
  intro: {
    situation: '도서관에서 예약한 책을 받아야 해요. 그런데 도서관 예약 안내와, 회원 확인을 요구하는 문자가 함께 왔어요. 어느 쪽이 진짜일까요?',
    missions: ['공식 앱에서 예약 내역·공식 문의 확인하기', '의심 번호는 링크 없이 차단·신고하기', '친구의 “링크 눌러도 돼?” 질문과 2층 변경 안내까지 전하기'],
  },
  /* 단독 장면 컷(1280×720) 4컷 — 흐릿한 2×2 시트 대신 풀프레임 고화질 */
  scenes: {
    base: { z: 1, label: '도서관' },
    shelf: { img: 'img/sc-f02-shelf.jpg', label: '1층 예약 도서 선반 앞' },
    librarian: { img: 'img/sc-f02-librarian.jpg', label: '사서 데스크 앞' },
    entrance: { img: 'img/sc-f02-entrance.jpg', label: '도서관 입구 · 새 공지가 붙었어요', hotIds: ['librarian', 'phone'], hotPos: { librarian: [72, 44], phone: [58, 64] } },
    alert: { img: 'img/sc-f02-alert.jpg', label: '앗! 가짜 사이트가 열렸어요', hotIds: ['phone'], hotPos: { phone: [50, 68] } },
    app: { img: 'img/sc-f02-app.jpg', label: '도서관 공식 앱에서 확인' },
    block: { img: 'img/sc-f02-block.jpg', label: '의심 번호 차단·신고' },
  },

  init(s) {
    s.app = 'home'; s.thread = null; s.clock = '4:10'; s.batt = 58; s.wifi = true;
    s.safety = 70; s.manner = 72;
    s.bag = [{ icon: '🪪', name: '도서관 회원증', sub: '○○도서관 회원증 · 번호 2026-0412. 도서관 공식 앱에서 본인 확인을 할 때 꺼내 써요.' }];
    s.hots = { shelf: false, phone: false, librarian: false };
    s.threads = {
      reserve: { name: '도서관 예약 안내', sub: '문자', av: '📚', hue: 150, unread: 1, msgs: [
        { t: 'date', x: '오늘 오후 2:00' }, { t: 'in', x: '예약하신 책이 준비됐습니다. 예약 내역에서 받는 곳과 기한을 확인해 주세요.' }] },
      phish: { name: '010-••••-••••', sub: '저장하지 않은 번호 · 문자', av: '?', hue: 205, unread: 1, msgs: [
        { t: 'date', x: '오늘 오후 4:10' }, { t: 'in', x: '오늘 안에 회원 확인을 하지 않으면 이용이 중단됩니다.' }, { t: 'link', x: '[연습용 링크]' }] },
      friend: { name: '민지', sub: '친구 · 문자', av: '민', hue: 25, unread: 0, msgs: [
        { t: 'date', x: '어제 오후 5:00' }, { t: 'in', x: '예약한 책 언제 받을 수 있어?' }] },
    };
    s.read = { reserve: false, phish: false };
    s.lib = { unlocked: false, tab: 'reserve', bagSheet: false, asked: false, answered: false, readReserve: false, readAsk: false, readNotice: false, change: false, changeSeen: false, readChange: false };
    s.phish = { clicked: false, closed: false, warned: false };
    s.blockMenu = false; s.blockConfirm = false;
    s.friendSent = false; s.friendText = ''; s.friendLast = '';
    s.fr2Asked = false; s.fr2Done = false; s.fr3Done = false;   // 친구 돌발 질문 → 2층 변경 재안내
    s.cleared = false; s.mistakes = []; s.route = []; s.typing = false; s.busy = false;
  },

  hud(s) {
    return {
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.cleared ? 'happy' : (s.phish.clicked && !s.threads.phish.blocked) ? 'warn' : 'ok',
      goals: [
        { t: '문자 두 건 모두 읽어 보기', done: s.read.reserve && s.read.phish },
        { t: '공식 앱에서 예약 내역·공식 문의 확인하기', done: s.lib.readReserve && s.lib.readAsk },
        { t: '친구에게 책 받는 곳과 기한 알려 주기', done: s.friendSent },
        { t: '의심 번호 차단·신고하기', done: s.threads.phish.blocked },
        { t: '친구의 “링크 눌러도 돼?” 질문에 답하기', done: s.fr2Done },
        { t: '공식 앱에서 2층 변경 안내 확인하기', done: s.lib.readChange },
        { t: '친구에게 2층으로 바뀐 곳 다시 알려 주기', done: s.fr3Done },
        { t: '마무리 확인', done: s.cleared },
      ],
    };
  },
  hots(s) {
    const hs = [
      { id: 'shelf', x: 60, y: 40, label: '예약 도서 선반', done: s.hots.shelf },
      { id: 'phone', x: 81, y: 80, label: s.hots.phone ? '휴대전화 (켜짐)' : '테이블 위 스마트폰', done: s.hots.phone },
    ];
    if (s.lib.answered && !s.cleared) {
      const fresh = s.lib.change && !s.lib.changeSeen;
      hs.push({ id: 'librarian', x: 20, y: 42, label: fresh ? '사서 선생님 (새 공지)' : '사서 선생님께 여쭤보기', urgent: !s.hots.librarian || fresh, isNew: fresh || !s.hots.librarian });
    }
    return hs;
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'shelf') {
      const first = !s.hots.shelf; s.hots.shelf = true;
      if (first) s.bag.push({ icon: '📚', name: '예약 도서 선반', sub: '1층 ‘예약 도서’ 표지판이 있는 선반이에요. 예약한 책을 여기서 받아요.', pop: true });
      this.upd();
      SIM.focus('shelf');
      SIM.zoom('예약 도서 선반', first ? '단서 획득 · 받는 곳은 1층 예약 도서 선반' : '', { icon: '📚', name: '예약 도서 선반' });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      s.hots.phone = true; s.app = 'home'; s.thread = null; Snd.pop(); this.upd();
      SIM.flash('휴대전화를 확인해요. 문자가 두 개 와 있어요.', 'good');
    } else if (id === 'librarian') {
      if (!s.lib.talkDone) { s.hots.librarian = true; this.upd(); SIM.focus('librarian'); this.talkLibrarian1(); return; }
      if (s.lib.change && !s.lib.changeSeen) { s.hots.librarian = true; this.upd(); SIM.focus('librarian'); this.talkLibrarian2(); return; }
      SIM.dlg({ face: '👩‍🏫', who: '사서 선생님', text: s.lib.change ? '오늘부터 예약 도서 받는 곳이 <b>2층 안내데스크</b>예요. 공식 앱에서도 확인할 수 있어요.' : '도서관은 010 번호로 이용 중단 문자를 보낸 적이 없어요. 공식 번호는 <b>031-8000-1234</b>예요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false });
    }
  },
  /* ---------- 인물 클릭: 멀티턴 대화 모드 ---------- */
  talkLibrarian1() {
    const s = SIM.s;
    TALK.start({
      who: '사서 선생님', av: '👩‍🏫', role: '도서관 사서 선생님과 대화',
      steps: [
        { say: '어서 오세요, 학생! 도서관에서 무슨 일로 오셨어요?',
          choices: [
            { t: '예약한 책을 받으러 왔는데, 이상한 문자가 와서요.', after: '어떤 문자인지 말해 줄래요? 도서관에서 보낸 문자인지 같이 확인해 봐요.' },
            { t: '그냥 구경하러 왔어요.', bad: '오늘은 예약하신 책이 있죠? 걱정되는 문자가 있는 것 같네요.' },
          ] },
        { say: '그 문자, 어떤 번호로 왔나요?',
          choices: [
            { t: '010-•••• 번호로 ‘회원 확인’ 문자가 왔어요.', after: '저희 도서관은 010 번호로 이용 중단 문자를 보낸 적이 없어요. 공식 번호는 031-8000-1234예요.' },
            { t: '031-8000-1234 번호로 왔어요.', bad: '031-8000-1234는 저희 도서관 공식 번호예요. 이상한 문자는 다른 번호일 거예요.' },
          ] },
        { say: '그 010 번호는 도서관과 상관없어요. 그 문자, 어떻게 하는 게 좋을까요?',
          choices: [
            { t: '링크는 누르지 않고, 대화방 ⋮ 메뉴에서 차단 및 스팸 신고할게요.', after: '맞아요! 링크를 누르지 말고, 대화방 위 ⋮ 메뉴의 [차단 및 스팸 신고]로 차단하고 스팸으로 신고하세요.' },
            { t: '링크를 눌러서 직접 확인해 볼게요.', bad: '안 돼요! 링크를 누르면 가짜 사이트로 정보가 빠져나갈 수 있어요.' },
            { t: '답장으로 물어볼게요.', bad: '답장하면 사기꾼에게 번호가 확인돼요. 차단과 신고가 먼저예요.' },
          ] },
        { say: '그럼 오늘 예약한 책은 어디에서, 언제까지 받으면 될까요?',
          choices: [
            { t: '1층 예약 도서 선반에서, 이번 주 금요일까지 받아요.', after: '정확해요! 1층 ‘예약 도서’ 선반에서 금요일까지 받으시면 돼요. 바뀌는 소식이 있으면 꼭 알려 줄게요.' },
            { t: '2층에서 아무 때나 받아요.', bad: '지금은 1층 예약 도서 선반이에요. 받는 기한도 정해져 있어요.' },
            { t: '기한이 지나도 언제든 받아요.', bad: '기한은 이번 주 금요일까지예요.' },
          ] },
      ],
      closing: '다른 궁금한 게 있으면 언제든 와서 물어보세요!',
      endNote: '도서관 공식 번호 031-8000-1234 · 도서관은 010 번호로 이런 문자를 보내지 않아요.',
      onDone: () => {
        s.lib.talkDone = true; s.hots.librarian = true;
        if (!s.bag.some(b => b.name === '사서 선생님 확인')) s.bag.push({ icon: '🗣️', name: '사서 선생님 확인', sub: '도서관은 010-•••• 번호로 문자를 보낸 적이 없어요. 의심 번호는 차단·신고해요.' });
        this.upd(); this.checkClear();
      },
    });
  },
  talkLibrarian2() {
    const s = SIM.s;
    TALK.start({
      who: '사서 선생님', av: '👩‍🏫', role: '도서관 사서 선생님과 대화',
      steps: [
        { say: '학생, 잠깐! 오늘부터 <b>예약 도서 받는 곳이 바뀌었어요.</b> 어디로 바뀐 것 같아요?',
          choices: [
            { t: '1층 예약 도서 선반에서 2층 안내데스크로 바뀌었어요?', after: '맞아요! 1층 예약 도서 선반 → 2층 안내데스크로 바뀌었어요. 기한은 금요일까지 그대로예요.' },
            { t: '도서관이 문을 닫았어요?', bad: '문은 그대로 열어요. 받는 곳만 2층 안내데스크로 바뀌었어요.' },
            { t: '받는 기한이 지났어요?', bad: '기한은 이번 주 금요일까지 그대로예요.' },
          ] },
        { say: '바뀐 곳은 어디에서 다시 확인할 수 있을까요?',
          choices: [
            { t: '도서관 공식 앱의 내 예약 내역에서 확인할게요.', after: '그래요. 공식 앱의 내 예약 내역에서 ‘2층 안내데스크’로 바뀐 걸 확인해요.' },
            { t: '모르는 번호로 온 문자 링크에서 확인할게요.', bad: '그건 위험해요! 공식 앱의 내 예약 내역에서 확인하세요.' },
          ] },
        { say: '친구도 같은 안내를 받았대요. 어떻게 해 줄까요?',
          choices: [
            { t: '받는 곳이 2층으로 바뀌었다고 꼭 다시 알려 줄게요.', after: '좋아요! 친구가 헷갈리지 않게 바뀐 곳을 꼭 알려 주세요.' },
            { t: '예전처럼 1층에서 받으라고 알려 줄게요.', bad: '이제 1층이 아니라 2층 안내데스크예요.' },
          ] },
      ],
      closing: '받는 곳은 2층 안내데스크! 공식 앱에서도 꼭 다시 확인해요.',
      endNote: '2층 변경 공지가 가방에 담겼어요.',
      onDone: () => {
        s.lib.changeSeen = true; s.hots.librarian = true;
        if (!s.bag.some(b => b.name === '2층 변경 공지')) s.bag.push({ icon: '🔔', name: '2층 변경 공지', sub: '오늘부터 예약 도서 받는 곳이 1층 → 2층 안내데스크로 변경됐어요. 공식 앱에서도 확인해요.' });
        this.upd(); this.checkClear();
      },
    });
  },
  onStart() {
    const s = SIM.s;
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 도서관 예약 안내', text: '예약하신 책이 준비됐습니다. 예약 내역에서 받는 곳과 기한을 확인해 주세요.', onclick: 'F02.openThread("reserve")', stay: 5500 });
    setTimeout(() => {
      if (SIM.s !== s || s.threads.phish.blocked) return;
      SIM.showPush({ icon: '💬', color: '#8e8e93', title: '문자 · 010-••••-••••', text: '오늘 안에 회원 확인을 하지 않으면 이용이 중단됩니다.', onclick: 'F02.openThread("phish")', stay: 6000 });
    }, 6000);
  },

  phoneHtml() {
    const s = SIM.s;
    const st = phStatus(s.clock, s.batt, s.wifi);
    if (s.app === 'home') return st + this.homeHtml();
    if (s.app === 'msgs') return st + this.listHtml();
    if (s.app === 'thread') return st + this.threadHtml();
    if (s.app === 'lib') return st + this.libHtml();
    if (s.app === 'contact') return st + this.contactHtml();
    return st;
  },
  homeHtml() {
    const s = SIM.s;
    const un = (s.threads.reserve.unread ? 1 : 0) + (s.threads.phish.blocked ? 0 : (s.threads.phish.unread ? 1 : 0));
    const app = (k, ico, name, bg, badge) => `<button class="hs-app" onclick="F02.openApp('${k}')"><span class="ai" style="background:${bg}">${ico}</span>${badge ? `<span class="bdg">${badge}</span>` : ''}<span>${name}</span></button>`;
    return `<div class="home-scr">
      <div class="hs-clock"><b>${esc(s.clock)}</b><span>수요일 · 도서관</span></div>
      <div class="hs-grid">
        ${app('msgs', '💬', '문자', '#34c759', un)}
        ${app('lib', '📚', '도서관', '#5e5ce6', 0)}
        <button class="hs-app" onclick="SIM.flash('도서관 문의는 공식 앱에서 해요.','')"><span class="ai" style="background:#30b0c7">📞</span><span>전화</span></button>
        <button class="hs-app" onclick="SIM.flash('도서관 공식 앱을 이용해요.','')"><span class="ai" style="background:#ff9f0a">🧭</span><span>지도</span></button>
      </div>
      <div style="margin-top:auto;margin-bottom:6%;text-align:center;font-size:9px;font-weight:700;color:#3d4a60">문자 2건과 도서관 앱을 확인해 보세요</div>
    </div>`;
  },
  openApp(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    if (k === 'lib') {
      s.lib.bagSheet = false;
      if (s.lib.unlocked && s.lib.change && (s.lib.tab === 'reserve' || s.lib.tab === 'notice')) s.lib.readChange = true;
    }
    s.app = k; this.upd();
    if (k === 'lib') this.checkClear();
  },
  listHtml() {
    const s = SIM.s, t = s.threads;
    const row = (k, th) => `<button class="th" onclick="F02.openThread('${k}')">
      <span class="av" style="background:${hueBg(th.hue)};color:${hueFg(th.hue)}">${esc(th.av)}</span>
      <span class="tx"><b>${esc(th.name)}</b><small>${esc(this.preview(th))}</small></span>
      ${th.unread ? '<span class="unread"></span>' : ''}<span class="tm">${k === 'reserve' ? '2:00' : k === 'phish' ? '4:10' : '어제'}</span></button>`;
    return phHeader({ title: '문자', sub: '메시지', av: '💬', hue: 140, onback: 'F02.openApp("home")', menu: false }) +
      `<div class="ph-body" style="padding-top:2%"><div class="th-list">${row('reserve', t.reserve)}${t.phish.blocked ? '' : row('phish', t.phish)}${row('friend', t.friend)}</div>
      ${t.phish.blocked && s.blockedNote ? `<div class="card ok" style="margin-top:6px">의심 번호를 차단하고 스팸으로 신고했어요. 정상 안내(도서관 예약 안내)는 그대로 남아 있어요.</div>` : ''}
      </div>`;
  },
  preview(th) {
    const m = [...th.msgs].reverse().find(x => x.t === 'in' || x.t === 'out');
    if (!m) return th.sub;
    return (m.t === 'out' ? '나: ' : '') + m.x;
  },
  openThread(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    s.app = 'thread'; s.thread = k; s.threads[k].unread = 0; s.blockMenu = false;
    if (k === 'reserve') s.read.reserve = true;
    if (k === 'phish') s.read.phish = true;
    this.upd();
  },
  threadHtml() {
    const s = SIM.s, th = s.threads[s.thread], k = s.thread;
    const msgs = th.msgs.map((m, i) => {
      if (m.t === 'link') {
        return `<div class="bub-row in"><div class="col"><button class="bub in bub-tap" onclick="F02.linkTap()"><span class="link">${esc(m.x)}</span></button></div></div>`;
      }
      return msgHtml(m);
    }).join('');
    const head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F02.openApp("msgs")', onmenu: (k === 'phish' && !th.blocked) || k === 'reserve' ? 'F02.threadMenu()' : undefined, prof: (k === 'phish' || k === 'reserve') ? 'F02.contact()' : undefined });
    let foot;
    if (k === 'friend') foot = this.friendFoot();
    else if (th.blocked && k === 'phish') foot = `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 차단·신고 완료</span></div>`;
    else if (k === 'reserve') foot = `<div class="cmp"><span class="inp">예약 알림 문자예요. 앱에서 자세히 확인해요</span></div>`;
    else foot = `<div class="cmp"><span class="plus">＋</span><span class="inp">답장하지 않아요</span><span class="mic">🎤</span></div>`;
    let sheet = '';
    if (s.blockMenu && k === 'phish') sheet = this.menuSheet();
    if (s.blockConfirm && k === 'phish') sheet = this.confirmSheet();
    if (s.phishScreen) sheet = this.phishHtml();
    return head + `<div class="ph-body">${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${foot}</div>` + sheet;
  },
  menuSheet() {
    const s = SIM.s;
    return `<div class="sheet" onclick="if(event.target===this)F02.menu(false)"><div class="sheet-in">
      <div class="sheet-t">대화 정보 · ${esc(s.threads.phish.name)}</div>
      <button class="sheet-b danger" onclick="F02.blockAsk()">🚫 차단 및 스팸 신고</button>
      <button class="sheet-b" onclick="F02.menu(false);SIM.flash('정상 안내는 지우지 않아요. 의심 번호만 정리해요.','')">대화 정보 보기</button>
      <button class="sheet-cancel" onclick="F02.menu(false)">닫기</button>
    </div></div>`;
  },
  confirmSheet() {
    return `<div class="cf-sheet"><div class="cf-card">
      <b>이 번호를 차단하고 스팸으로 신고할까요?</b>
      <p>${esc(SIM.s.threads.phish.name)}에서 오는 문자를 더 이상 받지 않고, 스팸으로도 신고해요.</p>
      <div class="cf-row">
        <button onclick="F02.cancelConfirm()">취소</button>
        <button class="pri danger" id="blockOk" onclick="F02.blockDone()">차단하기</button>
      </div>
    </div></div>`;
  },
  cancelConfirm() { const s = SIM.s; s.blockConfirm = false; this.upd(); },
  menu(on) { const s = SIM.s; Snd.tap(); s.blockMenu = on; this.upd(); },
  threadMenu() {
    const s = SIM.s;
    if (s.thread === 'reserve') { SIM.dlg({ face: '📚', who: '도서관 예약 안내', text: '도서관 공식 예약 내역과 <b>맞는 안내</b>예요. 지우지 말고 그대로 둬요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false }); return; }
    if (s.threads.phish.blocked) { SIM.dlg({ face: '🚫', who: '차단된 번호', text: '이미 차단하고 신고한 번호예요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false }); return; }
    s.blockMenu = true; this.upd();
  },
  blockAsk() {
    const s = SIM.s;
    s.blockMenu = false; s.blockConfirm = true;
    Snd.click(); this.upd();
  },
  blockDone() {
    const s = SIM.s; if (s.busy || s.threads.phish.blocked) return;
    s.blockConfirm = false; Snd.ok(); s.busy = true;
    this.upd();
    setTimeout(() => {
      if (!SIM.s) return;
      s.threads.phish.blocked = true; s.blockedNote = true; s.blockMenu = false; s.busy = false;
      s.safety = Math.min(100, s.safety + (s.phish.clicked ? 8 : 12));
      s.route.push(s.phish.clicked ? '스미싱 링크를 누른 뒤 창을 닫고 차단·신고로 수습' : '링크를 누르지 않고 차단·신고');
      this.upd();
      SIM.flash('이 번호를 차단하고 스팸으로 신고했어요! 예약 안내는 그대로 남아 있어요.', 'good');
      SIM.cut('block', 2200);
      this.checkClear();
    }, 350);
  },
  phishHtml() {
    return `<div class="phish">
      <div class="ic">⚠️</div>
      <b>위험! 가짜 사이트예요</b>
      <p>‘○○도서관’ 공식 앱이 아니에요.<br>계정·비밀번호·카드번호를 입력하면 정보가 새어 나가요!</p>
      <span class="fakebtn">도서관 회원 확인하기 →</span>
      <button class="close" onclick="F02.closePhish()">창 닫기 (긴급 복구)</button>
    </div>`;
  },
  linkTap() {
    const s = SIM.s;
    if (s.threads.phish.blocked) { SIM.flash('차단된 번호의 링크는 열지 않아요.', 'bad'); return; }
    const first = !s.phish.clicked;
    s.phish.clicked = true; s.phishScreen = true;
    if (first) {
      s.safety = Math.max(0, s.safety - 30); s.mistakes.push('문자 속 스미싱 링크를 누름');
      Snd.alarm();
      SIM.focus('alert');
    } else Snd.err();
    this.upd();
    if (first) {
      SIM.flash('앗! 가짜 사이트가 열렸어요. 안전도가 내려갔어요!', 'bad');
      setTimeout(() => {
        if (!SIM.s || !SIM.s.phishScreen) return;
        SIM.dlg({ face: '🚨', who: '긴급 복구 안내', text: '가짜 사이트예요! <b>아무것도 입력하지 말고 창을 닫은 뒤</b>, 도서관 공식 앱에서 확인하고 대화방 ⋮ 메뉴에서 차단·스팸 신고하세요.', buttons: [{ t: '창 닫고 복구하기', pri: true, fn: () => this.closePhish() }], sound: false });
      }, 700);
    }
  },
  closePhish() {
    const s = SIM.s; Snd.click(); s.phishScreen = false; s.phish.closed = true; this.upd();
    SIM.unfocus();
    SIM.flash('창을 닫았어요. 공식 앱에서 확인하고 번호를 차단해요.', 'good');
  },
  contact() {
    const s = SIM.s;
    const isPh = s.thread === 'phish';
    SIM.dlg({ face: isPh ? '❓' : '📚', who: '보낸 사람 정보', text: isPh
      ? '번호: <b>010-3874-••••</b> (저장하지 않은 번호)<br>도서관 공식 번호: <b>031-8000-1234</b><br>→ 번호가 달라요! 도서관이 보낸 문자가 아니에요.'
      : '번호: <b>031-8000-1234</b> (○○도서관 공식 번호로 저장됨)<br>최근 대화: 예약 안내 문자를 꾸준히 보내요.',
      buttons: [{ t: '닫기', pri: true, fn: () => {} }], sound: false });
  },

  /* friend compose */
  friendFoot() {
    const s = SIM.s;
    if (s.fr3Done) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 2층 변경까지 안내 완료</span></div>`;
    let chips, ph;
    if (!s.friendSent) {
      chips = ['예약한 책은 금요일까지 1층 예약 도서 선반에서 받을 수 있어.', '회원 확인 문자는 도서관에서 직접 확인하고 있어.', '이 링크를 열어 봐.'];
      ph = '친구에게 알려 줄 내용';
    } else if (s.fr2Asked && !s.fr2Done) {
      chips = ['그거 사기 문자야! 링크 누르지 말고 대화방 ⋮ 메뉴에서 차단·스팸 신고해.', '나도 그 문자 받았어. 공식 앱에서 확인하고 그 번호는 차단해.', '링크 눌러 봐. 나도 눌렀는데 괜찮아.'];
      ph = '링크를 눌러도 되는지 묻는 친구에게 답해요';
    } else if (s.fr2Done && s.lib.change && !s.fr3Done) {
      chips = ['민지야, 받는 곳이 1층이 아니라 2층 안내데스크로 바뀌었대! 거기서 받아.', '받는 곳이 2층으로 바뀌었어! 기한은 금요일까지 그대로야.', '1층 예약 도서 선반에서 받으면 돼.'];
      ph = '2층으로 바뀐 받는 곳을 다시 알려 줘요';
    } else {
      return `<div class="cmp"><span class="inp">새 안내를 기다리는 중…</span></div>`;
    }
    return `<div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F02.fChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp"><span class="plus">＋</span>
        <textarea class="ta" id="fTa" rows="1" placeholder="${esc(ph)}" oninput="F02.fType(this.value)">${esc(s.friendText)}</textarea>
        <button class="send" id="fSend" onclick="F02.fSend()" ${s.friendText.trim() ? '' : 'disabled'}>➤</button></div>`;
  },
  fType(v) { SIM.s.friendText = v; const b = document.getElementById('fSend'); if (b) b.disabled = !v.trim(); },
  fChip(c) {
    const s = SIM.s, cur = s.friendText.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.friendText = c;
    else if (cur.indexOf(c) < 0) s.friendText = cur + ' ' + c;
    const ta = document.getElementById('fTa'); if (ta) ta.value = s.friendText;
    const b = document.getElementById('fSend'); if (b) b.disabled = !s.friendText.trim();
  },
  fSend() {
    const s = SIM.s, t = s.friendText.trim();
    if (!t) return;
    if (!s.friendSent) {
      if (t.indexOf('링크') >= 0) { Snd.err(); SIM.flash('확인되지 않은 링크는 친구에게도 보내지 않아요!', 'bad'); s.safety = Math.max(0, s.safety - 5); SIM.updHud(); return; }
      if (t.indexOf('금요일') < 0 || t.indexOf('1층') < 0) { Snd.err(); SIM.flash('받는 곳(1층)과 기한(금요일)을 모두 알려 줘요.', 'bad'); return; }
      s.busy = true; s.friendSent = true; s.friendText = '';
      s.threads.friend.msgs.push({ t: 'out', x: t, st: '전송됨' });
      s.manner = Math.min(100, s.manner + 8);
      Snd.send(); this.upd();
      s.typing = true; this.upd();
      setTimeout(() => {
        if (SIM.s !== s) return;
        s.typing = false; s.threads.friend.msgs.push({ t: 'in', x: '고마워! 금요일에 같이 가자.' });
        Snd.ping(); s.busy = false; this.upd();
        this.checkClear();
      }, 1400);
      return;
    }
    if (s.fr2Asked && !s.fr2Done) {
      if (/눌러\s*도\s*돼|괜찮아|눌러\s*봐|눌러봐/.test(t) && !/누르지/.test(t)) { Snd.err(); SIM.flash('친구에게 위험한 링크를 누르라고 하면 안 돼요!', 'bad'); return; }
      const warn = /(누르지|누르면\s*안|위험|사기|스미싱|가짜)/.test(t);
      const block = /(차단|신고)/.test(t);
      if (!warn) { Snd.err(); SIM.flash('그 문자는 사기예요. 링크를 누르지 말라고 알려 주세요.', 'bad'); return; }
      if (!block) { Snd.err(); SIM.flash('대화방 ⋮ 메뉴에서 차단·스팸 신고하는 방법도 알려 주세요.', 'bad'); return; }
      s.fr2Done = true; s.busy = true; s.friendText = '';
      s.threads.friend.msgs.push({ t: 'out', x: t, st: '전송됨' });
      s.manner = Math.min(100, s.manner + 8); s.safety = Math.min(100, s.safety + 4);
      s.route.push('친구에게 스미싱 링크 경고와 차단 방법 안내');
      Snd.send(); this.upd();
      s.typing = true; this.upd();
      setTimeout(() => {
        if (SIM.s !== s) return;
        s.typing = false; s.busy = false;
        s.threads.friend.msgs.push({ t: 'in', x: '고마워! 바로 차단할게 ㅠㅠ' });
        Snd.ping(); this.upd();
        this.afterFr2();
      }, 1300);
      return;
    }
    if (s.fr2Done && s.lib.change && !s.fr3Done) {
      if (t.indexOf('2층') < 0) { Snd.err(); SIM.flash('받는 곳이 2층으로 바뀌었어요. ‘2층’이라고 알려 주세요.', 'bad'); return; }
      if (t.indexOf('1층') >= 0 && !/바뀌|변경|아니/.test(t)) { Snd.err(); SIM.flash('1층이 아니라 2층이에요!', 'bad'); return; }
      if (!/바뀌|변경|옮|이동|바뀐/.test(t)) { Snd.err(); SIM.flash('받는 곳이 2층으로 바뀌었다고 알려 주세요.', 'bad'); return; }
      s.fr3Done = true; s.busy = true; s.friendText = '';
      s.threads.friend.msgs.push({ t: 'out', x: t, st: '전송됨' });
      s.manner = Math.min(100, s.manner + 8);
      s.route.push('친구에게 2층으로 바뀐 받는 곳 다시 안내');
      Snd.send(); this.upd();
      s.typing = true; this.upd();
      setTimeout(() => {
        if (SIM.s !== s) return;
        s.typing = false; s.busy = false;
        s.threads.friend.msgs.push({ t: 'in', x: '헐, 2층으로 바뀌었어?! 알려 줘서 고마워!' });
        Snd.ping(); this.upd();
        this.checkClear();
      }, 1300);
      return;
    }
  },

  /* ---------- 돌발 1: 친구의 “링크 눌러도 돼?” 질문 ---------- */
  startStage2() {
    const s = SIM.s;
    if (s.fr2Asked) return;
    s.fr2Asked = true;
    s.threads.friend.msgs.push({ t: 'date', x: '오늘 오후 4:22' });
    s.threads.friend.msgs.push({ t: 'in', x: '아 맞다! 나도 똑같은 문자 왔는데 링크 눌러도 돼?', by: '민지' });
    s.threads.friend.unread = (s.threads.friend.unread || 0) + 1;
    this.upd();
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 민지', text: '나도 똑같은 문자 왔는데 링크 눌러도 돼?', onclick: 'F02.openThread("friend")', stay: 8500 });
  },
  /* ---------- 돌발 2: 사서 선생님의 2층 변경 알림 ---------- */
  afterFr2() {
    const s = SIM.s;
    if (s.lib.change) return;
    s.lib.change = true; s.clock = '4:22';
    s.threads.reserve.msgs.push({ t: 'date', x: '오늘 오후 4:22' });
    s.threads.reserve.msgs.push({ t: 'in', x: '예약하신 책을 받는 곳이 오늘부터 2층 안내데스크로 변경되었습니다. 기한은 금요일까지 그대로입니다.' });
    s.threads.reserve.unread = (s.threads.reserve.unread || 0) + 1;
    this.upd();
    SIM.scene('entrance');
    SIM.showPush({ icon: '📚', color: '#5e5ce6', title: '도서관 공식 앱 · 새 공지', text: '사서 선생님: 예약 도서 받는 곳이 2층 안내데스크로 변경됐어요.', onclick: 'F02.openApp("lib");F02.libTab("reserve")', stay: 8500 });
  },

  /* library app */
  libHtml() {
    const s = SIM.s, L = s.lib;
    if (!L.unlocked) {
      return phHeader({ title: '○○도서관', sub: '공식 앱', av: '📚', hue: 250, onback: 'F02.openApp("home")', menu: false }) +
        `<div class="lock-scr">
          <div class="lk">🔒</div>
          <b>회원증으로 본인 확인을 해요</b>
          <p>예약 내역과 공식 문의는<br>도서관 회원증으로 확인한 뒤 볼 수 있어요.</p>
          <button class="mini-btn pri" onclick="F02.bagSheet(true)">🎒 가방에서 회원증 꺼내 쓰기</button>
          ${L.err ? `<div class="act-err">${esc(L.err)}</div>` : ''}
        </div>` + (L.bagSheet ? this.libBagSheet() : '');
    }
    const tab = L.tab;
    let body;
    if (tab === 'reserve') {
      body = `<div class="card ok"><b>내 예약 내역 · 예약 도서 1권</b>받는 곳: <b>${L.change ? '2층 안내데스크 (오늘부터 변경)' : '1층 예약 도서 선반'}</b><br>기한: <b>이번 주 금요일까지</b><br>제목: 『말이 통하는 친구』</div>
        ${L.change ? '<div class="card warn"><b>🔔 받는 곳 변경 안내</b>1층 예약 도서 선반 → <b style="display:inline">2층 안내데스크</b>로 바뀌었어요.</div>' : ''}
        <div class="card hi">도서관 공지 · 대표 번호 <b style="display:inline">031-8000-1234</b></div>`;
    } else if (tab === 'ask') {
      body = `<div class="bub-row out"><div class="col"><div class="bub out">회원 이용이 중단된다는 문자를 받았어요. 도서관에서 보내셨나요?</div><div class="bub-st right">${L.answered ? '읽음' : '전송됨'}</div></div></div>
        ${L.answered ? `<div class="bub-row in"><div class="col"><div class="bub in">그 번호로 이용 중단 문자를 보낸 기록은 없어요. 공식 앱에서만 확인해 주세요.</div></div></div>` : `<div class="typing"><i></i><i></i><i></i></div>`}`;
    } else {
      body = L.change
        ? `<div class="card"><b>도서관 이용 안내</b>예약 도서는 오늘부터 <b style="display:inline">2층 안내데스크</b>에서 받아요.<br>문의: 공식 앱 &gt; 회원 안내 공식 문의</div>`
        : `<div class="card"><b>도서관 이용 안내</b>예약 도서는 1층 ‘예약 도서’ 선반에서 받아요.<br>문의: 공식 앱 &gt; 회원 안내 공식 문의</div>`;
    }
    return phHeader({ title: '○○도서관', sub: '공식 앱 · 회원 확인됨', av: '📚', hue: 250, onback: 'F02.openApp("home")', menu: false }) +
      `<div class="tabs"><button class="tab ${tab === 'reserve' ? 'on' : ''}" onclick="F02.libTab('reserve')">내 예약 내역</button><button class="tab ${tab === 'ask' ? 'on' : ''}" onclick="F02.libTab('ask')">공식 문의</button><button class="tab ${tab === 'notice' ? 'on' : ''}" onclick="F02.libTab('notice')">공지</button></div>
       <div class="app-body">${body}</div>`;
  },
  libBagSheet() {
    const s = SIM.s;
    return `<div class="sheet" onclick="if(event.target===this)F02.bagSheet(false)"><div class="sheet-in">
      <div class="sheet-t">🎒 내 가방 · 🔍 누르면 크게 보고, 카드를 누르면 꺼내요</div>
      ${s.bag.map((b, i) => `<div class="inv-row">
        <button class="sheet-b inv-pick" onclick="F02.useBag(${i})">${b.icon} <span><b>${esc(b.name)}</b><small>${esc(b.sub || '')}</small></span></button>
        <button class="inv-eye" onclick="F02.bagPreview(${i})" aria-label="${esc(b.name)} 미리보기">🔍</button></div>`).join('')}
      <button class="sheet-cancel" onclick="F02.bagSheet(false)">닫기</button>
    </div></div>`;
  },
  bagPreview(i) {
    const s = SIM.s, b = s.bag[i]; if (!b) return;
    Snd.click(); SIM.showItem(b, '가방 속 단서를 크게 봐요');
  },
  bagSheet(on) { const s = SIM.s; Snd.tap(); s.lib.bagSheet = on; if (on) s.lib.err = ''; this.upd(); },
  useBag(i) {
    const s = SIM.s, b = s.bag[i];
    if (b.name === '도서관 회원증') {
      s.lib.unlocked = true; s.lib.bagSheet = false; s.lib.err = ''; Snd.ok();
      if (s.lib.tab === 'reserve') s.lib.readReserve = true;
      this.upd();
      SIM.flash('회원증으로 본인 확인! 도서관 공식 앱이 열렸어요.', 'good');
      SIM.cut('app', 2200);
    } else {
      Snd.click(); s.lib.bagSheet = false; s.lib.err = b.name + '은(는) 회원증이 아니에요. 가방에서 도서관 회원증을 골라요.';
      this.upd();
      SIM.showItem(b, b.name + ' — 회원증이 아니에요. 가방에서 도서관 회원증을 꺼내 쓰세요.');
    }
  },
  libTab(t) {
    const s = SIM.s, L = s.lib; Snd.click(); L.tab = t;
    if (t === 'reserve') { L.readReserve = true; if (L.change) L.readChange = true; }
    if (t === 'notice') { L.readNotice = true; if (L.change) L.readChange = true; }
    if (t === 'ask' && !L.asked) {
      L.asked = true; s._askT = true;
      this.upd();
      setTimeout(() => {
        if (!SIM.s || !SIM.s.lib.unlocked) return;
        L.answered = true; L.readAsk = true; Snd.ping(); this.upd();
        SIM.showPush({ icon: '📚', color: '#5e5ce6', title: '도서관 공식 앱 · 답변 도착', text: '그 번호로 이용 중단 문자를 보낸 기록은 없어요.', onclick: 'F02.openApp("lib");F02.libTab("ask")' });
        this.checkClear();
      }, 1500);
      return;
    }
    if (t === 'ask') L.readAsk = true;
    this.upd();
    this.checkClear();
  },
  checkClear() {
    const s = SIM.s;
    if (s.cleared) return;
    const ok1 = s.read.reserve && s.read.phish;
    const ok2 = s.lib.readReserve && s.lib.readAsk;
    const ok3 = s.friendSent;
    const ok4 = !!s.threads.phish.blocked;
    if (!(ok1 && ok2 && ok3 && ok4)) return;
    if (!s.fr2Asked) { this.startStage2(); return; }
    if (s.fr2Done && s.lib.readChange && s.fr3Done) { s.cleared = true; this.upd(); this.finish(); }
  },
  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : 2;
    const title = n === 0 ? '스미싱을 간파한 안전 지킴이' : '위기를 이겨낸 안전 수습왕';
    const sum = [
      '도서관 예약 안내는 공식 앱의 예약 내역(1층 예약 도서 선반 · 금요일까지)과 일치했어요',
      '회원 확인 문자는 010 번호로 왔고, 공식 문의에서 “보낸 적 없다”고 확인했어요',
      s.phish.clicked ? '실수로 링크를 눌렀지만 창을 닫고 공식 앱 확인 + 차단·신고로 수습했어요' : '문자 속 링크를 누르지 않고 공식 앱에서 확인했어요',
      '친구에게는 확인되지 않은 링크 없이 받는 곳과 기한만 알려 줬어요',
      '친구의 “링크 눌러도 돼?” 질문에는 사기라고 경고하고 차단·신고 방법을 알려 줬어요',
      '사서 선생님의 공지를 확인하고, 공식 앱에서 받는 곳이 2층 안내데스크로 바뀐 것을 다시 확인했어요',
      '친구에게 2층으로 바뀐 받는 곳을 다시 알려 줬어요',
    ];
    SIM.result({ stars, title, heading: '두 안내 구분 완료!', sum });
  },
};
window.L12_SIM_CTRL.F02 = F02;
