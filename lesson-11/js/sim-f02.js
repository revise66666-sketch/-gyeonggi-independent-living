/* ============================================================
   실전 2 (F02) · 현장실습 늦을 때 전화로 보고하기
   돌발: "주변이 시끄러워서 잘 안 들려요. 한 번만 더 말해 줄래?"
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '실습 지각 전화 보고',
  title: '현장실습 늦을 때 전화로 보고하기',
  loc: '현장실습 센터 앞', time: '오전 8:50', world: 'img/w-f02.jpg',
  note: '🎒 가방에서 번호를 확인하고 ⌨ 키패드로 걸어요',
  intro: {
    sit: '현장실습에 15분 늦을 것 같아요. 🎒 가방 속 연락처에서 실습 담당 선생님 번호를 찾아 직접 전화로 늦는 이유와 도착 시각을 보고해요.',
    missions: [
      '🎒 가방에서 담당 선생님 번호를 확인하고 ⌨ 키패드로 걸기',
      '소속·이름과 늦는 이유, 도착 시각 말하기',
      '안내받은 바뀐 장소를 확인하고 감사 인사 후 끊기'
    ]
  },
  NUM: '0317125620',
  SAYS: [
    {
      label: '소속·이름 말하기',
      opts: [
        { t: '선생님, 안녕하세요. ○○고등학교 ○○입니다.', ok: true },
        { t: '선생님, 저 늦어요 ㅋㅋ', fb: '소속과 이름을 먼저 정중하게 말해요.' },
        { t: '여보세요?', fb: '내가 누구인지 먼저 말해요.' }
      ], reply: '어, 그래. 무슨 일이야?'
    },
    {
      label: '이유·도착 시각 말하기',
      opts: [
        { t: '버스가 밀려서 15분 늦을 것 같아요. 9시 15분에 도착하겠습니다.', ok: true },
        { t: '그냥 좀 늦어요.', fb: '이유와 도착 시각을 함께 말해요.' },
        { t: '버스 때문에 9시에 도착해요.', fb: '15분 늦으면 9시 15분에 도착해요.' }
      ], reply: '알겠어. 그런데 오늘은 2층 실습실이 아니라 3층 작업실로 오면 돼. 알겠지?'
    },
    {
      label: '바뀐 장소 확인하기',
      opts: [
        { t: '네, 3층 작업실로 가겠습니다.', ok: true },
        { t: '네? 2층 실습실 아닌가요?', fb: '오늘은 3층 작업실로 오면 돼요. 선생님 말씀을 잘 들어요.' },
        { t: '네.', fb: '어느 곳으로 가는지 다시 말해 확인해요.' }
      ], reply: '그래. 서두르지 말고 조심히 와.'
    },
    {
      label: '감사 인사하고 끊기',
      opts: [
        { t: '감사합니다. 조심히 가겠습니다.', ok: true },
        { t: '끊을게요!', fb: '감사 인사와 끝인사로 마무리해요.' },
        { t: '네네 알겠어요.', fb: '감사 인사를 담아 정중하게 말해요.' }
      ], reply: '그래. 조심히 와.'
    }
  ],

  init(s) {
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.clock = '8:50'; s.batt = 62; s.safety = 72; s.manner = 70;
    s.hots = { board: false, bag: false, phone: false, bus: false };
    s.bag = []; s.bagChecked = false;
    s.view = 'dial'; s.digits = '';
    s.connected = false; s.sec = 0; s.speaker = false; s.mute = false;
    s.cap = ''; s.capWho = ''; s.mine = false;
    s.sayOpen = false; s.sayStep = 0; s.sayDone = [false, false, false, false];
    s.repeated = false; // 돌발: 시끄러워서 다시 말하기
    s.ended = false; s.finished = false; s.mistakes = []; s.busy = false;
    s.phase = 'call';
    s.post = { stage: '', rode: false, arrived: false, greeted: false, attended: false, entered: false, tabletSeen: false, benchSeen: false };
  },

  hud(s) {
    const p = s.post || {};
    let goals = [
      { t: '🎒 가방에서 담당 선생님 번호 확인하기', done: s.bagChecked },
      { t: '실습 시간표·지연된 버스 확인하기', done: s.hots.board && s.hots.bus },
      { t: '키패드로 031-712-5620 눌러 전화 걸기', done: s.connected },
      { t: '소속·이름 말하고 이유와 도착 시각 알리기', done: s.sayDone[0] && s.sayDone[1] },
      { t: '바뀐 장소(3층 작업실) 확인하고 감사 인사 후 종료', done: s.sayDone[2] && s.sayDone[3] && s.ended }
    ];
    if (s.ended) {
      goals = [
        { t: '정류장에 도착한 버스 타기', done: !!p.rode },
        { t: '장소 이동 · 현장실습실(3층 작업실) 도착!', done: !!p.arrived },
        { t: '담당 선생님께 직접 인사하고 출석 확인 · 3층 작업실 들어가기', done: !!p.greeted && !!p.attended && !!p.entered }
      ];
    }
    return {
      time: s.ended ? '오전 ' + s.clock : (s.connected ? '오전 8:52' : this.time),
      loc: s.ended ? (p.stage === 'bus' ? '현장실습 센터 앞 정류장' : '현장실습 센터 3층 작업실') : this.loc,
      top: s.ended ? '실전 2 · 마무리 활동' : '',
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.ended ? 'happy' : (s.mistakes.length ? 'warn' : 'ok'),
      goals
    };
  },
  hots(s) {
    if (s.ended) return this.postHots(s);
    return [
      { id: 'board', x: 9.2, y: 36, label: s.hots.board ? '실습 시간표 (확인함)' : '실습 시간표', done: s.hots.board },
      { id: 'bag', x: 54.7, y: 50.7, label: s.hots.bag ? '가방 (연락처 확인함)' : '🎒 가방 · 연락처 수첩', done: s.hots.bag, urgent: !s.bagChecked },
      { id: 'phone', x: 61.6, y: 39.6, label: '내 휴대전화', done: s.hots.phone },
      { id: 'bus', x: 88, y: 51, label: '지연된 버스', done: s.hots.bus }
    ];
  },
  postHots(s) {
    const p = s.post;
    if (p.stage === 'bus') return [{ id: 'bus', x: 70, y: 48, label: '🚌 도착한 버스 타기', urgent: true }];
    if (p.stage === 'door') return [
      { id: 'teacher', x: 72, y: 43, label: p.greeted ? '담당 선생님 (인사함)' : '담당 선생님께 인사하기', done: p.greeted, urgent: !p.greeted },
      { id: 'door', x: 26.5, y: 36, label: '3층 작업실 문', done: p.greeted }
    ];
    if (p.stage === 'attend') return [
      { id: 'teacher', x: 72, y: 36, label: p.attended ? '담당 선생님 (출석 확인함)' : '담당 선생님께 출석 확인 받기', done: p.attended, urgent: !p.attended },
      { id: 'tablet', x: 62, y: 56, label: '📋 출석부 태블릿', done: p.tabletSeen }
    ];
    if (p.stage === 'work') return [{ id: 'bench', x: 55, y: 63, label: '🧰 오늘의 실습 작업대', done: p.benchSeen }];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },
  safeLater(fn, ms) { setTimeout(() => { if (SIM.s && SIM.ctrl === F02) fn(); }, ms); },

  onHot(id) {
    const s = SIM.s;
    if (s.ended) { this.postHot(id); return; }
    if (id === 'board') {
      const first = !s.hots.board; s.hots.board = true;
      if (first) {
        s.bag.push({ icon: '🕘', kind: 'schedule', name: '실습 시간표', title: '현장실습 시간표', img: 'img/c-f02-schedule.jpg', rows: [['9:00', '현장실습 시작'], ['지금', '오전 8시 50분'], ['늦으면', '담당 선생님께 미리 전화']], foot: '현장실습 센터 · 늦을 거 같으면 미리 연락해요', sub: '현장실습 시작 9시 · 지금 오전 8시 50분이에요. 늦으면 담당 선생님께 미리 전화해요.', pop: true });
        SIM.updHud();
      }
      /* 무대의 단서(시간표)를 누르면 가방과 똑같이 실물 확대 모달을 바로 띄운다 */
      SIM.clueOf('schedule', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 실습은 9시에 시작해요', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'bag') {
      const first = !s.hots.bag; s.hots.bag = true;
      if (first) {
        s.bagChecked = true;
        s.bag.push({ icon: '📒', kind: 'contact', name: '실습 담당 선생님 연락처', title: '연락처', img: 'img/c-f02-contact.jpg', rows: [{ ic: '선', name: '실습 담당 선생님', sub: '031-712-5620' }, { ic: '학', name: '학교 행정실', sub: '031-712-9010' }, { ic: '119', name: '긴급 구급', sub: '119' }, { ic: '112', name: '긴급 경찰', sub: '112' }], sub: '실습 담당 선생님 · 031-712-5620', pop: true });
        SIM.updHud();
      }
      /* 무대의 가방(연락처 수첩)도 가방 슬롯과 똑같이 실물 확대 모달을 띄운다 */
      SIM.clueOf('contact', () => {
        this.upd();
        if (first) SIM.flash('가방에서 담당 선생님 번호를 확인했어요: 031-712-5620', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      const first = !s.hots.phone; s.hots.phone = true;
      if (first) this.upd();
      SIM.dlg({ face: '📱', who: '내 휴대전화', text: s.bagChecked ? '키패드에 <b>031-712-5620</b>을 누르고 초록색 발신 버튼을 눌러요.' : '먼저 🎒 가방에서 담당 선생님 번호를 확인해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    } else if (id === 'bus') {
      const first = !s.hots.bus; s.hots.bus = true;
      if (first) {
        s.bag.push({ icon: '🚌', kind: 'bus', name: '버스 지연 안내', title: '버스 지연 안내', img: 'img/c-f02-bus.jpg', lines: ['15분 늦게 도착', '버스가 밀려서 평소보다 15분 늦어요', '9시 15분 도착 예정'], sub: '버스가 밀려서 평소보다 15분 늦게 도착해요. → 9시 15분 도착 예정', pop: true });
        SIM.updHud();
      }
      /* 무대의 버스 안내 전광판도 가방과 똑같이 실물 확대 모달을 띄운다 */
      SIM.clueOf('bus', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 도착 시각 9시 15분', 'good');
      });
      if (first) Snd.ok();
    }
  },
  onStart() {
    SIM.showPush({ icon: '🚌', color: '#F59E0B', title: '버스 지연 안내', text: '버스가 막혀서 15분 늦게 도착해요.', stay: 6500 });
  },

  caller() { return { name: '실습 담당 선생님', num: '031-712-5620', sub: '연락처에 저장된 번호', av: '선', hue: 150, photo: 'img/p-f02-teacher.jpg' }; },
  phoneHtml() {
    const s = SIM.s, c = this.caller();
    const st = { time: s.connected ? '8:52' : s.clock, batt: s.batt };
    if (s.view === 'ended') return this.postPhone();
    if (s.view === 'connecting') return callConnectingHtml(c, Object.assign({ onCancel: 'F02.cancelDial()' }, st));
    if (s.view === 'dial') return callDialerHtml(Object.assign({
      digits: s.digits, onKey: 'F02.key', onDel: 'F02.del()', onCall: 'F02.dialCall()',
      contact: s.bagChecked ? '실습 담당 선생님 · 031-712-5620' : '', hint: '가방에서 확인한 번호를 눌러 걸어요'
    }, st));
    const next = s.sayDone[3] ? 'end' : 'say';
    const sy = this.SAYS[Math.min(s.sayStep, 3)];
    const tray = s.sayDone[3] ? '' : sayTrayHtml({ title: sy.label, opts: sy.opts, onPick: 'F02.sayPick' });
    return callActiveHtml(c, Object.assign({
      timer: fmtTimer(s.sec), caption: s.cap, captionWho: s.mine ? '나' : c.name, mine: s.mine,
      speaker: s.speaker, mute: s.mute,
      onSpeaker: 'F02.toggleSpeaker()', onMute: 'F02.toggleMute()',
      onEnd: 'F02.endCall()',
      next: next, endRing: next === 'end', tray: tray
    }, st));
  },
  key(k) {
    const s = SIM.s; if (s.view !== 'dial') return;
    Snd.dtmf(k); if (s.digits.length >= 13) return; s.digits += k; this.upd();
  },
  del() { const s = SIM.s; if (s.view !== 'dial') return; Snd.tap(); s.digits = s.digits.slice(0, -1); this.upd(); },
  cancelDial() {
    const s = SIM.s; if (s.view !== 'connecting') return;
    Snd.hangup(); s.view = 'dial'; this.upd();
  },
  dialCall() {
    const s = SIM.s; if (s.view !== 'dial') return;
    if (!s.bagChecked) { Snd.err(); SIM.flash('먼저 🎒 가방에서 담당 선생님 번호를 확인해요.', 'bad'); return; }
    if (!s.digits) { Snd.err(); SIM.flash('키패드로 번호를 먼저 눌러요.', 'bad'); return; }
    if (s.digits !== this.NUM) {
      Snd.err();
      if (s.digits === '119' || s.digits === '112') {
        SIM.flash('앗! 119·112는 긴급 전화예요. 지각 안내는 담당 선생님 번호로 걸어요.', 'bad');
        if (!s.mistakes.some(m => m.indexOf('긴급 번호') >= 0)) { s.mistakes.push('지각 안내에 긴급 번호를 누를 뻔함'); s.safety = Math.max(0, s.safety - 8); }
      } else {
        SIM.flash('번호가 달라요. 연락처의 031-712-5620을 다시 확인해요.', 'bad');
      }
      s.digits = ''; this.upd(); return;
    }
    Snd.ringback();
    s.view = 'connecting'; this.upd();
    SIM.flash('연결 중이에요… 뚜— 뚜—', '');
    this.safeLater(() => {
      if (s.view !== 'connecting') return;
      s.view = 'incall'; s.connected = true; s.cap = '여보세요?'; s.capWho = this.caller().name; s.mine = false;
      Snd.connect(); this.upd();
      SIM._t = setInterval(() => { const q = SIM.s; if (!q || q.ended) return; q.sec++; const el = document.getElementById('callTimer'); if (el) el.textContent = fmtTimer(q.sec); }, 1000);
    }, 1300);
  },
  toggleSpeaker() { const s = SIM.s; Snd.click(); s.speaker = !s.speaker; this.upd(); },
  toggleMute() { const s = SIM.s; Snd.click(); s.mute = !s.mute; this.upd(); },
  sayPick(i) {
    const s = SIM.s; if (s.view !== 'incall' || s.sayDone[3]) return;
    const idx = s.sayStep; const sy = this.SAYS[idx]; const op = sy.opts[i]; if (!op) return;
    if (!op.ok) {
      Snd.err();
      SIM.flash(op.fb || '다시 말해 보세요.', 'bad');
      if (!s.mistakes.some(m => m.indexOf('예절') >= 0)) { s.mistakes.push('지각 전화 예절에 맞지 않는 말을 함'); s.manner = Math.max(0, s.manner - 6); }
      this.upd();
      SIM.dlg({
        face: 'img/p-f02-teacher.jpg', who: '실습 담당 선생님', text: '어? 무슨 말이지… <b>차분하게 다시 말해 줄래?</b>',
        buttons: [{ t: '다시 말하기', pri: true, fn: () => { this.upd(); } }]
      });
      return;
    }
    Snd.ok(); s.sayOpen = false;
    s.mine = true; s.cap = op.t; s.capWho = '나'; this.upd();
    // 돌발: 이유·도착 시각을 말했더니 주변이 시끄러워 다시 말해 달라고 해요
    if (idx === 1 && !s.repeated) {
      s.repeated = true;
      this.safeLater(() => {
        s.mine = false; s.cap = '어? 미안한데 주변이 시끄러워서 잘 안 들려. 한 번만 더 말해 줄래?'; s.capWho = this.caller().name;
        Snd.ping(); this.upd();
        SIM.flash('⚡ 돌발! 주변이 시끄러워 다시 말해 달라고 해요. 화면 아래 문장을 한 번 더 눌러요.', 'bad');
      }, 950);
      return;
    }
    s.sayDone[idx] = true; s.sayStep = idx + 1;
    this.safeLater(() => {
      s.mine = false; s.cap = sy.reply; s.capWho = this.caller().name; Snd.ping(); this.upd();
      if (idx === 3) SIM.flash('이제 빨간색 종료 버튼을 눌러 통화를 끝내요.', 'good');
    }, 950);
  },
  endCall() {
    const s = SIM.s; if (s.view !== 'incall') return;
    if (!s.sayDone[3]) { Snd.err(); SIM.flash('아직 말할 내용이 남았어요. 화면 아래 말할 문장을 골라요.', 'bad'); return; }
    Snd.hangup();
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.ended = true; s.view = 'ended'; s.sayOpen = false; s.phase = 'post'; s.clock = '8:54'; s.post.stage = 'bus'; this.upd();
    this.safeLater(() => {
      if (SIM.s !== s || !s.ended) return;
      this.upd();
      SIM.flash('통화를 마쳤어요! 정류장에 버스가 도착했어요.', 'good');
      this.safeLater(() => {
        if (SIM.s !== s || !s.ended || s.post.stage !== 'bus') return;
        SIM.cut({ img: 'img/w-f02m.jpg', tag: '장면 전환 · 정류장에 버스 도착', loc: '현장실습 센터 앞 정류장', title: '버스가 정류장에 도착했어요!', sub: '3층 작업실이 있는 현장실습 센터로 가는 버스예요', btn: '버스 타러 가기 →', onDone: () => { this.upd(); SIM.flash('버스를 눌러 타고 3층 작업실로 가요.', 'good'); } });
      }, 450);
    }, 500);
  },

  /* ================= 통화 후 마무리 1~3단계 (버스 타기 → 현장실습실 도착 → 인사·출석·입실) ================= */
  postHot(id) {
    const s = SIM.s, p = s.post;
    if (id === 'bus' && p.stage === 'bus') {
      SIM.dlg({ face: '🚌', who: '103번 버스', text: '버스 문이 열려 있어요. <b>3층 작업실</b>이 있는 현장실습 센터로 가요.', buttons: [{ t: '버스 타기 🚌', pri: true, fn: () => this.rideBus() }, { t: '조금 있다가', fn: () => this.upd() }] });
    } else if (id === 'teacher' && p.stage === 'door') {
      this.greetTeacher();
    } else if (id === 'door' && p.stage === 'door') {
      SIM.dlg({ face: '🚪', who: '3층 작업실 문', text: '문 옆에 <b>3층 작업실</b> 안내판이 붙어 있어요. 먼저 <b>담당 선생님께 인사</b>해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    } else if (id === 'teacher' && p.stage === 'attend') {
      this.attendTalk();
    } else if (id === 'tablet' && p.stage === 'attend') {
      const idx = this.bagAdd({ icon: '📋', kind: 'schedule', name: '출석부', title: '현장실습 출석부', img: 'img/c-f02-attend.jpg', rows: [['이름', '○○고등학교 ○○'], ['도착', '오전 8시 58분'], ['오늘 장소', '3층 작업실'], ['출석', '✓ 확인']], foot: '현장실습 담당 선생님 · 3층 작업실', sub: '오늘 현장실습 출석부 — 도착 8시 58분, 장소 3층 작업실' });
      SIM.clue(idx, () => { if (!p.tabletSeen) { p.tabletSeen = true; this.upd(); SIM.flash('출석부에 오늘 장소가 3층 작업실로 적혀 있어요.', 'good'); } else this.upd(); });
    } else if (id === 'bench' && p.stage === 'work') {
      p.benchSeen = true;
      SIM.dlg({ face: '🧰', who: '오늘의 실습 작업대', text: '오늘은 <b>나무 상자 만들기</b>를 해요. 안전경을 쓰고 시작해요!', tip: '3층 작업실 · 오전 9시', buttons: [{ t: '실습 시작!', pri: true, fn: () => this.upd() }] });
    }
  },
  bagAdd(it) {
    const b = SIM.s.bag;
    const ex = b.findIndex(x => x.name === it.name);
    if (ex >= 0) { b[ex] = Object.assign({}, it, { pop: true }); return ex; }
    b.push(Object.assign({}, it, { pop: true }));
    SIM.updHud();
    return b.length - 1;
  },
  rideBus() {
    const s = SIM.s, p = s.post;
    if (p.rode) return;
    p.rode = true; p.stage = 'arrive'; s.clock = '8:55';
    this.upd();
    // 1단계 컷: 버스 안 → 2단계 컷: 현장실습실 도착
    SIM.cut({ img: 'img/w-f02n.jpg', tag: '장면 전환 · 버스 안', loc: '103번 버스 안', title: '버스에 올라탔어요!', sub: '3층 작업실이 있는 현장실습 센터로 가요', btn: '도착할 때까지 가요 →', onDone: () => {
      s.clock = '8:58';
      SIM.cut({ img: 'img/w-f02b.jpg', tag: '장면 전환 · 현장실습실 도착', loc: '현장실습 센터 3층 작업실', title: '현장실습실 도착!', sub: '버스를 타고 3층 작업실 앞에 도착했어요. 담당 선생님이 기다리고 있어요', btn: '들어가요 →', onDone: () => { p.arrived = true; p.stage = 'door'; this.upd(); SIM.flash('3층 작업실에 도착했어요! 담당 선생님께 인사해요.', 'good'); } });
    } });
  },
  greetTeacher() {
    const p = SIM.s.post;
    if (p.greeted) {
      SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '어서 와요. 3층 작업실은 여기예요. 준비됐으면 출석 확인하러 가요.', buttons: [{ t: '네!', pri: true, fn: () => this.upd() }] });
      return;
    }
    SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '어, 왔구나! 3층 작업실 찾아오느라 고생했어요. <b>무사히 왔으니 됐어요</b>. 들어와서 인사해요.', buttons: [{ t: '인사하기 →', pri: true, fn: () => this.greetAsk() }, { t: '잠시만요', fn: () => this.upd() }] });
  },
  greetAsk() {
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '선생님께 어떻게 인사할까요?', buttons: [
      { t: '선생님, 안녕하세요. ○○고등학교 ○○입니다. 늦어서 죄송합니다.', pri: true, fn: () => this.greetOk() },
      { t: '어… 왔어요.', fn: () => this.greetBad('인사에는 소속·이름과 늦어서 죄송하다는 말을 담아요.') },
      { t: '늦었는데 괜찮죠?', fn: () => this.greetBad('늦어서 죄송하다고 말하고, 소속·이름을 말해요.') }
    ] });
  },
  greetBad(msg) {
    Snd.err();
    SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: msg + ' 다시 인사해 볼까요?', buttons: [{ t: '다시 인사하기', pri: true, fn: () => this.greetAsk() }] });
  },
  greetOk() {
    const s = SIM.s, p = s.post;
    if (p.greeted) return;
    Snd.ok(); p.greeted = true; p.stage = 'attend'; s.clock = '9:00';
    SIM.updHud(); this.upd();
    SIM.cut({ img: 'img/w-f02c.jpg', tag: '장면 전환 · 출석 확인', loc: '현장실습 센터 3층 작업실', title: '선생님께 인사했어요!', sub: '이제 담당 선생님이 태블릿 출석부로 출석을 확인해요', btn: '출석 확인 →', onDone: () => { this.upd(); SIM.flash('담당 선생님께 인사했어요! 이제 출석을 확인받아요.', 'good'); } });
  },
  attendTalk() {
    const p = SIM.s.post;
    if (p.attended) {
      SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '출석 확인됐어요! 이제 작업복을 챙겨 입고 <b>3층 작업실</b>로 들어가요.', buttons: [{ t: '3층 작업실로 들어가기 →', pri: true, fn: () => this.enterWork() }, { t: '잠시만요', fn: () => this.upd() }] });
      return;
    }
    SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '출석 확인할게요. <b>○○고등학교 ○○</b> 학생, 맞죠?', buttons: [
      { t: '네, 맞아요!', pri: true, fn: () => this.attendOk() },
      { t: '아니요…', fn: () => SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '이름을 다시 확인해 볼게요. 가방의 시간표와 출석부를 봐요.', buttons: [{ t: '아, 네!', pri: true, fn: () => this.attendTalk() }] }) }
    ] });
  },
  attendOk() {
    const s = SIM.s, p = s.post;
    if (p.attended) return;
    Snd.ok(); p.attended = true;
    SIM.updHud(); this.upd();
    SIM.dlg({ face: 'img/p-f02-teacher.jpg', who: '담당 선생님', text: '출석 확인! <b>오전 9시</b> 기준으로 출석 처리할게요. 이제 3층 작업실로 들어가서 실습을 시작해요.', tip: '출석 확인 완료 ✓', buttons: [{ t: '3층 작업실로 들어가기 →', pri: true, fn: () => this.enterWork() }] });
  },
  enterWork() {
    const s = SIM.s, p = s.post;
    if (p.entered) return;
    p.entered = true; p.stage = 'work'; s.clock = '9:02';
    SIM.updHud(); this.upd();
    SIM.cut({ img: 'img/w-f02d.jpg', tag: '장면 전환 · 3층 작업실 실습', loc: '현장실습 센터 3층 작업실', title: '3층 작업실에 들어왔어요!', sub: '안전경을 쓰고 오늘의 실습을 시작해요', btn: '실습 시작 →', onDone: () => { this.upd(); SIM.flash('3층 작업실에 들어가 실습을 시작했어요!', 'good'); this.safeLater(() => this.finish(), 1600); } });
  },
  postPhone() {
    const s = SIM.s, p = s.post, c = this.caller();
    const st = { time: s.clock, batt: s.batt };
    const note = p.stage === 'bus' ? '🚌 정류장에 버스가 도착했어요. <b>버스</b>를 눌러 타고 3층 작업실로 가요.'
      : p.stage === 'door' ? '📍 현장실습 센터 <b>3층 작업실</b>에 도착했어요. 담당 선생님께 인사해요.'
        : p.stage === 'attend' ? '📋 담당 선생님께 <b>출석 확인</b>을 받아요. 출석부도 확인해요.'
          : '🧰 3층 작업실에서 오늘의 실습을 시작했어요!';
    return callEndedHtml(c, Object.assign({ dur: fmtDur(s.sec), extra: `<div class="cs-noted">${note}</div>` }, st));
  },

  finish() {
    const s = SIM.s; if (s.finished) return; s.finished = true;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '한 번에 끝낸 지각 보고 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '🎒 가방에서 실습 담당 선생님 번호 031-712-5620 확인',
      '키패드로 031-712-5620을 눌러 전화를 걸었어요',
      '소속·이름을 말하고, 버스 지연 이유와 도착 시각(9시 15분)을 알렸어요',
      '돌발! 주변이 시끄럽다고 해서 이유와 도착 시각을 한 번 더 또박또박 말했어요',
      '오늘 바뀐 장소(3층 작업실)를 확인하고, 감사 인사 후 종료 버튼으로 통화를 마쳤어요',
      '통화 후: 정류장에 도착한 버스를 타고 현장실습 센터로 이동했어요',
      '3층 작업실에 도착해 담당 선생님께 직접 인사하고, 출석 확인을 받아 작업실에 들어갔어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '지각 전화 보고 + 마무리 완료!', sum });
  }
};
window.L11_SIM_CTRL = window.L11_SIM_CTRL || {};
window.L11_SIM_CTRL.F02 = F02;
