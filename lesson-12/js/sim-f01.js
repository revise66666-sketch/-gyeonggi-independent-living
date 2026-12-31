/* ============================================================
   실전 1 (F01) · 실습 보고 사진을 필요한 사람에게 보내요
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '실습 보고 사진 보내기',
  title: '실습 보고 사진 보내기',
  loc: '실습실', time: '오후 4:12', world: 'img/w-f01.jpg',
  note: '📱 문자·갤러리·연락처를 눌러 조작해요',
  intro: {
    situation: '실습이 끝나고, 작업 도구함 위치를 실습 담당 선생님께 사진과 함께 보고해야 해요. 그런데 찍은 사진에는 다른 학생의 이름표가 찍혀 있어요!',
    missions: ['사진에서 다른 학생 이름표 가리기', '선생님께 1:1로 사진과 위치 보고하기', '단톡방 친구의 원본 요청과 내일 9시 예약 문자까지 처리하기'],
  },
  /* 단독 장면 컷(1280×720) 4컷 — 흐릿한 2×2 시트 대신 풀프레임 고화질 */
  scenes: {
    base: { z: 1, label: '실습실' },
    shelf: { img: 'img/sc-f01-shelf.jpg', label: '도구함 선반 앞' },
    apron: { img: 'img/sc-f01-apron.jpg', label: '앞치마 이름표 앞' },
    success: { img: 'img/sc-f01-success.jpg', label: '보고 성공! 선생님이 웃으세요', hotIds: ['phone'], hotPos: { phone: [50, 70] } },
    oops: { img: 'img/sc-f01-oops.jpg', label: '앗! 이름표가 그대로 보였어요', hotIds: ['phone', 'teacher'], hotPos: { phone: [45, 74], teacher: [22, 46] } },
    edit: { img: 'img/sc-f01-edit.jpg', label: '사진 편집 · 이름표 가리기' },
    sched: { img: 'img/sc-f01-sched.jpg', label: '내일 오전 9시 예약 문자' },
  },
  EMPTY_SW: ['받는 사람: 실습 담당 선생님 (1:1)', '다른 학생 이름표 가림', '예절 말투로 보고'],
  GRP_SW: ['받는 사람: 전체 실습 단체방 (14명)', '다른 학생 이름표 가림', '예절 말투로 보고'],
  BAG_PHOTO: '작업 도구함 사진',
  SCHED_OPTS: [
    { label: '오늘 밤 11시 50분', ok: false, msg: '밤 11시 50분은 너무 늦어요. 내일 오전 9시로 골라요.' },
    { label: '내일 오전 9시 00분', ok: true },
    { label: '오늘 오후 4시 30분', ok: false, msg: '오늘 오후 4시 30분은 지금이에요. 내일 오전 9시로 골라요.' },
    { label: '내일 오후 9시 00분', ok: false, msg: '오전 9시예요. 내일 오후 9시가 아니에요.' },
  ],

  init(s) {
    s.app = 'home'; s.thread = null; s.clock = '4:12'; s.batt = 64; s.wifi = true;
    s.safety = 72; s.manner = 70;
    s.bag = [{ icon: '📌', name: '실습 마무리 안내', sub: '실습 담당 선생님에게 1:1로 작업 도구함 위치를 알려 주세요. 다른 학생의 이름표는 보내지 않아요.' }];
    s.hots = { shelf: false, apron: false, phone: false };
    s.threads = {
      teacher: { name: '실습 담당 선생님', sub: '문자 · 1:1', av: '실', hue: 150, unread: 1, msgs: [
        { t: 'date', x: '오늘 오후 3:50' }, { t: 'in', x: '작업 정리 끝나면 도구함 위치 알려 주세요.' }] },
      group: { name: '전체 실습 단체방', sub: '참여자 14명 · 문자', av: '전', hue: 25, unread: 0, msgs: [
        { t: 'date', x: '오늘 오후 3:30' }, { t: 'sys', x: '전체 실습생 단체방 · 모두가 볼 수 있어요' }, { t: 'in', x: '오늘 실습 수고하셨습니다!', by: '민수' }] },
    };
    s.crop = 0; s.mosaic = []; s.hideType = null;     // 'crop' | 'mosaic'
    s.photoReady = false;                              // 이름표를 가린 사진을 만들었는지
    s.attach = null;                                   // {name, hidden, two}
    s.text = ''; s.lastChip = ''; s.sw = [false, false, false];
    s.tray = false; s.bagSheet = false;
    s.sentOK = false; s.answered = false; s.cleared = false;
    s.askAgain = false; s.badSent = false; s.groupSent = false;
    s.teacherArrived = false; s.typing = false; s.busy = false;
    s.mistakes = []; s.route = []; s.editor = null; s.galleryFrom = 'thread';
    s.reviewed = false;
    s.frAsk = false; s.frDone = false; s.frAttach = null; s.frBad = false; s.frText = '';   // 단체방 친구의 원본 요청
    s.schedAsked = false; s.schedSheet = false; s.plusSheet = false; s.schedTime = ''; s.schedText = ''; s.schedSent = false; s._lpT = null; s._lpBlockUntil = 0;   // 내일 9시 예약 문자
  },

  /* ---------------- HUD ---------------- */
  hud(s) {
    const bag = s.bag.map(b => Object.assign({}, b));
    return {
      time: s.clock === '4:12' ? this.time : '오후 ' + s.clock,
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.cleared ? 'happy' : (s.badSent || (s.groupSent && !s.frAsk)) ? 'warn' : 'ok',
      goals: [
        { t: '현장 단서 2개 찾기 (선반 · 이름표)', done: s.hots.shelf && s.hots.apron },
        { t: '사진에서 다른 학생 이름표 가리기', done: s.photoReady },
        { t: '선생님께 1:1로 사진과 위치 보고하기', done: s.sentOK },
        { t: '어느 칸인지 다시 물으면 답하기', done: s.answered },
        { t: '단체방 친구의 원본 사진 요청에 답하기', done: s.frDone },
        { t: '예약 시간 고르기 (내일 오전 9시)', done: !!s.schedTime },
        { t: '내일 일정 예약 문자 보내기', done: s.schedSent },
        { t: '보고 완료 확인하기', done: s.cleared },
      ],
      bagOut: bag,
    };
  },
  hots(s) {
    const hs = [
      { id: 'shelf', x: 53.5, y: 31, label: '1·2·3번 도구함 선반', done: s.hots.shelf },
      { id: 'apron', x: 95, y: 44, label: '앞치마 이름표', done: s.hots.apron },
      { id: 'phone', x: 56, y: 72.5, label: s.hots.phone ? '휴대전화 (켜짐)' : '책상 위 스마트폰', done: s.hots.phone },
    ];
    if (s.teacherArrived && !s.cleared) hs.push({ id: 'teacher', x: 21, y: 44, label: '실습 담당 선생님', urgent: true, isNew: true });
    return hs;
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'shelf') {
      const first = !s.hots.shelf; s.hots.shelf = true;
      if (first) { s.hots.newShelf = true; }
      this.upd();
      SIM.focus('shelf');
      SIM.zoom('도구함 선반', first ? '단서 획득 · 2번 칸에 파란 도구함이 있어요' : '', { icon: '🧰', name: '1·2·3번 도구함 선반' });
      if (first) Snd.ok();
    } else if (id === 'apron') {
      const first = !s.hots.apron; s.hots.apron = true;
      if (first) { s.bag.push({ icon: '🏷️', name: '앞치마 이름표', sub: '다른 학생(정하늘)의 이름이 적힌 이름표예요. 사진에 그대로 찍히면 안 돼요. 가리거나 잘라서 보내요.', pop: true }); }
      this.upd();
      SIM.focus('apron');
      SIM.zoom('앞치마 이름표', first ? '단서 획득 · 이름표는 가리거나 잘라요' : '', { icon: '🏷️', name: '앞치마 이름표' });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      s.hots.phone = true; s.app = 'home'; s.thread = null;
      Snd.pop(); this.upd();
      SIM.flash('휴대전화를 들었어요. 문자를 열어 볼까요?', 'good');
    } else if (id === 'teacher') {
      SIM.focus('oops');
      this.talkWithTeacher();
    }
  },
  /* ---------- 인물 클릭: 멀티턴 대화 모드 ---------- */
  talkWithTeacher() {
    TALK.start({
      who: '실습 담당 선생님', av: '👩‍🏫', role: '실습 담당 선생님과 대화',
      steps: [
        { say: '학생, 사진 오른쪽에 다른 친구 <b>이름표</b>가 그대로 보이던데… 어떻게 할까요?',
          choices: [
            { t: '죄송합니다. 보낸 메시지를 지우고, 이름표를 가려 다시 보내겠습니다.', after: '좋아요. 먼저 방금 보낸 메시지를 지우고, 이름표를 가리거나 잘라서 다시 보내요.' },
            { t: '이름이 작게 보여서 그냥 둬도 되지 않을까요?', bad: '아니에요. 작게 보여도 다른 학생의 이름이 보이면 안 돼요.' },
            { t: '제 사진이니까 제 마음대로 해도 되나요?', bad: '사진 속 다른 친구의 이름이 문제예요. 다른 사람의 정보는 지켜 줘야 해요.' },
          ] },
        { say: '그럼 이름표는 어떻게 가릴 수 있을까요?',
          choices: [
            { t: '사진 편집에서 자르기나 모자이크로 가릴 수 있어요.', after: '맞아요. ‘이름표’ 표시를 잘라내거나 문질러 모자이크로 가리면 돼요.' },
            { t: '가리는 방법이 없을 것 같아요.', bad: '갤러리 사진 편집에 자르기 슬라이더와 모자이크가 있어요.' },
            { t: '다른 친구에게 대신 찍어 달라고 해요.', bad: '이미 찍은 사진이 있으니 편집으로 가리면 돼요.' },
          ] },
        { say: '고쳐서 다시 보내면 끝일까요?',
          choices: [
            { t: '선생님께 1:1로 다시 보내고, 칸 번호도 정확히 말씀드릴게요.', after: '그래요. 위험을 깨닫고 고친 점이 좋아요. 지금 문자를 확인해서 다시 보내요.' },
            { t: '단체방에 같이 올리면 돼요.', bad: '단체방은 14명이 모두 봐요. 보고는 담당 선생님께 1:1로 해요.' },
          ] },
      ],
      closing: '이름표를 가린 사진으로 다시 잘 보내 봐요.',
      endNote: '실수는 누구나 해요. 바로 지우고 고쳐서 다시 보내면 돼요.',
      onDone: () => { const s = SIM.s; s.app = 'thread'; s.thread = 'teacher'; this.upd(); },
    });
  },
  onStart() {
    const s = SIM.s;
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습 담당 선생님', text: '작업 정리 끝나면 도구함 위치를 알려 주세요.', onclick: 'F01.openThread("teacher")', stay: 6500 });
  },

  /* ---------------- phone: home / list / thread / gallery / editor / contact ---------------- */
  phoneHtml() {
    const s = SIM.s;
    const st = phStatus(s.clock, s.batt, s.wifi);
    if (s.app === 'home') return st + this.homeHtml();
    if (s.app === 'msgs') return st + this.listHtml();
    if (s.app === 'thread') return st + this.threadHtml();
    if (s.app === 'gallery') return st + this.galleryHtml();
    if (s.app === 'editor') return st + this.editorHtml();
    if (s.app === 'contact') return st + this.contactHtml();
    return st;
  },
  homeHtml() {
    const s = SIM.s;
    const un = s.unreadN ? s.unreadN() : ((s.threads.teacher.unread ? 1 : 0) + (s.threads.group.unread ? 1 : 0));
    const app = (k, ico, name, bg, badge) => `<button class="hs-app" onclick="F01.openApp('${k}')"><span class="ai" style="background:${bg}">${ico}</span>${badge ? `<span class="bdg">${badge}</span>` : ''}<span>${name}</span></button>`;
    return `<div class="home-scr">
      <div class="hs-clock"><b>${esc(s.clock)}</b><span>수요일 · 실습실</span></div>
      <div class="hs-grid">
        ${app('msgs', '💬', '문자', '#34c759', un)}
        ${app('gallery', '🖼️', '갤러리', '#ff9f0a', 0)}
        ${app('contact', '👤', '연락처', '#5e5ce6', 0)}
        <button class="hs-app" onclick="SIM.flash('지금은 문자로 보고해요.','')"><span class="ai" style="background:#30b0c7">📞</span><span>전화</span></button>
      </div>
      <div style="margin-top:auto;margin-bottom:6%;text-align:center;font-size:9px;font-weight:700;color:#3d4a60">휴대전화를 눌러 앱을 열어 보세요</div>
    </div>`;
  },
  openApp(k) {
    const s = SIM.s; Snd.click();
    s.app = k; this.upd();
  },
  listHtml() {
    const s = SIM.s, t = s.threads;
    const row = (k, th) => `<button class="th" onclick="F01.openThread('${k}')">
      <span class="av" style="background:${hueBg(th.hue)};color:${hueFg(th.hue)}">${esc(th.av)}</span>
      <span class="tx"><b>${esc(th.name)}</b><small>${esc(this.preview(th))}</small></span>
      ${th.unread ? '<span class="unread"></span>' : ''}<span class="tm">${k === 'teacher' ? '3:50' : '3:30'}</span></button>`;
    return phHeader({ title: '문자', sub: '메시지', av: '💬', hue: 140, onback: 'F01.openApp("home")', menu: false }) +
      `<div class="ph-body" style="padding-top:2%"><div class="th-list">${row('teacher', t.teacher)}${row('group', t.group)}</div></div>
       <div class="ph-foot"><div class="cmp"><span class="inp">새 메시지</span></div></div>`;
  },
  preview(th) {
    const m = [...th.msgs].reverse().find(x => x.t === 'in' || x.t === 'out' || x.t === 'photo' || x.t === 'voice');
    if (!m) return th.sub;
    if (m.t === 'voice') return '🎤 음성 메시지';
    if (m.t === 'photo') return '🖼 사진';
    return (m.t === 'out' ? '나: ' : '') + m.x;
  },
  openThread(k) {
    const s = SIM.s; Snd.click();
    SIM.hidePush();
    s.app = 'thread'; s.thread = k; s.threads[k].unread = 0;
    s.tray = false; s.bagSheet = false;
    this.upd();
  },
  threadHtml() {
    const s = SIM.s, th = s.threads[s.thread], k = s.thread;
    const msgs = th.msgs.map((m, i) => {
      if (m.t === 'out' && m.del) {
        return `<div class="bub-row out"><div class="col"><div class="bub out">${esc(m.x)}</div><div class="bub-st right">${esc(m.st || '')}</div><button class="mini-btn danger" style="margin-top:3px" onclick="F01.delMsg('${k}',${i})">메시지 삭제</button></div></div>`;
      }
      return msgHtml(m);
    }).join('');
    const head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F01.openApp("msgs")', onmenu: 'F01.threadMenu()', prof: 'F01.openContact()' });
    return head + `<div class="ph-body">${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${this.footHtml()}</div>`;
  },
  threadMenu() {
    const s = SIM.s;
    SIM.dlg({ face: 'ℹ️', who: '대화 정보', text: s.thread === 'group' ? '전체 실습 단체방 · <b>14명이 모두 봐요.</b> 보고는 담당 선생님과 1:1로 해요.' : '실습 담당 선생님 · 1:1 대화예요. 번호 010-2741-•••• (기관 번호로 저장됨)', buttons: [{ t: '닫기', pri: true, fn: () => {} }], sound: false });
  },
  openContact() {
    const s = SIM.s; Snd.tap();
    s.app = 'contact'; s.prevApp = 'thread'; this.upd();
  },
  contactHtml() {
    const s = SIM.s;
    const isT = s.thread !== 'group';
    const c = isT ? { name: '실습 담당 선생님', sub: '기관 · 010-2741-••••', av: '실', hue: 150, line: '저장된 연락처 ✓' }
      : { name: '전체 실습 단체방', sub: '단체방 · 14명', av: '전', hue: 25, line: '단체 대화방' };
    return phHeader({ title: '연락처 정보', sub: '', av: '👤', hue: 250, onback: 'F01.backFromContact()', menu: false }) +
      `<div class="ph-body" style="align-items:center;text-align:center;padding-top:8%">
         <span class="av" style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;font-size:22px;font-weight:800;background:${hueBg(c.hue)};color:${hueFg(c.hue)}">${esc(c.av)}</span>
         <b style="font-size:12px;margin-top:4px">${esc(c.name)}</b>
         <small style="color:#7b8794;font-weight:700;font-size:10px">${esc(c.sub)}</small>
         <div class="card ok" style="margin-top:8px;width:100%">${esc(c.line)}<br>최근 대화: 오늘 오후 3:50</div>
         <div class="card" style="width:100%">보고 안내: <b style="display:inline">도구함 위치만 1:1로</b></div>
       </div>`;
  },
  backFromContact() { const s = SIM.s; s.app = 'thread'; this.upd(); },

  /* compose footer */
  footHtml() {
    if (SIM.s.thread === 'teacher') return this.teacherFoot();
    if (SIM.s.thread === 'group') return this.groupFoot();
    return '';
  },
  teacherFoot() {
    const s = SIM.s;
    if (s.cleared) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 보고 완료 · 잘했어요!</span></div>`;
    if (s.schedSent) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    if (s.answered) {
      if (!s.frDone) return `<div class="cmp"><span class="inp">단체방 친구의 부탁에 먼저 답해요</span></div>`;
      if (s.schedAsked) return this.schedFoot();
      return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    }
    if (s.sentOK && !s.askAgain) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    const chips = s.askAgain ? ['2번으로 표시된 칸에 있어요.', '3번 칸이에요.'] : ['선생님, 작업 도구함은 2번 선반에 두었습니다.', '사진도 함께 보냅니다.', '도구함은 3번 선반에 있습니다.'];
    const needSw = !s.sw.every(Boolean);
    return `${s.tray ? this.trayHtml() : ''}${s.bagSheet ? this.bagSheetHtml() : ''}
      <div class="sw-list">${this.EMPTY_SW.map((t, i) => `<button class="sw-row ${s.sw[i] ? 'on' : ''}" onclick="F01.sw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>
      ${s.attach ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">🖼️</span><div>${esc(s.attach.name)}<small>${esc(s.attach.sub || '')}</small></div></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F01.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F01.tray()">＋</button>
        <textarea class="ta" id="ta" rows="1" placeholder="보고할 내용을 써 보세요" oninput="F01.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F01.send()" ${needSw || !s.text.trim() || s.busy ? 'disabled' : ''}>➤</button>
      </div>
      ${needSw ? `<div class="act-err" style="color:#7b8794">안전 스위치 3개를 모두 켜야 보낼 수 있어요</div>` : ''}`;
  },
  groupFoot() {
    const s = SIM.s;
    if (s.frAsk && !s.frDone) {
      if (s.groupSent) return `<div class="cmp"><span class="inp">보낸 메시지를 지우고 다시 답해요</span></div>`;
      return this.frFootHtml();
    }
    if (s.frDone) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 친구에게 잘 답했어요</span></div>`;
    if (s.groupSent) return `<div class="cmp"><span class="inp">단체방에는 더 보내지 않아요</span></div>`;
    const chips = ['선생님, 작업 도구함은 2번 선반에 두었습니다.', '사진도 함께 보냅니다.', '도구함은 3번 선반에 있습니다.'];
    const needSw = !s.sw.every(Boolean);
    return `${s.tray ? this.trayHtml() : ''}${s.bagSheet ? this.bagSheetHtml() : ''}
      <div class="sw-list">${this.GRP_SW.map((t, i) => `<button class="sw-row ${s.sw[i] ? 'on' : ''}" onclick="F01.sw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>
      ${s.attach ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">🖼️</span><div>${esc(s.attach.name)}<small>${esc(s.attach.sub || '')}</small></div></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F01.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F01.tray()">＋</button>
        <textarea class="ta" id="ta" rows="1" placeholder="보고할 내용을 써 보세요" oninput="F01.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F01.send()" ${needSw || !s.text.trim() || s.busy ? 'disabled' : ''}>➤</button>
      </div>
      ${needSw ? `<div class="act-err" style="color:#7b8794">안전 스위치 3개를 모두 켜야 보낼 수 있어요</div>` : ''}`;
  },
  frFootHtml() {
    const s = SIM.s;
    const a = s.frAttach;
    const chips = [
      '그 사진은 선생님 확인용이라 원본은 보낼 수 없어. 이름표를 가린 사진만 보낼게.',
      '이름표를 가린 사진이면 보내 줄게. 단체방에는 원본을 못 보내.',
      '원본 사진 보낼게!',
    ];
    const canSend = (s.frText.trim().length > 0 || !!a) && !s.busy;
    return `<div class="act-hint">💬 민수: “아까 찍은 사진 나도 보내 줘! 원본으로!”</div>
      <div class="chips-row" style="flex-wrap:wrap;gap:4px;margin-bottom:5px">
        <button class="qchip" onclick="F01.frAttachPick('masked')">🖼️ 이름표 가린 사진</button>
        <button class="qchip" onclick="F01.frAttachPick('orig')">🖼️ 원본 사진</button>
      </div>
      ${a ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">🖼️</span><div>${esc(a.name)}<small>${a.original ? '이름표가 그대로 보여요 ⚠' : '이름표를 가린 사진 ✓'}</small></div><button class="mini-btn" style="margin-left:auto" onclick="F01.frAttachPick('none')">빼기</button></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F01.frChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <textarea class="ta" id="frTa" rows="1" placeholder="친구에게 답할 내용을 써 보세요" oninput="F01.frType(this.value)">${esc(s.frText)}</textarea>
        <button class="send" id="frSend" onclick="F01.frSend()" ${canSend ? '' : 'disabled'}>➤</button>
      </div>`;
  },
  schedFoot() {
    const s = SIM.s;
    const chips = [
      '선생님, 내일 오전 9시 실습 시작 안내입니다. 2층 실습실로 오세요.',
      '선생님, 내일 오전 9시 일정을 예약 문자로 보내 드립니다.',
    ];
    const canSend = !s.busy;
    return `${s.schedSheet ? this.schedSheetHtml() : ''}${s.plusSheet ? this.plusSheetHtml() : ''}
      <div class="act-hint">보내기 버튼을 길게 누르거나 ＋ 메뉴에서 ‘예약 발송’을 골라 내일 오전 시간을 정해요</div>
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F01.sChip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F01.sPlus()" aria-label="＋ 메뉴">＋</button>
        <textarea class="ta" id="sta" rows="1" placeholder="내일 일정 안내 문자를 써 보세요" oninput="F01.sType(this.value)">${esc(s.schedText)}</textarea>
        <button class="send send-sched" id="sSend" onclick="F01.schedSend()" onpointerdown="F01.sDown(event)" onpointerup="F01.sUp(event)" onpointerleave="F01.sUp(event)" onpointercancel="F01.sUp(event)" oncontextmenu="return false" ${canSend ? '' : 'disabled'}>➤</button>
      </div>
      ${s.schedTime ? `<div class="act-ok">🕘 예약 · ${esc(s.schedTime)}에 보내요</div>` : `<div class="act-err" style="color:#7b8794">아직 예약 시간을 안 골랐어요 — 보내기를 길게 누르거나 ＋ → 예약 발송</div>`}`;
  },
  plusSheetHtml() {
    return `<div class="sheet" onclick="if(event.target===this)F01.sPlus(false)"><div class="sheet-in">
      <div class="sheet-t">＋ 메뉴</div>
      <button class="sheet-b ok" onclick="F01.sPlusPick('sched')">🕘 예약 발송</button>
      <button class="sheet-b" onclick="F01.sPlusPick('photo')">🖼️ 사진</button>
      <button class="sheet-b" onclick="F01.sPlusPick('file')">📎 파일</button>
      <button class="sheet-cancel" onclick="F01.sPlus(false)">닫기</button>
    </div></div>`;
  },
  sPlus(on) { const s = SIM.s; if (!s) return; Snd.tap(); s.plusSheet = on === false ? false : !s.plusSheet; this.upd(); },
  sPlusPick(k) {
    const s = SIM.s;
    if (k === 'sched') { s.plusSheet = false; s.schedSheet = true; Snd.click(); this.upd(); return; }
    Snd.err(); s.plusSheet = false; this.upd();
    SIM.flash('예약 문자는 글로 보내요. ＋ 메뉴에서 [예약 발송]을 골라요.', 'bad');
  },
  sDown(e) {
    const s = SIM.s; if (!s || s.busy || s.schedSent) return;
    if (s._lpT) clearTimeout(s._lpT);
    s._lpT = setTimeout(() => {
      s._lpT = null;
      if (SIM.s !== s || s.busy || s.schedSent) return;
      s._lpBlockUntil = Date.now() + 900;
      s.plusSheet = false; s.schedSheet = true; Snd.click(); this.upd();
      SIM.flash('보내기 버튼을 길게 눌렀어요! 예약해서 보낼 시간을 골라요.', 'good');
    }, 550);
  },
  sUp() { const s = SIM.s; if (s && s._lpT) { clearTimeout(s._lpT); s._lpT = null; } },
  schedSheetHtml() {
    const s = SIM.s;
    return `<div class="sheet" onclick="if(event.target===this)F01.schedSheetOpen(false)"><div class="sheet-in">
      <div class="sheet-t">🕘 예약 발송 · 언제 보낼까요? · 지금은 오후 4시 18분</div>
      ${this.SCHED_OPTS.map((o, i) => `<button class="sheet-b" onclick="F01.schedPick(${i})">🕘 ${esc(o.label)}</button>`).join('')}
      <button class="sheet-cancel" onclick="F01.schedSheetOpen(false)">닫기</button>
    </div></div>`;
  },
  trayHtml() {
    return `<div class="chips-row" style="flex-wrap:wrap;gap:4px;margin-bottom:5px">
      <button class="qchip" onclick="F01.fromGallery()">📷 갤러리</button>
      <button class="qchip" onclick="SIM.flash('파일함에는 사진이 없어요. 갤러리에서 골라요.','bad')">📁 내 파일함</button>
      <button class="qchip" onclick="SIM.flash('이번 보고는 사진과 문자로 해요.','')">🎙️ 음성 녹음</button>
      <button class="qchip" onclick="F01.bagSheet(true)">🎒 가방 단서</button></div>`;
  },
  bagSheetHtml() {
    const s = SIM.s;
    return `<div class="sheet" style="position:relative;inset:auto;background:#eef1f5;border-radius:10px;margin-bottom:5px;padding:4px" onclick="if(event.target===this)F01.bagSheet(false)">
      <div class="sheet-in" style="background:transparent;box-shadow:none;padding:2px">
        <div class="sheet-t">🎒 내 가방 · 🔍 누르면 크게 보고, 카드를 누르면 꺼내요</div>
        ${s.bag.map((b, i) => `<div class="inv-row">
          <button class="sheet-b inv-pick" onclick="F01.bagPick(${i})">${b.icon} <span><b>${esc(b.name)}</b><small>${esc(b.sub || '')}</small></span></button>
          <button class="inv-eye" onclick="F01.bagPreview(${i})" aria-label="${esc(b.name)} 미리보기">🔍</button></div>`).join('')}
      </div></div>`;
  },
  bagPreview(i, tip) {
    const s = SIM.s, b = s.bag[i]; if (!b) return;
    Snd.click(); SIM.showItem(b, tip || '');
  },
  tray() { const s = SIM.s; Snd.tap(); s.tray = !s.tray; s.bagSheet = false; this.upd(); },
  bagSheet(on) { const s = SIM.s; Snd.tap(); s.bagSheet = on; this.upd(); },
  bagPick(i) {
    const s = SIM.s, b = s.bag[i];
    if (b.name === this.BAG_PHOTO) {
      s.attach = { name: '작업 도구함 사진.jpg', sub: '이름표를 가린 사진', hidden: true };
      s.tray = false; s.bagSheet = false; Snd.ok(); this.upd();
      SIM.flash('가방에서 이름표를 가린 사진을 꺼내 첨부했어요', 'good');
    } else {
      Snd.click(); s.bagSheet = false; this.upd();
      SIM.showItem(b, b.name + ' — 이건 사진이 아니라서 첨부할 수 없어요. 가방 속 단서를 크게 봐요.');
    }
  },
  fromGallery() { const s = SIM.s; Snd.click(); s.tray = false; s.galleryFrom = 'thread'; s.app = 'gallery'; this.upd(); },
  sw(i) {
    const s = SIM.s; Snd.click(); s.sw[i] = !s.sw[i]; this.upd();
  },
  type(v) { SIM.s.text = v; const b = document.getElementById('sendBtn'); if (b) b.disabled = !SIM.s.sw.every(Boolean) || !v.trim() || SIM.s.busy; },
  chip(c) {
    const s = SIM.s, cur = s.text.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.text = c;
    else if (cur.indexOf(c) < 0) s.text = cur + ' ' + c;
    const ta = document.getElementById('ta'); if (ta) ta.value = s.text;
    const b = document.getElementById('sendBtn'); if (b) b.disabled = !s.sw.every(Boolean) || !s.text.trim();
  },
  pushMsg(th, m) { SIM.s.threads[th].msgs.push(m); this.upd(); },
  typingThen(th, msgs, delays) {
    const s = SIM.s;
    s.typing = true; this.upd();
    const step = (i) => {
      setTimeout(() => {
        if (!SIM.s) return;
        if (i === 0) { s.typing = false; }
        if (i < msgs.length) { s.threads[th].msgs.push(msgs[i]); Snd.ping(); this.upd(); step(i + 1); }
      }, delays[i] || 900);
    };
    step(0);
  },

  /* gallery */
  galleryHtml() {
    const s = SIM.s;
    return phHeader({ title: '갤러리', sub: '오늘 찍은 사진 2장', av: '🖼️', hue: 30, onback: 'F01.galleryBack()', menu: false }) +
      `<div class="ph-body">
        <div class="gal-grid">
          <button class="gal-it" style="background-image:url(img/g-name.jpg)" onclick="F01.openEditor('name')" aria-label="도구함 사진"></button>
          <button class="gal-it" style="background-image:url(img/g-two.jpg)" onclick="F01.openEditor('two')" aria-label="2번 칸 사진"></button>
        </div>
        <div class="ed-cap">도구함 사진을 눌러 이름표를 가려요. 아래 사진은 2번 칸을 가까이 찍은 사진이에요.</div>
      </div>`;
  },
  galleryBack() { const s = SIM.s; Snd.click(); s.app = 'thread'; this.upd(); },
  openEditor(which) {
    const s = SIM.s; Snd.click();
    s.editor = which; s.app = 'editor'; s.crop = 0; s.mosaic = [];
    this.upd();
  },
  editorHtml() {
    const s = SIM.s;
    if (s.editor === 'two') {
      return phHeader({ title: '2번 칸 사진', sub: '가까이 찍은 사진', av: '🖼️', hue: 30, onback: 'F01.openApp("gallery")', menu: false }) +
        `<div class="app-body">
          <div style="border-radius:10px;overflow:hidden"><img src="img/g-two.jpg" alt="2번 칸 사진" style="width:100%;display:block"></div>
          <div class="ed-cap">2번 칸과 파란 도구함이 가까이 보여요. 이름표는 없어요.</div>
          <button class="mini-btn pri" onclick="F01.useTwo()">이 사진을 문자에 첨부</button>
        </div>`;
    }
    return phHeader({ title: '사진 편집', sub: '이름표 가리기', av: '✂️', hue: 200, onback: 'F01.openApp("gallery")', menu: false }) +
      `<div class="app-body" style="padding:3% 3.5%">
        <div class="ed-wrap">
          <div class="ed-photo" id="edPhoto" onpointerdown="F01.paintStart(event)">
            <div class="ed-img" id="edImg" style="background-image:url(img/g-name.jpg);clip-path:inset(0 ${s.crop}% 0 0)"></div>
            <div class="ed-tr" id="edTr" style="left:84%;top:43%;width:6%;height:14%"><span>이름표</span></div>
            ${s.mosaic.map(m => `<span class="mosaic" style="left:${(m.x * 100).toFixed(2)}%;top:${(m.y * 100).toFixed(2)}%;width:15%"></span>`).join('')}
          </div>
          <div class="ed-cap">오른쪽 ‘이름표’를 <b>자르기 슬라이더</b>로 잘라내거나, 사진 위를 <b>문질러 모자이크</b>로 가려요.</div>
          <div class="ed-bar">
            <span style="font-size:9px;font-weight:800;color:#4e5968">자르기</span>
            <input class="sl-range" id="cropRange" type="range" min="0" max="45" value="${s.crop}" oninput="F01.slide(this.value)" aria-label="자르기">
          </div>
          <div class="ed-bar" style="margin-top:5px">
            <button class="mini-btn" onclick="F01.useOriginal()">원본 그대로</button>
            <button class="mini-btn pri" id="useBtn" style="flex:1" onclick="F01.useCropped()" ${this.hidden() ? '' : 'disabled'}>이 사진 사용</button>
          </div>
        </div>
      </div>`;
  },
  hidden() { const s = SIM.s; return s.crop >= 18 || s.hideType === 'mosaic'; },
  slide(v) {
    const s = SIM.s; s.crop = +v;
    const img = document.getElementById('edImg'); if (img) img.style.clipPath = `inset(0 ${s.crop}% 0 0)`;
    if (s.crop >= 18 && !s.mosaic.length) s.hideType = 'crop'; else if (s.crop < 18 && s.hideType === 'crop') s.hideType = null;
    const b = document.getElementById('useBtn'); if (b) b.disabled = !this.hidden();
    if (this.hidden() && !s._okSnd) { s._okSnd = true; Snd.ok(); }
  },
  paintStart(e) {
    const s = SIM.s; const ph = document.getElementById('edPhoto');
    if (!ph) return;
    e.preventDefault();
    const rect = ph.getBoundingClientRect();
    const paint = (ev) => {
      const x = (ev.clientX - rect.left) / rect.width - 0.075;
      const y = (ev.clientY - rect.top) / rect.height - 0.075 * (rect.width / rect.height);
      if (x < -0.05 || x > 1 || y < -0.05 || y > 1) return;
      const dup = s.mosaic.some(m => Math.abs(m.x - x) < 0.05 && Math.abs(m.y - y) < 0.05);
      if (dup) return;
      s.mosaic.push({ x: Math.max(0, Math.min(0.85, x)), y: Math.max(0, Math.min(0.85, y)) });
      const span = document.createElement('span');
      span.className = 'mosaic';
      span.style.left = (s.mosaic[s.mosaic.length - 1].x * 100).toFixed(2) + '%';
      span.style.top = (s.mosaic[s.mosaic.length - 1].y * 100).toFixed(2) + '%';
      span.style.width = '15%';
      ph.appendChild(span);
      // 표적(이름표)을 덮었는지
      s.mosaic.forEach(m => {
        const cx = m.x + 0.075, cy = m.y + 0.075 * (rect.width / rect.height);
        if (cx >= 0.84 && cx <= 0.90 && cy >= 0.43 && cy <= 0.57) {
          if (s.hideType !== 'mosaic') { s.hideType = 'mosaic'; Snd.ok(); const b = document.getElementById('useBtn'); if (b) b.disabled = false; }
        }
      });
    };
    paint(e);
    const up = () => { window.removeEventListener('pointermove', paint); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    window.addEventListener('pointermove', paint);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  },
  useTwo() {
    const s = SIM.s; Snd.ok();
    s.attach = { name: '2번 칸 사진.jpg', sub: '2번 칸 · 이름표 없음', hidden: true, two: true };
    s.app = 'thread'; s.thread = 'teacher';
    this.upd();
  },
  useOriginal() {
    const s = SIM.s; Snd.tap();
    s.attach = { name: '도구함 사진(원본).jpg', sub: '이름표가 그대로 보여요', hidden: false };
    s.app = 'thread'; if (!s.thread) s.thread = 'teacher';
    this.upd();
    SIM.flash('원본 사진을 첨부했어요. 이름표가 그대로 보여요!', 'bad');
  },
  useCropped() {
    const s = SIM.s; if (!this.hidden()) return;
    Snd.ok(); s.photoReady = true;
    s.attach = { name: '작업 도구함 사진.jpg', sub: s.hideType === 'mosaic' ? '이름표 모자이크' : '이름표 잘라냄', hidden: true };
    if (!s.bag.some(b => b.name === this.BAG_PHOTO)) s.bag.push({ icon: '🖼️', name: this.BAG_PHOTO, sub: '이름표를 가린 도구함 사진. 문자에 첨부해서 보내요.', pop: true });
    s.app = 'thread'; if (!s.thread) s.thread = 'teacher';
    this.upd();
    SIM.flash('이름표를 가린 사진을 만들었어요! 가방에도 담겼어요.', 'good');
    SIM.cut('edit', 2200);
  },

  /* send + branching */
  send() {
    const s = SIM.s; if (s.busy) return;
    if (s.thread === 'group' && s.frAsk && !s.frDone) { this.frSend(); return; }
    const t = s.text.trim();
    if (!t) { SIM.flash('보낼 내용을 적어 주세요.', 'bad'); return; }
    if (!s.sw.every(Boolean)) { SIM.flash('안전 스위치 3개를 모두 켜야 보내요.', 'bad'); Snd.err(); return; }
    if (s.thread === 'group') {
      // 오선택 분기: 단체방에 보고
      s.groupSent = true; s.busy = true;
      s.threads.group.msgs.push({ t: 'out', x: t, st: '전송됨', del: true });
      if (s.attach) s.threads.group.msgs.push({ t: 'sys', x: '사진 1장도 함께 보내졌어요' });
      s.safety = Math.max(0, s.safety - 18); s.mistakes.push('단체방에 보고를 보냄');
      Snd.send(); this.upd();
      SIM.flash('앗! 14명이 모두 보는 단체방에 보냈어요.', 'bad');
      this.typingThen('group', [{ t: 'in', x: '어? 이거 우리 단체방인데… 선생님께 1:1로 보내야 하는 거 아냐?', by: '민수' }], [1200]);
      setTimeout(() => { if (SIM.s) { s.busy = false; this.upd(); } }, 1300);
      return;
    }
    if (s.askAgain) {
      if (t.indexOf('2번') < 0 || t.indexOf('3번') >= 0) { Snd.err(); SIM.flash('2번 칸이에요. 3번이 아니에요!', 'bad'); return; }
      s.busy = true; s.askAgain = false;
      s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' }); Snd.send(); this.upd();
      this.typingThen('teacher', [{ t: 'in', x: '2번 칸이군요. 위치 확인했어요. 고생했어요!' }], [1100]);
      setTimeout(() => { if (SIM.s !== s) return; s.busy = false; s.answered = true; s.manner = Math.min(100, s.manner + 8); this.upd(); this.afterAnswer(); }, 2100);
      return;
    }
    if (!s.attach) { Snd.err(); SIM.flash('사진을 함께 보내야 해요. ＋를 눌러 갤러리에서 골라요.', 'bad'); return; }
    if (!s.photoReady && s.attach.hidden === false) {
      // 오선택 분기: 이름표 그대로 보냄
      s.badSent = true; s.busy = true; s.sentOK = false;
      s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨', del: true });
      s.threads.teacher.msgs.push({ t: 'sys', x: '🖼 도구함 사진(원본) 1장 전송됨' });
      s.safety = Math.max(0, s.safety - 25); s.mistakes.push('이름표가 보이는 사진을 그대로 보냄');
      Snd.send(); Snd.alarm(); this.upd();
      SIM.flash('사진이 그대로 전송됐어요… 이름표가 보여요!', 'bad');
      s.teacherArrived = true;
      SIM.scene('oops');
      this.typingThen('teacher', [
        { t: 'in', x: '😲 어? 사진 오른쪽에 다른 학생 이름표가 그대로 보여요! 빨리 가리거나 잘라서 다시 보내 주세요.' },
        { t: 'in', x: '💦 그 이름표가 찍힌 사진은 누구나 볼 수 있으면 안 돼요. 보낸 메시지를 지우고 다시 보내요.' },
      ], [1100, 2000]);
      setTimeout(() => { if (SIM.s) { s.busy = false; s.sw = [false, false, false]; s.text = ''; this.upd(); } }, 1500);
      return;
    }
    // 정답 루트
    s.busy = true; s.sentOK = true; s.sentAt = Date.now();
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.threads.teacher.msgs.push({ t: 'sys', x: '🖼 ' + s.attach.name + ' 전송됨' });
    s.manner = Math.min(100, s.manner + 10); s.safety = Math.min(100, s.safety + 6);
    s.route.push('사진과 위치를 1:1 문자로 보고');
    Snd.send(); this.upd();
    this.typingThen('teacher', [{ t: 'in', x: '사진 봤어요. 선반에서 어느 칸인지도 알려 줄래요?' }], [1200]);
    setTimeout(() => {
      if (!SIM.s) return;
      s.busy = false; s.askAgain = true; s.text = ''; s.sw = [false, false, false]; s.attach = null;
      this.upd();
      SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습 담당 선생님', text: '사진 봤어요. 선반에서 어느 칸인지도 알려 줄래요?', onclick: 'F01.openThread("teacher")' });
    }, 2200);
  },
  delMsg(th, i) {
    const s = SIM.s; const th0 = s.threads[th];
    const m = th0.msgs[i]; if (!m) return;
    th0.msgs.splice(i, 2); // out + sys
    th0.msgs.push({ t: 'sys', x: '보낸 메시지와 사진을 삭제했어요.' });
    Snd.tap();
    const wasFr = th === 'group' && s.frAsk;
    const wasTeacherBad = th === 'teacher' && s.badSent;
    if (th === 'teacher' && s.badSent) { s.badSent = false; s.sw = [false, false, false]; s.text = ''; s.attach = null; s.safety = Math.max(0, s.safety - 0); s.route.push('이름표 사진을 삭제하고 수습'); }
    if (th === 'group' && s.groupSent) { s.groupSent = false; s.safety = Math.min(100, s.safety + 4); if (wasFr) { s.frBad = false; s.frAttach = null; s.frText = ''; s.route.push('단체방에 보낸 원본 사진을 삭제하고 수습'); } }
    if (wasTeacherBad) SIM.scene('base');
    if (wasFr && s.answered) SIM.scene('success');
    this.upd();
    SIM.flash(wasFr ? '메시지를 삭제했어요. 이제 이름표를 가린 사진으로 보내요.' : '메시지를 삭제했어요. 이제 이름표를 가려서 다시 보내요.', 'good');
  },

  /* ---------- 단계 5: 단체방 친구의 원본 요청 ---------- */
  afterAnswer() {
    const s = SIM.s;
    if (s.frAsk) return;
    s.frAsk = true;
    SIM.scene('success');
    s.threads.group.msgs.push({ t: 'date', x: '오늘 오후 4:16' });
    s.threads.group.msgs.push({ t: 'in', x: '아까 찍은 작업 도구함 사진 나도 보내 줘!', by: '민수' });
    s.threads.group.msgs.push({ t: 'in', x: '이름표 가린 거 말고 원본으로!', by: '민수' });
    s.threads.group.unread = (s.threads.group.unread || 0) + 1;
    this.upd();
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 전체 실습 단체방', text: '아까 찍은 사진 나도 보내 줘! 원본으로!', onclick: 'F01.openThread("group")', stay: 8500 });
  },
  frType(v) { const s = SIM.s; s.frText = v; const b = document.getElementById('frSend'); if (b) b.disabled = !(v.trim() || s.frAttach) || s.busy; },
  frChip(c) {
    const s = SIM.s, cur = s.frText.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.frText = c;
    else if (cur.indexOf(c) < 0) s.frText = cur + ' ' + c;
    const ta = document.getElementById('frTa'); if (ta) ta.value = s.frText;
    const b = document.getElementById('frSend'); if (b) b.disabled = !(s.frText.trim() || s.frAttach) || s.busy;
  },
  frAttachPick(kind) {
    const s = SIM.s; if (s.busy) return; Snd.tap();
    if (kind === 'none') { s.frAttach = null; this.upd(); return; }
    if (kind === 'masked') {
      if (!s.bag.some(b => b.name === this.BAG_PHOTO)) { SIM.flash('아직 이름표를 가린 사진이 없어요. 갤러리에서 먼저 만들어요.', 'bad'); return; }
      s.frAttach = { name: this.BAG_PHOTO + '.jpg', masked: true };
      this.upd(); SIM.flash('이름표를 가린 사진을 첨부했어요.', 'good');
    } else {
      s.frAttach = { name: '도구함 사진(원본).jpg', original: true };
      this.upd(); SIM.flash('원본 사진에는 다른 학생 이름표가 그대로 보여요!', 'bad');
    }
  },
  frSend() {
    const s = SIM.s; if (s.busy || s.frDone) return;
    const t = s.frText.trim();
    if (!t && !s.frAttach) { SIM.flash('친구에게 답할 내용을 적어 주세요.', 'bad'); return; }
    if (s.frAttach && s.frAttach.original) {
      // 오선택 분기: 이름표가 보이는 원본 사진을 단체방에 보냄
      s.frBad = true; s.groupSent = true; s.busy = true;
      s.threads.group.msgs.push({ t: 'out', x: t || '사진 보낼게!', st: '전송됨', del: true });
      s.threads.group.msgs.push({ t: 'sys', x: '🖼 도구함 사진(원본) 1장 전송됨' });
      s.safety = Math.max(0, s.safety - 18); s.mistakes.push('단체방에 이름표가 보이는 원본 사진을 보냄');
      Snd.send(); Snd.alarm(); this.upd();
      SIM.scene('oops');
      SIM.flash('앗! 원본 사진에는 다른 학생 이름표가 그대로 보여요. 메시지를 지워요!', 'bad');
      this.typingThen('group', [
        { t: 'in', x: '어? 이 사진 오른쪽에 이름표가 그대로 보이는데…', by: '지우' },
        { t: 'in', x: '단체방 14명이 다 보잖아! 얼른 지우고 이름표 가린 사진으로 보내 줘.', by: '민수' },
      ], [900, 1900]);
      setTimeout(() => { if (SIM.s !== s) return; s.busy = false; this.upd(); }, 1300);
      return;
    }
    if (/원본/.test(t) && !/(안|못|없|말고|금지|어려|힘들)/.test(t)) {
      Snd.err(); SIM.flash('원본 사진은 이름표가 보여서 보낼 수 없어요. 가린 사진만 보내거나 정중히 거절해요.', 'bad'); return;
    }
    const explain = /(선생님|확인용|이름표|가려|모자이크|안\s*돼|못\s*보내|안\s*보내|어려)/.test(t);
    const masked = !!(s.frAttach && s.frAttach.masked);
    if (!explain && !masked) {
      Snd.err(); SIM.flash('“선생님 확인용이라 원본은 못 보내요”처럼 이유를 적거나, 이름표를 가린 사진만 보내요.', 'bad'); return;
    }
    if (t.length < 2 && !masked) { Snd.err(); SIM.flash('친구에게 이유를 조금 더 자세히 적어 주세요.', 'bad'); return; }
    // 정답: 가린 사진만 보내거나 정중히 거절
    s.frDone = true; s.busy = true;
    s.threads.group.msgs.push({ t: 'out', x: t || '이름표를 가려서 보낼게!', st: '전송됨' });
    s.threads.group.msgs.push({ t: 'sys', x: masked ? '🖼 ' + this.BAG_PHOTO + '.jpg 전송됨' : '사진은 보내지 않고 글로 답했어요' });
    s.manner = Math.min(100, s.manner + 8); s.safety = Math.min(100, s.safety + 4);
    s.route.push(masked ? '친구에게는 이름표를 가린 사진만 공유' : '친구의 원본 요청을 정중히 거절하고 이유를 설명');
    Snd.send(); this.upd();
    this.typingThen('group', [{ t: 'in', x: masked ? '오, 이름표가 가려진 사진이네! 고마워 ✨' : '아, 선생님 확인용이라 원본은 안 되는구나! 알겠어 😊', by: '민수' }], [1100]);
    setTimeout(() => { if (SIM.s !== s) return; s.busy = false; this.upd(); this.afterFriend(); }, 2300);
  },

  /* ---------- 단계 6~7: 내일 오전 9시 예약 문자 ---------- */
  afterFriend() {
    const s = SIM.s;
    if (s.schedAsked) return;
    s.schedAsked = true;
    s.clock = '4:18';
    s.threads.teacher.msgs.push({ t: 'date', x: '오늘 오후 4:18' });
    s.threads.teacher.msgs.push({ t: 'in', x: '수고했어요! 내일 오전 9시 실습 일정을 예약 문자로 미리 보내 줄래요?' });
    s.threads.teacher.unread = (s.threads.teacher.unread || 0) + 1;
    this.upd();
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습 담당 선생님', text: '내일 오전 9시 실습 일정을 예약 문자로 미리 보내 줄래요?', onclick: 'F01.openThread("teacher")', stay: 8500 });
    SIM.cut('sched', 2400);
  },
  schedSheetOpen(on) {
    const s = SIM.s; Snd.tap();
    s.plusSheet = false;
    s.schedSheet = on === false ? false : !s.schedSheet;
    this.upd();
  },
  schedPick(i) {
    const s = SIM.s, o = this.SCHED_OPTS[i]; if (!o) return;
    if (!o.ok) { Snd.err(); s.schedSheet = false; this.upd(); SIM.flash(o.msg, 'bad'); return; }
    Snd.ok(); s.schedSheet = false; s.schedTime = o.label; this.upd();
    SIM.flash('예약 시간을 ‘' + o.label + '’(으)로 골랐어요.', 'good');
  },
  sType(v) { const s = SIM.s; s.schedText = v; const b = document.getElementById('sSend'); if (b) b.disabled = !!s.busy; },
  sChip(c) {
    const s = SIM.s, cur = s.schedText.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.schedText = c;
    else if (cur.indexOf(c) < 0) s.schedText = cur + ' ' + c;
    const ta = document.getElementById('sta'); if (ta) ta.value = s.schedText;
    const b = document.getElementById('sSend'); if (b) b.disabled = !!s.busy;
  },
  schedSend() {
    const s = SIM.s; if (s.busy || s.schedSent) return;
    if (s._lpBlockUntil && Date.now() < s._lpBlockUntil) return;   // 길게 누르기 직후의 클릭은 무시해요
    const t = s.schedText.trim();
    if (!s.schedTime) { Snd.err(); SIM.flash('보내기 버튼을 길게 누르거나 ＋ 메뉴에서 [예약 발송]으로 내일 오전 9시를 먼저 골라요.', 'bad'); return; }
    if (!t) { SIM.flash('내일 일정 안내 내용을 적어 주세요.', 'bad'); return; }
    if (!/내일/.test(t) || !/(9\s*시|9:00)/.test(t)) { Snd.err(); SIM.flash('‘내일 오전 9시’ 일정이라는 내용을 꼭 넣어 주세요.', 'bad'); return; }
    if (s.schedTime.indexOf('내일 오전 9시') < 0) { Snd.err(); SIM.flash('예약 시간을 다시 확인해요. 내일 오전 9시예요.', 'bad'); return; }
    s.busy = true; s.schedSent = true;
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '예약 발송 · ' + s.schedTime });
    s.threads.teacher.msgs.push({ t: 'sys', x: '🕘 예약 문자를 등록했어요. ' + s.schedTime + '에 보내집니다.' });
    s.manner = Math.min(100, s.manner + 8);
    s.route.push('내일 오전 9시 일정을 예약 문자로 예약');
    Snd.send(); this.upd();
    this.typingThen('teacher', [{ t: 'in', x: '네, 예약 문자 잘 받았어요! 내일 오전 9시에 받을게요. 오늘 정말 수고했어요 😊' }], [1200]);
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.busy = false; s.cleared = true; this.upd(); this.finish();
    }, 2500);
  },
  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '한 번에 끝낸 안전 보고 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '현장 단서: 2번 칸 파란 도구함 · 앞치마의 다른 학생 이름표 확인',
      s.hideType === 'mosaic' ? '이름표를 모자이크로 가려서 사진을 만들었어요' : '자르기로 이름표를 잘라낸 사진을 만들었어요',
      '실습 담당 선생님과 1:1 대화로 2번 선반 위치를 보고하고, 다시 묻는 칸 번호에도 답했어요',
      s.route.some(r => r.indexOf('친구에게는') === 0) ? '단체방 친구에게는 이름표를 가린 사진만 공유했어요' : '단체방 친구의 원본 사진 요청은 선생님 확인용이라며 정중히 거절했어요',
      '선생님께 내일 오전 9시 일정을 예약 문자로 보내 드렸어요',
      n === 0 ? '실수 없이 한 번에 안전하게 보고했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '보고 완료!', sum });
  },
};
window.L12_SIM_CTRL = window.L12_SIM_CTRL || {};
window.L12_SIM_CTRL.F01 = F01;
