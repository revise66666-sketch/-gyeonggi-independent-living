/* ============================================================
   실전 5 (F05) · 지인 사칭 문자 대처하기
   ‘아빠’ 사칭 인증번호·상품권 요구 → 번호 대조 → 차단·신고 → 아빠에게 보고
   ============================================================ */
'use strict';

const F05 = {
  id: 'F05', badge: '⭐ 실전 적용 5', isGeneralization: true, short: '할머니 댁 사칭 문자',
  title: '할머니 댁에서 받은 지인 사칭 문자 대처하기',
  loc: '할머니 댁', time: '오후 9:10', world: 'img/w-f05.jpg',
  note: '📱 문자·연락처를 눌러 조작해요',
  intro: {
    situation: '할머니 댁에 간 날 밤 9시 10분, 아빠를 사칭한 모르는 번호에서 인증번호를 보내 달라는 문자가 왔어요. 정말 아빠가 보낸 걸까요? 곧이어 다른 번호에서 “아빠 계정 아니야?” 하는 문자도 와요.',
    missions: ['저장된 아빠 번호와 대조하고 차단·신고하기', '아빠에게 확인하고 보고하기', '다른 번호로 온 2차 스미싱도 차단하고, ⋮ 캡처로 담임 선생님께 보고하기'],
  },
  /* 단독 장면 컷(1280×720) 4컷 — 흐릿한 2×2 시트 대신 풀프레임 고화질 */
  scenes: {
    base: { z: 1, label: '할머니 댁' },
    photo: { img: 'img/sc-f05-photo.jpg', label: '가족사진 액자 앞' },
    teacher: { img: 'img/sc-f05-teacher.jpg', label: '선생님 곁으로' },
    scam: { img: 'img/sc-f05-scam.jpg', label: '앗! 사기 문자의 링크였어요', hotIds: ['phone'], hotPos: { phone: [50, 68] } },
    relief: { img: 'img/sc-f05-relief.jpg', label: '사칭 문자 차단 완료!', hotIds: [] },
    check: { img: 'img/sc-f05-check.jpg', label: '보낸 번호와 아빠 번호 대조' },
    mom: { img: 'img/sc-f05-mom.jpg', label: '아빠에게 확인·보고' },
    capture: { img: 'img/sc-f05-capture.jpg', label: '대화 내용 캡처' },
  },
  MOM_NUM: '010-2841-•427',
  SCAM_NUM: '010-5572-•831',
  SCAM2_NUM: '010-7749-•205',

  init(s) {
    s.app = 'home'; s.thread = null; s.clock = '9:10'; s.batt = 62; s.wifi = true;
    s.safety = 70; s.manner = 72;
    s.bag = [{ icon: '🪪', name: '아빠 연락처 카드', sub: '아빠 · ' + this.MOM_NUM + ' (집 031-511-••••). 저장된 진짜 번호예요. 문자를 보낸 번호와 꼭 대조해요.' }];
    s.hots = { photo: false, phone: false, teacher: false };
    s.readContactMom = false; s.checkedSender = false;
    s.threads = {
      scam: { name: this.SCAM_NUM, sub: '저장하지 않은 번호 · 문자', av: '?', hue: 205, unread: 1, blocked: false, msgs: [
        { t: 'date', x: '오늘 오후 8:55' },
        { t: 'in', x: '아빠야. 폰 액정이 깨져서 수리 맡겼어. 지금 임시 번호로 연락하는 거야.', by: '?' },
        { t: 'in', x: '급하게 결제할 게 있어서 그래. 방금 온 인증번호 좀 보내줘.', by: '?' },
        { t: 'link', x: '[인증번호 확인 링크]' }
      ] },
      mom: { name: '아빠', sub: '문자 · 저장된 연락처', av: '아', hue: 25, unread: 0, msgs: [
        { t: 'date', x: '어제 오후 9:10' },
        { t: 'in', x: '오늘 저녁은 집에서 먹어. 이따 봐!', by: '아빠' }
      ] },
      teacher: { name: '담임 선생님', sub: '문자 · 저장된 연락처', av: '담', hue: 150, unread: 0, msgs: [
        { t: 'date', x: '어제 오후 4:00' },
        { t: 'in', x: '오늘 하루도 수고했어요. 이상한 문자가 오면 바로 알려 주세요.', by: '담임 선생님' }
      ] }
    };
    s.scamOpened = false; s.scamExtra = false;
    s.phishScreen = null; s.fell = false; s.linkTapped = false; s.codeSent = false;
    s.blockMenu = false; s.blockConfirm = false;
    s.sText = ''; s.momText = ''; s.reported = false;
    s.scam2 = false; s.fell2 = false; s.linkTapped2 = false; s.blocked2 = false;          // 2차 스미싱(결제 48만 원)
    s.captureDone = false; s.teacherReported = false; s.tReportText = ''; s.tAttach = null; s.tTray = false;
    s.typing = false; s.busy = false; s.cleared = false; s.mistakes = []; s.route = [];
  },

  /* ---------------- HUD ---------------- */
  hud(s) {
    return {
      time: '오후 ' + s.clock,
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.cleared ? 'happy' : ((s.fell && !s.threads.scam.blocked) || s.phishScreen === 'link2') ? 'warn' : 'ok',
      goals: [
        { t: '보낸 번호와 아빠 번호 대조하기', done: s.checkedSender && s.readContactMom },
        { t: '링크·인증번호 없이 차단하기', done: s.threads.scam.blocked && !s.fell },
        { t: '대화방 ⋮ 메뉴로 차단·스팸 신고하기', done: s.threads.scam.blocked },
        { t: '아빠에게 확인·보고 문자 보내기', done: s.reported },
        { t: '2차 스미싱 문자도 링크 없이 차단하기', done: !!(s.threads.scam2 && s.threads.scam2.blocked && !s.fell2) },
        { t: '2차 문자 ⋮ 캡처해서 가방에 담기', done: s.captureDone },
        { t: '담임 선생님께 사칭 문자 차단 보고하기', done: s.teacherReported },
        { t: '마무리 확인', done: s.cleared },
      ]
    };
  },
  hots(s) {
    return [
      { id: 'photo', x: 11, y: 76, label: '가족사진 액자', done: s.hots.photo },
      { id: 'phone', x: 43, y: 78, label: s.hots.phone ? '휴대전화 (켜짐)' : '손에 든 스마트폰', done: s.hots.phone },
      { id: 'teacher', x: 70, y: 40, label: '곁에 있는 선생님', done: s.hots.teacher }
    ];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'photo') {
      const first = !s.hots.photo; s.hots.photo = true;
      this.upd();
      SIM.focus('photo');
      SIM.zoom('가족사진 액자', first ? '단서 획득 · 아빠 번호는 가방의 아빠 연락처 카드와 연락처 앱에서 확인해요' : '아빠 번호는 가방의 아빠 연락처 카드와 연락처 앱에서 확인해요', { icon: '🖼️', name: '가족사진 액자' });
      if (first) Snd.ok();
    } else if (id === 'teacher') {
      if (!s.hots.teacher) { this.upd(); SIM.focus('teacher'); this.talkWithTeacher(); return; }
      SIM.dlg({ face: '🧑‍🏫', who: '선생님', text: '모르는 번호로 인증번호를 달라면 <b>사칭</b>일 수 있어요. 가방의 <b>아빠 연락처 카드</b>와 번호를 꼭 대조해 보세요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false });
    } else if (id === 'phone') {
      s.hots.phone = true; s.app = 'home'; s.thread = null; Snd.pop(); this.upd();
      SIM.flash('휴대전화 확인! 모르는 번호로 문자가 와 있어요.', 'good');
    }
  },
  /* ---------- 인물 클릭: 멀티턴 대화 모드 ---------- */
  talkWithTeacher() {
    const s = SIM.s;
    TALK.start({
      who: '선생님', av: '🧑‍🏫', role: '곁에 있는 선생님과 대화',
      steps: [
        { say: '무슨 일이야? 휴대전화를 자꾸 들여다보네.',
          choices: [
            { t: '아빠라며 모르는 번호로 인증번호를 달라는 문자가 왔어요.', after: '모르는 번호로 인증번호를 달라면 사칭을 의심해 봐야 해요. 보낸 번호와 아빠의 저장된 번호가 같아?' },
            { t: '아빠가 문자를 보내신 것 같아요.', bad: '잠깐, 그 번호가 정말 아빠 번호인지부터 확인해 보자.' },
          ] },
        { say: '아빠의 진짜 번호는 어디에서 확인할 수 있을까?',
          choices: [
            { t: '연락처 앱과 가방의 아빠 연락처 카드에서 확인할 수 있어요.', after: '맞아. 저장된 번호와 문자를 보낸 번호가 다르면 아빠가 보낸 문자가 아니야.' },
            { t: '문자에 적힌 번호를 그대로 믿으면 돼요.', bad: '문자에 적힌 번호는 믿으면 안 돼. 저장된 연락처와 대조해야 해.' },
            { t: '아빠에게 전화해서 번호를 물어보면 돼요.', bad: '전화로 물어봐도 좋지만, 먼저 저장된 연락처와 보낸 번호를 대조해 봐.' },
          ] },
        { say: '그 문자, 지금 어떻게 하는 게 좋을까?',
          choices: [
            { t: '링크를 누르지도, 인증번호를 보내지도 않고 차단·스팸 신고할게요.', after: '그래, 잘 생각했어. 링크를 누르지 말고 대화방 위 ⋮ 메뉴의 [차단 및 스팸 신고]로 차단하고 스팸으로 신고해. 그리고 아빠에게도 꼭 확인해.' },
            { t: '인증번호를 보내 주고 나서 아빠에게 확인할게요.', bad: '인증번호를 보내면 안 돼! 먼저 보낸 번호를 대조하고 아빠에게 확인하는 게 순서야.' },
            { t: '답장으로 “아빠 맞아요?”라고 물어볼게요.', bad: '답장하면 사기꾼에게 번호가 확인돼. 차단·신고가 먼저야.' },
          ] },
        { say: '같은 문자가 다른 번호로 또 오면 어떻게 할까?',
          choices: [
            { t: '또 오면 링크를 누르지 말고 차단하고, 선생님이나 담임 선생님께 알려 드릴게요.', after: '좋아. 사칭 문자가 계속 오면 담임 선생님께 꼭 알려 줘.' },
            { t: '그때는 링크를 눌러서 진짜인지 확인해 볼게요.', bad: '그러면 안 돼! 링크는 누르지 말고 차단·신고해야 해.' },
          ] },
      ],
      closing: '그럼 저장된 아빠 번호와 꼭 대조해 보고, 차단·신고해 봐.',
      endNote: '인증번호 요구는 사칭을 의심해요 · 링크는 누르지 말고 차단·신고!',
      onDone: () => { s.hots.teacher = true; this.upd(); },
    });
  },
  onStart() {
    SIM.showPush({ icon: '💬', color: '#8e8e93', title: '문자 · ' + this.SCAM_NUM, text: '아빠야. 폰 액정이 깨져서 임시 번호로 연락하는 거야.', onclick: 'F05.openThread("scam")', stay: 6500 });
  },
  onClue(i) {
    const s = SIM.s;
    if (s.bag[i] && s.bag[i].name === '아빠 연락처 카드') { s.readContactMom = true; this.upd(); this.checkClear(); }
  },

  /* ---------------- phone ---------------- */
  phoneHtml() {
    const s = SIM.s;
    const st = phStatus(s.clock, s.batt, s.wifi);
    if (s.app === 'home') return st + this.homeHtml();
    if (s.app === 'msgs') return st + this.listHtml();
    if (s.app === 'thread') return st + this.threadHtml();
    if (s.app === 'contact') return st + this.contactHtml();
    return st;
  },
  homeHtml() {
    const s = SIM.s;
    const un = (s.threads.scam.unread && !s.threads.scam.blocked ? 1 : 0) + (s.threads.scam2 && s.threads.scam2.unread && !s.threads.scam2.blocked ? 1 : 0);
    const app = (k, ico, name, bg, badge) => `<button class="hs-app" onclick="F05.openApp('${k}')"><span class="ai" style="background:${bg}">${ico}</span>${badge ? `<span class="bdg">${badge}</span>` : ''}<span>${name}</span></button>`;
    return `<div class="home-scr">
      <div class="hs-clock"><b>${esc(s.clock)}</b><span>수요일 · 할머니 댁</span></div>
      <div class="hs-grid">
        ${app('msgs', '💬', '문자', '#34c759', un)}
        ${app('contact', '👤', '연락처', '#5e5ce6', 0)}
        <button class="hs-app" onclick="SIM.flash('앱을 통해 돈을 보내지 않아요.','')"><span class="ai" style="background:#30b0c7">🏦</span><span>은행</span></button>
        <button class="hs-app" onclick="SIM.flash('모르는 번호에는 전화를 걸지 않아요.','')"><span class="ai" style="background:#ff9f0a">📞</span><span>전화</span></button>
      </div>
      <div style="margin-top:auto;margin-bottom:6%;text-align:center;font-size:9px;font-weight:700;color:#3d4a60">문자와 연락처를 확인해 보세요</div>
    </div>`;
  },
  openApp(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    s.app = k; s.blockMenu = false; s.blockConfirm = false;
    if (k === 'contact') { s.readContactMom = true; }
    this.upd(); this.checkClear();
  },
  listHtml() {
    const s = SIM.s, t = s.threads;
    const row = (k, th, tm) => `<button class="th" onclick="F05.openThread('${k}')">
      <span class="av" style="background:${hueBg(th.hue)};color:${hueFg(th.hue)}">${esc(th.av)}</span>
      <span class="tx"><b>${esc(th.name)}</b><small>${th.blocked ? '🚫 차단·스팸 신고한 번호' : esc(this.preview(th))}</small></span>
      ${th.unread && !th.blocked ? '<span class="unread"></span>' : ''}<span class="tm">${tm}</span></button>`;
    return phHeader({ title: '문자', sub: '메시지', av: '💬', hue: 140, onback: 'F05.openApp("home")', menu: false }) +
      `<div class="ph-body" style="padding-top:2%"><div class="th-list">
        ${t.scam.blocked ? '' : row('scam', t.scam, '8:55')}${t.scam2 ? row('scam2', t.scam2, '9:24') : ''}${row('mom', t.mom, '어제')}${row('teacher', t.teacher, '어제')}
      </div>
      ${t.scam.blocked ? `<div class="card ok" style="margin-top:6px">모르는 번호를 차단하고 스팸으로 신고했어요. 저장된 연락처(아빠 · 담임 선생님)는 그대로 남아 있어요.</div>` : ''}
      </div>`;
  },
  preview(th) {
    const m = [...th.msgs].reverse().find(x => x.t === 'in' || x.t === 'out' || x.t === 'link');
    if (!m) return th.sub;
    if (m.t === 'link') return m.x;
    return (m.t === 'out' ? '나: ' : '') + m.x;
  },
  openThread(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    s.app = 'thread'; s.thread = k; s.threads[k].unread = 0;
    s.blockMenu = false; s.blockConfirm = false; s.phishScreen = null;
    this.upd();
    if (k === 'scam' && !s.scamOpened) {
      s.scamOpened = true;
      setTimeout(() => {
        if (!SIM.s || s.threads.scam.blocked) return;
        s.scamExtra = true;
        s.threads.scam.msgs.push({ t: 'in', x: '인증번호가 안 되면 문화상품권 5만 원만 사서 번호 불러 줘. 급해!', by: '?' });
        Snd.ping(); this.upd();
        if (s.thread !== 'scam') SIM.showPush({ icon: '💬', color: '#8e8e93', title: '문자 · ' + this.SCAM_NUM, text: '문화상품권 5만 원만 사서 번호 불러 줘.', onclick: 'F05.openThread("scam")' });
      }, 2200);
    }
  },
  threadHtml() {
    const s = SIM.s, th = s.threads[s.thread], k = s.thread;
    if (k === 'mom' || k === 'teacher') {
      const msgs = th.msgs.map(m => msgHtml(m)).join('');
      const head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F05.openApp("msgs")', menu: false });
      return head + `<div class="ph-body">${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${k === 'mom' ? this.momFoot() : this.teacherFoot()}</div>`;
    }
    const is2 = k === 'scam2';
    const msgs = th.msgs.map((m, i) => {
      if (m.t === 'link') {
        return `<div class="bub-row in"><div class="col"><button class="bub in bub-tap" onclick="F05.linkTap()"><span class="link">${esc(m.x)}</span></button></div></div>`;
      }
      return msgHtml(m);
    }).join('');
    const head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F05.openApp("msgs")', onmenu: is2 ? 'F05.threadMenu2()' : (th.blocked ? undefined : 'F05.threadMenu()'), prof: 'F05.scamProfile()' });
    let foot;
    if (th.blocked) foot = is2
      ? `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 차단·신고 완료 · ⋮ 캡처${s.captureDone ? ' ✓' : '해요'}</span></div>`
      : `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 차단·스팸 신고 완료</span></div>`;
    else foot = `<div class="cmp"><span class="plus">＋</span>
      <textarea class="ta" id="ta" rows="1" placeholder="답장을 쓰면 사기꾼에게 보내져요" oninput="F05.type(this.value)">${esc(s.sText)}</textarea>
      <button class="send" id="sendBtn" onclick="F05.send()" ${s.sText.trim() ? '' : 'disabled'}>➤</button></div>`;
    let sheet = '';
    if (s.blockMenu && !th.blocked) sheet = this.menuSheet();
    if (s.blockConfirm && !th.blocked) sheet = this.confirmSheet();
    if (s.phishScreen) sheet = this.phishHtml();
    return head + `<div class="ph-body">${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${foot}</div>` + sheet;
  },
  contactHtml() {
    const s = SIM.s;
    const row = (av, hue, name, sub, num) => `<div class="pk-row" style="cursor:default"><span class="av" style="background:${hueBg(hue)};color:${hueFg(hue)}">${esc(av)}</span><span><b>${esc(name)}</b><small>${esc(sub)} · ${esc(num)}</small></span></div>`;
    return phHeader({ title: '연락처', sub: '저장된 연락처', av: '👤', hue: 250, onback: 'F05.openApp("home")', menu: false }) +
      `<div class="ph-body">
        ${row('아', 25, '아빠', '가족', this.MOM_NUM)}
        ${row('담', 150, '담임 선생님', '학교', '010-8105-••••')}
        ${row('실', 150, '실습 담당 선생님', '기관', '010-2741-••••')}
        ${row('민', 205, '민지', '친구', '010-9022-••••')}
        <div class="card ok" style="margin-top:6px">저장된 ‘아빠’ 번호는 <b style="display:inline">${this.MOM_NUM}</b>이에요. 문자를 보낸 번호와 달라요!</div>
      </div>`;
  },
  scamProfile() {
    const s = SIM.s; Snd.tap();
    s.checkedSender = true;
    if (!s._cutChk) { s._cutChk = true; SIM.cut('check', 2400); }
    if (s.thread === 'scam2') {
      SIM.dlg({ face: '❓', who: '보낸 사람 정보', text: '번호: <b>' + this.SCAM2_NUM + '</b> (저장하지 않은 번호)<br>‘본인명의 결제 48만 원 승인’이라며 링크를 보내요.<br>→ 연락처에 없는 번호예요! 링크를 누르지 말고 차단·신고해요.', buttons: [{ t: '닫기', pri: true, fn: () => { this.upd(); this.checkClear(); } }], sound: false });
      this.upd(); this.checkClear();
      return;
    }
    SIM.dlg({ face: '❓', who: '보낸 사람 정보', text: '번호: <b>' + this.SCAM_NUM + '</b> (저장하지 않은 번호)<br>연락처에 없는 번호예요.<br>아빠의 저장된 번호: <b>' + this.MOM_NUM + '</b><br>→ 번호가 달라요! 아빠가 보낸 문자가 아니에요.', buttons: [{ t: '닫기', pri: true, fn: () => { this.upd(); this.checkClear(); } }], sound: false });
    this.upd(); this.checkClear();
  },
  threadMenu() {
    const s = SIM.s;
    if (s.threads.scam.blocked) { SIM.dlg({ face: '🚫', who: '차단된 번호', text: '이미 차단하고 신고한 번호예요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false }); return; }
    s.blockMenu = true; this.upd();
  },
  threadMenu2() {
    const s = SIM.s; const th = s.threads.scam2;
    if (th.blocked) {
      if (s.captureDone) { SIM.dlg({ face: '🚫', who: '차단된 번호', text: '이미 차단하고 캡처까지 했어요. <b>담임 선생님</b>께 캡처를 보내요.', buttons: [{ t: '알겠어요', pri: true, fn: () => {} }], sound: false }); return; }
      SIM.dlg({ face: '🚫', who: '차단된 번호', text: '이미 차단하고 스팸으로 신고했어요.<br><b>대화 내용을 캡처</b>해서 담임 선생님께 보여 줄까요?', buttons: [
        { t: '📸 대화 내용 캡처하기', pri: true, fn: () => this.capture() },
        { t: '닫기', fn: () => {} }], sound: false });
      return;
    }
    s.blockMenu = true; this.upd();
  },
  menuSheet() {
    const s = SIM.s; const is2 = s.thread === 'scam2';
    return `<div class="sheet" onclick="if(event.target===this)F05.menu(false)"><div class="sheet-in">
      <div class="sheet-t">대화 정보 · ${esc(is2 ? this.SCAM2_NUM : this.SCAM_NUM)}</div>
      <button class="sheet-b danger" onclick="F05.blockAsk()">🚫 차단 및 스팸 신고</button>
      ${is2 ? '<button class="sheet-b" onclick="F05.menu(false);F05.capture()">📸 대화 내용 캡처</button>' : `<button class="sheet-b" onclick="F05.menu(false);SIM.flash('답장하지 말고 차단·신고해요.','')">대화 정보 보기</button>`}
      <button class="sheet-cancel" onclick="F05.menu(false)">닫기</button>
    </div></div>`;
  },
  menu(on) { const s = SIM.s; Snd.tap(); s.blockMenu = on; this.upd(); },
  confirmSheet() {
    const s = SIM.s;
    const is2 = s.thread === 'scam2';
    const num = is2 ? this.SCAM2_NUM : this.SCAM_NUM;
    return `<div class="cf-sheet"><div class="cf-card">
      <b>이 번호를 차단하고 스팸으로 신고할까요?</b>
      <p>${esc(num)}에서 오는 문자를 더 이상 받지 않고, 스팸으로도 신고해요.</p>
      <div class="cf-row">
        <button onclick="F05.cancelConfirm()">취소</button>
        <button class="pri danger" id="blockOk" onclick="F05.blockDone()">차단하기</button>
      </div>
    </div></div>`;
  },
  blockAsk() { const s = SIM.s; s.blockMenu = false; s.blockConfirm = true; Snd.click(); this.upd(); },
  cancelConfirm() { const s = SIM.s; s.blockConfirm = false; this.upd(); },
  blockDone() {
    const s = SIM.s; if (!s || s.busy) return;
    s.blockConfirm = false; Snd.ok(); s.busy = true;
    setTimeout(() => {
      if (!SIM.s) return;
      const is2 = s.thread === 'scam2';
      const target = is2 ? s.threads.scam2 : s.threads.scam;
      if (target.blocked) { s.busy = false; return; }
      target.blocked = true; s.blockConfirm = false; s.blockMenu = false; s.phishScreen = null; s.busy = false;
      if (is2) {
        s.blocked2 = true;
        s.safety = Math.min(100, s.safety + 10);
        s.route.push(s.fell2 ? '2차 스미싱 링크를 눌렀지만 창을 닫고 차단·신고로 수습' : '2차 스미싱 문자를 링크 없이 차단·스팸 신고');
        this.upd();
        SIM.flash('2차 문자 번호도 차단하고 스팸으로 신고했어요! 이제 ⋮로 대화 내용을 캡처해요.', 'good');
        this.checkClear();
        return;
      }
      s.safety = Math.min(100, s.safety + (s.fell ? 8 : 12));
      s.route.push(s.fell ? '위험한 링크·인증번호를 눌렀지만 차단·신고로 수습' : '링크·인증번호 없이 차단·신고');
      this.upd();
      SIM.flash('이 번호를 차단하고 스팸으로 신고했어요! 이제 아빠에게 확인해요.', 'good');
      this.checkClear();
    }, 350);
  },
  ruleCheck(t, key) {
    const rule = window.L12_FT && window.L12_FT[key];
    if (!rule || !window.FreeTextCheck) return { ok: true };
    return window.FreeTextCheck.checkFreeText(t, rule);
  },
  type(v) { SIM.s.sText = v; const b = document.getElementById('sendBtn'); if (b) b.disabled = !v.trim(); },
  send() {
    const s = SIM.s; if (s.busy) return;
    const t = (s.sText || '').trim(); if (!t) return;
    if (s.thread === 'scam2') { Snd.err(); SIM.flash('의심 번호에는 답장하지 말고, ⋮ 메뉴에서 차단·스팸 신고해요.', 'bad'); return; }
    const digits = t.replace(/[^0-9]/g, '');
    if (digits.length >= 4) {
      s.busy = true; s.fell = true; s.codeSent = true;
      s.safety = Math.max(0, s.safety - 35); s.mistakes.push('사칭 문자에 인증번호를 보냄');
      s.threads.scam.msgs.push({ t: 'out', x: t, st: '전송됨' }); s.sText = '';
      s.phishScreen = 'code'; Snd.alarm(); this.upd();
      SIM.flash('앗! 인증번호를 보내면 계정이 빠져나가요!', 'bad');
      setTimeout(() => {
        if (!SIM.s || !s.phishScreen) return;
        SIM.dlg({ face: '🚨', who: '긴급 복구 안내', text: '인증번호가 빠져나갔어요! <b>아무것도 더 입력하지 말고</b> 창을 닫은 뒤, 이 번호를 ⋮ 메뉴에서 차단 및 스팸 신고하고 아빠에게 바로 알려 주세요.', buttons: [{ t: '창 닫고 복구하기', pri: true, fn: () => this.closePhish() }], sound: false });
      }, 600);
      return;
    }
    Snd.err(); SIM.flash('의심 번호에는 답장하지 말고 차단·스팸 신고해요.', 'bad');
  },
  phishHtml() {
    const code = (SIM.s && SIM.s.phishScreen === 'code');
    const is2 = (SIM.s && SIM.s.phishScreen === 'link2');
    return `<div class="phish">
      <div class="ic">⚠️</div>
      <b>${code ? '위험! 인증번호가 넘어갔어요' : is2 ? '위험! 가짜 결제 취소 페이지예요' : '위험! 가짜 인증 페이지예요'}</b>
      <p>${code ? '인증번호를 보내면 계정과 결제 정보가 빠져나가요.<br>더 이상 입력하지 말고 창을 닫아요!' : is2 ? '48만 원 결제라는 문자도 사기예요.<br>링크를 누르면 결제 정보를 빼앗기거나 가짜 앱을 설치하게 돼요!' : '‘아빠’가 보낸 링크가 아니에요.<br>인증번호를 입력하면 계정이 빠져나가요!'}</p>
      ${code || is2 ? '' : '<span class="fakebtn">인증번호 입력하기 →</span>'}
      <button class="close" onclick="F05.closePhish()">창 닫기 (긴급 복구)</button>
    </div>`;
  },
  linkTap() {
    const s = SIM.s;
    const is2 = s.thread === 'scam2';
    const th = is2 ? s.threads.scam2 : s.threads.scam;
    if (th.blocked) { SIM.flash('차단된 번호의 링크는 열지 않아요.', 'bad'); return; }
    if (s.phishScreen) return;
    const first = is2 ? !s.linkTapped2 : !s.linkTapped;
    if (is2) { s.linkTapped2 = true; s.fell2 = true; } else { s.linkTapped = true; s.fell = true; }
    s.phishScreen = is2 ? 'link2' : 'link';
    if (first) {
      s.safety = Math.max(0, s.safety - (is2 ? 22 : 30));
      s.mistakes.push(is2 ? '2차 스미싱(결제 승인) 링크를 누름' : '가짜 인증 링크를 누름');
      Snd.alarm();
      SIM.focus('scam');
    } else Snd.err();
    this.upd();
    if (first) {
      SIM.flash(is2 ? '앗! 가짜 결제 취소 페이지가 열렸어요. 안전도가 내려갔어요!' : '앗! 가짜 인증 페이지가 열렸어요. 안전도가 내려갔어요!', 'bad');
      setTimeout(() => {
        if (!SIM.s || !SIM.s.phishScreen) return;
        SIM.dlg({ face: '🚨', who: '긴급 복구 안내', text: is2 ? '가짜 사이트예요! <b>아무것도 입력하지 말고 창을 닫은 뒤</b>, 이 번호를 ⋮ 메뉴에서 차단 및 스팸 신고하고 대화 내용을 캡처해 담임 선생님께 알려 주세요.' : '가짜 사이트예요! <b>아무것도 입력하지 말고 창을 닫은 뒤</b>, 이 번호를 ⋮ 메뉴에서 차단 및 스팸 신고하고 아빠에게 알려 주세요.', buttons: [{ t: '창 닫고 복구하기', pri: true, fn: () => this.closePhish() }], sound: false });
      }, 700);
    }
  },
  closePhish() {
    const s = SIM.s; Snd.click(); s.phishScreen = null; s.busy = false; this.upd();
    SIM.unfocus();
    SIM.flash('창을 닫았어요. ⋮ 메뉴에서 차단 및 스팸 신고하고 아빠에게 알려요.', 'good');
  },

  /* ---------------- report to mom ---------------- */
  momFoot() {
    const s = SIM.s;
    if (s.reported) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 아빠에게 보고 완료</span></div>`;
    const chips = ['아빠, 폰 액정 깨져서 임시 번호라며 인증번호를 달라는 문자가 왔어. 아빠가 보낸 거 아니지?', '아빠, 문화상품권 5만 원을 사 달래. 아빠가 한 거야?', '아빠, 인증번호 보내 줄게.'];
    return `<div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F05.mChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp"><span class="plus">＋</span>
        <textarea class="ta" id="mta" rows="1" placeholder="아빠에게 확인하는 글을 써 보세요" oninput="F05.mType(this.value)">${esc(s.momText)}</textarea>
        <button class="send" id="mSend" onclick="F05.mSend()" ${s.momText.trim() ? '' : 'disabled'}>➤</button></div>`;
  },
  mType(v) { SIM.s.momText = v; const b = document.getElementById('mSend'); if (b) b.disabled = !v.trim(); },
  mChip(c) {
    const s = SIM.s, cur = s.momText.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.momText = c;
    else if (cur.indexOf(c) < 0) s.momText = cur + ' ' + c;
    const ta = document.getElementById('mta'); if (ta) ta.value = s.momText;
    const b = document.getElementById('mSend'); if (b) b.disabled = !s.momText.trim();
  },
  mSend() {
    const s = SIM.s; if (s.busy || s.reported) return;
    const t = s.momText.trim(); if (!t) return;
    const ftm = this.ruleCheck(t, 'F05_MOM');
    if (!ftm.ok) { Snd.err(); SIM.flash(ftm.message, 'bad'); return; }
    s.busy = true; s.reported = true;
    s.threads.mom.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.manner = Math.min(100, s.manner + 8);
    Snd.send(); this.upd();
    SIM.cut('mom', 2000);
    s.typing = true; this.upd();
    setTimeout(() => {
      if (!SIM.s) return;
      s.typing = false; s.busy = false;
      s.threads.mom.msgs.push({ t: 'in', x: '아니야! 나는 그런 문자 보낸 적 없어. 절대 보내지 말고 그 번호 차단해! 알려 줘서 고마워.', by: '아빠' });
      Snd.ping(); this.upd();
      this.checkClear();
    }, 1400);
  },
  /* ---------------- 담임 선생님께 보고 (2차 스미싱 캡처) ---------------- */
  teacherFoot() {
    const s = SIM.s;
    if (s.teacherReported) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 담임 선생님께 보고 완료</span></div>`;
    if (!s.captureDone) return `<div class="cmp"><span class="inp">2차 문자 대화방 ⋮ 에서 캡처를 먼저 해요</span></div>`;
    const chips = ['선생님, 이런 사칭 문자가 두 번 와서 차단했어요. 캡처한 화면 보내 드려요.', '선생님, 사칭 문자를 두 번 받았어요. 링크는 누르지 않고 차단했어요.', '선생님, 이상한 문자가 와서 보내 드려요.'];
    return `${s.tTray ? this.teacherTray() : ''}
      <div class="act-hint">📸 캡처한 화면을 붙이고, 두 번 온 사칭 문자를 차단했다고 보고해요</div>
      ${s.tAttach ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">📸</span><div>${esc(s.tAttach.name)}<small>대화 내용 캡처</small></div></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F05.tChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F05.tTrayOpen()">＋</button>
        <textarea class="ta" id="tta" rows="1" placeholder="담임 선생님께 보고할 내용" oninput="F05.tType(this.value)">${esc(s.tReportText)}</textarea>
        <button class="send" id="tSend" onclick="F05.tSend()" ${s.tReportText.trim() && !s.busy ? '' : 'disabled'}>➤</button>
      </div>`;
  },
  teacherTray() {
    return `<div class="chips-row" style="flex-wrap:wrap;gap:4px;margin-bottom:5px">
      <button class="qchip" onclick="F05.tAttachPick()">📸 사칭 문자 캡처</button>
      <button class="qchip" onclick="F05.tBagView()">🎒 다른 단서</button>
    </div>`;
  },
  tBagView() {
    const s = SIM.s; Snd.click(); s.tTray = false; this.upd();
    const b = s.bag.find(x => x.name !== '사칭 문자 캡처') || s.bag[0];
    if (b) SIM.showItem(b, '담임 선생님께 보낼 수 있는 것은 사칭 문자 캡처예요. 이 단서는 크게 보고 다시 확인해요.');
  },
  tTrayOpen() { const s = SIM.s; Snd.tap(); s.tTray = !s.tTray; this.upd(); },
  tAttachPick() {
    const s = SIM.s; Snd.ok(); s.tTray = false;
    s.tAttach = { name: '사칭 문자 캡처' };
    this.upd(); SIM.flash('대화 내용 캡처를 첨부했어요.', 'good');
  },
  tType(v) { const s = SIM.s; s.tReportText = v; const b = document.getElementById('tSend'); if (b) b.disabled = !v.trim() || s.busy; },
  tChip(c) {
    const s = SIM.s, cur = s.tReportText.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.tReportText = c;
    else if (cur.indexOf(c) < 0) s.tReportText = cur + ' ' + c;
    const ta = document.getElementById('tta'); if (ta) ta.value = s.tReportText;
    const b = document.getElementById('tSend'); if (b) b.disabled = !s.tReportText.trim() || s.busy;
  },
  tSend() {
    const s = SIM.s; if (s.busy || s.teacherReported) return;
    const t = s.tReportText.trim(); if (!t) return;
    if (!s.blocked2) { Snd.err(); SIM.flash('2차 문자 번호를 먼저 차단·신고해요.', 'bad'); return; }
    if (!s.tAttach) { Snd.err(); SIM.flash('＋를 눌러 ‘사칭 문자 캡처’ 화면을 첨부해요.', 'bad'); return; }
    const ftt = this.ruleCheck(t, 'F05_TEACHER');
    if (!ftt.ok) { Snd.err(); SIM.flash(ftt.message, 'bad'); return; }
    s.busy = true; s.teacherReported = true;
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.threads.teacher.msgs.push({ t: 'sys', x: '📸 사칭 문자 캡처 1장 전송됨' });
    s.manner = Math.min(100, s.manner + 8);
    s.route.push('담임 선생님께 두 번 온 사칭 문자와 차단 사실 보고');
    Snd.send(); this.upd();
    s.typing = true; this.upd();
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.typing = false; s.busy = false;
      s.threads.teacher.msgs.push({ t: 'in', x: '잘했어요! 링크를 누르지 않고 차단한 게 맞아요. 캡처도 확인했어요. 이런 문자는 계속 차단하면 돼요.', by: '담임 선생님' });
      Snd.ping(); this.upd();
      SIM.scene('relief');
      this.checkClear();
    }, 1400);
  },

  checkClear() {
    const s = SIM.s;
    if (s.cleared) return;
    const base = s.threads.scam.blocked && s.reported && s.checkedSender && s.readContactMom;
    if (!base) {
      if (s.threads.scam.blocked && s.reported) SIM.flash('아직 번호 대조를 안 했어요: 가방의 아빠 연락처 카드나 연락처 앱을 확인해 보세요.', '');
      return;
    }
    if (!s.scam2) { this.startScam2(); return; }
    if (s.threads.scam2 && s.threads.scam2.blocked && s.captureDone && s.teacherReported) {
      s.cleared = true; this.upd(); this.finish();
    }
  },

  /* ---------------- 돌발: 다른 번호로 2차 스미싱 ---------------- */
  startScam2() {
    const s = SIM.s;
    if (s.scam2) return;
    s.scam2 = true; s.clock = '9:24';
    s.threads.scam2 = { name: this.SCAM2_NUM, sub: '저장하지 않은 번호 · 문자', av: '?', hue: 205, unread: 1, blocked: false, msgs: [
      { t: 'date', x: '오늘 오후 9:24' },
      { t: 'in', x: '[Web발신] 본인명의 결제 48만 원이 승인되었습니다. 가맹점: ○○페이', by: '?' },
      { t: 'in', x: '본인이 결제하지 않았다면 아래 링크에서 취소하세요.', by: '?' },
      { t: 'link', x: '[결제 취소 확인 링크]' },
    ] };
    this.upd();
    SIM.showPush({ icon: '💬', color: '#8e8e93', title: '문자 · ' + this.SCAM2_NUM, text: '[Web발신] 본인명의 결제 48만 원 승인', onclick: 'F05.openThread("scam2")', stay: 9000 });
  },
  capture() {
    const s = SIM.s;
    if (s.captureDone) { SIM.flash('이미 캡처했어요. 담임 선생님께 보내요.', ''); return; }
    s.captureDone = true;
    if (!s.bag.some(b => b.name === '사칭 문자 캡처')) s.bag.push({ icon: '📸', name: '사칭 문자 캡처', sub: '두 번 온 사칭 문자와 링크 주소가 보이는 대화 내용 캡처예요. 담임 선생님께 보여 줘요.', pop: true });
    Snd.ok(); this.upd();
    SIM.flash('대화 내용을 캡처했어요! 가방에 담겼어요. 담임 선생님께 보내요.', 'good');
    SIM.cut('capture', 2200);
    this.checkClear();
  },
  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '사칭 문자를 간파한 안전 지킴이' : n === 1 ? '위기를 수습한 안전 대응왕' : '끝까지 해낸 도전자';
    const sum = [
      '문자를 보낸 번호(010-5572-•831)가 아빠의 저장된 번호(010-2841-•427)와 다르다는 것을 확인했어요',
      s.fell ? '링크·인증번호에 반응할 뻔했지만 창을 닫고 차단·신고로 수습했어요' : '문자 속 링크를 누르지도, 인증번호를 보내지도 않고 차단·스팸 신고했어요',
      '아빠에게 확인·보고 문자를 보내 함께 확인했어요',
      s.fell2 ? '2차 결제 승인 문자의 링크를 눌렀지만, 창을 닫고 차단·신고로 수습했어요' : '다른 번호로 온 2차 스미싱(결제 48만 원 승인)도 링크 없이 차단·스팸 신고했어요',
      '대화 내용을 ⋮ 캡처해서 담임 선생님께 “사칭 문자가 두 번 와서 차단했어요”라고 보고했어요',
      n === 0 ? '실수 없이 한 번에 막아냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '사칭 문자 차단 완료!', sum });
  }
};
window.L12_SIM_CTRL = window.L12_SIM_CTRL || {};
window.L12_SIM_CTRL.F05 = F05;
