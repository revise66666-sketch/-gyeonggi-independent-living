/* ============================================================
   실전 4 (F04) · 실습에 늦을 때 연락하기
   열차 지연 → 담당 선생님께 1:1로 사유·도착 시각 연락 → 단톡 투표·초대 거절
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '열차 지연 실습 연락',
  title: '열차가 지연돼 실습에 늦을 때 연락하기',
  loc: '무궁화호 열차 안', time: '오전 8:50', world: 'img/gen/l12-f04.jpg',
  note: '📱 문자를 눌러 조작해요',
  intro: {
    situation: '실습에 가는 열차가 15분 지연됐어요. 오전 9시 실습에 늦을 것 같아요. 담당 선생님께 어떻게 알릴까요?',
    missions: ['1:1로 사유와 도착 예정 시각 알리기', '단톡방 점심 투표 참여하고 모르는 초대는 거절하기', '열차 정체로 5분 더 늦어지면 다시 알리고, 도착 후 보고하기'],
  },
  /* 단독 장면 컷(1280×720) 4컷 — 흐릿한 2×2 시트 대신 풀프레임 고화질 */
  scenes: {
    base: { z: 1, label: '출근 열차' },
    sign: { img: 'img/sc-f04-sign.jpg', label: '차장 밖 열차 안내판' },
    traffic: { img: 'img/sc-f04-traffic.jpg', label: '차량 정체 · 5분 더 지연' },
    arrive: { img: 'img/sc-f04-arrive.jpg', label: '실습처 · 2층 실습실 도착', hotIds: [] },
    welcome: { img: 'img/sc-f04-welcome.jpg', label: '선생님과 인사', hotIds: [] },
    call: { img: 'img/sc-f04-call.jpg', label: '담당 선생님께 1:1 연락' },
    group: { img: 'img/sc-f04-group.jpg', label: '단체방 점심 투표' },
  },
  SW: ['담당 선생님과 1:1 대화방인지 확인했어요', '사유와 도착 예정 시각을 함께 적어요', '죄송합니다, 존댓말로 보내요'],

  init(s) {
    s.app = 'home'; s.thread = null; s.clock = '9:05'; s.batt = 71; s.wifi = true;
    s.safety = 72; s.manner = 70;
    s.bag = [{ icon: '📌', name: '실습 일정 안내', sub: '오늘 오전 9시 실습 시작 · 늦으면 실습 담당 차성민 선생님께 1:1로 미리 연락해요.' }];
    s.hots = { sign: false, phone: false };
    s.threads = {
      group: { name: '실습생 단체방', sub: '참여자 12명 · 문자', av: '실', hue: 25, unread: 2, msgs: [
        { t: 'date', x: '오늘 오전 8:50' },
        { t: 'in', x: '다들 어디쯤이에요?', by: '민지' },
        { t: 'in', x: '오늘 선생님 일찍 오신대!', by: '준호' }
      ] },
      teacher: { name: '실습 담당 차성민 선생님', sub: '문자 · 1:1', av: '실', hue: 150, unread: 0, msgs: [
        { t: 'date', x: '어제 오후 5:40' },
        { t: 'in', x: '내일 오전 9시까지 실습실로 오세요. 늦으면 미리 연락 주세요.', by: '실습 담당 차성민 선생님' }
      ] }
    };
    s.sw = [false, false, false]; s.text = ''; s.gtext = '';
    s.readSign = false; s.openedTeacher = false; s.sent1to1 = false;
    s.groupBad = false; s.groupDel = false;
    s.pollShown = false; s.voteDone = false; s.voteSel = null;
    s.inviteShown = false; s.inviteState = null; s.joined = false;
    s.extra = false; s.readSign2 = false; s.sent2 = false;            // 돌발 1: 열차 정체로 5분 더 지연
    s.arriveAsked = false; s.arriveSent = false; s.arrPhase = 'idle'; s.recSec = 0; s._ri = null;   // 돌발 2: 도착 보고
    s.voiceTap = false; s.voiceWillCancel = false; s.voiceStartY = 0; s.voiceStartT = 0;
    s.typing = false; s.busy = false; s.cleared = false; s.mistakes = []; s.route = [];
  },

  /* ---------------- HUD ---------------- */
  hud(s) {
    return {
      time: '오전 ' + s.clock,
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.cleared ? 'happy' : ((s.groupBad && !s.groupDel) || (s.inviteState === null && s.joined)) ? 'warn' : 'ok',
      goals: [
        { t: '열차 지연 안내 확인하기', done: s.readSign },
        { t: '담당 선생님과 1:1 대화 찾기', done: s.openedTeacher },
        { t: '사유와 도착 예정 시각 적어 보내기', done: s.sent1to1 },
        { t: '단톡방 점심 투표 참여하기', done: s.voteDone },
        { t: '모르는 초대 거절하기', done: s.inviteState === 'declined' },
        { t: '도착 시각 9시 25분으로 다시 알리기', done: s.sent2 },
        { t: '도착 후 2층 실습실로 보고하기', done: s.arriveSent },
        { t: '연락 완료 확인', done: s.cleared },
      ]
    };
  },
  hots(s) {
    return [
      { id: 'sign', x: 8.5, y: 36, label: s.extra ? (s.readSign2 ? '열차 안내 (9시 25분)' : '열차 안내 · 5분 더 지연') : '열차 지연 안내', done: s.hots.sign, urgent: s.extra && !s.readSign2, isNew: s.extra && !s.readSign2 },
      { id: 'phone', x: 41, y: 61, label: s.hots.phone ? '휴대전화 (켜짐)' : '손에 든 스마트폰', done: s.hots.phone }
    ];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },

  onHot(id) {
    const s = SIM.s;
    if (id === 'sign') {
      if (s.extra) {
        const first2 = !s.readSign2; s.readSign2 = true; s.hots.sign = true;
        if (first2 && !s.bag.some(b => b.name === '열차 정체 안내')) s.bag.push({ icon: '🚌', name: '열차 정체 안내', sub: '앞 차량 정체로 약 5분 더 지연 · 도착 예정 9시 25분. 선생님께 다시 알려요.', pop: true });
        this.upd();
        SIM.focus('traffic');
        SIM.zoom('열차 정체 안내', first2 ? '단서 획득 · 정체로 5분 더 지연, 9시 25분 도착 예정' : '', { icon: '🚌', name: '열차 안내 방송' });
        if (first2) Snd.ok();
        return;
      }
      const first = !s.hots.sign; s.hots.sign = true; s.readSign = true;
      if (first) s.bag.push({ icon: '🚌', name: '열차 지연 안내', sub: '열차 고장으로 약 15분 지연 · 도착 예정 9시 20분. 늦으면 담당 선생님께 1:1로 미리 연락해요.', pop: true });
      this.upd();
      SIM.focus('sign');
      SIM.zoom('열차 지연 안내', first ? '단서 획득 · 15분 지연, 9시 20분 도착 예정' : '', { icon: '🚌', name: '열차 안내 방송' });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      s.hots.phone = true; s.app = 'home'; s.thread = null; Snd.pop(); this.upd();
      SIM.flash('휴대전화 확인! 단체방에 동료들의 문자가 와 있어요.', 'good');
    }
  },
  onStart() {
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습생 단체방', text: '다들 어디쯤이에요? 오늘 선생님 일찍 오신대!', onclick: 'F04.openThread("group")', stay: 6500 });
  },

  /* ---------------- phone ---------------- */
  phoneHtml() {
    const s = SIM.s;
    const st = phStatus(s.clock, s.batt, s.wifi);
    if (s.app === 'home') return st + this.homeHtml();
    if (s.app === 'msgs') return st + this.listHtml();
    if (s.app === 'thread') return st + this.threadHtml();
    return st;
  },
  homeHtml() {
    const s = SIM.s;
    let un = 0;
    Object.keys(s.threads).forEach(k => { if (s.threads[k].unread) un += 1; });
    const app = (k, ico, name, bg, badge) => `<button class="hs-app" onclick="F04.openApp('${k}')"><span class="ai" style="background:${bg}">${ico}</span>${badge ? `<span class="bdg">${badge}</span>` : ''}<span>${name}</span></button>`;
    return `<div class="home-scr">
      <div class="hs-clock"><b>${esc(s.clock)}</b><span>수요일 · 출근 열차</span></div>
      <div class="hs-grid">
        ${app('msgs', '💬', '문자', '#34c759', un)}
        <button class="hs-app" onclick="SIM.flash('지각 연락은 문자로 해요.','')"><span class="ai" style="background:#30b0c7">📞</span><span>전화</span></button>
        <button class="hs-app" onclick="SIM.flash('열차 안내는 창가 안내판을 봐요.','')"><span class="ai" style="background:#5e5ce6">🗺️</span><span>지도</span></button>
        <button class="hs-app" onclick="SIM.flash('오전 9시 실습 시작이에요. 지금 9시 5분!','bad')"><span class="ai" style="background:#ff9f0a">⏰</span><span>시계</span></button>
      </div>
      <div style="margin-top:auto;margin-bottom:6%;text-align:center;font-size:9px;font-weight:700;color:#3d4a60">오전 9시 5분 · 실습이 5분 지났어요</div>
    </div>`;
  },
  openApp(k) { const s = SIM.s; Snd.click(); SIM.hidePush(); s.app = k; this.upd(); },
  listHtml() {
    const s = SIM.s, t = s.threads;
    const row = (k, th, tm) => `<button class="th" onclick="F04.openThread('${k}')">
      <span class="av" style="background:${hueBg(th.hue)};color:${hueFg(th.hue)}">${esc(th.av)}</span>
      <span class="tx"><b>${esc(th.name)}</b><small>${esc(this.preview(th))}</small></span>
      ${th.unread ? '<span class="unread"></span>' : ''}<span class="tm">${tm}</span></button>`;
    return phHeader({ title: '문자', sub: '메시지', av: '💬', hue: 140, onback: 'F04.openApp("home")', menu: false }) +
      `<div class="ph-body" style="padding-top:2%"><div class="th-list">
        ${row('group', t.group, '8:50')}${row('teacher', t.teacher, '어제')}${t.invite ? row('invite', t.invite, '9:06') : ''}
      </div>
      ${t.teacher && s.openedTeacher ? `<div class="card ok" style="margin-top:6px">늦는 연락은 <b style="display:inline">담당 선생님과 1:1</b>로 해요. 단체방은 모두가 봐요.</div>` : ''}
      </div>`;
  },
  preview(th) {
    const m = [...th.msgs].reverse().find(x => x.t === 'in' || x.t === 'out' || x.t === 'poll');
    if (!m) return th.sub;
    if (m.t === 'poll') return '📊 ' + m.title;
    return (m.t === 'out' ? '나: ' : '') + m.x;
  },
  openThread(k) {
    const s = SIM.s; Snd.click(); SIM.hidePush();
    s.app = 'thread'; s.thread = k; s.threads[k].unread = 0; s.blockMenu = false;
    if (k === 'teacher') s.openedTeacher = true;
    this.upd();
  },
  threadHtml() {
    const s = SIM.s, th = s.threads[s.thread], k = s.thread;
    const msgs = th.msgs.map((m, i) => {
      if (m.t === 'poll') {
        return `<div class="poll"><div class="poll-t">📊 ${esc(m.title)}</div>
          ${m.options.map((o, j) => `<button class="poll-o ${s.voteSel === j ? 'sel' : ''}" onclick="F04.vote(${j})"><span class="rd"></span>${esc(o)}</button>`).join('')}
          ${s.voteDone ? `<div class="act-ok">✓ 투표 완료: ${esc(m.options[s.voteSel])}</div>` : ''}</div>`;
      }
      if (m.t === 'out' && m.del) {
        return `<div class="bub-row out"><div class="col"><div class="bub out">${esc(m.x)}</div><div class="bub-st right">${esc(m.st || '')}</div><button class="mini-btn danger" style="margin-top:3px" onclick="F04.delGroup(${i})">메시지 삭제</button></div></div>`;
      }
      if (m.t === 'link') {
        return `<div class="bub-row in"><div class="col"><button class="bub in bub-tap" onclick="SIM.flash('모르는 링크는 누르지 않아요.','')"><span class="link">${esc(m.x)}</span></button></div></div>`;
      }
      return msgHtml(m);
    }).join('');
    let head, body = '', foot = '', sheet = '';
    if (k === 'invite') {
      head = phHeader({ title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F04.openApp("msgs")', menu: false });
      if (s.inviteState === 'declined') {
        body = `<div class="ph-body">${msgs}<div class="card ok"><b>✓ 초대를 거절하고 나왔어요</b>모르는 사람의 초대는 거절하고, 담당 선생님께 알려요.</div></div>`;
        foot = `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 초대 거절 완료</span></div>`;
      } else if (s.joined) {
        body = `<div class="ph-body">${msgs}<div class="card warn"><b>⚠ 모르는 사람의 방이에요</b>이런 방은 광고·사기가 많아요. 바로 나가요!</div></div>`;
        foot = `<button class="mini-btn pri" style="width:100%;min-height:38px" onclick="F04.inviteLeave()">바로 나가기</button>`;
      } else {
        body = `<div class="ph-body">${msgs}<div class="card hi" style="margin:2px 0"><b>${esc(th.name)}</b>초대한 사람: 김○○ (모르는 사람)<div style="display:flex;gap:5px;margin-top:6px"><button class="mini-btn danger" onclick="F04.inviteJoin()">참여</button><button class="mini-btn pri" onclick="F04.inviteLeave()">거절하고 나가기</button></div></div></div>`;
        foot = `<div class="cmp"><span class="inp">누가 보낸 초대인지 확인하고 정해요</span></div>`;
      }
      return head + body + `<div class="ph-foot">${foot}</div>`;
    }
    head = phHeader({
      title: th.name, sub: th.sub, av: th.av, hue: th.hue, onback: 'F04.openApp("msgs")',
      onmenu: k === 'teacher' ? 'F04.threadInfo()' : undefined, prof: 'F04.threadInfo()'
    });
    foot = this.footHtml();
    return head + `<div class="ph-body">${msgs}${s.typing ? '<div class="typing"><i></i><i></i><i></i></div>' : ''}</div>` + `<div class="ph-foot">${foot}</div>`;
  },
  threadInfo() {
    const s = SIM.s;
    if (s.thread === 'teacher') {
      SIM.dlg({ face: '👩‍🏫', who: '실습 담당 차성민 선생님', text: '저장된 연락처 · <b>1:1 대화</b><br>오늘 오전 9시 실습 시작. 늦으면 사유와 도착 예정 시각을 <b>1:1</b>로 알려 주세요.', buttons: [{ t: '닫기', pri: true, fn: () => {} }], sound: false });
    } else {
      SIM.dlg({ face: '👥', who: '실습생 단체방', text: '<b>12명이 모두 보는 단체방</b>이에요. 지각·사정 이야기는 담당 선생님과 <b>1:1</b>로 해요.', buttons: [{ t: '닫기', pri: true, fn: () => {} }], sound: false });
    }
  },

  /* ---------------- footers ---------------- */
  footHtml() {
    const s = SIM.s, k = s.thread;
    if (k === 'teacher') {
      if (s.cleared) return `<div class="cmp"><span class="inp" style="color:#00876f;font-weight:800">✓ 연락 완료 · 잘했어요!</span></div>`;
      if (s.arriveSent) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
      if (s.arriveAsked) return this.arriveFoot();
      if (s.sent2) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
      if (s.extra) {
        if (!s.readSign2) return `<div class="cmp"><span class="inp">열차 안내판의 새 소식을 먼저 확인해요</span></div>`;
        return this.reTimeFoot();
      }
      if (s.sent1to1) return `<div class="cmp"><span class="inp">선생님 답장을 기다리는 중…</span></div>`;
      const needSw = !s.sw.every(Boolean);
      const chips = ['선생님, 열차가 고장 나서 15분 늦어요.', '9시 20분까지 도착할 수 있습니다.', '죄송합니다. 늦어서 ㅈㅅ합니다.'];
      return `<div class="sw-list">${this.SW.map((t, i) => `<button class="sw-row ${s.sw[i] ? 'on' : ''}" onclick="F04.sw(${i})"><span>${esc(t)}</span><span class="tgl"></span></button>`).join('')}</div>
        <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F04.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
        <div class="cmp">
          <span class="plus">＋</span>
          <textarea class="ta" id="ta" rows="1" placeholder="늦는 사유와 도착 예정 시각을 써 보세요" oninput="F04.type(this.value)">${esc(s.text)}</textarea>
          <button class="send" id="sendBtn" onclick="F04.send()" ${needSw || !s.text.trim() || s.busy ? 'disabled' : ''}>➤</button>
        </div>
        ${needSw ? `<div class="act-err" style="color:#7b8794">안전 스위치 3개를 모두 켜야 보낼 수 있어요</div>` : ''}`;
    }
    if (k === 'group') {
      if (s.groupBad && !s.groupDel) return `<div class="cmp"><span class="inp">보낸 메시지를 지우고 선생님께 1:1로 연락해요</span></div>`;
      return `<div class="cmp"><span class="plus">＋</span>
        <textarea class="ta" id="gta" rows="1" placeholder="단체방에 보내기" oninput="F04.gtype(this.value)">${esc(s.gtext)}</textarea>
        <button class="send" id="gsend" onclick="F04.gsend()" ${s.gtext.trim() ? '' : 'disabled'}>➤</button></div>`;
    }
    return '';
  },
  reTimeFoot() {
    const s = SIM.s;
    const chips = ['선생님, 열차가 정체돼서 5분 더 늦어질 것 같아요. 9시 25분에 도착합니다.', '선생님, 9시 20분에 도착해요.', '죄송합니다. 9시 25분에 도착할 예정입니다.']; 
    return `<div class="act-hint">🚌 정체로 5분 더 늦어졌어요. 선생님께 도착 시각을 다시 알려요</div>
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F04.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <span class="plus">＋</span>
        <textarea class="ta" id="ta" rows="1" placeholder="바뀐 도착 시각과 사유를 다시 적어 보세요" oninput="F04.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F04.send()" ${s.text.trim() && !s.busy ? '' : 'disabled'}>➤</button>
      </div>`;
  },
  arriveFoot() {
    const s = SIM.s;
    if (s.arrPhase === 'rec') {
      const bars = Array.from({ length: 14 }, () => '<i></i>').join('');
      const msg = s.voiceTap ? '연습용 녹음 중… 2초 뒤 자동으로 보내요' : (s.voiceWillCancel ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소');
      return `<div class="rec-row"><span class="rec-wave">${bars}</span><span class="rec-time" id="recTime">0:00</span></div>
        <div class="rec-tip ${s.voiceWillCancel ? 'cancel' : ''}" id="recTip">${msg}</div>
        ${s.voiceTap ? `<div style="text-align:center;margin-top:4px"><button class="rec-mini" id="recCancelBtn" onclick="F04.recCancel()">취소</button></div>` : `<div class="act-hint" style="margin:4px 0 0;color:#7b8794;text-align:center">녹음 중… ${s.voiceWillCancel ? '손을 떼면 취소돼요' : '손을 떼면 보내요'}</div>`}`;
    }
    const chips = ['선생님, 방금 도착해서 2층 실습실로 들어가요.', '선생님, 지금 2층 실습실 앞에 도착했습니다.'];
    return `<div class="act-hint">🎙️ 마이크를 누르고 있는 동안 말하고, 손을 떼면 보내져요. (위로 밀면 취소) 글로 써도 돼요</div>
      <div style="text-align:center;margin-bottom:5px"><button class="mic-big" id="micBtn" onpointerdown="F04.recDown(event)" onpointerup="F04.recUp(event)" onpointermove="F04.recMove(event)" onpointercancel="F04.recUp(event)" oncontextmenu="return false" onclick="F04.recTap(event)" aria-label="음성 녹음">🎤</button><div class="act-hint" style="margin:2px 0 0;color:#7b8794">짧게 한 번 탭 = 연습용 2초 녹음 → 자동 전송</div></div>
      <div class="chips-row">${chips.map(c => `<button class="qchip" onclick="F04.chip('${esc(c)}')">＋ ${esc(c)}</button>`).join('')}</div>
      <div class="cmp">
        <span class="plus">＋</span>
        <textarea class="ta" id="ta" rows="1" placeholder="도착해서 2층 실습실로 들어간다고 적어 보세요" oninput="F04.type(this.value)">${esc(s.text)}</textarea>
        <button class="send" id="sendBtn" onclick="F04.send()" ${s.text.trim() && !s.busy ? '' : 'disabled'}>➤</button>
      </div>`;
  },
  sw(i) { const s = SIM.s; Snd.click(); s.sw[i] = !s.sw[i]; this.upd(); },
  type(v) { const s = SIM.s; s.text = v; const b = document.getElementById('sendBtn'); if (b) b.disabled = (!s.extra && !s.sw.every(Boolean)) || !v.trim() || s.busy; },
  chip(c) {
    const s = SIM.s, cur = s.text.trim(); Snd.tap();
    if (!cur || c.indexOf(cur) >= 0) s.text = c;
    else if (cur.indexOf(c) < 0) s.text = cur + ' ' + c;
    const ta = document.getElementById('ta'); if (ta) ta.value = s.text;
    const b = document.getElementById('sendBtn'); if (b) b.disabled = (!s.extra && !s.sw.every(Boolean)) || !s.text.trim();
  },
  gtype(v) { SIM.s.gtext = v; const b = document.getElementById('gsend'); if (b) b.disabled = !v.trim(); },
  typingThen(th, msgs, delays) {
    const s = SIM.s;
    s.typing = true; setTimeout(() => this.upd(), 60);
    const step = (i) => {
      setTimeout(() => {
        if (!SIM.s) return;
        if (i === 0) s.typing = false;
        if (i < msgs.length) {
          const m = Object.assign({}, msgs[i]);
          if (m.by && !m.t) m.t = 'in';
          s.threads[th].msgs.push(m); Snd.ping(); this.upd(); step(i + 1);
        } else this.upd();
      }, delays[i] || 900);
    };
    step(0);
  },

  /* ---------------- actions ---------------- */
  send() {
    const s = SIM.s; if (s.busy) return;
    const t = s.text.trim();
    if (s.arriveAsked && !s.arriveSent) { this.sendArriveText(); return; }
    if (s.extra && !s.sent2) { this.sendReTime(); return; }
    if (!t) { SIM.flash('보낼 내용을 적어 주세요.', 'bad'); return; }
    if (!s.sw.every(Boolean)) { SIM.flash('안전 스위치 3개를 모두 켜야 보내요.', 'bad'); Snd.err(); return; }
    if (t.indexOf('ㅈㅅ') >= 0) {
      s.busy = true; s.mistakes.push('1:1 연락에 초성 ㅈㅅ으로 대충 사과');
      s.manner = Math.max(0, s.manner - 8);
      s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
      Snd.send(); Snd.err(); this.upd();
      SIM.flash('앗! ‘ㅈㅅ’만 보내면 사유와 도착 시각을 알 수 없어요.', 'bad');
      this.typingThen('teacher', [{ t: 'in', x: '😰 ㅈㅅ은 무슨 뜻인지 모르겠어요. 사유와 도착 예정 시각을 알려 줄래요?' }], [1000]);
      setTimeout(() => { if (!SIM.s) return; s.busy = false; s.sw = [false, false, false]; s.text = ''; this.upd(); }, 1700);
      return;
    }
    const ft = this.ruleCheck(t, 'F04_LATE');
    if (!ft.ok) {
      const missIds = (ft.missing || []).map(m => m.id);
      if (missIds.indexOf('time') >= 0 && missIds.indexOf('reason') < 0) {
        // 사유는 적었는데 도착 예정 시각이 빠짐 → 선생님이 다시 묻는 연습 분기
        s.busy = true; s.mistakes.push('도착 예정 시각 없이 연락');
        s.manner = Math.max(0, s.manner - 4);
        s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
        Snd.send(); this.upd();
        this.typingThen('teacher', [{ t: 'in', x: '사유는 알겠어요. 몇 시에 도착할 수 있어요? 도착 예정 시각도 알려 주세요.' }], [900]);
        setTimeout(() => { if (!SIM.s) return; s.busy = false; s.text = ''; this.upd(); }, 2100);
        return;
      }
      Snd.err(); SIM.flash(ft.message, 'bad'); return;
    }
    // 정답 루트
    s.busy = true; s.sent1to1 = true;
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.manner = Math.min(100, s.manner + 10); s.safety = Math.min(100, s.safety + 6);
    s.route.push('실습 담당 차성민 선생님께 1:1로 사유와 도착 예정 시각 연락');
    Snd.send(); this.upd();
    SIM.cut('call', 2300);
    this.typingThen('teacher', [{ t: 'in', x: '알겠어요. 조심히 오세요. 9시 20분부터 실습 시작할게요.' }], [1100]);
    setTimeout(() => { if (!SIM.s) return; s.busy = false; s.text = ''; s.sw = [false, false, false]; this.upd(); this.afterSend(); }, 2400);
  },
  gsend() {
    const s = SIM.s; if (s.busy || (s.groupBad && !s.groupDel)) return;
    const t = s.gtext.trim(); if (!t) return;
    s.busy = true; s.groupBad = true; s.groupDel = false;
    s.threads.group.msgs.push({ t: 'out', x: t, st: '전송됨', del: true });
    s.manner = Math.max(0, s.manner - 10);
    s.mistakes.push('단체방에 지각 연락을 보냄');
    Snd.send(); Snd.err(); this.upd();
    SIM.flash('앗! 늦는 연락은 단톡방이 아니라 선생님께 1:1로 해야 해요.', 'bad');
    this.typingThen('group', [
      { t: 'in', x: '😰 어? 지각 얘기는 단톡 말고 선생님께 1:1로 해야지…', by: '민지' },
      { t: 'in', x: '학생, 늦는 건 저한테 1:1로 말해 주세요. 보낸 글은 지우고요.', by: '실습 담당 차성민 선생님' }
    ], [1000, 2200]);
    setTimeout(() => { if (!SIM.s) return; s.busy = false; s.gtext = ''; this.upd(); }, 1500);
  },
  delGroup(i) {
    const s = SIM.s;
    if (!s.groupBad || s.groupDel) return;
    const th = s.threads.group;
    if (!th.msgs[i] || !th.msgs[i].del) return;
    th.msgs.splice(i, 1);
    th.msgs.push({ t: 'sys', x: '보낸 메시지를 삭제했어요. 이제 선생님께 1:1로 연락해요.' });
    s.groupDel = true; s.route.push('단톡방 메시지를 삭제하고 수습');
    Snd.tap(); this.upd();
    SIM.flash('메시지를 삭제했어요. 1:1 대화로 선생님께 연락해요.', 'good');
  },
  afterSend() {
    const s = SIM.s;
    if (!s.pollShown) {
      s.pollShown = true;
      s.threads.group.msgs.push({ t: 'date', x: '오늘 오전 9:06' });
      s.threads.group.msgs.push({ t: 'in', x: '점심 뭐 먹을래요? 투표해 주세요!', by: '민지' });
      s.threads.group.msgs.push({ t: 'poll', title: '오늘 점심 투표', options: ['김치찌개', '돈까스'] });
      s.threads.group.unread = (s.threads.group.unread || 0) + 1;
      this.upd();
      SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습생 단체방', text: '점심 뭐 먹을래요? 투표해 주세요!', onclick: 'F04.openThread("group")', stay: 7000 });
    }
    setTimeout(() => { if (!SIM.s) return; this.showInvite(); }, 2800);
  },
  showInvite() {
    const s = SIM.s; if (s.inviteShown) return;
    s.inviteShown = true;
    s.threads.invite = { name: '급구! 알바 정보방', sub: '모르는 사람이 초대 · 문자', av: '?', hue: 205, unread: 1, msgs: [
      { t: 'sys', x: '모르는 사람이 회원님을 단체방에 초대했어요.' }
    ] };
    this.upd();
    SIM.showPush({ icon: '💬', color: '#8e8e93', title: '문자 · 모르는 사람 초대', text: '‘급구! 알바 정보방’에 초대했어요.', onclick: 'F04.openThread("invite")', stay: 7000 });
  },
  vote(i) {
    const s = SIM.s;
    if (s.voteDone || !s.pollShown) return;
    s.voteSel = i; s.voteDone = true; s.manner = Math.min(100, s.manner + 3);
    Snd.ok(); this.upd();
    SIM.flash('점심 투표 완료! 이제 단체방 일은 마쳤어요.', 'good');
    SIM.cut('group', 2000);
    this.checkClear();
  },
  inviteJoin() {
    const s = SIM.s; if (s.inviteState) return;
    s.joined = true; s.safety = Math.max(0, s.safety - 18); s.mistakes.push('모르는 초대방에 참여');
    s.threads.invite.msgs.push({ t: 'in', x: '축하합니다! 고수익 알바 안내입니다. 먼저 가입비 3만 원을 보내 주세요.', by: '방장' });
    s.threads.invite.msgs.push({ t: 'in', x: '안내를 계속 받으려면 지금 바로 답장하세요.', by: '방장' });
    Snd.err(); Snd.alarm(); this.upd();
    SIM.flash('앗! 모르는 방이에요. 바로 나가요!', 'bad');
  },
  inviteLeave() {
    const s = SIM.s; if (s.inviteState === 'declined') return;
    if (!s.joined) s.manner = Math.min(100, s.manner + 4);
    s.inviteState = 'declined';
    s.threads.invite.msgs.push({ t: 'sys', x: '초대를 거절하고 방에서 나왔어요.' });
    s.joined = false;
    Snd.ok(); this.upd();
    SIM.flash('초대를 거절하고 나왔어요. 모르는 사람의 초대는 거절해요.', 'good');
    this.checkClear();
  },
  checkClear() {
    const s = SIM.s;
    if (s.cleared) return;
    if (s.sent1to1 && s.voteDone && s.inviteState === 'declined') {
      if (!s.extra) { this.startExtra(); return; }
      if (s.sent2 && s.arriveSent) { s.cleared = true; this.upd(); this.finish(); }
    }
  },

  /* ---------- 돌발 1: 열차 정체로 5분 더 지연 ---------- */
  startExtra() {
    const s = SIM.s;
    if (s.extra) return;
    s.extra = true; s.clock = '9:12'; s.hots.sign = false;
    this.upd();
    SIM.showPush({ icon: '🚌', color: '#ff9f0a', title: '열차 안내 방송', text: '앞 차량 정체로 5분 더 지연 · 도착 예정 9시 25분', onclick: 'F04.onHot("sign")', stay: 9000 });
  },
  sendReTime() {
    const s = SIM.s; const t = s.text.trim();
    if (!t) { SIM.flash('선생님께 다시 알릴 내용을 적어 주세요.', 'bad'); return; }
    if (t.indexOf('ㅈㅅ') >= 0) { Snd.err(); SIM.flash('‘ㅈㅅ’ 대신 ‘죄송합니다’라고 적어 주세요.', 'bad'); return; }
    const ft = this.ruleCheck(t, 'F04_RETIME');
    if (!ft.ok) { Snd.err(); SIM.flash(ft.message, 'bad'); return; }
    s.busy = true; s.sent2 = true;
    s.threads.teacher.msgs.push({ t: 'out', x: t, st: '전송됨' });
    s.manner = Math.min(100, s.manner + 8);
    s.route.push('열차 정체로 도착 예정 시각을 9시 25분으로 다시 알림');
    Snd.send(); this.upd();
    this.typingThen('teacher', [{ t: 'in', x: '알겠어요. 조심히 와요. 기다리고 있을게요.' }], [1100]);
    setTimeout(() => { if (SIM.s !== s) return; s.busy = false; s.text = ''; this.upd(); this.afterReTime(); }, 2200);
  },
  /* ---------- 돌발 2: 도착 후 2층 실습실로 들어간다고 보고 ---------- */
  afterReTime() {
    const s = SIM.s;
    if (s.arriveAsked) return;
    s.arriveAsked = true; s.clock = '9:26';
    SIM.scene('arrive');
    s.threads.teacher.msgs.push({ t: 'date', x: '오전 9:26' });
    s.threads.teacher.msgs.push({ t: 'sys', x: '📍 실습처 2층 실습실 도착' });
    s.threads.teacher.msgs.push({ t: 'in', x: '학생, 도착했어요? 도착하면 2층 실습실로 들어온다고 알려 주세요.' });
    s.threads.teacher.unread = (s.threads.teacher.unread || 0) + 1;
    this.upd();
    SIM.showPush({ icon: '💬', color: '#34c759', title: '문자 · 실습 담당 차성민 선생님', text: '도착하면 2층 실습실로 들어온다고 알려 주세요.', onclick: 'F04.openThread("teacher")', stay: 8500 });
  },
  /* 음성 도착 보고 — 누르고 있는 동안 녹음 · 떼면 전송 · 위로 밀면 취소 · 짧게 한 번 탭 = 연습용 2초 */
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
    const s = SIM.s; if (!s || s.busy || s.arrPhase === 'rec' || !s.arriveAsked || s.arriveSent) return;
    if (e && e.preventDefault) e.preventDefault();
    s.arrPhase = 'rec'; s.voiceTap = false; s.voiceWillCancel = false; s.recSec = 0;
    s.voiceStartY = e && e.clientY != null ? e.clientY : 0; s.voiceStartT = Date.now();
    Snd.rec(); this.upd(); this._recTick();
    this._fm = (ev) => {
      if (SIM.s !== s || s.arrPhase !== 'rec' || s.voiceTap) return;
      const will = ((s.voiceStartY || 0) - (ev.clientY || 0)) >= 40;
      if (will !== s.voiceWillCancel) {
        s.voiceWillCancel = will;
        const t = document.getElementById('recTip');
        if (t) { t.textContent = will ? '놓으면 취소돼요' : '손을 떼면 보내요 · 위로 밀면 취소'; t.classList.toggle('cancel', will); }
      }
    };
    this._fu = () => { F04._recRelease(); };
    window.addEventListener('pointermove', this._fm);
    window.addEventListener('pointerup', this._fu);
    window.addEventListener('pointercancel', this._fu);
  },
  recMove() {},
  recUp() {},
  _recRelease() {
    this._detachMic();
    const s = SIM.s; if (!s || s.arrPhase !== 'rec' || s.voiceTap) return;
    if (s.voiceWillCancel) { this.recCancel(); return; }
    if (Date.now() - (s.voiceStartT || 0) < 250) { this.recTapStart(); return; }
    this.recSend();
  },
  recTap(e) {
    const s = SIM.s; if (!s || s.busy || s.arrPhase === 'rec' || !s.arriveAsked || s.arriveSent) return;
    if (e && e.detail && e.detail > 0) return;
    s.arrPhase = 'rec'; s.voiceTap = true; s.voiceWillCancel = false; s.recSec = 0;
    Snd.rec(); this._recTick();
    this.recTapStart();
  },
  recTapStart() {
    const s = SIM.s; if (!s || s.arrPhase !== 'rec') return;
    s.voiceTap = true;
    Snd.click(); this.upd();
    setTimeout(() => { if (SIM.s !== s || s.arrPhase !== 'rec' || !s.voiceTap) return; F04.recSend(); }, 2000);
  },
  recCancel() { const s = SIM.s; if (!s) return; if (s._ri) clearInterval(s._ri); s._ri = null; this._detachMic(); s.arrPhase = 'idle'; s.voiceTap = false; s.voiceWillCancel = false; this.upd(); },
  recSend() {
    const s = SIM.s; if (!s || s.arrPhase !== 'rec') return;
    if (s._ri) clearInterval(s._ri); s._ri = null; this._detachMic();
    const secs = Math.max(1, Math.ceil(s.recSec)); s.arrPhase = 'sent'; s.voiceTap = false; s.voiceWillCancel = false;
    this.arriveDone('선생님, 방금 도착해서 2층 실습실로 들어가요.', '0:' + String(secs).padStart(2, '0'));
  },
  ruleCheck(t, key) {
    const rule = window.L12_FT && window.L12_FT[key];
    if (!rule || !window.FreeTextCheck) return { ok: true };
    return window.FreeTextCheck.checkFreeText(t, rule);
  },
  sendArriveText() {
    const s = SIM.s; const t = s.text.trim();
    if (!t) { SIM.flash('도착 보고 내용을 적어 주세요.', 'bad'); return; }
    if (t.indexOf('ㅈㅅ') >= 0) { Snd.err(); SIM.flash('‘ㅈㅅ’ 대신 ‘죄송합니다’라고 적어 주세요.', 'bad'); return; }
    const ft = this.ruleCheck(t, 'F04_ARRIVE');
    if (!ft.ok) { Snd.err(); SIM.flash(ft.message, 'bad'); return; }
    if (s.arriveSent) return;
    s.text = '';
    this.arriveDone(t, null);
  },
  arriveDone(text, dur) {
    const s = SIM.s; if (s.arriveSent) return;
    s.busy = true; s.arriveSent = true;
    SIM.scene('welcome');
    s.threads.teacher.msgs.push(dur ? { t: 'voice', x: text, d: dur, st: '전송됨' } : { t: 'out', x: text, st: '전송됨' });
    s.manner = Math.min(100, s.manner + 8);
    s.route.push('실습처 도착 후 2층 실습실로 들어간다고 완료 보고');
    Snd.send(); this.upd();
    s.typing = true; this.upd();
    setTimeout(() => {
      if (SIM.s !== s) return;
      s.typing = false; s.threads.teacher.msgs.push({ t: 'in', x: '네, 어서 들어와요! 2층 실습실이에요. 수고했어요.' });
      Snd.ping(); s.busy = false; this.upd();
      s.cleared = true; this.upd(); this.finish();
    }, 1400);
  },
  finish() {
    const s = SIM.s;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '지각도 예의 있게 알린 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '열차 고장으로 15분 지연 · 도착 예정 9시 20분을 확인했어요',
      '단톡방이 아닌 실습 담당 차성민 선생님과 1:1 대화로 사유와 도착 예정 시각을 정중하게 보냈어요',
      '단톡방의 점심 투표에 참여하고, 모르는 사람의 초대는 거절하고 나왔어요',
      '열차가 정체돼 5분 더 늦어진 것을 확인하고, 도착 예정 시각을 9시 25분으로 다시 알려 드렸어요',
      '실습처에 도착한 뒤 “방금 도착해서 2층 실습실로 들어가요”라고 완료 보고를 했어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '늦을 때 연락 완료!', sum });
  }
};
window.L12_SIM_CTRL = window.L12_SIM_CTRL || {};
window.L12_SIM_CTRL.F04 = F04;
