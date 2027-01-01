/* ============================================================
   실전 1 (F01) · 복지관 안내 전화 받고 바뀐 일정 기록하기
   돌발: 메모를 다 적은 뒤 "시간이 4시가 아니라 5시로 또 바뀌었어요!"
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '복지관 안내 전화',
  title: '복지관 안내 전화 받고 바뀐 일정 기록하기',
  loc: '복지관 요리교실', time: '오후 2:12', world: 'img/w-f01.jpg',
  note: '📱 전화를 받고, 통화 중 📝 메모로 적어요',
  intro: {
    sit: '복지관 담당자에게서 “요리교실 일정이 바뀌었다”는 전화가 왔어요. 벽의 기존 안내문과 비교하며 바뀐 내용을 메모했다가, 시간이 또 바뀌면 바로 고쳐요.',
    missions: [
      '벽의 기존 안내문에서 원래 일정 확인하기',
      '울리는 전화 받고 🔊 스피커폰 켜기',
      '바뀐 일정을 📝 메모에 적고, 또 바뀌면 고쳐 저장한 뒤 다시 확인하고 끊기'
    ]
  },
  CAPS: [
    '안녕하세요, 복지관 담당자입니다. 요리교실 일정이 바뀌어서 전화드렸어요.',
    '장소는 3층 컴퓨터실이고, 준비물은 없어요.',
    '아, 죄송해요. 방금 다시 확인했는데 시간이 오후 4시가 아니라 오후 5시로 바뀌었어요!'
  ],
  SAYS: [
    {
      label: '첫인사 건네기',
      opts: [
        { t: '여보세요. 안녕하세요. 말씀하세요.', ok: true },
        { t: '누구세요? 왜 전화했어요?', fb: '조금 딱딱하게 들려요. 인사부터 해요.' },
        { t: '네.', fb: '받는 인사와 상대 확인이 빠졌어요.' }
      ], reply: '네, 반가워요! 시간이 오후 2시에서 오후 4시로 바뀌었어요.'
    },
    {
      label: '바뀐 내용 확인하기',
      opts: [
        { t: '오후 5시에 3층 컴퓨터실로 가면 되죠? 준비물은 없고요.', ok: true },
        { t: '오후 4시에 3층 컴퓨터실로 가면 되죠? 준비물은 없고요.', ok: true, old: true },
        { t: '네, 알겠어요.', fb: '바뀐 시간·장소·준비물을 다시 말해 확인해요.' }
      ], reply: '네, 정확해요! 오후 5시, 3층 컴퓨터실, 준비물은 없어요. 그날 뵈어요.'
    }
  ],
  MEMO1: {
    chips: ['12월 11일 금요일 오후 4시 / 3층 컴퓨터실 / 준비물: 없음'],
    must: ['4시', '3층', '컴퓨터실', '없음'], never: ['2시', '2층', '앞치마'],
    err: '아직 고치지 않은 부분이 있어요. 시간은 4시, 장소는 3층 컴퓨터실, 준비물은 없음으로 고치고 예전 내용은 지워요.'
  },
  MEMO2: {
    chips: ['12월 11일 금요일 오후 5시 / 3층 컴퓨터실 / 준비물: 없음'],
    must: ['5시', '3층', '컴퓨터실', '없음'], never: ['4시', '2시', '2층', '앞치마'],
    err: '시간이 오후 5시로 또 바뀌었어요. 메모의 ‘4시’를 ‘5시’로 고쳐 저장해요.'
  },

  init(s) {
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.clock = '2:12'; s.batt = 76; s.safety = 74; s.manner = 72;
    s.hots = { memo: false, phone: false, staff: false };
    s.bag = [];
    s.accepted = false; s.declined = 0;
    s.cap = ''; s.capWho = ''; s.mine = false;
    s.sec = 0; s.speaker = false; s.mute = false;
    s.memo = ''; s.memoInit = false; s.memoOpen = false; s.memoErr = ''; s.memoDone = false; s.memoSaved = '';
    s.memoRound = 1; s.sudden = false;
    s.sayOpen = false; s.sayStep = 0; s.sayDone = [false, false]; s.sayOldChosen = false;
    s.ended = false; s.finished = false;
    s.mistakes = []; s.busy = false;
    s.phase = 'call';
    s.post = { fixed: false, confirmed: false, sentMom: false, sentTeacher: false, notifiedCut: false, finishing: false, err: '', pick: { time: '', place: '', prep: '' } };
  },

  hud(s) {
    const p = s.post || {};
    let goals = [
      { t: '벽의 기존 안내문에서 원래 일정 확인하기', done: s.hots.memo },
      { t: '울리는 전화 받기 (초록색 받기)', done: s.accepted },
      { t: '스피커폰 켜기', done: s.speaker },
      { t: '🎙️ 첫인사 건네기', done: s.sayDone[0] },
      { t: '통화 중 바뀐 일정을 메모장에 적고 저장하기', done: s.memoDone && s.memoRound === 2 },
      { t: '다시 말해 확인하고 통화 종료하기', done: s.sayDone[1] && s.ended }
    ];
    if (s.ended) {
      goals = [
        { t: '벽의 안내문을 새 일정(오후 5시·3층 컴퓨터실·준비물 없음)으로 고쳐 붙이기', done: !!p.fixed },
        { t: '수정한 안내문 최종 확인하고 엄마·선생님께 알리기', done: !!p.confirmed && !!p.sentMom && !!p.sentTeacher }
      ];
    }
    return {
      time: s.clock === '2:12' ? this.time : '오후 ' + s.clock,
      loc: this.loc, top: s.ended ? '실전 1 · 마무리 활동' : '',
      safety: s.safety, manner: s.manner, bag: s.bag,
      tint: s.ended ? 'happy' : ((s.sudden && !s.memoDone) || s.mistakes.length ? 'warn' : 'ok'),
      goals
    };
  },
  hots(s) {
    if (s.ended) {
      const p = s.post;
      if (!p.fixed) return [{ id: 'notice', x: 12.5, y: 33.5, label: '벽의 안내문 고쳐 붙이기', urgent: true }];
      if (!p.confirmed) return [
        { id: 'notice', x: 18.5, y: 33.5, label: '수정한 안내문 최종 확인', urgent: true },
        { id: 'teacher', x: 59, y: 40, label: '👩‍🏫 담당 선생님' }
      ];
      return [
        { id: 'notice', x: 13.8, y: 39, label: '수정한 안내문', done: true },
        { id: 'teacher', x: 59, y: 40, label: '👩‍🏫 담당 선생님' }
      ];
    }
    return [
      { id: 'memo', x: 12.5, y: 33.5, label: s.hots.memo ? '기존 안내문 (확인함)' : '벽의 기존 안내문', done: s.hots.memo },
      { id: 'phone', x: 44.4, y: 63.9, label: s.accepted ? '통화 중인 휴대전화' : '울리는 스마트폰', done: s.hots.phone, urgent: !s.accepted },
      { id: 'staff', x: 60, y: 40, label: '복지관 담당자', done: s.hots.staff }
    ];
  },
  upd() { SIM.renderPhone(); SIM.updHud(); SIM.updHot(); },
  safeLater(fn, ms) { setTimeout(() => { if (SIM.s && SIM.ctrl === F01) fn(); }, ms); },
  curMemo() { return SIM.s.memoRound === 2 ? this.MEMO2 : this.MEMO1; },

  onHot(id) {
    const s = SIM.s;
    if (s.ended) { this.postHot(id); return; }
    if (id === 'memo') {
      const first = !s.hots.memo; s.hots.memo = true;
      if (first) {
        s.bag.push({ icon: '📌', kind: 'notice', name: '기존 안내문', title: '요리교실 안내문', img: 'img/c-f01-notice-old.jpg', rows: [['날짜', '12월 11일 금요일'], ['시간', '오후 2시'], ['장소', '복지관 요리실'], ['준비물', '앞치마']], foot: '복지관 요리교실 · 꼭 시간을 지켜 주세요', sub: '요리교실 · 12월 11일 금요일 오후 2시 / 복지관 요리실 / 준비물: 앞치마', pop: true });
        SIM.updHud();
      }
      /* 무대의 단서(안내문)를 누르면 가방과 똑같이 실물 확대 모달을 바로 띄운다 */
      SIM.clueOf('notice', () => {
        this.upd();
        if (first) SIM.flash('단서 획득 · 바뀐 전화 내용과 비교해요', 'good');
      });
      if (first) Snd.ok();
    } else if (id === 'phone') {
      const first = !s.hots.phone; s.hots.phone = true;
      if (first) this.upd();
      SIM.dlg({ face: '📞', who: '울리는 스마트폰', text: '화면에 <b>복지관 담당자</b>, 저장된 번호 <b>031-712-3480</b>이 보여요. 오른쪽 전화에서 초록색 <b>받기</b>를 눌러요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    } else if (id === 'staff') {
      const first = !s.hots.staff; s.hots.staff = true;
      SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: first ? '어서 오세요! 요리교실 일정이 바뀌어서 전화드렸어요. 휴대전화로 받아서 메모해 보세요.' : '통화 중에는 오른쪽 전화 아래에 나오는 말할 문장을 누르고, 🔊 스피커와 📝 메모도 눌러요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
    }
  },
  onStart() {
    SIM.showPush({ icon: '📞', color: '#0EA5E9', title: '전화 · 복지관 담당자', text: '요리교실 일정이 바뀌어서 전화드렸어요.', stay: 7000 });
  },

  /* ---------- phone ---------- */
  caller() { return { name: '복지관 담당자', num: '031-712-3480', sub: '저장된 연락처', av: '복', hue: 205, photo: 'img/p-f01-staff.jpg' }; },
  phoneHtml() {
    const s = SIM.s, c = this.caller();
    const st = { time: s.clock, batt: s.batt };
    if (s.ended) return this.postPhone();
    if (!s.accepted) return callIncomingHtml(c, Object.assign({ onAccept: 'F01.accept()', onDecline: 'F01.decline()' }, st));
    let sheet = '';
    if (s.memoOpen) {
      const mm = this.curMemo();
      sheet = memoSheetHtml({
        text: s.memo, chips: mm.chips,
        hint: s.memoRound === 2 ? '시간이 오후 5시로 또 바뀌었어요!' : '바뀐 시간·장소·준비물로 고쳐요.',
        err: s.memoErr, onInput: 'F01.memoType', onChip: 'F01.memoChip', onSave: 'F01.saveMemo', onClose: 'F01.closeMemo'
      });
    }
    let next = '';
    if (!s.sayDone[0]) next = 'say';
    else if (!s.memoDone) next = 'memo';
    else if (!s.sayDone[1]) next = 'say';
    else next = 'end';
    let tray = '';
    if (next === 'say') {
      const sy = this.SAYS[Math.min(s.sayStep, 1)];
      tray = sayTrayHtml({ title: sy.label, opts: sy.opts, onPick: 'F01.sayPick' });
    }
    const extra = s.sudden && !s.memoDone
      ? `<div class="cs-wait" style="animation:none;background:rgba(255,244,222,.96)"><b>⚡ 돌발! 시간이 또 바뀌었어요</b>📝 메모장을 열어 ‘4시’를 ‘5시’로 고쳐요</div>`
      : '';
    return callActiveHtml(c, Object.assign({
      timer: fmtTimer(s.sec), caption: s.cap, captionWho: s.mine ? '나' : c.name, mine: s.mine,
      speaker: s.speaker, mute: s.mute,
      onSpeaker: 'F01.toggleSpeaker()', onMute: 'F01.toggleMute()',
      onMemo: s.memoDone ? '' : 'F01.openMemo()',
      onEnd: 'F01.endCall()', memoDone: s.memoDone,
      next: next, endRing: next === 'end',
      memoPrev: s.memoDone ? s.memoSaved : '', extra: extra, tray: tray, sheet: sheet
    }, st));
  },
  accept() {
    const s = SIM.s; if (s.accepted || s.ended) return;
    if (SIM._pushT) clearTimeout(SIM._pushT); SIM.hidePush();
    s.accepted = true; s.hots.phone = true;
    Snd.connect(); Snd.ping();
    s.cap = this.CAPS[0]; s.capWho = this.caller().name; s.mine = false;
    this.upd();
    SIM._t = setInterval(() => { const q = SIM.s; if (!q || q.ended) return; q.sec++; const el = document.getElementById('callTimer'); if (el) el.textContent = fmtTimer(q.sec); }, 1000);
  },
  decline() {
    const s = SIM.s; if (s.accepted || s.ended) return;
    s.declined++;
    Snd.err(); SIM.flash('앗! 복지관 담당자의 전화를 거절했어요. 다시 받아야 해요.', 'bad');
    if (s.declined === 1) {
      s.safety = Math.max(0, s.safety - 5); s.manner = Math.max(0, s.manner - 5);
      s.mistakes.push('복지관 담당자 전화를 거절함');
      this.upd();
    }
    SIM.showPush({ icon: '📞', color: '#0EA5E9', title: '전화 · 복지관 담당자', text: '다시 전화드렸어요. 요리교실 일정이 바뀌었어요!', stay: 5000 });
  },
  toggleSpeaker() { const s = SIM.s; Snd.click(); s.speaker = !s.speaker; this.upd(); },
  toggleMute() { const s = SIM.s; Snd.click(); s.mute = !s.mute; this.upd(); },

  sayPick(i) {
    const s = SIM.s; const sy = this.SAYS[s.sayStep]; if (!sy) return;
    const op = sy.opts[i]; if (!op) return;
    if (!op.ok) {
      Snd.err(); SIM.flash(op.fb || '다시 말해 보세요.', 'bad');
      if (!s.mistakes.some(m => m.indexOf('확인 말') >= 0)) { s.manner = Math.max(0, s.manner - 4); s.mistakes.push('바뀐 내용 확인 말이 어긋남'); }
      this.upd(); return;
    }
    if (op.old) {
      Snd.err(); SIM.flash('아까 오후 5시로 또 바뀌었어요! 📝 메모를 보고 다시 말해요.', 'bad');
      if (!s.mistakes.some(m => m.indexOf('확인 말') >= 0)) { s.manner = Math.max(0, s.manner - 4); s.mistakes.push('바뀐 내용 확인 말이 어긋남'); }
      this.upd(); return;
    }
    Snd.ok(); s.sayOpen = false;
    const idx = s.sayStep; s.sayDone[idx] = true; s.sayStep = idx + 1;
    s.mine = true; s.cap = op.t; s.capWho = '나';
    this.upd();
    this.safeLater(() => {
      s.mine = false; s.cap = sy.reply; s.capWho = this.caller().name;
      Snd.ping(); this.upd();
      if (idx === 0) {
        this.safeLater(() => {
          if (s.ended || s.sayDone[1]) return;
          s.cap = this.CAPS[1]; s.capWho = this.caller().name; s.mine = false; Snd.ping(); this.upd();
          SIM.flash('이제 📝 메모를 눌러 바뀐 장소·준비물을 적어요.', 'good');
        }, 1300);
      }
    }, 950);
  },

  openMemo() {
    const s = SIM.s; if (s.memoDone || s.memoOpen || s.ended) return;
    Snd.click();
    if (!s.memoInit) { s.memo = L11.getMemo(); s.memoInit = true; }
    s.memoErr = ''; s.memoOpen = true; s.sayOpen = false; this.upd();
  },
  memoType(v) { SIM.s.memo = v; },
  memoChip(i) {
    const s = SIM.s, c = this.curMemo().chips[i]; if (c == null) return;
    Snd.tap(); s.memo = c; s.memoErr = ''; this.upd();
  },
  closeMemo() { const s = SIM.s; Snd.click(); s.memoOpen = false; this.upd(); },
  saveMemo() {
    const s = SIM.s, mm = this.curMemo(), t = String(s.memo || '').trim();
    const missing = mm.must.some(k => t.indexOf(k) < 0);
    const banned = mm.never.some(k => t.indexOf(k) >= 0);
    if (!t || missing || banned) {
      s.memoErr = mm.err; Snd.err(); this.upd(); SIM.flash('빠진 내용이 있거나 예전 내용이 남아 있어요.', 'bad'); return;
    }
    s.memoErr = ''; s.memoDone = true; s.memoSaved = t; s.memoOpen = false;
    L11.setMemo(t);
    Snd.ok(); this.upd();
    if (s.memoRound === 1) {
      SIM.flash('메모를 저장했어요! 그런데 잠깐, 담당자가 다시 말해요…', 'good');
      this.safeLater(() => {
        if (s.ended) return;
        s.memoRound = 2; s.sudden = true; s.memoDone = false; s.memoErr = '';
        s.cap = this.CAPS[2]; s.capWho = this.caller().name; s.mine = false;
        Snd.alarm(); this.upd();
        SIM.flash('⚡ 돌발! 시간이 오후 4시에서 오후 5시로 또 바뀌었어요. 📝 메모를 다시 고쳐요.', 'bad');
      }, 900);
    } else {
      SIM.flash('메모를 다시 고쳐 저장했어요! 이제 바뀐 내용을 다시 말해 확인해요.', 'good');
      this.safeLater(() => {
        if (s.ended || s.sayDone[1]) return;
        s.cap = '네, 이번에는 오후 5시가 맞아요. 확인 한 번 부탁드려요.'; s.capWho = this.caller().name; Snd.ping(); this.upd();
      }, 800);
    }
  },

  endCall() {
    const s = SIM.s; if (!s.accepted || s.ended) return;
    if (!s.sayDone[1]) { Snd.err(); SIM.flash('바뀐 일정을 화면 아래 문장으로 다시 확인한 뒤 끊어요.', 'bad'); return; }
    if (!s.memoDone) { Snd.err(); SIM.flash('아직 📝 메모를 저장하지 않았어요.', 'bad'); return; }
    if (!s.speaker && !s.mistakes.some(m => m.indexOf('스피커폰') >= 0)) {
      s.mistakes.push('스피커폰을 켜지 않음');
      s.manner = Math.max(0, s.manner - 3);
    }
    Snd.hangup();
    if (SIM._t) { clearInterval(SIM._t); SIM._t = null; }
    s.ended = true; s.phase = 'post'; s.sayOpen = false; s.memoOpen = false;
    s.clock = '2:16';
    this.upd();
    this.safeLater(() => {
      if (SIM.s !== s || !s.ended) return;
      this.upd();
      SIM.flash('통화를 마쳤어요! 이제 벽의 안내문을 새 일정으로 고쳐 붙여요.', 'good');
    }, 500);
  },

  /* ================= 통화 후 마무리 1~2단계 ================= */
  MSG: '요리교실 일정이 바뀌었어요. 12월 11일 금요일 오후 5시, 3층 컴퓨터실이고 준비물은 없어요.',
  postHot(id) {
    const s = SIM.s, p = s.post;
    if (id === 'teacher') { this.teacherTalk(); return; }
    if (id !== 'notice') return;
    if (!p.fixed) { this.openEdit(); return; }
    let idx = s.bag.findIndex(b => b.kind === 'notice');
    /* 벽의 기존 안내문을 읽지 않고 전화부터 받은 경우: 수정한 안내문이 가방에 없으니 여기서 만든다 */
    if (idx < 0) { s.bag.push(this.fixedNotice()); idx = s.bag.length - 1; }
    SIM.clue(idx, () => {
      if (!p.confirmed && p.fixed) {
        p.confirmed = true; Snd.ok(); this.upd();
        this.cutToNotify();
      } else this.upd();
    });
  },
  teacherTalk() {
    const p = SIM.s.post;
    if (!p.fixed) return;
    if (p.confirmed) {
      SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: '바뀐 일정으로 안내문을 잘 고쳤어요! 엄마와 선생님께도 알리면 마무리예요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] });
      return;
    }
    SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: '안내문을 새 일정으로 고쳐 붙였어요? <b>어떤 내용으로 바꿨는지</b> 말해 줄래요?', buttons: [{ t: '말하기 →', pri: true, fn: () => this.teacherSay() }, { t: '잠시만요', fn: () => this.upd() }] });
  },
  teacherSay() {
    SIM.dlg({ face: 'img/p-boy.jpg', who: '나', text: '담당자에게 어떻게 말할까요?', buttons: [
      { t: '네! 12월 11일 금요일 오후 5시, 3층 컴퓨터실, 준비물 없음으로 고쳤어요.', pri: true, fn: () => { Snd.ok(); SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: '정확해요! 이제 수정한 안내문을 마지막으로 한 번 더 확인해 봐요.', buttons: [{ t: '알겠어요', pri: true, fn: () => this.upd() }] }); } },
      { t: '네, 아까 그대로 오후 2시예요.', fn: () => { Snd.err(); SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: '시간은 오후 5시로 바뀌었어요. 안내문을 다시 보고 말해요.', buttons: [{ t: '다시 말하기', pri: true, fn: () => this.teacherSay() }] }); } },
      { t: '네.', fn: () => { Snd.err(); SIM.dlg({ face: 'img/p-f01-staff.jpg', who: '복지관 담당자', text: '바뀐 시간·장소·준비물을 하나씩 말해 봐요.', buttons: [{ t: '다시 말하기', pri: true, fn: () => this.teacherSay() }] }); } }
    ] });
  },
  openEdit() { Snd.click(); SIM.s.post.err = ''; this.renderEdit(); },
  editorHtml() {
    const p = SIM.s.post;
    const opt = (k, vals) => `<div class="ne-opts">${vals.map(v => `<button class="ne-opt ${p.pick[k] === v[0] ? 'sel' : ''}" onclick="F01.pick('${k}','${v[0]}')">${v[1]}</button>`).join('')}</div>`;
    return `<div class="modal notice-edit" onclick="if(event.target===this)F01.closeEdit()">
      <div class="modal-card ne-card">
        <div class="ne-paper">
          <div class="ne-h"><span>📌 벽의 안내문 고치기</span><span>요리교실 안내문</span></div>
          <div class="ne-row"><span class="ne-k">날짜</span><span class="ne-v">12월 11일 금요일</span></div>
          <div class="ne-row"><span class="ne-k">시간</span>${opt('time', [['2시', '오후 2시'], ['4시', '오후 4시'], ['5시', '오후 5시']])}</div>
          <div class="ne-row"><span class="ne-k">장소</span>${opt('place', [['요리실', '복지관 요리실'], ['컴퓨터실', '3층 컴퓨터실'], ['2층', '2층 요리실']])}</div>
          <div class="ne-row"><span class="ne-k">준비물</span>${opt('prep', [['앞치마', '앞치마'], ['없음', '없음'], ['실내화', '실내화']])}</div>
        </div>
        ${p.err ? `<div class="ne-err">${esc(p.err)}</div>` : ''}
        <div class="ne-btns">
          <button class="btn ghost" onclick="F01.closeEdit()">닫기</button>
          <button class="btn" onclick="F01.applyFix()">안내문 붙이기 ✓</button>
        </div>
      </div>
    </div>`;
  },
  renderEdit() { SIM.showModal(this.editorHtml()); },
  pick(k, v) { const p = SIM.s.post; Snd.tap(); p.pick[k] = v; p.err = ''; this.renderEdit(); },
  closeEdit() { Snd.click(); SIM.s.post.err = ''; SIM.showModal(''); this.upd(); },
  fixedNotice() {
    return { icon: '📌', kind: 'notice', name: '수정한 안내문', title: '요리교실 안내문 (수정)', img: 'img/c-f01-notice-fix.jpg', rows: [['날짜', '12월 11일 금요일'], ['시간', '오후 5시'], ['장소', '3층 컴퓨터실'], ['준비물', '없음']], foot: '바뀐 곳 · 시간 2시→5시 · 장소 요리실→3층 컴퓨터실 · 준비물 앞치마→없음', sub: '요리교실 · 12월 11일 금요일 오후 5시 / 3층 컴퓨터실 / 준비물: 없음', pop: true };
  },
  applyFix() {
    const s = SIM.s, p = s.post, pk = p.pick;
    if (!(pk.time === '5시' && pk.place === '컴퓨터실' && pk.prep === '없음')) {
      p.err = '전화에서 바뀐 내용이에요. 시간은 오후 5시, 장소는 3층 컴퓨터실, 준비물은 없음으로 골라요. 예전 내용(2시·요리실·앞치마)은 지워요.';
      Snd.err(); this.renderEdit(); return;
    }
    Snd.ok(); SIM.showModal('');
    p.fixed = true;
    const idx = s.bag.findIndex(b => b.kind === 'notice');
    /* 벽의 기존 안내문을 읽지 않아 가방에 notice가 없어도 수정한 안내문을 넣어 둔다 */
    if (idx >= 0) s.bag[idx] = this.fixedNotice();
    else s.bag.push(this.fixedNotice());
    SIM.updHud();
    SIM.cut({ img: 'img/w-f01b.jpg', tag: '장면 전환 · 안내문 고쳐 붙이기', loc: '복지관 요리교실', title: '새 일정으로 안내문을 고쳐 붙였어요!', sub: '12월 11일 금요일 오후 5시 · 3층 컴퓨터실 · 준비물 없음', btn: '다 붙였어요 →', onDone: () => { this.upd(); SIM.flash('수정한 안내문을 눌러 마지막으로 확인해요.', 'good'); } });
  },
  cutToNotify() {
    const p = SIM.s.post;
    if (p.notifiedCut) { this.upd(); return; }
    p.notifiedCut = true;
    SIM.cut({ img: 'img/w-f01c.jpg', tag: '장면 전환 · 엄마·선생님께 알리기', loc: '복지관 요리교실', title: '수정한 안내문 확인 완료!', sub: '이제 휴대전화로 엄마와 선생님께 바뀐 일정을 알려요', btn: '알리기 →', onDone: () => { this.upd(); SIM.flash('휴대전화에서 엄마와 선생님께 보낼 메시지를 확인해요.', 'good'); } });
  },
  sendMsg(who) {
    const s = SIM.s, p = s.post;
    if (who === 'mom' && !p.sentMom) { p.sentMom = true; Snd.ping(); SIM.flash('엄마에게 보냈어요: 바뀐 요리교실 일정', 'good'); }
    else if (who === 'teacher' && !p.sentTeacher) { p.sentTeacher = true; Snd.ping(); SIM.flash('선생님께 보냈어요: 바뀐 요리교실 일정', 'good'); }
    this.upd();
    if (p.sentMom && p.sentTeacher && !p.finishing) { p.finishing = true; this.safeLater(() => this.finish(), 950); }
  },
  postPhone() {
    const s = SIM.s, p = s.post, c = this.caller();
    const st = { time: s.clock, batt: s.batt };
    if (p.confirmed) {
      return phStatus(st.time, st.batt) + `<div class="ph-head">
          <span class="av" style="background:#E0F2FE;color:#0284C7">💬</span>
          <span class="who"><b>엄마·선생님께 알리기</b><span>바뀐 일정을 메시지로 보내요</span></span>
        </div>
        <div class="pa-body">
          <div class="card hi"><b>보낼 메시지</b>${esc(this.MSG)}</div>
          <div class="card"><b>받는 사람</b>
            <div style="display:flex;flex-direction:column;gap:5px;margin-top:4px">
              <button class="pa-pbtn" ${p.sentMom ? 'disabled' : ''} onclick="F01.sendMsg('mom')">${p.sentMom ? '✓ 엄마에게 보냈어요' : '👩 엄마에게 보내기'}</button>
              <button class="pa-pbtn" ${p.sentTeacher ? 'disabled' : ''} onclick="F01.sendMsg('teacher')">${p.sentTeacher ? '✓ 선생님께 보냈어요' : '👩‍🏫 선생님께 보내기'}</button>
            </div>
          </div>
          ${(p.sentMom || p.sentTeacher) ? `<div class="pa-bubble">${esc(this.MSG)}</div>` : ''}
          ${(p.sentMom && p.sentTeacher) ? `<div class="pa-ok">✓ 엄마와 선생님께 모두 알렸어요!</div>` : ''}
        </div>`;
    }
    const extra = p.fixed
      ? `<div class="cs-noted">📌 안내문을 고쳐 붙였어요. 벽의 <b>수정한 안내문</b>을 눌러 마지막으로 확인해요.</div>`
      : `<div class="cs-noted">📌 다음 할 일: 벽의 <b>기존 안내문</b>을 눌러 새 일정(오후 5시·3층 컴퓨터실·준비물 없음)으로 고쳐 붙여요.</div>`;
    return callEndedHtml(c, Object.assign({ dur: fmtDur(s.sec), extra }, st));
  },

  finish() {
    const s = SIM.s; if (s.finished) return; s.finished = true;
    const n = s.mistakes.length;
    const stars = n === 0 ? 3 : n === 1 ? 2 : 1;
    const title = n === 0 ? '바뀐 일정 척척 기록 달인' : n === 1 ? '고쳐서 해낸 수습 달인' : '끝까지 해낸 도전자';
    const sum = [
      '기존 안내문: 12월 11일 금요일 오후 2시 · 복지관 요리실 · 앞치마',
      '첫인사 후 통화 중 바뀐 일정을 메모장에 저장했어요: 오후 4시 · 3층 컴퓨터실 · 준비물 없음',
      '돌발! 시간이 오후 5시로 또 바뀌어 메모장을 바로 고쳐 저장했어요',
      s.sayDone[1] ? '오후 5시·3층 컴퓨터실·준비물 없음을 다시 말해 확인하고 통화를 마쳤어요' : '통화를 마쳤어요',
      s.speaker ? '스피커폰을 켜서 손이 자유로운 채로 메모했어요' : '스피커폰은 켜지 않았어요',
      '통화 후: 벽의 안내문을 새 일정(오후 5시·3층 컴퓨터실·준비물 없음)으로 직접 고쳐 다시 붙였어요',
      '수정한 안내문을 최종 확인하고, 엄마와 선생님께 바뀐 일정을 메시지로 알렸어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`
    ];
    SIM.result({ stars, title, heading: '전화 통화 + 마무리 완료!', sum });
  }
};
window.L11_SIM_CTRL = window.L11_SIM_CTRL || {};
window.L11_SIM_CTRL.F01 = F01;
