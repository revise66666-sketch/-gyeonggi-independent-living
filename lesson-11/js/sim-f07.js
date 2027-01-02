/* ============================================================
   실전 7 (F07) · 시외버스터미널 앞, 다친 친구 보고 119에 위치 알리기
   돌발: 119가 "그곳은 차가 다니는 길가 아닌가요? 안전한 곳으로 옮겼나요?"라고 추가로 물어요
   ============================================================ */
'use strict';

const F07 = {
  id: 'F07', badge: '⭐ 실전 적용 7', isGeneralization: true, short: '터미널 앞 119 신고',
  title: '버스터미널 앞에서 다친 사람 보고 119에 위치 알리기',
  loc: '시외버스터미널 앞 인도', time: '오후 4:20', world: 'img/w-f05b.jpg',
  note: '🚶 안전한 곳으로 옮긴 뒤 ⌨ 키패드에 119를 눌러요',
  intro: {
    sit: '길가에서 친구가 넘어져 다리에 다쳐 일어나지 못해요. 친구를 안전한 인도로 먼저 옮긴 뒤, 119에 전화해 위치와 다친 상태를 차분히 알려요.',
    missions: [
      '다친 친구를 안전한 인도로 옮기기',
      '버스 정류장 표지판에서 장소 확인하고 119로 전화 걸기',
      '위치·다친 상태를 말하고 “끊지 말고 기다려요” 안내에 답하기'
    ]
  },
  NUM: '119',
  SAYS: [
    {
      label: '용건·다친 상태 말하기',
      opts: [
        { t: '네, 다친 사람이 있어요. 친구가 넘어져서 다리를 움직이지 못해요.', ok: true },
        { t: '그냥 장난 전화예요.', fb: '장난 전화는 다른 사람의 구조를 막아요. 절대 하면 안 돼요.', bad: 'joke' },
        { t: '네? 누구세요?', fb: '119에서는 무슨 일인지 먼저 말해요.' }
      ], reply: '네, 위치를 알려 주세요.'
    },
    {
      label: '현재 위치 말하기',
      opts: [
        { t: '시외버스터미널 앞 버스 정류장이에요.', ok: true },
        { t: '집 근처예요.', fb: '터미널 이름처럼 찾기 쉬운 곳을 말해요.' },
        { t: '잘 모르겠어요.', fb: '가까운 학교·건물·버스 정류장 이름을 말해요.' }
      ], reply: '네, 위치 알겠습니다. 그곳은 차가 다니는 길가 아닌가요? 안전한 곳으로 옮겼나요?'
    },
    {
      label: '안전한 곳으로 옮겼다고 답하기',
      opts: [
        { t: '네, 친구를 안전한 인도로 옮겼어요.', ok: true },
        { t: '아니요, 아직 차가 다니는 길가에 있어요.', fb: '안전한 곳으로 옮긴 뒤라고 말해요. 아직 길가라면 먼저 안전한 곳으로 옮겨요.' },
        { t: '네.', fb: '안전한 인도로 옮겼다고 또박또박 말해요.' }
      ], reply: '잘하셨어요. 어떻게 다쳤어요?'
    },
    {
      label: '다친 상태 말하기',
      opts: [
        { t: '넘어져서 다리를 움직이지 못해요. 많이 아파해요.', ok: true },
        { t: '그냥 아파요.', fb: '어디를 어떻게 다쳤는지 자세히 말해요.' },
        { t: '모르겠어요. 빨리 와요.', fb: '친구가 넘어져 다리를 못 움직인다고 말해요.' }
      ], reply: '알겠습니다. 함부로 옮기지 말고, 끊지 말고 기다려 주세요.'
    },
    {
      label: '“끊지 말고 기다려요” 안내에 답하기',
      opts: [
        { t: '알겠습니다. 친구와 이야기하면서 끊지 않고 기다릴게요.', ok: true },
        { t: '빨리 좀 와요!', fb: '구급대 안내를 들은 뒤에는 차분하게 대답해요.' },
        { t: '거짓말이에요.', fb: '장난 전화는 절대 하면 안 돼요.', bad: 'joke' }
      ], reply: '감사합니다. 그대로 기다려 주세요. 구급대가 곧 도착합니다.'
    }
  ],

  init(s) {
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.clock = '4:20'; s.batt = 72; s.safety = 74; s.manner = 72;
    s.hots = { sign: false, friend: false, safe: false, phone: false };
    s.moved = false;
    s.bag = [];
    s.view = 'dial'; s.digits = '';
    s.connected = false; s.sec = 0; s.speaker = false; s.mute = false;
    s.cap = ''; s.capWho = ''; s.mine = false;
    s.sayOpen = false; s.sayStep = 0; s.sayDone = [false, false, false, false, false];
    s.ended = false; s.finished = false; s.mistakes = []; s.busy = false;
    s.phase = 'call';
    s.post = { stage: 'wait', arriving: false, waved: false, told: false, finishing: false };
  },

  hud(s) {
    const p = s.post || {};
    let goals = [
      { t: '친구를 안전한 인도로 옮기기', done: s.moved },
      { t: '버스 정류장 표지판에서 장소 확인하기', done: s.hots.sign },
      { t: '키패드로 119 눌러 전화 걸기', done: s.connected },
      { t: '용건·현재 위치·다친 상태 말하기', done: s.sayDone[0] && s.sayDone[1] && s.sayDone[3] },
      { t: '“안전한 곳으로 옮겼나요?” 질문에 답하기', done: s.sayDone[2] },
      { t: '“끊지 말고 기다려요” 안내에 답하고 종료하기', done: s.sayDone[4] && s.ended }
    ];
    if (s.ended) {
      goals = [
        { t: '구급차 도착! 손 흔들어 위치 알리기', done: !!p.waved },
        { t: '구급대원에게 친구 상태·이름 전달해 인계 완료하기', done: !!p.told }
      ];
    }
    return {
      time: s.ended ? '오후 ' + s.clock : (s.connected ? '오후 4:21' : this.time),
      loc: this.loc, top: s.ended ? '실전 7 · 마무리 활동' : '',
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.ended ? 'happy' : (s.mistakes.length ? 'warn' : 'ok'),
      goals
    };
  },
  hots(s) {
    if (s.ended) return this.postHots(s);
    return [
      { id: 'sign', x: 14.8, y: 30, label: s.hots.sign ? '정류장 표지판 (확인함)' : '버스 정류장 표지판', done: s.hots.sign },
      { id: 'safe', x: 27, y: 67, label: s.moved ? '안전한 인도 벤치' : '🚶 안전한 인도 벤치', done: s.hots.safe, urgent: !s.moved },
      { id: 'friend', x: 50, y: 69, label: '다친 친구', done: s.hots.friend },
      { id: 'phone', x: 74, y: 36, label: '내 휴대전화', done: s.hots.phone }
    ];
  },
  postHots(s) {
    const p = s.post;
    if (p.stage === 'wave') return [
      { id: 'wave', x: 66, y: 19, label: '🙋 손 흔들어 위치 알리기', urgent: !p.waved },
      { id: 'friend', x: 50, y: 62, label: '다친 친구' }
    ];
    if (p.stage === 'tell') return [
      { id: 'medic', x: 62, y: 55, label: p.told ? '구급대원 (인계함)' : '🧑‍🚒 구급대원에게 말하기', done: p.told, urgent: !p.told }
    ];
    return [];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },
  safeLater(fn, ms) { setTimeout(() => { if (SIM.s && SIM.ctrl === F07) fn(); }, ms); },

  onHot(id) {
    const s = SIM.s;
    if (s.ended) { this.postHot(id); return; }
    if (id === 'sign') {
      const first = !s.hots.sign; s.hots.sign = true;
      if (first) {
        s.bag.push({ icon: '🚏', kind: 'sign', name: '위치 표지판', title: '시외버스터미널 앞', img: 'img/c-f07-sign.jpg', caption: '시외버스터미널 앞 버스 정류장 (103번)이에요.', sub: '버스 정류장', badge: '103번', sub2: '시외버스터미널 앞 버스 정류장 (103번)', pop: true });
        SIM.updHud();
      }
      /* 무대의 정류장 표지판을 누르면 가방과 똑같이 실물 확대 모달을 바로 띄운다 */
      SIM.clueOf('sign', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 시외버스터미널 앞 버스 정류장', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'friend') {
      const first = !s.hots.friend; s.hots.friend = true;
      if (first) {
        s.bag.push({ icon: '🤕', kind: 'friend', name: '다친 친구', who: '다친 친구', img: 'img/w-f05f.jpg', caption: '넘어져서 오른쪽 다리를 움직이지 못해요. 차가 다니는 길가라 불안해해요…', lines: ['넘어져서 <b>오른쪽 다리를</b>', '<b>움직이지 못해요</b>', '차가 다니는 길가라 불안해해요'], sub: '넘어져서 오른쪽 다리를 움직이지 못해요. 차가 다니는 길가라 불안해요…', pop: true });
        SIM.updHud();
      }
      /* 무대의 다친 친구도 실물 확대 모달로 보여준다 */
      SIM.clueOf('friend', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 친구가 넘어져 다리를 못 움직여요', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'safe') {
      const first = !s.hots.safe; s.hots.safe = true;
      if (!s.moved) {
        s.moved = true;
        SIM.updHud();
        SIM.dlg({ face: '🚶', who: '안전한 인도', text: '친구를 <b>안전한 인도 벤치</b> 쪽으로 옮겼어요! 이제 <b>119</b>에 전화해요.', tip: '안전 확보 · 이제 키패드에 119', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
        Snd.ok(); SIM.flash('친구를 안전한 인도로 옮겼어요! 이제 119에 전화해요.', 'good');
      } else {
        SIM.dlg({ face: '🪑', who: '안전한 인도 벤치', text: '안전한 곳에 있어요. 119 안내를 들으면서 기다려요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      }
    } else if (id === 'phone') {
      const first = !s.hots.phone; s.hots.phone = true;
      if (first) this.upd();
      SIM.dlg({ face: '📱', who: '내 휴대전화', text: s.moved ? '키패드에 <b>119</b>를 누르고 초록색 발신 버튼을 눌러요.' : '차가 다니는 길가예요. 먼저 친구를 <b>안전한 인도</b>로 옮겨요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    }
  },
  onStart() {
    SIM.showPush({ icon: '⚠️', color: '#EF4444', title: '다친 친구', text: '길가에서 넘어졌어요. 119에 신고해야 해요!', stay: 6500 });
  },

  caller() { return { name: '119 구급대', num: '119', sub: '긴급전화', av: '119', hue: 0, photo: 'img/p-f05-medic.jpg' }; },
  phoneHtml() {
    const s = SIM.s, c = this.caller();
    const st = { time: s.connected ? '4:21' : s.clock, batt: s.batt };
    if (s.view === 'ended') return this.postPhone();
    if (s.view === 'connecting') return callConnectingHtml(c, Object.assign({ onCancel: 'F07.cancelDial()' }, st));
    if (s.view === 'dial') return callDialerHtml(Object.assign({
      digits: s.digits, onKey: 'F07.key', onDel: 'F07.del()', onCall: 'F07.dialCall()',
      title: '긴급 전화', contact: '119 · 구급', hint: '안전한 곳으로 옮긴 뒤 119를 눌러요'
    }, st));
    const next = s.sayDone[4] ? 'end' : 'say';
    const sy = this.SAYS[Math.min(s.sayStep, 4)];
    const tray = s.sayDone[4] ? '' : sayTrayHtml({ title: sy.label, opts: sy.opts, onPick: 'F07.sayPick' });
    return callActiveHtml(c, Object.assign({
      timer: fmtTimer(s.sec), caption: s.cap, captionWho: s.mine ? '나' : c.name, mine: s.mine,
      speaker: s.speaker, mute: s.mute,
      onSpeaker: 'F07.toggleSpeaker()', onMute: 'F07.toggleMute()',
      onEnd: 'F07.endCall()',
      next: next, endRing: next === 'end', tray: tray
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
    if (!s.moved) { Snd.err(); SIM.flash('차가 다니는 길가예요. 먼저 친구를 안전한 인도로 옮겨요.', 'bad'); return; }
    if (!s.digits) { Snd.err(); SIM.flash('키패드에 119를 먼저 눌러요.', 'bad'); return; }
    if (s.digits !== this.NUM) {
      Snd.err();
      if (s.digits === '112') {
        SIM.flash('앗! 다친 사람이 있을 때는 112가 아니라 119예요.', 'bad');
        if (!s.mistakes.some(m => m.indexOf('112') >= 0)) { s.mistakes.push('다친 사람 신고에 112를 누를 뻔함'); s.safety = Math.max(0, s.safety - 10); }
      } else {
        SIM.flash('번호가 달라요. 키패드에 119를 눌러요.', 'bad');
      }
      s.digits = ''; this.upd(); return;
    }
    Snd.ringback(); s.view = 'connecting'; this.upd();
    SIM.flash('연결 중이에요… 뚜— 뚜—', '');
    this.safeLater(() => {
      if (s.view !== 'connecting') return;
      s.view = 'incall'; s.connected = true; s.cap = '119입니다. 화재나 구급 상황이신가요?'; s.capWho = this.caller().name; s.mine = false;
      Snd.connect(); this.upd();
      SIM._t = setInterval(() => { const q = SIM.s; if (!q || q.ended) return; q.sec++; const el = document.getElementById('callTimer'); if (el) el.textContent = fmtTimer(q.sec); }, 1000);
    }, 1300);
  },
  toggleSpeaker() { const s = SIM.s; Snd.click(); s.speaker = !s.speaker; this.upd(); },
  toggleMute() { const s = SIM.s; Snd.click(); s.mute = !s.mute; this.upd(); },
  sayPick(i) {
    const s = SIM.s; if (s.view !== 'incall' || s.sayDone[4]) return;
    const idx = s.sayStep; const sy = this.SAYS[idx]; const op = sy.opts[i]; if (!op) return;
    if (!op.ok) {
      Snd.err(); SIM.flash(op.fb || '다시 말해 보세요.', 'bad');
      if (op.bad === 'joke') {
        if (!s.mistakes.some(m => m.indexOf('장난 전화') >= 0)) { s.mistakes.push('119에 장난 전화를 할 뻔함'); s.safety = Math.max(0, s.safety - 25); }
      } else if (!s.mistakes.some(m => m.indexOf('119 전달') >= 0)) {
        s.mistakes.push('119에 전달한 말이 부정확함'); s.manner = Math.max(0, s.manner - 5);
      }
      this.upd();
      SIM.dlg({
        face: 'img/p-f05-medic.jpg', who: '119 상황실', text: '침착하게 <b>지금 있는 곳</b>과 <b>다친 사람 상태</b>를 또박또박 말해 주세요.',
        buttons: [{ t: '다시 말하기', pri: true, fn: () => { this.upd(); } }]
      });
      return;
    }
    Snd.ok(); s.sayOpen = false; s.sayDone[idx] = true; s.sayStep = idx + 1;
    s.mine = true; s.cap = op.t; s.capWho = '나'; this.upd();
    this.safeLater(() => {
      s.mine = false; s.cap = sy.reply; s.capWho = this.caller().name; Snd.ping(); this.upd();
      if (idx === 4) {
        this.safeLater(() => {
          if (s.view !== 'incall') return;
          s.cap = '…잠시 후 구급대가 도착했어요! 119에서 “이제 통화를 끊겠습니다”라고 해요.';
          s.capWho = this.caller().name; s.mine = false; Snd.ping(); this.upd();
          SIM.flash('끝까지 끊지 않고 기다렸어요! 이제 빨간색 종료 버튼을 눌러요.', 'good');
        }, 1500);
      }
    }, 950);
  },
  endCall() {
    const s = SIM.s; if (s.view !== 'incall') return;
    if (!s.sayDone[4]) { Snd.err(); SIM.flash('아직 안내에 답하지 않았어요. 화면 아래 말할 문장을 골라요.', 'bad'); return; }
    Snd.hangup();
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.ended = true; s.view = 'ended'; s.sayOpen = false; s.phase = 'post'; s.clock = '4:24'; s.post.stage = 'wait'; this.upd();
    this.safeLater(() => {
      if (SIM.s !== s || !s.ended || s.post.stage !== 'wait') return;
      this.upd();
      SIM.flash('통화를 마쳤어요! 구급대 안내대로 안전한 곳에서 기다려요.', 'good');
      this.safeLater(() => {
        if (SIM.s !== s || !s.ended || s.post.stage !== 'wait') return;
        Snd.siren();
        SIM.flash('🚑 삐뽀삐뽀— 구급차가 오고 있어요!', 'good');
        this.safeLater(() => { if (SIM.s === s && s.ended && s.post.stage === 'wait') this.waitCut(); }, 800);
      }, 2300);
    }, 500);
  },

  /* ================= 통화 후 마무리 1~2단계 (구급차 도착 컷 → 손 흔들기 → 상태·이름 전달·인계) ================= */
  postHot(id) {
    const s = SIM.s, p = s.post;
    if (id === 'wave' && p.stage === 'wave') { this.wave(); return; }
    if (id === 'medic' && p.stage === 'tell') { this.medicTalk(); return; }
    if (id === 'friend' && (p.stage === 'wave' || p.stage === 'tell')) { this.friendTalk(); return; }
  },
  friendTalk() {
    if (SIM.s.post.friendTalked) { SIM.clueOf('friend', () => this.upd()); return; }
    SIM.dlg({ face: 'img/p-f05-friend.jpg', who: '다친 친구 김민준', text: '으… 다리가 아파… 어떻게 하지?', buttons: [
      { t: '괜찮아? 조금만 기다려! 119에 신고했어.', pri: true, fn: () => {
        SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '괜찮아? 조금만 기다려! <b>119에 신고했어</b>. 구급차가 곧 와.', buttons: [
          { t: '친구의 대답 듣기', pri: true, fn: () => {
            SIM.dlg({ face: 'img/p-f05-friend.jpg', who: '다친 친구 김민준', text: '응… 고마워… 옆에 있어 줘서 다행이야.', tip: '친구를 안심시켰어요', buttons: [{ t: '곁에 있어 주기', pri: true, fn: () => { SIM.s.post.friendTalked = true; this.upd(); } }] });
          } }
        ] });
      } },
      { t: '다친 다리를 흔들어 보자', fn: () => { Snd.err(); SIM.dlg({ face: 'img/p-f05-friend.jpg', who: '다친 친구 김민준', text: '아야! 흔들면 더 아파… <b>가만히 있어야 해</b>.', buttons: [{ t: '미안해, 가만히 있자', pri: true, fn: () => this.friendTalk() }] }); } }
    ] });
  },
  waitCut() {
    const s = SIM.s, p = s.post;
    if (p.arriving) return;
    p.arriving = true;
    SIM.cut({ img: 'img/w-f05w.jpg', tag: '장면 전환 · 구급차를 기다려요', loc: '시외버스터미널 앞 인도', title: '구급대 안내대로 기다려요…', sub: '친구 곁을 지키며 구급차를 기다려요. 삐뽀삐뽀— 소리가 점점 가까워져요', btn: '기다렸어요 →', onDone: () => { this.arrive(); } });
  },
  arrive() {
    const s = SIM.s, p = s.post;
    p.stage = 'wave'; s.clock = '4:27';
    SIM.cut({ img: 'img/w-f05b.jpg', tag: '장면 전환 · 구급차 도착', loc: '시외버스터미널 앞 인도', title: '구급차 도착!', sub: '구급대원이 들것을 들고 달려와요. 손을 흔들어 위치를 알려요', btn: '손 흔들기 →', onDone: () => { this.upd(); SIM.flash('손을 크게 흔들어 위치를 알려요!', 'good'); } });
  },
  wave() {
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '구급대원에게 <b>내가 어디 있는지</b> 알려요.', buttons: [
      { t: '“여기요! 이쪽이에요!” 손 흔들며 부르기', pri: true, fn: () => this.waveOk() },
      { t: '가만히 기다리기', fn: () => SIM.dlg({ face: 'img/p-f05-medic.jpg', who: '구급대원', text: '구급대원이 어느 쪽인지 찾지 못하고 있어요. <b>손을 흔들어</b> 위치를 알려요.', buttons: [{ t: '손 흔들기', pri: true, fn: () => this.wave() }] }) }
    ] });
  },
  waveOk() {
    const s = SIM.s, p = s.post;
    if (p.waved) return;
    Snd.ok(); p.waved = true; p.stage = 'tell'; s.clock = '4:28';
    SIM.updHud(); this.upd();
    SIM.cut({ img: 'img/w-f05c.jpg', tag: '장면 전환 · 구급대원에게 인계', loc: '시외버스터미널 앞 인도', title: '구급대원이 왔어요!', sub: '친구 이름과 다친 상태를 짧고 정확하게 알려요', btn: '말하기 →', onDone: () => { this.upd(); SIM.flash('구급대원에게 친구 상태와 이름을 알려요.', 'good'); } });
  },
  medicTalk() {
    const p = SIM.s.post;
    if (p.told) {
      SIM.dlg({ face: 'img/p-f05-medic.jpg', who: '구급대원', text: '인계 잘 받았어요. 학생은 안전한 곳에서 기다려요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      return;
    }
    SIM.dlg({ face: 'img/p-f05-medic.jpg', who: '구급대원', text: '학생이 119에 신고했어요? <b>어떤 상황인지</b> 말해 줄래요?', buttons: [{ t: '말하기 →', pri: true, fn: () => this.medicSay() }, { t: '잠시만요', fn: () => this.upd() }] });
  },
  medicSay() {
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '구급대원에게 어떻게 말할까요?', buttons: [
      { t: '이 친구 이름은 김민준이에요. 넘어져서 오른쪽 다리를 움직이지 못해요.', pri: true, fn: () => this.medicOk() },
      { t: '친구가 다쳤어요. 빨리요!', fn: () => this.medicBad('친구 이름과, 어디를 어떻게 다쳤는지 짧게 말해요.') },
      { t: '제가 넘어졌어요.', fn: () => this.medicBad('다친 사람은 학생이 아니라 이 친구예요. 이름과 상태를 말해요.') }
    ] });
  },
  medicBad(msg) {
    Snd.err();
    SIM.dlg({ face: 'img/p-f05-medic.jpg', who: '구급대원', text: msg + ' 다시 말해 볼까요?', buttons: [{ t: '다시 말하기', pri: true, fn: () => this.medicSay() }] });
  },
  medicOk() {
    const s = SIM.s, p = s.post;
    if (p.told) return;
    Snd.ok(); p.told = true; p.stage = 'done'; s.clock = '4:30';
    SIM.updHud(); this.upd();
    SIM.dlg({ face: 'img/p-f05-medic.jpg', who: '구급대원', text: '김민준 학생, 넘어져서 오른쪽 다리를 못 움직이는 거죠? 확인했습니다. 잘 알려 줬어요. 이제 저희에게 맡겨요.', tip: '인계 완료 ✓', buttons: [{ t: '구급차로 가는 친구 보기 →', pri: true, fn: () => this.handOverCut() }] });
  },
  handOverCut() {
    const s = SIM.s, p = s.post;
    if (p.finishing) return;
    p.finishing = true; this.upd();
    SIM.cut({ img: 'img/w-f05d.jpg', tag: '장면 전환 · 구급차 출발', loc: '시외버스터미널 앞', title: '구급대원에게 인계 완료!', sub: '친구는 구급대원과 함께 구급차로 가요', btn: '결과 확인 →', onDone: () => { this.upd(); SIM.flash('구급대원에게 친구를 무사히 인계했어요!', 'good'); this.safeLater(() => this.finish(), 900); } });
  },
  postPhone() {
    const s = SIM.s, p = s.post, c = this.caller();
    const st = { time: s.clock, batt: s.batt };
    const note = p.stage === 'wait' ? '🚑 구급대 안내대로 <b>끊지 않고 안전한 인도에서 기다려요</b>. 잠시 후 구급차가 도착해요…'
      : p.stage === 'wave' ? '🚑 구급차가 도착했어요! <b>손을 흔들어</b> 위치를 알려요.'
        : p.stage === 'tell' ? '🧑‍🚒 구급대원에게 <b>친구 이름과 다친 상태</b>를 짧게 알려요.'
          : '✓ 구급대원에게 친구를 무사히 인계했어요!';
    return callEndedHtml(c, Object.assign({ dur: fmtDur(s.sec), extra: `<div class="cs-noted">${note}</div>` }, st));
  },

  finish() {
    const s = SIM.s; if (s.finished) return; s.finished = true;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '침착하게 119 신고한 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '친구를 차가 다니지 않는 안전한 인도로 옮겼어요',
      '정류장 표지판 확인: 시외버스터미널 앞 버스 정류장',
      '키패드로 119를 눌러 전화를 걸었어요',
      '위치(시외버스터미널 앞 버스 정류장)와 다친 상태(넘어져서 다리를 못 움직임)를 또박또박 말했어요',
      '돌발! “안전한 곳으로 옮겼나요?”라는 추가 질문에도 차분히 대답했어요',
      '“끊지 말고 기다려요” 안내에 맞게 대답하고 기다린 뒤 통화를 끝냈어요',
      '통화 후: 안내대로 기다린 끝에 구급차가 도착했어요',
      '손을 흔들어 위치를 알리고, 구급대원에게 친구 이름(김민준)과 상태(오른쪽 다리를 못 움직임)를 전달해 인계를 마쳤어요',
      n === 0 ? '실수 없이 차분하게 신고했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '119 신고 + 마무리 완료!', sum });
  }
};
window.L11_SIM_CTRL = window.L11_SIM_CTRL || {};
window.L11_SIM_CTRL.F07 = F07;
