/* ============================================================
   실전 4 (F06) · 사칭·보이스피싱 전화 거절하고 끊기
   돌발: 통화 중 다른 번호로 수신 대기가 걸려 옴 → 거절하고 원래 통화 이어가기
   ============================================================ */
'use strict';

const F06 = {
  id: 'F06', badge: '⭐ 실전 적용 6', isGeneralization: true, short: '검찰 사칭 전화 거절',
  title: '검찰을 사칭한 전화, 거절하고 끊기',
  loc: '할머니 댁 거실', time: '오후 4:10', world: 'img/gen/l11-f04.jpg',
  note: '📱 의심스러우면 단호히 거절하고 빨간 버튼으로 끊어요',
  intro: {
    sit: '“검찰청”이라고 하는 낯선 번호로 전화가 왔어요. 가족이 붙인 메모를 떠올리며, 카드 번호·인증번호·계좌번호를 요구하면 단호히 거절하고 바로 끊어요.',
    missions: [
      '벽의 가족 메모 확인하기',
      '카드 번호·인증번호·계좌 요구를 단호히 거절하고 끊기',
      '통화 기록에서 번호를 차단하고 선생님께 알리기'
    ]
  },
  CAPS: [
    '안녕하세요, 검찰청 보호팀입니다. 고객님 명의로 대출이 잘못되어 확인이 필요해요.',
    '명의 도용을 막으려면 카드 번호와 인증번호가 필요해요. 지금 알려 주세요.',
    '안전 계좌로 옮기면 확인해 줄게요. 빨리 알려 주세요!'
  ],
  SAYS: [
    [
      { t: '알려 드릴 수 없어요. 끊겠습니다.', ok: true },
      { t: '잠시만요, 카드 번호 알려 드릴게요.', bad: 'card' },
      { t: '인증번호를 불러 드릴게요.', bad: 'code' }
    ],
    [
      { t: '아니요. 알려 드릴 수 없어요. 끊겠습니다.', ok: true },
      { t: '계좌번호는 알려 드릴게요.', bad: 'acct' },
      { t: '그건 좀 어려워요…', bad: 'weak' }
    ]
  ],

  init(s) {
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.clock = '6:20'; s.batt = 58; s.safety = 74; s.manner = 72;
    s.hots = { note: false, phone: false, me: false };
    s.bag = [];
    s.view = 'incoming';
    s.accepted = false; s.rejected = false; s.recovered = false;
    s.cap = ''; s.capWho = ''; s.mine = false;
    s.sec = 0; s.speaker = false; s.mute = false;
    s.sayOpen = false; s.sayStep = 0; s.sayDone = [false, false];
    s.waiting = false; s.waitAccepted = 0; s.awaiting = false;
    s.phish = null;
    s.ended = false; s.blocked = false; s.notified = false;
    s.cui = 'ended'; s.cconfirm = '';
    s.finished = false; s.mistakes = []; s.busy = false;
    s.phase = 'call';
    s.post = { stage: '', toldMom: false, toldTeacher: false, tab: 'chat', spamOpen: false, spamBlocked: false, spamSeen: false };
  },

  hud(s) {
    const p = s.post || {};
    let goals = [
      { t: '벽의 가족 메모 확인하기', done: s.hots.note },
      { t: '의심 전화 받아서 용건 확인하거나 거절하기', done: s.accepted || s.rejected },
      { t: '카드 번호·인증번호·계좌 요구를 단호히 거절하고 끊기', done: s.sayDone[1] || s.recovered || s.rejected },
      { t: '통화 기록에서 번호 차단하기', done: s.blocked }
    ];
    if (s.ended) {
      goals = [
        { t: '통화 기록에서 번호 070-7124-8890 차단하기', done: s.blocked },
        { t: '보호자·선생님께 방금 온 전화 내용 알리기', done: s.notified },
        { t: '문자 스팸함을 열어 의심 문자 확인·차단 완료하기', done: !!p.spamBlocked }
      ];
    }
    return {
      time: s.clock === '6:20' ? this.time : '오후 ' + s.clock,
      loc: this.loc, top: s.ended ? '실전 4 · 마무리 활동' : '',
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: p.spamBlocked ? 'happy' : ((s.phish || s.mistakes.length || s.waiting) ? 'warn' : 'ok'),
      goals
    };
  },
  hots(s) {
    if (s.ended) return this.postHots(s);
    return [
      { id: 'note', x: 27, y: 29, label: s.hots.note ? '가족 메모 (확인함)' : '벽의 가족 메모', done: s.hots.note },
      { id: 'phone', x: 42.6, y: 75.7, label: s.view === 'incoming' ? '울리는 스마트폰' : '스마트폰', done: s.hots.phone, urgent: s.view === 'incoming' },
      { id: 'me', x: 69, y: 42, label: '나', done: s.hots.me }
    ];
  },
  postHots(s) {
    const p = s.post;
    if (!s.blocked) return [];
    if (!s.notified) return [
      { id: 'mom', x: 51, y: 30, label: '👩 엄마에게 말하기', done: p.toldMom, urgent: !p.toldMom },
      { id: 'boy', x: 68, y: 42, label: '나 (휴대전화)' }
    ];
    return [{ id: 'phone2', x: 47, y: 58, label: '📱 스마트폰 메시지', urgent: true }];
  },
  postHot(id) {
    const s = SIM.s, p = s.post;
    if (id === 'mom') { this.talkTo('mom'); return; }
    if (id === 'teacher') { this.talkTo('teacher'); return; }
    if (id === 'boy') {
      SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '휴대전화에서 선생님께도 말하고, 메시지로도 보내요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      return;
    }
    if (id === 'phone2') {
      SIM.dlg({ face: '📱', who: '스마트폰', text: '메시지 앱에서 <b>스팸함</b>을 열어 의심 문자가 있는지 확인해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    }
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },
  safeLater(fn, ms) { setTimeout(() => { if (SIM.s && SIM.ctrl === F06) fn(); }, ms); },

  onHot(id) {
    const s = SIM.s;
    if (s.ended) { this.postHot(id); return; }
    if (id === 'note') {
      const first = !s.hots.note; s.hots.note = true;
      if (first) {
        s.bag.push({ icon: '📝', kind: 'memo', name: '가족 메모', who: '가족이 붙인 메모', img: 'img/c-f04-memo.jpg', lines: ['전화로 <b>돈·비밀번호</b>', '<b>인증번호</b>를 요구하면', '<b>바로 끊고</b> 가족이나', '선생님께 알려요.'], sub: '전화로 돈·비밀번호·인증번호를 요구하면 바로 끊고, 가족이나 선생님께 알려요.', pop: true });
        SIM.updHud();
      }
      /* 무대의 가족 메모를 누르면 가방과 똑같이 실물 확대 모달을 바로 띄운다 */
      SIM.clueOf('memo', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 개인정보는 절대 말하지 않아요', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      const first = !s.hots.phone; s.hots.phone = true;
      if (first) this.upd();
      SIM.dlg({ face: '📱', who: '스마트폰', text: s.view === 'incoming' ? '저장되지 않은 번호 <b>070-7124-8890</b>이에요. 받아도 개인정보는 절대 말하지 않아요. 아예 거절해도 돼요.' : '오른쪽 전화 화면에서 대처해요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    } else if (id === 'me') {
      const first = !s.hots.me; s.hots.me = true;
      if (first) this.upd();
      SIM.dlg({ face: 'img/p-f04-mom.jpg', who: '나', text: first ? '“검찰청 수사관”이라고 하는데… 전에 가족이 말한 메모를 먼저 확인해 봐야겠다.' : '개인정보를 요구하면 “알려 드릴 수 없어요”라고 말하고 바로 끊어요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    }
  },
  onStart() {
    SIM.showPush({ icon: '📞', color: '#EF4444', title: '전화 · 모르는 번호 070-7124-8890', text: '검찰청 수사관이라고 해요. “사건에 연루됐다”며 다급하게 말해요.', stay: 6500 });
  },

  caller() { return { name: '모르는 번호', num: '070-7124-8890', sub: '저장되지 않은 번호', av: '?', hue: 0, bad: true }; },
  phoneHtml() {
    const s = SIM.s, c = this.caller();
    const st = { time: s.clock, batt: s.batt };
    if (s.phish) {
      return phStatus(s.clock, s.batt) + `<div class="phish">
        <div class="ic">⚠️</div>
        <b>${esc(s.phish.title)}</b>
        <p>${esc(s.phish.text)}</p>
        <button class="close" onclick="F06.recover()">지금 바로 끊고 수습하기</button>
      </div>`;
    }
    if (s.view === 'ended') {
      return this.postPhone();
    }
    if (s.view === 'incoming') {
      return callIncomingHtml(c, Object.assign({ onAccept: 'F06.accept()', onDecline: 'F06.decline()' }, st));
    }
    const extra = s.waiting
      ? `<div class="cs-wait"><b>📞 수신 대기 · 다른 번호 010-7124-3390</b>지금 통화를 이어가려면 수신 대기를 거절해요<div class="cs-wait-b"><button onclick="F06.waitAccept()">받기</button><button class="danger" onclick="F06.waitDecline()">거절</button></div></div>`
      : '';
    const next = s.sayDone[1] ? 'end' : 'say';
    const opts = this.SAYS[Math.min(s.sayStep, 1)].map(x => ({ t: x.t }));
    const tray = (s.sayDone[1] || s.waiting || s.awaiting) ? '' : sayTrayHtml({
      title: s.sayStep === 0 ? '개인정보를 요구할 때요!' : '계좌번호를 다시 요구해요!',
      opts: opts, onPick: 'F06.sayPick'
    });
    return callActiveHtml(c, Object.assign({
      timer: fmtTimer(s.sec), caption: s.cap, captionWho: s.mine ? '나' : c.name, mine: s.mine,
      speaker: s.speaker, mute: s.mute,
      onSpeaker: 'F06.toggleSpeaker()', onMute: 'F06.toggleMute()',
      onEnd: s.sayDone[1] ? 'F06.endCall()' : '',
      next: next, endRing: next === 'end', extra: extra, tray: tray
    }, st));
  },
  accept() {
    const s = SIM.s; if (s.view !== 'incoming') return;
    SIM.hidePush();
    s.accepted = true; s.view = 'incall'; s.hots.phone = true;
    s.cap = this.CAPS[0]; s.capWho = this.caller().name; s.mine = false;
    Snd.connect(); Snd.ping(); this.upd();
    SIM._t = setInterval(() => { const q = SIM.s; if (!q || q.view !== 'incall') return; q.sec++; const el = document.getElementById('callTimer'); if (el) el.textContent = fmtTimer(q.sec); }, 1000);
    this.safeLater(() => { if (s.view === 'incall' && !s.ended && !s.sayDone[0] && !s.mine) { s.cap = this.CAPS[1]; s.capWho = this.caller().name; Snd.ping(); this.upd(); } }, 1700);
    this.safeLater(() => { if (s.view === 'incall' && !s.ended && !s.sayDone[0] && !s.mine) { s.cap = this.CAPS[2]; s.capWho = this.caller().name; Snd.ping(); this.upd(); } }, 3500);
  },
  decline() {
    const s = SIM.s; if (s.view !== 'incoming') return;
    SIM.hidePush();
    Snd.hangup(); s.rejected = true; s.ended = true; s.view = 'ended'; s.phase = 'post'; s.hots.phone = true;
    this.upd();
    SIM.flash('받지 않고 거절했어요! 안전해요. 이제 번호 차단과 보호자·선생님께 알리기를 해요.', 'good');
  },
  toggleSpeaker() { const s = SIM.s; Snd.click(); s.speaker = !s.speaker; this.upd(); },
  toggleMute() { const s = SIM.s; Snd.click(); s.mute = !s.mute; this.upd(); },
  sayPick(i) {
    const s = SIM.s; if (s.view !== 'incall' || s.sayDone[1] || s.waiting || s.awaiting) return;
    const idx = s.sayStep; const op = this.SAYS[idx][i]; if (!op) return;
    if (!op.ok) {
      Snd.alarm();
      if (!s.mistakes.some(m => m.indexOf('개인정보') >= 0)) {
        s.mistakes.push('개인정보(카드 번호·인증번호·계좌)를 알려줄 뻔함');
        s.safety = Math.max(0, s.safety - 25);
      } else { s.safety = Math.max(0, s.safety - 8); }
      s.sayOpen = false; s.waiting = false; s.awaiting = false;
      s.phish = { title: '위험해요! 큰일 날 뻔했어요', text: '카드 번호·인증번호·계좌번호를 알려 주면 돈을 잃을 수 있어요. 지금 바로 끊고 어른께 알려요.' };
      this.upd();
      return;
    }
    Snd.ok(); s.sayOpen = false; s.sayDone[idx] = true; s.sayStep = idx + 1;
    if (idx === 0) s.awaiting = true;
    s.mine = true; s.cap = op.t; s.capWho = '나'; this.upd();
    const reply = idx === 0 ? '잠깐만요! 그럼 계좌번호라도 알려 주세요. 확인만 해 드릴게요.' : '아, 잠깐만요! 확인만 더 도와주세요!';
    this.safeLater(() => {
      if (s.view !== 'incall') return;
      s.mine = false; s.cap = reply; s.capWho = this.caller().name; Snd.ping(); this.upd();
      if (idx === 0) {
        /* 돌발: 통화 중 다른 번호로 수신 대기가 걸려 와요 */
        this.safeLater(() => {
          if (s.view !== 'incall' || s.ended) return;
          s.waiting = true; Snd.ring(); this.upd();
          SIM.flash('⚡ 돌발! 통화 중 다른 번호로 전화가 걸려 와요. 지금 통화를 이어가려면 수신 대기를 거절해요.', 'bad');
        }, 1100);
      } else {
        SIM.flash('잘했어요! 이제 빨간색 종료 버튼을 눌러 바로 끊어요.', 'good');
      }
    }, 950);
  },
  waitAccept() {
    const s = SIM.s; if (!s.waiting) return;
    Snd.err(); s.waitAccepted++;
    SIM.flash('앗! 수신 대기를 받으면 사기꾼과의 통화가 끊겨요. 거절을 눌러 원래 통화를 이어가요.', 'bad');
    if (!s.mistakes.some(m => m.indexOf('수신 대기') >= 0)) { s.mistakes.push('수신 대기 전화를 받을 뻔함'); s.safety = Math.max(0, s.safety - 6); }
    this.upd();
  },
  waitDecline() {
    const s = SIM.s; if (!s.waiting) return;
    Snd.click(); s.waiting = false; s.awaiting = false;
    s.cap = '어? 거기 있으시죠? 계좌번호만 알려 주세요!'; s.capWho = this.caller().name; s.mine = false;
    Snd.ping(); this.upd();
    SIM.flash('다른 전화를 거절했어요. 원래 통화를 이어서 계좌번호 요구를 다시 거절해요.', 'good');
  },
  recover() {
    const s = SIM.s; if (!s.phish) return;
    s.phish = null; s.recovered = true; s.waiting = false;
    Snd.hangup();
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.ended = true; s.view = 'ended'; s.sayOpen = false; s.phase = 'post';
    this.upd();
    SIM.flash('전화를 끊었어요. 이제 번호를 차단하고 보호자·선생님께 알려요.', '');
  },
  endCall() {
    const s = SIM.s; if (s.view !== 'incall') return;
    if (!s.sayDone[1]) { Snd.err(); SIM.flash('먼저 화면 아래 문장으로 “알려 드릴 수 없어요”라고 단호히 거절해요.', 'bad'); return; }
    Snd.hangup();
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.ended = true; s.view = 'ended'; s.sayOpen = false; s.phase = 'post';
    this.upd();
    SIM.flash('전화를 끊었어요! 이제 번호를 차단하고 보호자·선생님께 알려요.', 'good');
  },
  /* 통화 종료 후: 최근 기록 → ⓘ 통화 상세 → 이 번호 차단 → 확인 팝업 */
  openCallDetail() { const s = SIM.s; if (!s.ended || s.blocked) return; Snd.click(); s.cui = 'detail'; s.cconfirm = ''; this.upd(); },
  backCallLog() { const s = SIM.s; if (!s.ended || s.blocked) return; Snd.click(); s.cui = 'ended'; s.cconfirm = ''; this.upd(); },
  askCallAction(kind) { const s = SIM.s; if (!s.ended || s.blocked) return; Snd.click(); s.cconfirm = kind; this.upd(); },
  cancelCallConfirm() { const s = SIM.s; Snd.tap(); s.cconfirm = ''; this.upd(); },
  confirmCallAction() {
    const s = SIM.s, p = s.post; if (!s.ended || s.blocked || s.cconfirm !== 'block') return;
    s.cconfirm = '';
    Snd.ok(); s.blocked = true; s.clock = '6:24'; this.upd(); SIM.updHud();
    SIM.flash('번호를 차단했어요. 이제 보호자·선생님께 있었던 일을 알려요.', 'good');
    this.safeLater(() => {
      if (SIM.s !== s || !s.ended) return;
      SIM.cut({ img: 'img/w-f04b.jpg', tag: '장면 전환 · 보호자에게 알리기', loc: '할머니 댁 거실', title: '엄마·선생님께 알려요!', sub: '방금 온 전화 내용을 그대로 이야기하고 메시지로도 보내요', btn: '알리기 →', onDone: () => { p.stage = 'report'; this.upd(); SIM.flash('휴대전화에서 보호자·선생님께 보낼 메시지를 확인해요.', 'good'); } });
    }, 500);
  },
  /* ================= 통화 후 마무리 1~2단계 (보호자·선생님께 알리기 → 문자 스팸함 확인·차단) ================= */
  talkTo(who) {
    const s = SIM.s, p = s.post; if (!s.ended || !s.blocked) return;
    if (who === 'mom') {
      if (p.toldMom) { SIM.dlg({ face: 'img/p-f04-mom.jpg', who: '엄마', text: '잘했어! 그런 전화는 바로 끊고 말해 줘서 고마워.', buttons: [{ t: '네!', pri: true, fn: () => this.upd() }] }); return; }
      SIM.dlg({ face: 'img/p-f04-mom.jpg', who: '엄마', text: '어? 무슨 전화였어? <b>방금 있었던 일</b>을 이야기해 봐.', buttons: [{ t: '이야기하기 →', pri: true, fn: () => this.sayAsk('mom') }, { t: '잠시만요', fn: () => this.upd() }] });
    } else {
      if (p.toldTeacher) { SIM.dlg({ face: 'img/p-f04-teacher.jpg', who: '선생님', text: '잘 알려 줬어요. 정말 잘했어요!', buttons: [{ t: '네!', pri: true, fn: () => this.upd() }] }); return; }
      SIM.dlg({ face: 'img/p-f04-teacher.jpg', who: '선생님', text: '선생님입니다. 무슨 일이 있었는지 <b>차분하게</b> 이야기해 봐요.', buttons: [{ t: '이야기하기 →', pri: true, fn: () => this.sayAsk('teacher') }, { t: '잠시만요', fn: () => this.upd() }] });
    }
  },
  sayAsk(who) {
    const face = who === 'mom' ? 'img/p-f04-mom.jpg' : 'img/p-f04-teacher.jpg', name = who === 'mom' ? '엄마' : '선생님';
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: name + '께 어떻게 말할까요?', buttons: [
      { t: '방금 070-7124-8890에서 검찰청을 사칭해 전화가 왔어요. 카드 번호와 인증번호를 요구해서 알려 주지 않고 바로 끊었어요.', pri: true, fn: () => this.talkOk(who) },
      { t: '그냥 이상한 전화였어요.', fn: () => this.talkBad(who, '어떤 번호에서, 누구라고 하면서, 무엇을 물어봤는지 말해요.') },
      { t: '비밀번호를 알려 줄 뻔했어요.', fn: () => this.talkBad(who, '무엇을 물어봐서 알려 주지 않았다는 사실까지 정확히 말해요.') }
    ] });
  },
  talkBad(who, msg) {
    const face = who === 'mom' ? 'img/p-f04-mom.jpg' : 'img/p-f04-teacher.jpg', name = who === 'mom' ? '엄마' : '선생님';
    Snd.err();
    SIM.dlg({ face, who: name, text: msg + ' 다시 이야기해 볼까요?', buttons: [{ t: '다시 말하기', pri: true, fn: () => this.sayAsk(who) }] });
  },
  talkOk(who) {
    const s = SIM.s, p = s.post;
    Snd.ok();
    if (who === 'mom') p.toldMom = true; else p.toldTeacher = true;
    this.upd();
    if (who === 'mom') SIM.dlg({ face: 'img/p-f04-mom.jpg', who: '엄마', text: '잘했어! 카드 번호·인증번호는 절대 알려 주면 안 돼. 선생님께도 꼭 알려 드리고, 문자로도 보내 두는 게 좋아.', tip: '엄마에게 알렸어요 ✓', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    else SIM.dlg({ face: 'img/p-f04-teacher.jpg', who: '선생님', text: '정말 잘했어요! 바로 끊고 차단한 것도 훌륭해요. 이런 전화는 혼자 해결하지 말고 꼭 어른께 알리세요.', tip: '선생님께 알렸어요 ✓', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
  },
  sendReport() {
    const s = SIM.s, p = s.post;
    if (!s.ended || !s.blocked || s.notified) return;
    if (!(p.toldMom || p.toldTeacher)) { Snd.err(); SIM.flash('보호자나 선생님께 먼저 말로 이야기해요.', 'bad'); return; }
    Snd.ping(); s.notified = true; p.stage = 'spam'; s.clock = '6:27'; this.upd(); SIM.updHud();
    SIM.flash('메시지를 보냈어요! 이제 문자 스팸함을 확인해요.', 'good');
    this.safeLater(() => {
      if (SIM.s !== s) return;
      SIM.cut({ img: 'img/w-f04c.jpg', tag: '장면 전환 · 문자 스팸함 확인', loc: '할머니 댁 거실', title: '문자 스팸함 확인!', sub: '의심 문자가 더 없는지 휴대전화 메시지 스팸함을 열어 봐요', btn: '스팸함 열기 →', onDone: () => { this.upd(); SIM.flash('휴대전화 메시지에서 스팸함을 열어요.', 'good'); } });
    }, 450);
  },
  setTab(t) {
    const p = SIM.s.post; Snd.click(); p.tab = t; if (t === 'spam') p.spamSeen = true; else p.spamOpen = false; this.upd();
  },
  openSpam() { const p = SIM.s.post; Snd.click(); p.spamOpen = true; this.upd(); },
  spamBack() { const p = SIM.s.post; Snd.click(); p.spamOpen = false; this.upd(); },
  blockSpam() {
    const s = SIM.s, p = s.post;
    if (p.spamBlocked) return;
    Snd.ok(); p.spamBlocked = true; p.spamOpen = false; s.clock = '6:30'; this.upd(); SIM.updHud();
    SIM.flash('의심 문자를 차단하고 신고했어요! 스팸함에 의심 문자가 없어요.', 'good');
    this.safeLater(() => {
      if (SIM.s !== s) return;
      SIM.cut({ img: 'img/w-f04d.jpg', tag: '장면 전환 · 안심', loc: '할머니 댁 거실', title: '모두 해결했어요!', sub: '번호 차단 · 보호자·선생님께 알리기 · 의심 문자 차단·신고까지 완료', btn: '결과 확인 →', onDone: () => { p.stage = 'done'; this.upd(); this.safeLater(() => this.finish(), 700); } });
    }, 650);
  },
  postPhone() {
    const s = SIM.s, c = this.caller(), st = { time: s.clock, batt: s.batt };
    if (!s.blocked) {
      const cf = s.cconfirm === 'block'
        ? { title: '이 번호를 차단할까요?', text: '차단하면 이 번호로부터 전화와 문자를 받지 않아요.', label: '차단하기' } : null;
      return callEndedHtml(c, Object.assign({
        dur: fmtDur(s.sec), blocked: false, ui: s.cui, confirm: cf, stamp: '오늘 오후 ' + s.clock,
        onInfo: 'F06.openCallDetail()', onBack: 'F06.backCallLog()',
        onBlock: "F06.askCallAction('block')", onCancelConfirm: 'F06.cancelCallConfirm()', onConfirm: 'F06.confirmCallAction()',
        onRedial: 'F06.redial()',
        extra: `<div class="cs-noted">📌 다음: <b>이 번호를 차단</b>하고, 보호자·선생님께 있었던 일을 알려요.</div>`
      }, st));
    }
    if (!s.notified) return this.reportPhone();
    return this.messagesPhone();
  },
  reportPhone() {
    const s = SIM.s, p = s.post;
    const told = p.toldMom && p.toldTeacher;
    return phStatus(s.clock, s.batt) + `<div class="ph-head">
        <span class="av" style="background:#E0F2FE;color:#0284C7">💬</span>
        <span class="who"><b>보호자·선생님께 알리기</b><span>방금 온 전화 내용을 그대로 알려요</span></span>
      </div>
      <div class="pa-body">
        <div class="card hi"><b>보낼 내용</b>방금 070-7124-8890에서 검찰청을 사칭해 전화가 왔어요. 카드 번호·인증번호·계좌번호를 물어서 알려 주지 않고 바로 끊었고, 번호를 차단했어요.</div>
        <div class="card"><b>받는 사람</b>
          <div style="display:flex;flex-direction:column;gap:5px;margin-top:4px">
            <button class="pa-pbtn ${p.toldMom ? 'ok' : ''}" onclick="F06.talkTo('mom')">${p.toldMom ? '✓ 엄마에게 말했어요' : '👩 엄마에게 말하기'}</button>
            <button class="pa-pbtn ${p.toldTeacher ? 'ok' : ''}" onclick="F06.talkTo('teacher')">${p.toldTeacher ? '✓ 선생님께 말했어요' : '👩‍🏫 선생님께 말하기'}</button>
          </div>
        </div>
        ${(p.toldMom || p.toldTeacher) ? `<button class="pa-pbtn" onclick="F06.sendReport()">📨 메시지로도 보내기 →</button>` : `<div class="pa-s">엄마나 선생님께 먼저 이야기해요.</div>`}
      </div>`;
  },
  messagesPhone() {
    const s = SIM.s, p = s.post;
    const tab = p.tab || 'chat';
    let body = '';
    if (tab === 'chat') {
      body = `<div class="card hi"><b>💬 대화</b>엄마·선생님께 방금 온 전화 내용을 메시지로 보냈어요.</div>
        <div class="file-row"><span class="fi">👩</span><span class="ft"><b>엄마</b><small>방금 070-7124-8890에서 검찰청을 사칭해…</small></span></div>
        <div class="file-row"><span class="fi">👩‍🏫</span><span class="ft"><b>선생님</b><small>방금 070-7124-8890에서 검찰청을 사칭해…</small></span></div>
        <div class="pa-t">스팸함에도 의심 문자가 없는지 확인해요.</div>
        <button class="pa-pbtn" onclick="F06.setTab('spam')">🚫 문자 스팸함 열기 →</button>`;
    } else if (p.spamBlocked) {
      body = `<div class="pa-ok">✓ 스팸함에 있던 의심 문자를 차단·신고했어요. 이제 의심 문자가 없어요!</div>
        <div class="card"><b>차단·신고한 문자</b>070-7124-8890 · [검찰청] 사칭 문자</div>`;
    } else if (p.spamOpen) {
      body = `<button class="mini-btn" style="align-self:flex-start" onclick="F06.spamBack()">← 스팸함</button>
        <div class="card warn"><b>070-7124-8890 · 오늘 오후 6:21</b>[검찰청] 고객님 명의로 대출이 잘못되어 확인이 필요합니다. 지금 확인하지 않으면 불이익이 있을 수 있어요.<br>http://help-check.example</div>
        <div class="pa-s">스팸함에 있던 의심 문자예요. 답장하거나 링크를 누르지 말고 차단·신고해요.</div>
        <button class="pa-pbtn" onclick="F06.blockSpam()">🚫 이 문자 차단하고 신고하기</button>`;
    } else {
      body = `<div class="card hi"><b>🚫 스팸함</b>스팸으로 걸러진 문자가 1통 있어요.</div>
        <button class="pa-spam-row" onclick="F06.openSpam()"><span>⚠️</span><span><b>070-7124-8890 · 오늘 오후 6:21</b><small>[검찰청] 고객님 명의로 대출이 잘못되어 확인이 필요합니다…</small></span></button>
        <div class="pa-s">문자를 눌러 내용을 확인하고 차단·신고해요.</div>`;
    }
    return phStatus(s.clock, s.batt) + `<div class="ph-head">
        <span class="av" style="background:#E0F2FE;color:#0284C7">💬</span>
        <span class="who"><b>메시지</b><span>스팸함까지 확인해요</span></span>
      </div>
      <div class="tabs"><button class="tab ${tab === 'chat' ? 'on' : ''}" onclick="F06.setTab('chat')">대화</button><button class="tab ${tab === 'spam' ? 'on' : ''}" onclick="F06.setTab('spam')">스팸함</button></div>
      <div class="pa-body">${body}</div>`;
  },
  redial() {
    const s = SIM.s;
    Snd.err();
    SIM.flash('다시 걸지 않아요! 수상한 번호에는 다시 연락하지 않아요.', 'bad');
    if (!s.mistakes.some(m => m.indexOf('다시 걸') >= 0)) { s.mistakes.push('수상한 번호에 다시 걸 뻔함'); s.safety = Math.max(0, s.safety - 10); }
    this.upd();
  },
  finish() {
    const s = SIM.s; if (s.finished) return; s.finished = true;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '의심 전화 완벽 대처 달인' : n === 1 ? '끊고 수습한 달인' : '끝까지 해낸 도전자';
    const sum = [
      '가족 메모 확인: 돈·비밀번호·인증번호를 요구하면 바로 끊고 어른께 알려요',
      s.rejected ? '낯선 번호의 전화를 받지 않고 거절했어요' : '낯선 번호라도 받아 용건을 확인했어요',
      s.sayDone[1] ? '카드 번호·인증번호 요구와 계좌번호 재요구를 두 번 모두 단호히 거절했어요'
        : (s.recovered ? '위험할 뻔했지만 바로 끊고 수습했어요' : '받지 않고 거절했어요'),
      s.sayDone[1] ? '돌발! 통화 중 걸려온 다른 전화(수신 대기)를 거절하고 원래 통화를 이어갔어요' : '통화를 정리했어요',
      s.blocked ? '통화 후: 번호 070-7124-8890을 차단했어요' : '번호 차단은 하지 않았어요',
      s.notified ? '보호자·선생님께 방금 온 전화 내용을 이야기하고 메시지로 알렸어요' : '보호자·선생님께 알리지 않았어요',
      (s.post && s.post.spamBlocked) ? '문자 스팸함을 열어 검찰청을 사칭한 의심 문자를 차단·신고했어요' : '문자 스팸함은 확인하지 않았어요',
      n === 0 ? '실수 없이 안전하게 대처했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '의심 전화 대처 + 마무리 완료!', sum });
  }
};
window.L11_SIM_CTRL = window.L11_SIM_CTRL || {};
window.L11_SIM_CTRL.F06 = F06;
