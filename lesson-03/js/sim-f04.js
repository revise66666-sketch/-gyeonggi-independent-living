/* ============================================================
   실전 4 (F04) · 시험·수행평가 전날 저녁 선택
   시작(밤 9:10 도서관 열람실) → 수행평가 안내문 확인 → 결과 카드 뒤집어 예측
   → 선택(오선택 시 다음 날 아침 결과 체험 → 수습) → 준비물·알람 → 아침 등교
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const F04 = window.L03_SIM_CTRL.F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '도서관 시험 전날', title: '도서관 열람실, 시험 전날 저녁 선택',
  loc: '도서관 열람실 · 시험 전날 밤', time: '오후 9:10', world: 'img/gen/l03-f04.jpg',
  intro: {
    situation: '내일 1교시에 수학 수행평가가 있어요. 준비물과 범위는 안내문에 있어요. 도서관 열람실 시계는 밤 9시 10분, 10시 30분에는 집에 가서 11시 전에 자야 내일 컨디션이 좋아요. 그런데 친구 지호가 보낸 재미있는 영상 링크가 자꾸 눈에 밟혀요.',
    missions: ['내일 수행평가 안내문 확인하기 (시간·준비물)', '결과 카드를 뒤집어 밤 선택의 결과 예측하기', '준비물 챙기고 알람 맞추기', '다음 날 아침, 준비 완료로 등교하기'],
  },
  scenes: {
    start: { img: 'img/gen/l03-f04.jpg', label: '도서관 열람실 · 시험 전날 밤 9:10' },
    exam: { img: 'img/f04-exam.jpg', label: '책상 위 수행평가 안내문' },
    phone: { img: 'img/f04-phone.jpg', label: '휴대전화 속 영상' },
    sleepy: { img: 'img/f04-sleepy.jpg', label: '다음 날 아침 8:20 · 늦잠!' },
    ready: { img: 'img/f04-ready.jpg', label: '아침 8:10 · 준비 완료!' },
    class: { img: 'img/f04-class.jpg', label: '1교시 수행평가 전 교실' },
  },
  CLUES: {
    exam: { icon: '📄', name: '수행평가 안내', img: 'img/doc-f04-exam.jpg', sub: '내일 12월 31일 1교시 08:40~09:25, 08:30까지 입실. 범위 1~3단원. 준비물: 공책, 필기구, 자(30cm). 교과서는 챙기지 않아요.' },
  },
  FLIPS: [
    { front: '밤늦게까지 영상 보기', em: '📺', tone: 'bad', back: '자정이 지나 2시에 잠. 다음 날 8시 20분에 겨우 일어나 지각할 뻔했어요!' },
    { front: '준비하고 11시 전에 자기', em: '🛏️', tone: 'good', back: '아침에 개운하게 일어나 준비물을 그대로 들고 8시 20분에 도착했어요.' },
  ],
  PREP: [
    { t: '공책', em: '📓', ok: true },
    { t: '필기구', em: '🖊️', ok: true },
    { t: '자 (30cm)', em: '📏', ok: true },
    { t: '교과서', em: '📕', ok: false, why: '안내문에 “교과서는 챙기지 않아요”라고 적혀 있어요.' },
    { t: '계산기', em: '🧮', ok: false, why: '계산기는 쓸 수 없어요.' },
  ],

  init(s) {
    s.phase = 'explore'; s.scene = 'start';
    s.seen = { exam: false };
    s.flipped = [false, false]; s.branch = '';
    s.prep = this.PREP.map(() => false); s.alarm = false;
    s.msg = ''; s.sd = 72; s.plan = 70; s.bag = []; s.mistakes = 0;
  },

  hud(s) {
    const time = s.phase === 'morning' ? '오전 8:10' : (s.phase === 'talk' || s.phase === 'end' ? '오전 8:30' : (s.phase === 'sleepy' ? '오전 8:20' : '오후 9:10'));
    return {
      time, sd: s.sd, plan: s.plan, bag: s.bag.map(b => Object.assign({}, b)),
      tint: s.phase === 'end' ? 'happy' : (s.branch === 'sleepy' ? 'warn' : 'ok'),
      goals: [
        { t: '수행평가 안내문 확인하기', done: s.seen.exam },
        { t: '결과 카드 2장 뒤집어 예측하기', done: s.flipped[0] && s.flipped[1] },
        { t: '오늘 밤 선택 정하기', done: s.phase === 'prep' || s.phase === 'morning' || s.phase === 'talk' || s.phase === 'end' },
        { t: '준비물 챙기고 알람 맞추기', done: s.phase === 'morning' || s.phase === 'talk' || s.phase === 'end' },
        { t: '다음 날 아침 등교하기', done: s.phase === 'end' },
      ],
    };
  },

  hots(s) {
    if (s.phase === 'explore') {
      return [
        { id: 'exam', x: 19, y: 88, label: '수행평가 안내문', done: s.seen.exam },
        { id: 'phone', x: 66, y: 85, label: '휴대전화 · 영상', urgent: s.seen.exam && s.phase === 'explore' },
      ];
    }
    return [];
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'exam') {
      const first = !s.seen.exam; s.seen.exam = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.exam)); s.plan += 6; Snd.ok(); }
      SIM.scene('exam', true); SIM.upd();
      SIM.item(this.CLUES.exam, first ? '단서 획득 · 준비물은 공책·필기구·자!' : '', () => SIM.scene('start', true));
    } else if (id === 'phone') {
      if (!s.seen.exam) {
        SIM.flash('먼저 책상 위 수행평가 안내문을 확인해요', 'warn');
        Snd.err(); return;
      }
      s.phaseChose = true;
      s.phase = 'choose';
      SIM.scene('phone', true); SIM.upd();
      SIM.dlg({
        face: '💡', who: '밤 9:10', text: '내일 1교시 수행평가인데… 영상이 자꾸 눈에 밟혀요. 오른쪽에서 <b>결과 카드를 뒤집어</b> 어떻게 될지 먼저 예측해 봐요.',
        buttons: [{ t: '결과 예측해 보기', pri: true, fn: () => SIM.closeDlg() }],
      });
    }
  },

  momTalk() {
    return {
      who: '엄마', face: '<span class="talk-emo">👩</span>', role: '집 · 저녁 시간',
      steps: [
        { say: '지훈아, 11시 다 됐는데 아직 안 잤니?',
          choices: [
            { t: '네, 지금 준비물 다 챙겼어요. 자러 갈게요.', after: '그래, 내일 수행평가니까 푹 자야지.' },
            { t: '영상 한 편만 더 보고 잘게요.', bad: '한 편만 더 보면 또 늦게 자요. 지금 끄고 자요.' },
            { t: '숙제를 다 하고 잘게요.', bad: '수행평가 준비가 이미 끝났어요. 지금은 자야 내일 집중이 돼요.' },
          ] },
        { say: '내일 준비물은 다 챙겼니?',
          choices: [
            { t: '네, 공책·필기구·자를 가방에 넣었어요.', after: '좋아. 아침에 6시 50분 알람 맞춰 두렴.' },
            { t: '아직인데 아침에 챙길게요.', bad: '아침에는 시간이 없어요. 지금 가방에 넣어요.' },
          ] },
      ],
      closing: '알람 맞추고 11시 전에 자요. 내일 아침에 보자.',
      endNote: '지금 편한 것과 내일 아침에 생길 일을 함께 생각하면 선택이 쉬워져요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'morning';
        SIM.scene('ready', true); SIM.upd();
        SIM.dlg({
          pic: 'boy', who: '지훈', text: '밤 11시 전에 잤어요. 아침 7시, 개운하게 일어나 <b>8시 10분</b>에 집을 나섰어요!',
          buttons: [{ t: '학교에 도착했어요', pri: true, fn: () => { SIM.closeDlg(); s.phase = 'talk'; SIM.scene('class', true); SIM.upd(); SIM.talk(this.schoolTalk()); } }],
        });
      },
    };
  },
  schoolTalk() {
    return {
      who: '김하람 선생님', face: simFace('fteacher'), role: '1학년 3반 담임',
      steps: [
        { say: '지훈아, 오늘 수행평가 준비물 챙겼니?',
          choices: [
            { t: '네, 공책·필기구·자를 가방에 넣어 왔어요.', after: '좋아요. 8시 30분까지 자리에 앉아요.' },
            { t: '아, 자를 안 챙겼어요.', bad: '어제 밤에 미리 챙겨 두면 좋았어요. 옆 반에서 자를 빌려 와요.' },
          ] },
        { say: '어제 몇 시에 잤니?',
          choices: [
            { t: '11시 전에 잤어요. 아침에 개운해요.', after: '그래요. 컨디션이 좋아 보여요. 집중해서 잘 봐요!' },
            { t: '영상 보느라 늦게 잤어요.', bad: '늦게 자면 집중이 어려워요. 다음에는 11시 전에 자요.' },
          ] },
      ],
      closing: '자, 그럼 수행평가를 시작해요.',
      endNote: '시험 전날은 준비물을 미리 싸고, 일찍 자는 것이 최고의 준비예요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'end';
        SIM.upd();
        SIM.dlg({
          pic: 'boy', who: '지훈', text: '공책·필기구·자를 꺼내고, 차분하게 1교시 수행평가를 시작했어요!',
          buttons: [{ t: '결과 보기 →', pri: true, fn: () => { SIM.closeDlg(); this.finish(); } }],
        });
      },
    };
  },

  /* ---------------- board ---------------- */
  board(s) {
    if (s.phase === 'explore') {
      return `<div class="sb-head"><b>🌙 저녁 선택 노트</b><small>밤 9:10 · 도서관 열람실</small></div>
        <div class="sb-check">
          <div class="${s.seen.exam ? 'done' : ''}"><i>${s.seen.exam ? '✓' : '○'}</i> 수행평가 안내문 확인</div>
        </div>
        <div class="sb-hintline">${s.seen.exam ? '이제 휴대전화를 눌러 영상 유혹을 살펴봐요.' : '책상 위 수행평가 안내문을 먼저 확인해요.'}</div>`;
    }
    if (s.phase === 'choose') return this.boardChoose(s);
    if (s.phase === 'prep') return this.boardPrep(s);
    if (s.phase === 'morning' || s.phase === 'talk') {
      return `<div class="sb-head"><b>☀️ 다음 날 아침</b><small>1교시 수행평가</small></div>
        <div class="sb-note">준비물을 미리 챙기고 일찍 자서, 아침에 여유 있게 등교했어요.</div>`;
    }
    if (s.phase === 'end') {
      return `<div class="sb-head"><b>☀️ 오늘의 돌아보기</b><small>수행평가 전날 선택</small></div>
        <div class="sb-note">결과를 먼저 생각하고, 준비물을 챙기고 일찍 자기로 정했어요.</div>
        <button class="xp-go" onclick="F04.finish()">결과 보기</button>`;
    }
    return '';
  },
  boardChoose(s) {
    const allFlipped = s.flipped.every(Boolean);
    const cards = this.FLIPS.map((c, i) => `<button class="xp-flip ${s.flipped[i] ? 'flipped' : ''} tone-${c.tone}" onclick="F04.act('flip',${i})" aria-label="${simEsc(c.front)} 카드 뒤집기">
      <span class="xp-flip-in">
        <span class="xp-flip-face xp-front"><em>${c.em}</em><b>${simEsc(c.front)}</b><small>눌러서 결과 보기</small></span>
        <span class="xp-flip-face xp-back"><small>이렇게 돼요</small><b>${simEsc(c.back)}</b></span>
      </span></button>`).join('');
    let choice = '';
    if (allFlipped) {
      choice = `<div class="xp-fix">
        <div class="xp-fix-h">오늘 밤, 어떻게 할까요?</div>
        <div class="xp-fixes">
          <button class="xp-fixbtn" onclick="F04.act('decide',0)">영상 더 보고 늦게 자기</button>
          <button class="xp-fixbtn" onclick="F04.act('decide',1)">준비물 챙기고 11시 전에 자기</button>
        </div></div>`;
    } else {
      choice = `<div class="xp-lockline">🔒 결과 카드 <b>2장</b>을 모두 뒤집어 예측해 보세요</div>`;
    }
    return `<div class="sb-head"><b>🔄 결과 카드 뒤집기</b><small>선택하면 다음 날 어떻게 될까요?</small></div>
      <div class="xp-flips">${cards}</div>${choice}
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}`;
  },
  boardPrep(s) {
    const items = this.PREP.map((c, i) => `<button class="xp-pitem ${s.prep[i] ? 'on' : ''}" onclick="F04.act('prep',${i})"><i>${s.prep[i] ? '✓' : ''}</i><span>${c.em} ${simEsc(c.t)}</span></button>`).join('');
    const okAll = this.PREP.every((c, i) => !c.ok || s.prep[i]);
    const ready = okAll && s.alarm;
    return `<div class="sb-head"><b>🎒 준비물 가방 싸기</b><small>안내문을 보고 챙길 것만 체크해요</small></div>
      <div class="xp-pitems">${items}</div>
      <button class="xp-alarm ${s.alarm ? 'on' : ''}" onclick="F04.act('alarm')">⏰ 알람 맞추기 · 6:50 / 7:00 ${s.alarm ? '✓ 맞춤' : ''}</button>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${ready ? '' : 'off'}" onclick="F04.act('confirmPrep')">가방 싸고 자기</button>`;
  },

  act(a, b) {
    const s = SIM.s;
    if (a === 'flip') {
      if (!s.flipped[+b]) { s.flipped[+b] = true; Snd.flip(); s.msg = ''; SIM.board(); }
      return;
    }
    if (a === 'decide') {
      if (+b === 0) {
        // 오선택 분기: 다음 날 아침 결과 체험 → 수습
        s.mistakes += 1; s.sd -= 8; s.branch = 'sleepy';
        SIM.scene('sleepy', true); SIM.upd();
        SIM.dlg({
          face: '💡', who: '다음 날 아침 8:20', cls: 'warn',
          text: '영상을 더 보다 <b>새벽 2시에 잤어요.</b> 8시 20분에 겨우 일어나 가방도 안 쌌고, 자도 안 챙겼어요… 지각할 뻔했어요.',
          buttons: [{ t: '되돌아가서 다시 정하기', pri: true, fn: () => { SIM.closeDlg(); s.branch = ''; s.phase = 'choose'; SIM.scene('phone', true); s.msg = '결과를 봤어요. 이번엔 다르게 골라요.'; SIM.board(); } }],
        });
        return;
      }
      s.phase = 'prep'; s.sd += 6; s.msg = '';
      SIM.scene('exam', true); SIM.upd();
      SIM.dlg({
        face: '💡', who: '밤 10:00', text: '11시 전에 자기로 정했어요. 먼저 오른쪽에서 <b>준비물</b>을 챙기고 알람을 맞춰요.',
        buttons: [{ t: '준비물 챙기기', pri: true, fn: () => SIM.closeDlg() }],
      });
      return;
    }
    if (a === 'prep') {
      const it = this.PREP[+b];
      if (!it.ok) { s.msg = it.why || '안내문에 없는 준비물이에요.'; s.mistakes += 1; s.sd -= 3; Snd.err(); SIM.board(); return; }
      s.prep[+b] = !s.prep[+b]; s.msg = ''; Snd.tap(); SIM.board(); return;
    }
    if (a === 'alarm') { s.alarm = !s.alarm; s.msg = ''; Snd.click(); SIM.board(); return; }
    if (a === 'confirmPrep') {
      const okAll = this.PREP.every((c, i) => !c.ok || s.prep[i]);
      if (!okAll) { s.msg = '아직 안 챙긴 준비물이 있어요.'; Snd.err(); SIM.board(); return; }
      if (!s.alarm) { s.msg = '알람도 맞춰 두어야 아침에 일어나요.'; Snd.err(); SIM.board(); return; }
      s.plan += 10;
      SIM.upd();
      SIM.talk(this.momTalk());
      return;
    }
  },

  finish() {
    const s = SIM.s;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    s.sd = Math.max(30, Math.min(100, s.sd + (stars === 3 ? 10 : 4)));
    s.plan = Math.max(30, Math.min(100, s.plan + (stars === 3 ? 10 : 4)));
    SIM.upd();
    const sum = [
      '수행평가 안내문에서 시간·범위·준비물을 확인했어요.',
      '결과 카드를 뒤집어 밤늦게 볼 때와 일찍 잘 때를 비교했어요.',
      '공책·필기구·자를 미리 싸고 알람을 맞췄어요.',
      '11시 전에 자고 아침에 여유 있게 등교했어요.',
    ];
    if (s.mistakes > 0) sum.push('늦게 자는 선택을 겪어 보고, 준비물과 취침 시간을 다시 정했어요.');
    SIM.result({ stars, title: stars === 3 ? '결과를 먼저 보는 선택가' : '다시 고르는 선택가', heading: '전날 준비로 수행평가를 차분히 맞았어요!', sum });
  },
};
