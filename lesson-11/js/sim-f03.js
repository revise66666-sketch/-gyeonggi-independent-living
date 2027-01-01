/* ============================================================
   실전 3 (F03) · 카페에 두고 온 가방 문의하기
   통화가 연결되면 바로 말할 수 있어요 → 통화 후 알림 설정 → 저녁 카운터 방문
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '카페 분실물 문의',
  title: '카페에 두고 온 가방 문의하기',
  loc: '해와 카페 · 창가 자리', time: '오후 5:40', world: 'img/w-f03.jpg',
  note: '🧾 영수증을 확인하고 ⌨ 키패드로 카페에 걸어요',
  intro: {
    sit: '카페에 검은색 가방을 두고 왔어요. 🧾 영수증의 매장 번호로 전화해 언제·어디에·어떤 가방을 두고 왔는지 설명하고, 찾아갈 시간을 약속해요.',
    missions: [
      '🧾 영수증과 창가 자리에서 단서 확인하기',
      '매장 번호로 전화를 걸어 가방 특징과 방문 시각 말하기',
      '보관·수령 시간 확인하고 감사 인사 후 끊기'
    ]
  },
  NUM: '0317127300',
  SAYS: [
    {
      label: '문의 인사·방문 시각 말하기',
      opts: [
        { t: '안녕하세요, 오늘 오후 2시쯤 카페에 가방을 두고 온 것 같아서 전화드렸어요.', ok: true },
        { t: '저기요, 가방 주세요.', fb: '인사부터 하고 언제 왔었는지 말해요.' },
        { t: '어제 밤에 왔어요.', fb: '영수증을 보면 오늘 오후 2시 10분쯤 방문했어요.' }
      ], reply: '아, 네. 어떤 가방이세요?'
    },
    {
      label: '앉은 자리·가방 특징 말하기',
      opts: [
        { t: '창가 자리에 둔 검은색 가방이에요. 노란 키링이 달려 있어요.', ok: true },
        { t: '그냥 검은색 가방이요.', fb: '어디에 두고 왔는지, 눈에 띄는 특징도 알려 주세요.' },
        { t: '제일 비싼 가방이에요.', fb: '직원이 찾을 수 있게 자리와 색·특징을 말해요.' }
      ], reply: '찾았어요! 계산대 뒤에 보관 중이에요. 언제 찾아오실 수 있어요?'
    },
    {
      label: '보관·수령 시간 묻기',
      opts: [
        { t: '몇 시까지 보관해 주시나요? 오늘 저녁 7시쯤 찾아가도 될까요?', ok: true },
        { t: '네, 감사합니다. 그럼 이만.', fb: '보관 시간과 찾아갈 시간을 꼭 확인해요.' },
        { t: '내일 아침에 갈게요.', fb: '몇 시까지 보관하는지 먼저 물어봐요.' }
      ], reply: '네, 오늘 밤 9시까지 보관해요. 7시에 오시면 돼요.'
    },
    {
      label: '감사 인사하고 끊기',
      opts: [
        { t: '감사합니다. 그때 뵙겠습니다.', ok: true },
        { t: '그럼 끊을게요.', fb: '감사 인사를 담아 마무리해요.' },
        { t: '네.', fb: '감사 인사를 담아 정중하게 말해요.' }
      ], reply: '네, 조심히 오세요.'
    }
  ],

  init(s) {
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.clock = '5:40'; s.batt = 66; s.safety = 72; s.manner = 70;
    s.hots = { receipt: false, seat: false, barista: false, phone: false };
    s.bag = []; s.receiptChecked = false;
    s.view = 'dial'; s.digits = '';
    s.connected = false; s.sec = 0; s.speaker = false; s.mute = false;
    s.cap = ''; s.capWho = ''; s.mine = false;
    s.sayOpen = false; s.sayStep = 0; s.sayDone = [false, false, false, false];
    s.ended = false; s.finished = false; s.mistakes = []; s.busy = false;
    s.phase = 'call';
    s.post = { stage: '', alarm: '', alarmSet: false, said: false, gotBag: false, checked: false, bagSeen: false };
  },

  hud(s) {
    const p = s.post || {};
    let goals = [
      { t: '영수증에서 매장 번호·방문 시각 확인하기', done: s.receiptChecked },
      { t: '내가 앉았던 창가 자리 확인하기', done: s.hots.seat },
      { t: '키패드로 031-712-7300 눌러 전화 걸기', done: s.connected },
      { t: '방문 시각·자리·가방 특징 말하기', done: s.sayDone[0] && s.sayDone[1] },
      { t: '보관·수령 시간 확인하고 인사 후 종료하기', done: s.sayDone[2] && s.sayDone[3] && s.ended }
    ];
    if (s.ended) {
      goals = [
        { t: '7시 전에 울리는 수령 알림 설정하기', done: !!p.alarmSet },
        { t: '장소 이동 · 저녁 카페 카운터 방문!', done: !!p.said },
        { t: '직원에게 가방 특징 말하고 검은 가방(노란 키링) 무사히 찾기', done: !!p.gotBag && !!p.checked }
      ];
    }
    const postLoc = p.stage === 'alarm' ? '해와 카페 · 창가 자리' : (p.stage === 'counter' || p.stage === 'check' ? '해와 카페 카운터' : (p.stage === 'leave' ? '해와 카페 앞' : '해와 카페'));
    return {
      time: s.ended ? '오후 ' + s.clock : (s.connected ? '오후 5:41' : this.time),
      loc: s.ended ? postLoc : this.loc,
      top: s.ended ? '실전 3 · 마무리 활동' : '',
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.ended ? 'happy' : (s.mistakes.length ? 'warn' : 'ok'),
      goals
    };
  },
  hots(s) {
    if (s.ended) return this.postHots(s);
    return [
      { id: 'receipt', x: 30, y: 65, label: s.hots.receipt ? '영수증 (확인함)' : '🧾 테이블 위 영수증', done: s.hots.receipt, urgent: !s.receiptChecked },
      { id: 'seat', x: 19.5, y: 72, label: '창가 자리', done: s.hots.seat },
      { id: 'barista', x: 79, y: 35, label: '카운터 직원', done: s.hots.barista },
      { id: 'phone', x: 51, y: 36, label: '내 휴대전화', done: s.hots.phone }
    ];
  },
  postHots(s) {
    const p = s.post;
    if (p.stage === 'counter') return [
      { id: 'staff', x: 80, y: 27, label: '카운터 직원에게 말하기', urgent: true },
      { id: 'bag', x: 65, y: 46, label: '카운터 위 검은 가방' }
    ];
    if (p.stage === 'check') return [
      { id: 'bag', x: 66, y: 44, label: p.checked ? '검은 가방 (확인함)' : '👜 가방 안 소지품 확인', done: p.checked, urgent: !p.checked },
      { id: 'staff', x: 80, y: 28, label: '카운터 직원', done: p.checked }
    ];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },
  safeLater(fn, ms) { setTimeout(() => { if (SIM.s && SIM.ctrl === F03) fn(); }, ms); },

  onHot(id) {
    const s = SIM.s;
    if (s.ended) { this.postHot(id); return; }
    if (id === 'receipt') {
      const first = !s.hots.receipt; s.hots.receipt = true;
      if (first) {
        s.receiptChecked = true;
        s.bag.push({ icon: '🧾', kind: 'receipt', name: '영수증', img: 'img/c-f03-receipt.jpg', shop: '해와 카페', lines: ['12월 10일(목) 오후 2시 10분', '창가 자리 · 아메리카노 1잔'], label: '매장 번호', num: '031-712-7300', sub: '해와 카페 · 031-712-7300 · 12월 10일(목) 오후 2시 10분 · 창가 자리', pop: true });
        SIM.updHud();
      }
      /* 무대의 영수증을 누르면 가방과 똑같이 실물 확대 모달을 바로 띄운다 */
      SIM.clueOf('receipt', () => {
        this.upd();
        if (first) SIM.flash('영수증에서 매장 번호를 확인했어요: 031-712-7300', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'seat') {
      const first = !s.hots.seat; s.hots.seat = true;
      if (first) {
        s.bag.push({ icon: '🪑', kind: 'seat', name: '창가 자리', title: '창가 자리', img: 'img/c-f03-seat.jpg', caption: '내가 앉았던 창가 자리예요. 의자가 비어 있고, 가방이 없어요.', lines: ['내가 앉았던 창가 자리예요', '의자가 비어 있고, 가방이 없어요', '가방을 두고 온 자리예요'], sub: '내가 앉았던 창가 자리예요. 의자가 비어 있고, 가방이 없어요.', pop: true });
        SIM.updHud();
      }
      /* 무대의 창가 자리도 실물 확대 모달로 보여준다 */
      SIM.clueOf('seat', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 창가 자리에 가방을 두고 왔어요', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'barista') {
      const first = !s.hots.barista; s.hots.barista = true;
      if (first) this.upd();
      SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: '분실물 문의는 <b>매장 번호 031-712-7300</b>으로 전화 주세요. 제가 찾아 드릴게요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    } else if (id === 'phone') {
      const first = !s.hots.phone; s.hots.phone = true;
      if (first) this.upd();
      SIM.dlg({ face: '📱', who: '내 휴대전화', text: s.receiptChecked ? '키패드에 <b>031-712-7300</b>을 누르고 초록색 발신 버튼을 눌러요.' : '먼저 🧾 영수증에서 매장 번호를 확인해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    }
  },
  onStart() {
    SIM.showPush({ icon: '🧾', color: '#F59E0B', title: '메모 · 내가 앉았던 자리', text: '해와 카페 · 창가 자리 · 오후 2시 10분', stay: 6000 });
  },

  caller() { return { name: '해와 카페', num: '031-712-7300', sub: '영수증에 적힌 매장', av: '카', hue: 30, photo: 'img/p-f03-staff.jpg' }; },
  phoneHtml() {
    const s = SIM.s, c = this.caller();
    const st = { time: s.connected ? '5:41' : s.clock, batt: s.batt };
    if (s.view === 'ended') return this.postPhone();
    if (s.view === 'connecting') return callConnectingHtml(c, Object.assign({ onCancel: 'F03.cancelDial()' }, st));
    if (s.view === 'dial') return callDialerHtml(Object.assign({
      digits: s.digits, onKey: 'F03.key', onDel: 'F03.del()', onCall: 'F03.dialCall()',
      contact: s.receiptChecked ? '해와 카페 · 031-712-7300' : '', hint: '영수증에 적힌 매장 번호로 걸어요'
    }, st));
    const next = s.sayDone[3] ? 'end' : 'say';
    const sy = this.SAYS[Math.min(s.sayStep, 3)];
    const tray = s.sayDone[3] ? '' : sayTrayHtml({ title: sy.label, opts: sy.opts, onPick: 'F03.sayPick' });
    const extra = '';
    return callActiveHtml(c, Object.assign({
      timer: fmtTimer(s.sec), caption: s.cap, captionWho: s.mine ? '나' : c.name, mine: s.mine,
      speaker: s.speaker, mute: s.mute,
      onSpeaker: 'F03.toggleSpeaker()', onMute: 'F03.toggleMute()',
      onEnd: 'F03.endCall()',
      next: next, endRing: next === 'end', extra: extra, tray: tray
    }, st));
  },
  key(k) {
    const s = SIM.s; if (s.view !== 'dial') return;
    Snd.dtmf(k); if (s.digits.length >= 13) return; s.digits += k; this.upd();
  },
  del() { const s = SIM.s; if (s.view !== 'dial') return; Snd.tap(); s.digits = s.digits.slice(0, -1); this.upd(); },
  cancelDial() { const s = SIM.s; if (s.view !== 'connecting') return; Snd.hangup(); s.view = 'dial'; this.upd(); },
  dialCall() {
    const s = SIM.s; if (s.view !== 'dial') return;
    if (!s.receiptChecked) { Snd.err(); SIM.flash('먼저 🧾 영수증에서 매장 번호를 확인해요.', 'bad'); return; }
    if (!s.digits) { Snd.err(); SIM.flash('키패드로 번호를 먼저 눌러요.', 'bad'); return; }
    if (s.digits !== this.NUM) {
      Snd.err();
      if (s.digits === '119' || s.digits === '112') {
        SIM.flash('앗! 119·112는 긴급 전화예요. 분실물 문의는 카페 매장 번호로 걸어요.', 'bad');
        if (!s.mistakes.some(m => m.indexOf('긴급 번호') >= 0)) { s.mistakes.push('분실물 문의에 긴급 번호를 누를 뻔함'); s.safety = Math.max(0, s.safety - 8); }
      } else {
        SIM.flash('번호가 달라요. 영수증의 031-712-7300을 다시 확인해요.', 'bad');
      }
      s.digits = ''; this.upd(); return;
    }
    Snd.ringback(); s.view = 'connecting'; this.upd();
    SIM.flash('연결 중이에요… 뚜— 뚜—', '');
    this.safeLater(() => {
      if (s.view !== 'connecting') return;
      s.view = 'incall'; s.connected = true;
      s.cap = '여보세요? 해와 카페입니다. 어떤 일로 전화하셨어요?'; s.capWho = this.caller().name; s.mine = false;
      Snd.connect(); this.upd();
      SIM.flash('전화가 연결됐어요. 화면 아래 말할 문장을 눌러 이야기해요.', 'good');
      SIM._t = setInterval(() => { const q = SIM.s; if (!q || q.ended) return; q.sec++; const el = document.getElementById('callTimer'); if (el) el.textContent = fmtTimer(q.sec); }, 1000);
    }, 1300);
  },
  toggleSpeaker() { const s = SIM.s; Snd.click(); s.speaker = !s.speaker; this.upd(); },
  toggleMute() { const s = SIM.s; Snd.click(); s.mute = !s.mute; this.upd(); },
  sayPick(i) {
    const s = SIM.s; if (s.view !== 'incall' || s.sayDone[3]) return;
    const idx = s.sayStep; const sy = this.SAYS[idx]; const op = sy.opts[i]; if (!op) return;
    if (!op.ok) {
      Snd.err(); SIM.flash(op.fb || '다시 말해 보세요.', 'bad');
      if (!s.mistakes.some(m => m.indexOf('문의 말') >= 0)) { s.mistakes.push('문의 말이 자세하지 않음'); s.manner = Math.max(0, s.manner - 5); }
      this.upd();
      SIM.dlg({
        face: 'img/p-f03-staff.jpg', who: '카페 직원', text: '죄송하지만, 조금만 더 자세히 알려 주실 수 있을까요?',
        buttons: [{ t: '다시 말하기', pri: true, fn: () => { this.upd(); } }]
      });
      return;
    }
    Snd.ok(); s.sayOpen = false; s.sayDone[idx] = true; s.sayStep = idx + 1;
    s.mine = true; s.cap = op.t; s.capWho = '나'; this.upd();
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
    s.ended = true; s.view = 'ended'; s.sayOpen = false; s.phase = 'post'; s.clock = '5:45'; s.post.stage = 'alarm'; this.upd();
    this.safeLater(() => {
      if (SIM.s !== s || !s.ended) return;
      this.upd();
      SIM.flash('통화를 마쳤어요! 휴대전화로 7시 전에 울리는 수령 알림을 설정해요.', 'good');
    }, 500);
  },

  /* ================= 통화 후 마무리 1~3단계 (알림 설정 → 저녁 카운터 방문 → 가방 찾기) ================= */
  postHot(id) {
    const s = SIM.s, p = s.post;
    if (id === 'staff' && p.stage === 'counter') { this.counterTalk(); return; }
    if (id === 'staff' && p.stage === 'check') {
      SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: '가방 안의 소지품이 다 있나요? 있으면 가게 문이 열려 있어요. <b>가방 안</b>을 한번 확인해 봐요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      return;
    }
    if (id === 'bag') {
      if (!p.gotBag) {
        SIM.dlg({ face: '👜', who: '카운터 안쪽 검은 가방', text: '카운터 안쪽에 검은 가방이 보여요. 먼저 <b>직원에게 말</b>해서 내 가방이 맞는지 확인해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
        return;
      }
      const idx = this.bagAdd({ icon: '👜', kind: 'bag', name: '검은 가방', title: '검은 가방 (노란 키링)', img: 'img/w-f03bag.jpg', caption: '지갑 · 휴대전화 · 열쇠가 그대로 있고, 노란 키링이 달려 있어요!', items: [['지갑', '그대로 있어요'], ['휴대전화', '그대로 있어요'], ['열쇠', '그대로 있어요'], ['노란 키링', '달려 있어요']], foot: '가방 안 소지품이 모두 그대로 있어요!', sub: '검은색 가방 · 노란 키링 · 지갑·휴대전화·열쇠 모두 그대로예요' });
      SIM.clue(idx, () => {
        if (!p.checked) { p.checked = true; this.upd(); this.leaveCut(); } else this.upd();
      });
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
  pickAlarm(t) {
    const p = SIM.s.post;
    if (t !== '6:30') { Snd.err(); SIM.flash('7시까지 카페에 가야 해요. 7시 전에 울리는 시간으로 골라요.', 'bad'); this.upd(); return; }
    Snd.tap(); p.alarm = t; this.upd();
  },
  saveAlarm() {
    const s = SIM.s, p = s.post;
    if (p.alarm !== '6:30') { Snd.err(); SIM.flash('알림 시간을 먼저 골라요. 7시 전에 울려야 해요.', 'bad'); return; }
    Snd.ok(); p.alarmSet = true; s.clock = '6:30'; this.upd();
    SIM.flash('⏰ 오후 6시 30분 알림을 저장했어요! 7시 전에 출발해요.', 'good');
  },
  goEvening() {
    const s = SIM.s, p = s.post;
    if (!p.alarmSet || p.said) return;
    Snd.click();
    s.clock = '7:00'; p.stage = 'counter'; this.upd();
    // 1단계 컷: 저녁 거리 → 2단계 컷: 저녁 카페 카운터
    SIM.cut({ img: 'img/w-f03m.jpg', tag: '장면 전환 · 저녁 7시 카페로', loc: '해와 카페 앞 거리', title: '저녁 7시, 카페로 출발!', sub: '알림이 울리고 해와 카페로 걸어가요', btn: '카페로 가요 →', onDone: () => {
      SIM.cut({ img: 'img/w-f03b.jpg', tag: '장면 전환 · 저녁 카페 카운터', loc: '해와 카페 카운터', title: '저녁 카페 카운터 방문!', sub: '7시 — 검은 가방(노란 키링)을 찾으러 카운터에 왔어요', btn: '카운터로 가기 →', onDone: () => { this.upd(); SIM.flash('카운터 직원에게 가방 특징을 말해요.', 'good'); } });
    } });
  },
  counterTalk() {
    const p = SIM.s.post;
    if (p.said) {
      SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: '가방 안 소지품을 확인해 보세요. 다 있으면 됐어요!', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      return;
    }
    SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: '어서 오세요! 손님, 어떤 일로 찾아오셨어요?', buttons: [{ t: '말하기 →', pri: true, fn: () => this.counterSay() }, { t: '잠시만요', fn: () => this.upd() }] });
  },
  counterSay() {
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '직원에게 어떻게 말할까요?', buttons: [
      { t: '안녕하세요, 아까 전화드렸어요. 오늘 오후 2시쯤 창가 자리에 둔 검은색 가방을 찾으러 왔어요. 노란 키링이 달려 있어요.', pri: true, fn: () => this.counterOk() },
      { t: '가방 찾으러 왔어요.', fn: () => this.counterBad('어떤 가방인지 알 수 있게 색과 특징, 두고 간 자리를 말해요.') },
      { t: '제 가방 주세요.', fn: () => this.counterBad('인사부터 하고, 언제 어디에 둔 어떤 가방인지 말해요.') }
    ] });
  },
  counterBad(msg) {
    Snd.err();
    SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: msg + ' 다시 말해 볼까요?', buttons: [{ t: '다시 말하기', pri: true, fn: () => this.counterSay() }] });
  },
  counterOk() {
    const s = SIM.s, p = s.post;
    if (p.said) return;
    Snd.ok(); p.said = true;
    SIM.updHud(); this.upd();
    SIM.dlg({ face: 'img/p-f03-staff.jpg', who: '카운터 직원', text: '네! <b>검은색 가방에 노란 키링</b>, 맞네요. 여기 보관하고 있었어요. 소지품도 한번 확인해 보세요.', tip: '가방을 찾았어요!', buttons: [{ t: '가방 받기 →', pri: true, fn: () => this.takeBag() }] });
  },
  takeBag() {
    const s = SIM.s, p = s.post;
    if (p.gotBag) return;
    p.gotBag = true; p.stage = 'check'; s.clock = '7:05';
    SIM.updHud(); this.upd();
    SIM.cut({ img: 'img/w-f03c.jpg', tag: '장면 전환 · 가방 확인', loc: '해와 카페 카운터', title: '검은 가방을 찾았어요!', sub: '노란 키링이 달린 검은 가방 — 소지품을 확인해요', btn: '소지품 확인 →', onDone: () => { this.upd(); SIM.flash('카운터 위 가방을 눌러 소지품을 확인해요.', 'good'); } });
  },
  leaveCut() {
    const s = SIM.s, p = s.post;
    if (p.stage === 'leave' || p.finishing) return;
    p.stage = 'leave'; p.finishing = true; s.clock = '7:10';
    SIM.updHud(); this.upd();
    SIM.cut({ img: 'img/w-f03d.jpg', tag: '장면 전환 · 가방을 찾고 저녁 거리로', loc: '해와 카페 앞', title: '가방을 무사히 찾았어요!', sub: '검은 가방(노란 키링)을 메고 저녁 7시, 카페를 나와요', btn: '집으로 가요 →', onDone: () => { this.upd(); SIM.flash('가방을 무사히 찾았어요!', 'good'); this.safeLater(() => this.finish(), 1300); } });
  },
  postPhone() {
    const s = SIM.s, p = s.post;
    if (p.stage === 'alarm') return this.alarmPhone();
    const note = p.stage === 'counter' ? '저녁 7시 — 카운터 직원에게 오늘 오후 2시쯤 창가 자리에 둔 <b>검은색 가방(노란 키링)</b>을 찾으러 왔다고 말해요.'
      : p.stage === 'check' ? '가방을 받았어요! 카운터 위 <b>검은 가방</b>을 눌러 소지품을 확인해요.'
        : '가방을 무사히 찾았어요!';
    return phStatus(s.clock, s.batt) + `<div class="ph-head">
        <span class="av" style="background:#FEF3C7;color:#B45309">🧾</span>
        <span class="who"><b>내 메모 · 해와 카페</b><span>12월 10일(목) 오후 2시 10분 · 창가 자리</span></span>
      </div>
      <div class="pa-body">
        <div class="card hi"><b>전화로 확인한 것</b>매장 031-712-7300 · 밤 9시까지 보관 · 오늘 저녁 7시에 찾아가기로 약속했어요.</div>
        <div class="card"><b>가방 특징</b>검은색 가방 · 노란 키링 · 창가 자리에 두고 왔어요</div>
        <div class="pa-ok">${note}</div>
      </div>`;
  },
  alarmPhone() {
    const s = SIM.s, p = s.post;
    if (p.alarmSet) {
      return phStatus(s.clock, s.batt) + `<div class="ph-head">
          <span class="av" style="background:#FEF3C7;color:#B45309">⏰</span>
          <span class="who"><b>알림</b><span>오후 6시 30분 알림을 저장했어요</span></span>
        </div>
        <div class="pa-body">
          <div class="pa-clock-card"><span>⏰ 오후 6시 30분</span><b>가방 찾으러 가요!</b><span>해와 카페 · 7시 전에 출발</span></div>
          <div class="pa-ok">✓ 알림이 저장됐어요. 7시 전에 카페로 출발해요!</div>
          <button class="pa-pbtn" onclick="F03.goEvening()">저녁 7시, 카페로 출발하기 →</button>
        </div>`;
    }
    const opt = (t, lab) => `<button class="pa-chip ${p.alarm === t ? 'sel' : ''}" onclick="F03.pickAlarm('${t}')">${lab}</button>`;
    return phStatus(s.clock, s.batt) + `<div class="ph-head">
        <span class="av" style="background:#FEF3C7;color:#B45309">⏰</span>
        <span class="who"><b>알림 설정</b><span>7시 전에 울려야 해요</span></span>
      </div>
      <div class="pa-body">
        <div class="card hi"><b>해와 카페 · 가방 찾기</b>오늘 저녁 7시에 가방을 찾으러 가요. 7시 전에 울리는 알림을 맞춰 둬요.</div>
        <div class="pa-t">몇 시에 알림을 맞출까요?</div>
        <div class="pa-chips">${opt('6:30', '⏰ 오후 6시 30분')}${opt('7:30', '⏰ 오후 7시 30분')}${opt('5:30', '⏰ 오후 5시 30분')}</div>
        <button class="pa-pbtn" ${p.alarm === '6:30' ? '' : 'disabled'} onclick="F03.saveAlarm()">알림 저장 ✓</button>
      </div>`;
  },

  finish() {
    const s = SIM.s; if (s.finished) return; s.finished = true;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '분실물 척척 찾은 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '영수증 확인: 해와 카페 · 031-712-7300 · 오후 2시 10분 · 창가 자리',
      '키패드로 031-712-7300을 눌러 카페에 전화를 걸었어요',
      '오늘 오후 2시쯤 창가 자리에 검은색 가방(노란 키링)을 두고 왔다고 말했어요',
      '밤 9시까지 보관한다는 안내를 받고, 7시에 찾아가기로 약속했어요',
      '통화 후: 7시 전에 울리는 오후 6시 30분 수령 알림을 설정했어요',
      '저녁 7시 카페 카운터를 방문해 가방 특징(검은색·노란 키링·창가 자리)을 말하고, 소지품을 확인한 뒤 검은 가방을 무사히 찾았어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '분실물 문의 + 마무리 완료!', sum });
  }
};
window.L11_SIM_CTRL = window.L11_SIM_CTRL || {};
window.L11_SIM_CTRL.F03 = F03;
