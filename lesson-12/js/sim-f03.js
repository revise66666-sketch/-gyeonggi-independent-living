/* ============================================================
   실전 3 (F03) · 보내기에 실패한 제출물을 마감 전에 전달해요
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '마감 전에 제출물 전달하기',
  title: '마감 전에 제출물 전달하기',
  loc: '방송실', time: '오후 4:55', world: 'img/w-f03.jpg',
  note: '📱 문자·파일함을 눌러 조작해요',
  intro: {
    situation: '방송반 포스터 최종본을 오늘 오후 5시까지 지도 교사에게 보내야 해요. 그런데 파일이 너무 커서 문자 전송이 실패했어요!',
    missions: ['전송 실패 원인을 찾고 압축·대체 제출함으로 전달하기', '음성으로 완료 보고하기', '1분 안에 수정본 다시 보내고 단체방에 제출 완료 공유하기'],
  },
  /* 단독 장면 컷(1280×720) 4컷 — 흐릿한 2×2 시트 대신 풀프레임 고화질 */
  scenes: {
    base: { z: 1, label: '방송실' },
    laptop: { img: 'img/sc-f03-laptop.jpg', label: '노트북 앞 · 제출 공지' },
    mic: { img: 'img/sc-f03-mic.jpg', label: '방송용 마이크 앞' },
    tense: { img: 'img/sc-f03-tense.jpg', time: 'dusk', label: '오후 5시 · 마감이 다가와요!', hotIds: ['phone', 'teacher'], hotPos: { phone: [44, 76], teacher: [24, 46] } },
    success: { img: 'img/sc-f03-success.jpg', label: '제출 성공! 해냈어요', hotIds: ['phone'], hotPos: { phone: [52, 76] } },
    compress: { img: 'img/sc-f03-compress.jpg', label: '용량 줄이기 · 압축' },
    voice: { img: 'img/sc-f03-voice.jpg', label: '음성으로 완료 보고' },
    fix: { img: 'img/sc-f03-fix.jpg', label: '1분 안에 수정본 재전송' },
  },
  FILES: [
    { name: '포스터_초안.pdf', sub: '초안 · 3.1MB', ok: false, err: '공지에서 요청한 버전은 최종본이에요.' },
    { name: '포스터_최종.pdf', sub: '최종 · 24.0MB', ok: true },
    { name: '지난주_포스터.pdf', sub: '지난주 · 2.8MB', ok: false, err: '오늘 제출할 포스터를 골라요.' },
  ],
  FIXFILE: { name: '포스터_최종_수정.pdf', sub: '수정본 · 팀원 이름 추가 · 8.8MB', ok: true, fix: true },
  listFiles(s) { return s.fixAsked ? this.FILES.concat([this.FIXFILE]) : this.FILES; },

  init(s) {
    s.app = 'home'; s.thread = null; s.clock = '4:55'; s.batt = 18; s.wifi = true;
    s.safety = 72; s.manner = 70; s.leftMin = 4;
    s.bag = [{ icon: '📌', name: '방송반 제출 공지', sub: '지도 교사에게 1:1로 보내요 · 오늘 오후 5시까지 · 전송이 안 되면 학교 대체 제출함을 이용해요.' }];
    s.hots = { desk: false, mic: false, phone: false, teacher: false };
    s.threads = {
      group: { name: '방송반 단체방', sub: '참여자 9명 · 문자', av: '방', hue: 265, unread: 1, readNotice: false, msgs: [
        { t: 'date', x: '오늘 오후 4:40' }, { t: 'sys', x: '📌 고정 공지 · 방송반 포스터 제출' }, { t: 'in', x: '필요한 제출 안내는 위에 고정했어요.', by: '부장' }] },
      teacher: { name: '방송반 지도 교사', sub: '문자 · 1:1', av: '교', hue: 150, unread: 1, msgs: [
        { t: 'date', x: '오늘 오후 4:40' }, { t: 'in', x: '포스터 최종본은 오늘 5시까지 받아요.' }] },
    };
    s.text = ''; s.lastChip = ''; s.sw = [false, false, false];
    s.attach = null; s.tray = false; s.fileSheet = false;
    s.attempted = false; s.failed = false; s.causeSeen = false;
    s.compressPct = 0; s.compressed = false; s.resendFails = 0;
    s.delivered = false; s.via = null; s.portalSel = null; s.portalDone = false;
    s.voicePhase = 'idle'; s.voiceText = ''; s.voiceSent = false; s.reportAsked = false;
    s.voiceTap = false; s.voiceWillCancel = false; s.voiceStartY = 0; s.voiceStartT = 0;
    s.fixAsked = false; s.fixSent = false; s.fixLeft = 60; s.fixTimeUp = false; s._fixT = null;   // 돌발: 1분 안에 수정본
    s.shareShown = false; s.shareDone = false; s.shareVote = null;                              // 단체방 제출 완료 공유
    s.cleared = false; s.mistakes = []; s.route = []; s.typing = false; s.busy = false;
  },

  sizeMB() { const s = SIM.s; return Math.max(6.0, 24.0 - 18.0 * (s.compressPct / 100)); },

  hud(s) {
    let timer = '';
    if (s.failed && !s.delivered) timer = `<span class="timer hot">⏰ 마감까지 <b>${s.leftMin}분</b></span>`;
    else if (s.fixAsked && !s.fixSent) timer = `<span class="timer hot">⏰ 수정본 <b>0:${String(Math.max(0, s.fixLeft)).padStart(2, '0')}</b></span>`;
    return {
      time: '오후 ' + s.clock, timer, safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.cleared ? 'happy' : ((s.failed && !s.delivered) || (s.fixAsked && !s.fixSent)) ? 'warn' : 'ok',
      goals: [
        { t: '제출 공지·대체 제출함 확인하기', done: s.threads.group.readNotice || s.hots.desk },
        { t: '지도 교사에게 최종본 보내기 시도', done: s.attempted },
        { t: '전송 실패 원인 파악하기', done: s.causeSeen },
        { t: '압축하거나 대체 제출함으로 마감 전에 전달하기', done: s.delivered },
        { t: '완료 보고 음성 메시지 보내기', done: s.voiceSent },
        { t: '1분 안에 수정본 다시 보내기', done: s.fixSent },
        { t: '단체방에 제출 완료 공유하기', done: s.shareDone },
        { t: '완료 확인', done: s.cleared },
      ],
    };
  },
  hots(s) {
    const hs = [
      { id: 'desk', x: 44, y: 66, label: '노트북 · 제출 공지', done: s.hots.desk },
      { id: 'mic', x: 48, y: 50, label: '방송용 마이크', done: s.hots.mic },
      { id: 'phone', x: 58, y: 77.5, label: s.hots.phone ? '휴대전화 (켜짐)' : '책상 위 스마트폰', done: s.hots.phone },
    ];
    if (s.hots.teacher && !s.cleared) hs.push({ id: 'teacher', x: 21, y: 42, label: '지도 교사', urgent: true, isNew: true });
    return hs;
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'desk') {
      const first = !s.hots.desk; s.hots.desk = true; s.threads.group.readNotice = true;
      this.upd();
      SIM.focus('laptop');
      SIM.zoom('방송반 제출 공지', first ? '단서 획득 · 오후 5시 마감, 대체 제출함 있음' : '', { icon: '💻', name: '방송실 노트북 · 제출 공지' });
      if (first) Snd.ok();
    } else if (id === 'mic') {
      s.hots.mic = true; this.upd();
      SIM.focus('mic');
      SIM.dlg({ face: '🎙️', who: '방송용 마이크', text: '방송실 마이크예요. 지금은 녹음할 게 없어요. <b>문자 앱의 마이크</b>로 완료 보고를 음성으로 보낼 수 있어요.', buttons: [{ t: '알겠어요', pri: true, fn: () => { SIM.unfocus(); this.upd(); } }] });
    } else if (id === 'phone') {
      s.hots.phone = true; s.app = 'home'; s.thread = null; Snd.pop(); this.upd();
      SIM.flash('휴대전화 확인! 방송반 단체방에 고정 공지가 있어요.', 'good');
    } else if (id === 'teacher') {
      SIM.focus('tense');
      this.talkWithTeacher();
    }
  },
  /* ---------- 인물 클릭: 멀티턴 대화 모드 ---------- */
  talkWithTeacher() {
    TALK.start({
      who: '방송반 지도 교사', av: '👩‍🏫', role: '지도 교사와 대화',
      steps: [
        { say: '학생, <b>5시가 다 됐어요.</b> 포스터는 아직 안 왔어요. 어떻게 할까요?',
          choices: [
            { t: '죄송합니다. 용량을 줄여 다시 보내거나 대체 제출함으로 보낼게요.', after: '좋아요. 지금은 24MB예요. 문자로는 10MB까지 보낼 수 있어요.' },
            { t: '같은 파일을 한 번 더 보내 볼게요.', bad: '같은 크기로 다시 보내면 또 실패해요. 원인을 먼저 해결해요.' },
            { t: '포스터를 새로 만들어야 하나요?', bad: '새로 만들 필요 없어요. 용량을 줄이거나 대체 제출함을 쓰면 돼요.' },
          ] },
        { say: '문자로 보낼 수 있는 파일 크기는 몇 MB까지일까요?',
          choices: [
            { t: '10MB까지요. 지금 파일은 24MB라서 너무 커요.', after: '맞아요. 10MB 이하로 줄이거나 대체 제출함을 이용해요.' },
            { t: '24MB까지 보낼 수 있어요.', bad: '아니에요. 문자 첨부는 10MB까지예요.' },
            { t: '50MB까지 보낼 수 있어요.', bad: '아니에요. 10MB까지예요.' },
          ] },
        { say: '그럼 지금 바로 어떻게 하면 마감 전에 닿을 수 있을까요?',
          choices: [
            { t: '용량 줄이기로 압축하거나, 대체 제출함에 올리겠습니다.', after: '좋아요. 어느 쪽이든 마감 전에 전달하면 돼요. 서둘러요!' },
            { t: '선생님이 오실 때까지 기다려 볼게요.', bad: '기다리면 5시가 지나요. 지금 바로 보내야 해요.' },
          ] },
      ],
      closing: '지금 문자를 확인해서 마감 전에 보내 봐요.',
      endNote: '마감은 오늘 오후 5시 · 안 되면 학교 대체 제출함을 이용해요.',
      onDone: () => { const s = SIM.s; s.app = 'thread'; s.thread = 'teacher'; this.upd(); },
    });
  },
  onStart() {
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 방송반 단체방', text: '📌 제출 안내가 고정돼 있어요. 오늘 오후 5시까지!', onclick: 'F03.openThread("group")', stay: 6500 });
  },

  phoneHtml() {
    const s = SIM.s;
    const st = phStatus(s.clock, s.batt, s.wifi);
    if (s.app === 'home') return st + this.homeHtml();
    if (s.app === 'msgs') return st + this.listHtml();
    if (s.app === 'thread') return st + this.threadHtml();
    if (s.app === 'files') return st + this.filesHtml();
    if (s.app === 'portal') return st + this.portalHtml();
    return st;
  },
  homeHtml() {
    const s = SIM.s;
    const un = (s.threads.group.unread ? 1 : 0) + (s.threads.teacher.unread ? 1 : 0);
    const app = (k, ico, name, bg, badge) => `<button class="hs-app" onclick="F03.openApp('${k}')"><span class="ai" style="background:${bg}">${ico}</span>${badge ? `<span class="bdg">${badge}</span>` : ''}<span>${name}</span></button>`;
    return `<div class="home-scr">
      <div class="hs-clock"><b>${esc(s.clock)}</b><span>수요일 · 방송실</span></div>
      <div class="hs-grid">
        ${app('msgs', '💬', '문자', '#34c759', un)}
        ${app('files', '📁', '파일함', '#3f8cff', 0)}
        ${app('portal', '🏫', '대체 제출함', '#ff9f0a', 0)}
        <button class="hs-app" onclick="SIM.flash('배터리가 18% 남았어요. 문자와 파일함으로 제출해요.','')"><span class="ai" style="background:#30b0c7">📞</span><span>전화</span></button>
      </div>
      <div style="margin-top:auto;margin-bottom:6%;text-align:center;font-size:9px;font-weight:700;color:#3d4a60">배터리 18% · 오후 5시 전에 제출해야 해요</div>
    </div>`;
  },
  openApp(k) { const s = SIM.s; Snd.click(); SIM.hidePush(); s.app = k; if (k === 'files') s.fileSheet = true; this.upd(); },
  backApp() { const s = SIM.s; Snd.click(); s.app = 'thread'; this.upd(); },
  listHtml() {
    const s = SIM.s, t = s.threads;
    const row = (k, th) => `<button class="th" onclick="F03.openThread('${k}')">
      <span class="av" style="background:${hueBg(th.hue)};color:${hueFg(th.hue)}">${esc(th.av)}</span>
      <span class="tx"><b>${esc(th.name)}</b><small>${esc(this.preview(th))}</small></span>
      ${th.unread ? '<span class="unread"></span>' : ''}<span class="tm">4:40</span></button>`;
    return phHeader({ title: '문자', sub: '메시지', av: '💬', hue: 140, onback: 'F03.openApp("home")', menu: false }) +
      `<div class="ph-body" style="padding-top:2%"><div class="th-list">${row('group', t.group)}${row('teacher', t.teacher)}</div></div>`;
  },
  preview(th) {
    const m = [...th.msgs].reverse().find(x => x.t === 'in' || x.t === 'out');
    if (!m) return th.sub;
    if (m.t === 'voice') return '🎤 음성 메시지';
    return (m.t === 'out' ? '나: ' : '') + m.x;
  },
  openThread(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    s.app = 'thread'; s.thread = k; s.threads[k].unread = 0;
    if (k === 'group') { s.threads.group.readNotice = true; }
    this.upd();
  },
  threadHtml() {
    const s = SIM.s, th = s.threads[s.thread], k = s.thread;
    let extra = '';
    if (k === 'group') {
      extra = `<div class="card hi" style="margin-bottom:4px"><b>📌 고정 공지 · 방송반 포스터 제출</b>지도 교사에게 <b style="display:inline">1:1</b>로 · <b style="display:inline">오늘 오후 5시</b>까지<br>전송이 안 되면 <b style="display:inline">학교 대체 제출함</b>을 이용해요.</div>`;
    }
    let msgs = th.msgs.map((m, i) => {
      if (m.t === 'out' && m.fail) {
        const label = m.compressed ? `${m.name} · ${m.mb}MB` : `${m.name} · ${m.mb}MB`;
        return `<div class="bub-row out"><div class="col"><div class="bub out" style="background:#c0202c"><div class="bub-att" style="margin-top:0;color:#fff;border-color:rgba(255,255,255,.4)"><span class="ic">📄</span><div>${esc(label)}<small>전송 실패 · 눌러서 원인 보기</small></div></div></div>
          <div class="bub-st err right">⚠ 전송 실패 · 다시 시도</div>
          <button class="mini-btn danger" style="margin-top:2px" onclick="F03.failInfo()">전송 실패 세부 정보</button></div></div>`;
      }
      if (m.t === 'out' && m.okfile) {
        return `<div class="bub-row out"><div class="col"><div class="bub out"><div class="bub-att" style="margin-top:0"><span class="ic">📄</span><div>${esc(m.name)} · ${esc(m.mb)}MB<small>전송됨</small></div></div></div><div class="bub-st right">전송됨 ✓</div></div></div>`;
      }
      if (m.t === 'poll') {
        return `<div class="poll"><div class="poll-t">📊 ${esc(m.title)}</div>
          ${m.options.map((o, j) => `<button class="poll-o ${s.shareVote === j ? 'sel' : ''}" onclick="F03.sharePick(${j})"><span class="rd"></span>${esc(o)}</button>`).join('')}
          ${s.shareDone ? `<div class="act-ok">✓ 투표 완료: ${esc(m.options[s.shareVote])}</div>` : ''}</div>`;
      }
      return msgHtml(m);
    }).join('');
    const head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F03.openApp("msgs")', onmenu: k === 'teacher' ? 'F03.teacherInfo()' : undefined, prof: k === 'teacher' ? 'F03.teacherInfo()' : undefined });
    return head + `<div class="ph-body">${extra}${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${this.footHtml()}</div>`;
  },
  teacherInfo() {
    SIM.dlg({ face: '👩‍🏫', who: '방송반 지도 교사', text: '저장된 연락처 · 기관 번호 02-1234-••••<br>오늘 오후 5시까지 포스터 최종본을 1:1로 받아요. <b>대체 제출함</b>도 열려 있어요.', buttons: [{ t: '닫기', pri: true, fn: () => {} }], sound: false });
  },
  failInfo() {
    const s = SIM.s;
    if (!s.causeSeen) { s.causeSeen = true; s.route.push('전송 실패 원인: 첨부 용량 초과(24MB > 10MB)'); }
    SIM.dlg({ face: '⚠️', who: '전송 실패 세부 정보', text: '오후 4시 56분 · 포스터_최종.pdf<br>파일이 <b>24.0MB</b>예요. 문자로 보낼 수 있는 크기는 <b>10MB까지</b>예요.<br>→ 용량을 줄여 다시 보내거나, <b>학교 대체 제출함</b>으로 보내요.', tip: '단서 획득 · 원인은 첨부 용량 초과', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
  },

  /* compose footer */
  footHtml() {
    const s = SIM.s, k = s.thread;
    if (k === 'group') {
      if (s.shareDone) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 제출 완료 공유 끝!</span></div>`;
      if (s.shareShown) return `<div class="cmp"><span class="inp">위 투표에서 ‘제출 완료 ✅’를 골라요</span></div>`;
      return `<div class="cmp"><span class="inp">공지를 확인했어요. 지도 교사에게 1:1로 보내요</span></div>`;
    }
    if (s.cleared) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 모든 제출과 공유까지 끝!</span></div>`;
    if (s.fixSent) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    if (s.fixAsked) return this.fixFoot();
    if (s.voiceSent) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    // 음성 보고 단계
    if (s.reportAsked) {
      if (s.voicePhase === 'rec') {
        const bars = Array.from({ length: 14 }, () => '<i></i>').join('');
        const msg = s.voiceTap ? '연습용 녹음 중… 2초 뒤 자동으로 보내요' : (s.voiceWillCancel ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소');
        return `<div class="rec-row"><span class="rec-wave">${bars}</span><span class="rec-time" id="recTime">0:00</span></div>
          <div class="rec-tip ${s.voiceWillCancel ? 'cancel' : ''}" id="recTip">${msg}</div>
          ${s.voiceTap ? `<div style="text-align:center;margin-top:4px"><button class="rec-mini" id="recCancelBtn" onclick="F03.recCancel()">취소</button></div>` : `<div class="act-hint" style="margin:4px 0 0;color:#7b8794;text-align:center">녹음 중… ${s.voiceWillCancel ? '손을 떼면 취소돼요' : '손을 떼면 보내요'}</div>`}`;
      }
      return `<div style="text-align:center"><div class="act-hint" style="text-align:left">🎙️ 마이크를 누르고 있는 동안 완료 보고를 말하고, 손을 떼면 보내져요. (위로 밀면 취소)</div>
        <button class="mic-big" id="micBtn" onpointerdown="F03.recDown(event)" onpointerup="F03.recUp(event)" onpointermove="F03.recMove(event)" onpointercancel="F03.recUp(event)" oncontextmenu="return false" onclick="F03.recTap(event)" aria-label="음성 녹음">🎤</button>
        <div class="act-hint" style="margin:4px 0 0;color:#7b8794">“선생님, 포스터 최종본을 다시 보냈습니다.”<br>짧게 한 번 탭 = 연습용 2초 녹음 → 자동 전송</div></div>`;
    }
    if (s.delivered) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
    const needSw = !s.sw.every(Boolean);
    const chips = ['선생님, 방송반 포스터 최종본을 보냅니다.', '확인 부탁드립니다.', '아직 초안입니다.'];
    const comp = (s.failed && !s.compressed) ? `<div class="sl-panel">
        <div style="display:flex;justify-content:space-between;font-size:clamp(8.5px,1.12vh,11px);font-weight:800"><span>🗜️ 용량 줄이기 (10MB 이하)</span><span id="cmpMb">${this.sizeMB().toFixed(1)}MB</span></div>
        <input class="sl-range" type="range" min="0" max="100" value="${s.compressPct}" oninput="F03.compress(this.value)" aria-label="용량 줄이기">
        <div class="sl-cap"><span>원본 24.0MB</span><span id="cmpPct">${s.compressPct}%</span><span>6.0MB</span></div>
        <div style="display:flex;gap:5px;margin-top:3px">
          <button class="mini-btn" style="flex:1" onclick="F03.openApp('portal')">🏫 대체 제출함</button>
          <button class="mini-btn pri" id="cmpBtn" onclick="F03.send()" ${this.sizeMB() <= 10 ? '' : 'disabled'}>압축해서 다시 보내기</button>
        </div>
      </div>` : '';
    return `${s.tray ? this.trayHtml() : ''}${comp}
      <div class="sw-list">${['받는 사람: 방송반 지도 교사 (1:1)', '최종본 파일 확인', '예절 말투로 보고'].map((t, i) => `<button class="sw-row ${s.sw[i] ? 'on' : ''}" onclick="F03.sw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>
      ${s.attach ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">📄</span><div>${esc(s.attach.name)} · <span id="attMb">${esc(s.attach.mb)}</span>MB<small id="attNote">${s.compressed ? '압축 완료 · 10MB 이하 ✓' : (s.failed ? '24.0MB · 10MB보다 커요' : '최종본')}</small></div></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F03.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F03.tray()">＋</button>
        <textarea class="ta" id="ta" rows="1" placeholder="제출할 내용을 써 보세요" oninput="F03.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F03.send()" ${needSw || !s.text.trim() || s.busy ? 'disabled' : ''}>➤</button>
      </div>
      ${needSw ? `<div class="act-err" style="color:#7b8794">안전 스위치 3개를 모두 켜야 보낼 수 있어요</div>` : ''}`;
  },
  fixFoot() {
    const s = SIM.s;
    const needSw = !s.sw.every(Boolean);
    const chips = ['선생님, 팀원 이름을 넣은 수정본 파일을 다시 보냈습니다.', '수정본 첨부합니다. 확인 부탁드립니다.', '아까 보낸 파일 그대로예요.'];
    return `${s.tray ? this.trayHtml() : ''}
      ${s.fixLeft <= 0 ? `<div class="act-err">⏰ 1분이 지났어요. 지금이라도 빨리 수정본을 보내요!</div>` : `<div class="act-hint">⏰ 1분 안에 수정본을 다시 보내요</div>`}
      <div class="sw-list">${['받는 사람: 방송반 지도 교사 (1:1)', '수정본 파일 확인', '예절 말투로 보고'].map((t, i) => `<button class="sw-row ${s.sw[i] ? 'on' : ''}" onclick="F03.sw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>
      ${s.attach && s.attach.fix ? `<div class="bub-att" style="margin:0 0 5px"><span class="ic">📄</span><div>${esc(s.attach.name)} · 8.8MB<small>수정본 · 팀원 이름 추가 ✓</small></div></div>` : ''}
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F03.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <button class="plus" onclick="F03.tray()">＋</button>
        <textarea class="ta" id="ta" rows="1" placeholder="수정본을 보내며 할 말을 써 보세요" oninput="F03.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F03.send()" ${needSw || !s.text.trim() || s.busy ? 'disabled' : ''}>➤</button>
      </div>
      ${needSw ? `<div class="act-err" style="color:#7b8794">안전 스위치 3개를 모두 켜야 보낼 수 있어요</div>` : ''}`;
  },
  trayHtml() {
    return `<div class="chips-row" style="flex-wrap:wrap;gap:4px;margin-bottom:5px">
      <button class="qchip" onclick="F03.openApp('files');F03.trayClose()">📁 내 파일함</button>
      <button class="qchip" onclick="SIM.flash('갤러리에는 제출할 포스터 파일이 없어요. 파일함에서 골라요.','bad')">📷 갤러리</button>
      <button class="qchip" onclick="SIM.flash('음성은 완료 보고 때 보내요.','')">🎙️ 음성 녹음</button>
      <button class="qchip" onclick="F03.bagView()">🎒 가방</button></div>`;
  },
  bagView() {
    const s = SIM.s; if (!s.bag.length) return;
    Snd.click(); s.tray = false; this.upd();
    SIM.showItem(s.bag[0], '가방의 공지는 안내 카드예요. 파일은 파일함에서 골라요.');
  },
  tray() { const s = SIM.s; Snd.tap(); s.tray = !s.tray; this.upd(); },
  trayClose() { const s = SIM.s; s.tray = false; },

  /* files app (내 파일함) */
  filesHtml() {
    const s = SIM.s;
    return phHeader({ title: '내 파일함', sub: '방송반 · 포스터', av: '📁', hue: 215, onback: 'F03.backApp()', menu: false }) +
      `<div class="app-body">
        ${this.listFiles(s).map((f, i) => `<button class="file-row" onclick="F03.pickFile(${i})"><span class="fi">📄</span><span class="ft"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small></span></button>`).join('')}
        <div class="ed-cap">${s.fixAsked ? '지도 교사가 요청한 <b>수정본</b>은 포스터_최종_수정.pdf예요.' : '공지에서 요청한 것은 ‘오늘 제출할 포스터 최종본’이에요.'}</div>
      </div>`;
  },
  pickFile(i) {
    const s = SIM.s, list = this.listFiles(s), f = list[i]; if (!f) return;
    if (f.fix) {
      Snd.ok(); s.attach = { name: f.name, mb: '8.8', fix: true }; s.app = 'thread'; s.thread = 'teacher'; s.tray = false;
      this.upd();
      SIM.flash('포스터_최종_수정.pdf를 첨부했어요. (8.8MB · 10MB 이하)', 'good');
      return;
    }
    if (!f.ok) { Snd.err(); SIM.flash(f.err, 'bad'); return; }
    if (s.fixAsked) { Snd.err(); SIM.flash('지도 교사가 요청한 것은 수정본(포스터_최종_수정.pdf)이에요.', 'bad'); return; }
    Snd.ok(); s.attach = { name: f.name, mb: '24.0' }; s.app = 'thread'; s.thread = 'teacher'; s.tray = false;
    this.upd();
    SIM.flash('포스터_최종.pdf를 첨부했어요. (24.0MB)', 'good');
  },

  /* 대체 제출함 */
  portalHtml() {
    const s = SIM.s;
    return phHeader({ title: '학교 대체 제출함', sub: '방송반 포스터 · 오늘 오후 5시 마감', av: '🏫', hue: 30, onback: 'F03.openApp("home")', menu: false }) +
      `<div class="app-body">
        <div class="card hi"><b>학교 대체 제출함</b>문자로 전송이 안 될 때 여기에 올려요. 오늘 <b style="display:inline">오후 5시</b> 마감 · 지금 ${esc(s.clock)}</div>
        ${s.portalDone ? `<div class="card ok"><b>✓ 접수 완료</b>포스터_최종.pdf · 오후 ${esc(s.clock)}<br>지도 교사가 열 수 있는 파일로 접수됐어요.</div>` : `
        ${this.FILES.map((f, i) => `<button class="file-row" onclick="F03.portalPick(${i})" style="${s.portalSel === i ? 'border-color:#1b64da;background:#e8f3ff' : ''}"><span class="fi">${s.portalSel === i ? '✅' : '📄'}</span><span class="ft"><b>${esc(f.name)}</b><small>${esc(f.sub)}</small></span></button>`).join('')}
        <button class="mini-btn pri" onclick="F03.portalSubmit()" ${s.portalSel == null ? 'disabled' : ''}>제출하기</button>`}
      </div>`;
  },
  portalPick(i) {
    const s = SIM.s, f = this.FILES[i];
    if (!f.ok) { Snd.err(); SIM.flash(i === 0 ? '마감 전에 최종본을 올려요.' : '오늘 제출할 포스터를 골라요.', 'bad'); return; }
    Snd.click(); s.portalSel = i; this.upd();
  },
  portalSubmit() {
    const s = SIM.s; if (s.portalSel !== 1) { Snd.err(); return; }
    s.portalDone = true; s.delivered = true; s.via = 'portal';
    s.route.push('학교 대체 제출함으로 마감 전에 제출');
    Snd.ok(); this.upd();
    SIM.scene('success');
    SIM.flash('대체 제출함에 접수됐어요! 선생님께 완료 보고를 해요.', 'good');
    setTimeout(() => {
      if (!SIM.s) return;
      s.threads.teacher.msgs.push({ t: 'in', x: '제출함에서 최종본 확인했어요. 잘 받았습니다.' });
      s.manner = Math.min(100, s.manner + 8);
      this.upd(); this.askReport();
    }, 1400);
  },

  sw(i) { const s = SIM.s; Snd.click(); s.sw[i] = !s.sw[i]; this.upd(); },
  /* 자유 입력 정밀 채점(checkFreeText) — 통과하면 ok:true, 아니면 빠진 내용 힌트를 띄워요 */
  checkText(t, key) {
    const rule = window.L12_FT && window.L12_FT[key];
    if (!rule || !window.FreeTextCheck) return { ok: true };
    const r = window.FreeTextCheck.checkFreeText(t, rule);
    if (r.ok) return r;
    Snd.err();
    const miss = (r.missing || []).map(m => m.hint || m.label).join(' / ');
    SIM.flash(r.status === 'partial' ? '거의 다 왔어요! 빠진 내용: ' + miss : r.message, 'bad');
    return r;
  },
  type(v) { const s = SIM.s; s.text = v; const b = document.getElementById('sendBtn'); if (b) b.disabled = !s.sw.every(Boolean) || !v.trim() || s.busy; },
  chip(c) {
    const s = SIM.s, cur = s.text.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.text = c;
    else if (cur.indexOf(c) < 0) s.text = cur + ' ' + c;
    const ta = document.getElementById('ta'); if (ta) ta.value = s.text;
    const b = document.getElementById('sendBtn'); if (b) b.disabled = !s.sw.every(Boolean) || !s.text.trim();
  },
  send() {
    const s = SIM.s; if (s.busy) return;
    if (s.fixAsked && !s.fixSent) { this.sendFix(); return; }
    const t = s.text.trim();
    if (!t) { SIM.flash('제출할 내용을 적어 주세요.', 'bad'); return; }
    if (!s.sw.every(Boolean)) { SIM.flash('안전 스위치 3개를 모두 켜야 보내요.', 'bad'); Snd.err(); return; }
    if (!this.checkText(t, 'F03_SEND').ok) return;
    if (!s.attach) { Snd.err(); SIM.flash('＋를 눌러 파일함에서 포스터_최종.pdf를 첨부해요.', 'bad'); return; }
    // 전송 시도
    if (!s.compressed) {
      // 용량 초과 → 전송 실패 (재전송도 실패)
      s.busy = true; s.attempted = true; s.failed = true;
      s.threads.teacher.msgs.push({ t: 'out', fail: true, name: s.attach.name, mb: '24.0' });
      Snd.send();
      SIM.scene('tense');
      setTimeout(() => {
        if (!SIM.s) return;
        Snd.err(); s.busy = false;
        s.clock = s.resendFails > 0 ? s.clock : '4:56';
        if (s.resendFails > 0) {
          s.leftMin = Math.max(1, s.leftMin - 1);
          s.safety = Math.max(0, s.safety - 6); s.manner = Math.max(0, s.manner - 6);
          s.mistakes.push('용량을 줄이지 않고 다시 보내 또 실패');
          this.upd();
          SIM.flash('또 전송 실패! 24.0MB는 너무 커요. 용량을 줄이거나 대체 제출함을 써요.', 'bad');
          s.threads.teacher.msgs.push({ t: 'in', x: '😟 학생, 아직 파일이 안 왔어요. 5시가 다 됐어요!' });
          s.hots.teacher = true;
          SIM.showPush({ icon: '💬', color: '#c0202c', title: '문자 · 방송반 지도 교사', text: '학생, 아직 파일이 안 왔어요. 5시가 다 됐어요!', onclick: 'F03.openThread("teacher")' });
          this.upd();
        } else {
          this.upd();
          SIM.flash('전송 실패! 파일이 너무 커요. 실패한 말풍선을 눌러 보세요.', 'bad');
          SIM.showPush({ icon: '💬', color: '#c0202c', title: '문자 · 방송반 지도 교사', text: '아직 안 왔어요? 5시 마감이에요!', onclick: 'F03.openThread("teacher")' });
        }
        s.resendFails++;
      }, 900);
      return;
    }
    // 압축된 파일 전송 성공
    s.busy = true; s.attempted = true;
    const mb = this.sizeMB().toFixed(1);
    s.threads.teacher.msgs.push({ t: 'out', okfile: true, name: s.attach.name, mb });
    s.delivered = true; s.via = 'compress';
    s.route.push(`용량 ${mb}MB로 압축해 마감 전에 재전송`);
    s.safety = Math.min(100, s.safety + 8); s.manner = Math.min(100, s.manner + 8);
    Snd.send(); this.upd();
    SIM.scene('success');
    s.typing = true; this.upd();
    setTimeout(() => {
      if (!SIM.s) return;
      s.typing = false; s.threads.teacher.msgs.push({ t: 'in', x: '확인했어요. 잘 받았습니다. 고생했어요!' });
      Snd.ping(); s.busy = false; this.upd(); this.askReport();
    }, 1500);
  },
  askReport() {
    const s = SIM.s; if (s.reportAsked) return;
    setTimeout(() => {
      if (!SIM.s || s.cleared) return;
      s.reportAsked = true; s.voicePhase = 'idle'; this.upd();
      SIM.flash('전달 완료! 이제 마이크를 눌러 완료 보고를 음성으로 보내요.', 'good');
    }, 1700);
  },

  /* compression slider */
  compress(v) {
    const s = SIM.s; s.compressPct = +v;
    const mbEl = document.getElementById('cmpMb'); if (mbEl) mbEl.textContent = this.sizeMB().toFixed(1) + 'MB';
    const pctEl = document.getElementById('cmpPct'); if (pctEl) pctEl.textContent = s.compressPct + '%';
    const b = document.getElementById('cmpBtn');
    if (b) b.disabled = this.sizeMB() > 10;
    if (this.sizeMB() <= 10 && !s.compressed) {
      s.compressed = true; Snd.ok();
      if (s.attach) s.attach.mb = this.sizeMB().toFixed(1);
      const note = document.getElementById('attNote'); if (note) note.textContent = '압축 완료 · 10MB 이하 ✓';
      const mb2 = document.getElementById('attMb'); if (mb2) mb2.textContent = this.sizeMB().toFixed(1);
      if (s.failed && !s.route.some(r => r.indexOf('압축') === 0)) s.route.push('용량 줄이기 슬라이더로 24.0MB → 10MB 이하로 압축');
      if (!s._cutCmp) { s._cutCmp = true; SIM.cut('compress', 2200); }
    } else if (this.sizeMB() > 10 && s.compressed) {
      s.compressed = false;
      if (s.attach) s.attach.mb = '24.0';
      const note = document.getElementById('attNote'); if (note) note.textContent = '24.0MB · 10MB보다 커요';
    }
    // 압축 패널은 매번 다시 그리지 않고 아래 여백만 갱신
  },
  /* voice report — 누르고 있는 동안 녹음 · 떼면 전송 · 위로 밀면 취소 · 짧게 한 번 탭 = 연습용 2초 */
  _recTick() {
    const s = SIM.s;
    s._ri = setInterval(() => {
      s.recSec += 0.25;
      const el = document.getElementById('recTime'); if (el) el.textContent = '0:' + String(Math.min(59, Math.floor(s.recSec))).padStart(2, '0');
    }, 250);
  },
  _detachMic() {
    if (this._fm) { window.removeEventListener('pointermove', this._fm); this._fm = null; }
    if (this._fu) { window.removeEventListener('pointerup', this._fu); window.removeEventListener('pointercancel', this._fu); this._fu = null; }
  },
  recDown(e) {
    const s = SIM.s; if (!s || s.busy || s.voicePhase === 'rec' || !s.reportAsked) return;
    if (e && e.preventDefault) e.preventDefault();
    s.voicePhase = 'rec'; s.voiceTap = false; s.voiceWillCancel = false; s.recSec = 0;
    s.voiceStartY = e && e.clientY != null ? e.clientY : 0; s.voiceStartT = Date.now();
    Snd.rec(); this.upd(); this._recTick();
    this._fm = (ev) => {
      if (SIM.s !== s || s.voicePhase !== 'rec' || s.voiceTap) return;
      const will = ((s.voiceStartY || 0) - (ev.clientY || 0)) >= 40;
      if (will !== s.voiceWillCancel) {
        s.voiceWillCancel = will;
        const t = document.getElementById('recTip');
        if (t) { t.textContent = will ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소'; t.classList.toggle('cancel', will); }
      }
    };
    this._fu = () => { F03._recRelease(); };
    window.addEventListener('pointermove', this._fm);
    window.addEventListener('pointerup', this._fu);
    window.addEventListener('pointercancel', this._fu);
  },
  recMove() {},
  recUp() {},
  _recRelease() {
    this._detachMic();
    const s = SIM.s; if (!s || s.voicePhase !== 'rec' || s.voiceTap) return;
    if (s.voiceWillCancel) { this.recCancel(); return; }
    if (Date.now() - (s.voiceStartT || 0) < 250) { this.recTapStart(); return; }
    this.recSend();
  },
  recTap(e) {
    const s = SIM.s; if (!s || s.busy || s.voicePhase === 'rec' || !s.reportAsked) return;
    if (e && e.detail && e.detail > 0) return;
    s.voicePhase = 'rec'; s.voiceTap = true; s.voiceWillCancel = false; s.recSec = 0;
    Snd.rec(); this._recTick();
    this.recTapStart();
  },
  recTapStart() {
    const s = SIM.s; if (!s || s.voicePhase !== 'rec') return;
    s.voiceTap = true;
    Snd.click(); this.upd();
    setTimeout(() => { if (SIM.s !== s || s.voicePhase !== 'rec' || !s.voiceTap) return; F03.recSend(); }, 2000);
  },
  recCancel() { const s = SIM.s; if (!s) return; if (s._ri) clearInterval(s._ri); s._ri = null; this._detachMic(); s.voicePhase = 'idle'; s.voiceTap = false; s.voiceWillCancel = false; this.upd(); },
  recSend() {
    const s = SIM.s; if (!s || s.voicePhase !== 'rec') return;
    if (s._ri) clearInterval(s._ri); s._ri = null; this._detachMic();
    const secs = Math.max(1, Math.ceil(s.recSec));
    s.voicePhase = 'sent'; s.voiceTap = false; s.voiceWillCancel = false;
    s.threads.teacher.msgs.push({ t: 'voice', x: '선생님, 포스터 최종본을 다시 보냈습니다. 확인 부탁드립니다.', d: '0:' + String(secs).padStart(2, '0'), st: '전송됨' });
    Snd.send(); this.upd();
    SIM.cut('voice', 2200);
    s.typing = true; this.upd();
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.typing = false; s.threads.teacher.msgs.push({ t: 'in', x: '네, 확인했어요. 수고 많았어요!' });
      Snd.ping(); s.voiceSent = true;
      this.upd(); this.afterVoice();
    }, 1500);
  },

  /* ---------- 돌발 1: 선생님의 “1분 안에 수정본” 요청 ---------- */
  afterVoice() {
    const s = SIM.s;
    if (s.fixAsked) return;
    setTimeout(() => {
      if (SIM.s !== s || s.cleared) return;
      s.fixAsked = true;
      s.threads.teacher.msgs.push({ t: 'date', x: '오후 5:01' });
      s.threads.teacher.msgs.push({ t: 'in', x: '파일 잘 열려요! 그런데 팀원 이름 하나가 빠졌어요. 1분 안에 수정본 파일을 한 번 더 첨부해 줄래요?' });
      s.threads.teacher.msgs.push({ t: 'sys', x: '⏰ 1분 안에 수정본을 보내 주세요!' });
      s.threads.teacher.unread = (s.threads.teacher.unread || 0) + 1;
      s.clock = '5:01'; s.sw = [false, false, false]; s.attach = null; s.text = ''; s.fixLeft = 60; s.tray = false;
      this.upd();
      SIM.scene('tense');
      SIM.showPush({ icon: '💬', color: '#c0202c', title: '문자 · 방송반 지도 교사', text: '팀원 이름이 빠졌어요. 1분 안에 수정본을 보내 줄래요?', onclick: 'F03.openThread("teacher")', stay: 9000 });
      if (s._fixT) clearInterval(s._fixT);
      s._fixT = setInterval(() => {
        if (SIM.s !== s || s.fixSent || s.cleared) { clearInterval(s._fixT); s._fixT = null; return; }
        s.fixLeft -= 1;
        if (s.fixLeft <= 0) {
          s.fixLeft = 0; s.fixTimeUp = true; clearInterval(s._fixT); s._fixT = null;
          if (!s.fixSent) {
            s.mistakes.push('수정본을 1분 안에 보내지 못함'); s.manner = Math.max(0, s.manner - 5);
            s.threads.teacher.msgs.push({ t: 'in', x: '아, 1분이 지났네요. 그래도 지금이라도 보내 줄래요? 선생님이 기다려 줄게요.' });
            Snd.err();
          }
        }
        SIM.updHud();
      }, 1000);
    }, 1500);
  },
  sendFix() {
    const s = SIM.s;
    const t = s.text.trim();
    if (!t) { SIM.flash('수정본과 함께 보낼 내용을 적어 주세요.', 'bad'); return; }
    if (!s.sw.every(Boolean)) { SIM.flash('안전 스위치 3개를 모두 켜야 보내요.', 'bad'); Snd.err(); return; }
    if (!s.attach || !s.attach.fix) { Snd.err(); SIM.flash('＋를 눌러 파일함에서 포스터_최종_수정.pdf를 첨부해요.', 'bad'); return; }
    if (!this.checkText(t, 'F03_FIX').ok) return;
    s.busy = true; s.fixSent = true;
    if (s._fixT) { clearInterval(s._fixT); s._fixT = null; }
    const secs = Math.max(1, 60 - s.fixLeft);
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.threads.teacher.msgs.push({ t: 'out', okfile: true, name: s.attach.name, mb: '8.8' });
    s.route.push(s.fixLeft > 0 ? `수정 요청에 ${secs}초 만에 수정본 재전송` : '시간이 지난 뒤 수정본 재전송');
    s.safety = Math.min(100, s.safety + 6); s.manner = Math.min(100, s.manner + 6);
    Snd.send(); this.upd();
    SIM.cut('fix', 2200);
    s.typing = true; this.upd();
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.typing = false; s.threads.teacher.msgs.push({ t: 'in', x: '수정본 잘 받았어요! 이제 팀원 이름도 다 있네요. 고마워요!' });
      Snd.ping(); s.busy = false; this.upd();
      this.afterFix();
    }, 1400);
  },
  /* ---------- 돌발 2: 단톡방에 “제출 완료” 공유 ---------- */
  afterFix() {
    const s = SIM.s;
    if (s.shareShown) return;
    s.shareShown = true;
    SIM.scene('success');
    s.threads.group.msgs.push({ t: 'date', x: '오후 5:03' });
    s.threads.group.msgs.push({ t: 'in', x: '포스터 제출 끝났어요? 단체방에 ‘제출 완료’를 공유해 줘요!', by: '부장' });
    s.threads.group.msgs.push({ t: 'poll', title: '포스터 제출 완료했어요?', options: ['제출 완료 ✅', '아직 수정 중'] });
    s.threads.group.unread = (s.threads.group.unread || 0) + 1;
    this.upd();
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 방송반 단체방', text: '포스터 제출 완료했어요? 단체방에 공유해 줘요!', onclick: 'F03.openThread("group")', stay: 9000 });
  },
  sharePick(j) {
    const s = SIM.s; if (s.shareDone || !s.shareShown) return;
    if (j !== 0) { Snd.err(); SIM.flash('선생님께 수정본까지 보냈어요. ‘제출 완료’를 골라요.', 'bad'); return; }
    s.shareVote = 0; s.shareDone = true;
    s.threads.group.msgs.push({ t: 'out', x: '포스터 최종본 제출 완료했어요! ✅', st: '전송됨' });
    s.manner = Math.min(100, s.manner + 6); s.route.push('단체방에 제출 완료 공유');
    Snd.ok(); this.upd();
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.threads.group.msgs.push({ t: 'in', x: '고생했어요! 👍', by: '부장' });
      Snd.ping(); s.cleared = true; this.upd(); this.finish();
    }, 1200);
  },
  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? (s.via === 'compress' ? '마감을 지킨 압축 달인' : '마감을 지킨 대체 경로 달인') : '막판에 해낸 수습 해결사';
    const sum = [
      '제출 공지: 지도 교사에게 1:1 · 오늘 오후 5시까지 · 안 되면 학교 대체 제출함',
      s.via === 'compress' ? '24.0MB → 10MB 이하로 압축해서 마감 전에 다시 보내 성공!' : '문자 전송이 계속 실패해 학교 대체 제출함으로 마감 전에 접수!',
      '완료 보고를 음성 메시지로 남겨 지도 교사가 확인했어요',
      s.fixTimeUp ? '수정본을 1분 안에 보내지는 못했지만, 선생님을 기다리게 하고 수정본을 다시 보냈어요' : '선생님의 수정 요청에도 1분 안에 수정본(포스터_최종_수정.pdf)을 다시 보냈어요',
      '단체방 팀원들에게 ‘제출 완료’를 공유했어요',
      n === 0 ? '실수 없이 용량 문제를 해결했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars, title, heading: '제출 완료!', sum });
  },
};
window.L12_SIM_CTRL.F03 = F03;
