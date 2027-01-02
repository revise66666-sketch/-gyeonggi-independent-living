/* ============================================================
   실전 4 (F04) · [피부·눈] 알레르기 두드러기·눈 충혈
   a 입구 → b 접수·신분증 → c 대기실(돌발: 약 알레르기 문진표) → [문진표 보드]
     → d 진료실 → e 수납(처방전·세부내역서 챙기기)
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '두드러기·눈 충혈(2층)',
  title: '한울피부과 2층 — 두드러기·알레르기 문진표',
  loc: '한울피부과의원 · 2층', time: '오후 5:20',
  world: 'img/gen/l05-f04.jpg',
  cuts: { a: 'img/f04-a.jpg', b: 'img/f04-b.jpg', c: 'img/f04-c.jpg', d: 'img/f04-d.jpg', e: 'img/f04-e.jpg' },
  cutBoard: 'c', cutWin: 'e',
  cutNames: {
    a: '① 입구 · 피부·안과 도착', b: '② 접수 · 신분증 확인', c: '③ 대기실 · 약 알레르기 문진표',
    d: '④ 진료실 · 피부과 선생님', e: '⑤ 수납 · 처방전·세부내역서',
  },
  entryText: '어제 저녁부터 팔과 배에 두드러기가 올라오고, 아침부터 눈이 충혈되고 가려워요. 한울 피부·안과의원에 도착했어요.',
  exploreText: '접수대 앞이에요. 내 휴대폰의 예약 확인 문자를 눌러 크게 확인해요.',
  boardText: '문진표에서 증상·먹는 약·약 알레르기 칸을 정확하게 채워요.',
  intro: {
    situation: '어제 저녁부터 팔과 배에 붉은 두드러기가 올라왔고, 아침부터 눈이 충혈되고 가려워요. 오후 5시 20분 예약을 하고 한울피부과의원 2층에 혼자 왔어요. 그런데 신분증을 두고 와서 모바일 건강보험증 QR로 본인 확인을 해야 해요. 약 알레르기를 꼭 확인해야 한다고 해요.',
    missions: [
      '예약 확인 문자를 확인하고 접수·신분증 보여 주기',
      '⚡ 돌발! 약 알레르기 문진표를 작성해야 해요',
      '진료실에서 두드러기·눈 충혈과 알레르기를 설명하기',
      '수납하고 처방전·진료비 세부내역서 챙기기',
    ],
  },
  items: {
    'f04-sms': { icon: '📱', name: '예약 확인 문자', cap: '예약 문자' },
    'f04-form': { icon: '📝', name: '진료 문진표', cap: '문진표' },
    'f04-rx': { icon: '📄', name: '처방전', cap: '처방전' },
    'f04-detail': { icon: '🧾', name: '진료비 세부내역서', cap: '세부내역' },
  },
  actors: [
    { id: 'gen-l05', name: '접수 담당 윤서진', pic: 'gen-l05' },
    { id: 'nurse', name: '간호사', pic: 'nurse' },
    { id: 'skin', name: '피부과 선생님', pic: 'skin' },
  ],
  ambient: {
    'gen-l05': '접수 담당 윤서진: “예약 확인하고 신분증을 보여 주세요.”',
    nurse: '간호사: “약 알레르기부터 문진표에 적어 주세요.”',
    skin: '피부과 선생님: “두드러기는 언제부터 났나요?”',
  },

  turns: {
    t1: {
      whoId: 'gen-l05', who: '접수 담당 윤서진', expr: '🙂',
      text: '“오후 5시 20분 예약하셨죠? 본인 확인을 위해 <b>신분증</b>을 보여 주세요. 두고 오셨으면 모바일 건강보험증 QR이라도 열어 주세요.”',
      tip: '실물 신분증이나 모바일 건강보험증 QR을 보여 줘요.',
      opts: [
        G('네, 여기 모바일 건강보험증 QR입니다. (앱을 열어 QR을 직접 보여 줍니다)', '본인 확인됐어요! 피부과 접수 완료했어요. 대기실에서 기다려 주세요.', 't2', '😊'),
        B('신분증이 없어요. 그냥 진료받을게요.',
          { expr: '😟', text: '신분증이 없으면 오늘 건강보험 적용이 어려워요.' },
          ['모바일 건강보험증 앱으로 QR을 보여 드릴게요.', '네, QR로 본인 확인됐어요. 접수 완료!', '그럼 그냥 돌아갈게요.', '모바일 건강보험증 QR이면 본인 확인이 돼요.', '친구 이름으로 접수할게요.', '타인 명의는 안 돼요.']),
        B('친구 이름으로 접수해 주세요.',
          { expr: '😐', text: '타인 명의로 진료받으면 부정수급이에요.' },
          ['죄송해요. 내 이름과 신분증으로 할게요.', '확인됐어요! 접수 완료했어요.', '그냥 친구 이름으로 해요.', '꼭 내 이름으로 진료받아야 해요.', '그럼 안 받을게요.', '본인 확인 후 접수해요.']),
      ],
    },
    t2: {
      whoId: 'nurse', who: '간호사', expr: '😮',
      text: '“⚡ 잠깐요! 두드러기가 나셨다면서요? <b>약 알레르기</b>가 있으면 꼭 확인해야 해요. <b>문진표</b>에 먼저 적어 주세요.”',
      tip: '⚡ 돌발! 문진표에 약 알레르기를 정확히 적어요.',
      opts: [
        G('네, 먹는 약과 약 알레르기를 꼼꼼히 적을게요.', '좋아요. 다 썼으면 오른쪽 보드에서 문진표를 채워 봐요.', '@board', '🙂'),
        B('알레르기는 없어요. 빨리 적을게요.',
          { expr: '🤔', text: '확실한가요? 약 알레르기는 생명과도 이어져요.' },
          ['다시 생각해 보니, 어릴 때 페니실린 주사 후 발진이 있었어요. 적을게요.', '좋아요. 그럼 그 약은 피해서 진료해요.', '없어요, 빨리 적을게요.', '모르면 “잘 모르겠어요”라고 적어도 돼요.', '안 적을게요.', '문진표는 꼭 작성해야 해요.']),
        B('문진표는 나중에 쓸게요.',
          { expr: '😟', text: '문진표를 써야 선생님이 미리 확인해요.' },
          ['지금 바로 쓸게요.', '좋아요. 다 쓰면 진료실로 안내해 드릴게요.', '나중에 쓸게요.', '진료 전에 꼭 써야 해요.', '안 쓸게요.', '문진표 작성은 꼭 필요해요.']),
      ],
    },
    t3: {
      whoId: 'skin', who: '피부과 선생님', expr: '🙂',
      text: '“두드러기는 언제부터 났나요? 눈도 충혈되고 가렵다고 들었어요.”',
      tip: '증상과 문진표에 적은 알레르기 정보를 함께 말해요.',
      opts: [
        G('어제 저녁부터 팔과 배에 두드러기가 났고, 아침부터 눈이 충혈돼요. 문진표에 약 알레르기(페니실린)를 적었어요.', '잘 적어 줬어요. 두드러기와 눈 충혈은 알레르기 반응일 수 있어요. 페니실린은 피해서 약을 처방할게요.', '@end', '🤝'),
        B('그냥 두드러기요.',
          { expr: '🤔', text: '언제부터, 어디에 났는지 알려 주세요.' },
          ['어제 저녁부터 팔과 배에 났고, 눈도 충혈돼요. 문진표도 썼어요.', '그렇군요. 알레르기 반응일 수 있어요. 같은 약을 피해서 처방할게요.', '그냥 두드러기요.', '언제부터 났는지 말해 주세요.', '모르겠어요.', '기억나는 대로 말해 주세요.']),
        B('문진표에 다 써 놨어요. 다시 말 안 할게요.',
          { expr: '😐', text: '문진표를 보긴 했지만, 직접 한 번 더 말해 주세요.' },
          ['네, 어제 저녁부터 팔과 배에 두드러기가 났고 눈도 충혈돼요. 알레르기는 페니실린이에요.', '고마워요. 잘 알겠어요. 알레르기에 맞는 약으로 처방할게요.', '문진표에 다 있어요.', '한 번 더 말해 주면 놓치지 않아요.', '그럼 넘어갈게요.', '짧게라도 말해 주세요.']),
      ],
    },
  },

  board: {
    type: 'form', icon: '📝', title: '약 알레르기 문진표 작성',
    hint: '각 칸에서 알맞은 답을 골라요',
    art: 'p-form', doneMsg: '문진표를 정확하게 채웠어요! 이제 진료실로 가요.',
    rows: [
      { label: '어디가 어떻게 불편한가요?', opts: ['어제 저녁부터 두드러기, 아침부터 눈 충혈', '아무렇지 않아요', '배가 아파요'], ok: 0, okMsg: '증상을 구체적으로 적었어요.' },
      { label: '먹고 있는 약이 있나요?', opts: ['감기약을 어제 한 번 먹었어요', '비밀이에요', '아무 약이나 먹어요'], ok: 0, okMsg: '먹는 약을 적었어요.' },
      { label: '약 알레르기가 있나요?', opts: ['없어요', '있어요 — 페니실린 주사 후 발진', '잘 모르겠어요'], ok: 1, okMsg: '약 알레르기를 꼭 적었어요.' },
      { label: '알레르기 증상은 언제 나타났나요?', opts: ['어릴 때 주사 맞고 온몸에 발진', '잘 모르겠어요', '알레르기는 없어요'], ok: 0, okMsg: '나타난 시기와 증상을 적었어요.' },
    ],
  },

  init(s) {
    s.mood = 70; s.agree = 40; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = []; s.repairedOnce = false;
    s.exprs = { '접수 담당 윤서진': '🙂', '간호사': '🙂', '피부과 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f04-sms'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 병원 입구에 도착해 둘러보기', done: s.turnMode !== 'entry' },
      { t: '② 예약 확인 문자 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 접수·신분증(모바일 건강보험증 QR) 확인', done: ['t2', 't3'].indexOf(s.turnId) >= 0 || s.boardDone },
      { t: '④ ⚡ 돌발! 약 알레르기 문진표 작성', done: !!s.boardDone },
      { t: '⑤ 진료실에서 증상·알레르기 설명', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑥ 처방전·세부내역서 챙기기', done: s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f04-sms', x: 50, y: 88, label: '내 휴대폰 · 예약 확인 문자', icon: '📱', done: has('f04-sms'), urgent: !has('f04-sms') },
    ];
    return [];
  },
  faces(s) {
    const t = s.talk;
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖|😕|😐|😣/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(t && t.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (s.bst && (s.turnMode === 'board' || s.bst.done)) {
      return { title: '📝 약 알레르기 문진표', body: BOARD.html(), note: '각 칸에서 알맞은 답을 골라요' };
    }
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '📝 약 알레르기 문진표', body: `<div class="dock-wait"><div class="dw-ic">📝</div><b>약 알레르기 문진표</b><p>대기실에서 돌발 상황이 생기면<br>여기서 문진표를 채워요.</p></div>`, note: '' };
    }
    return { title: '📝 약 알레르기 문진표', body: BOARD.html(), note: '각 칸에서 알맞은 답을 골라요' };
  },
  onFace(id) {
    const s = SIM.s, a = this.actors.find(x => x.id === id) || {};
    if (s.turnMode === 'entry' || s.turnMode === 'board' || s.turnMode === 'done') return;
    if (s.talk && s.talk.whoId === id) { Snd.tap(); return; }
    Snd.tap();
    SIM.flash(this.ambient[id] || (a.name + '님이 기다리고 있어요.'), '');
  },
  onPick(i) {
    const s = SIM.s;
    if (s.phase === 'final' && s.turnMode === 'done') { this.finish(); return true; }
    return false;
  },
  onBeforeTurn(next) {
    const s = SIM.s;
    if (next === 't2' && !s.surpriseDone) {
      s.surpriseDone = true;
      SIM.setCut('c');
      Snd.alarm();
      SIM.flash('⚡ 돌발! 두드러기가 있어 약 알레르기 문진표를 먼저 써야 해요!', 'bad');
      SIM.giveItem('f04-form');
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true;
    SIM.setCut('d');
    Snd.click();
    SIM.turn('t3');
  },
  onAllTurns() {
    const s = SIM.s;
    if (s.phase === 'final' || s.phase === 'finished') return;
    s.phase = 'final';
    s.turnMode = 'done';
    SIM.setCut('e');
    SIM.setExpr('피부과 선생님', '🤝');
    s.tint = 'happy';
    SIM.giveItem('f04-rx');
    SIM.giveItem('f04-detail');
    s.talk = { pic: 'gen-l05', whoId: 'gen-l05', who: '접수 담당 윤서진', expr: '😊',
      text: '수납 끝났어요! <b>처방전</b>은 3일 안에 약국에 내고, <b>진료비 세부내역서</b>는 실비보험 청구에 쓰세요.',
      tip: '처방전 + 세부내역서 챙기기 완료!', opts: [{ t: '🧾 처방전·세부내역서 챙겨 나가기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🌸 알레르기 꼼꼼 대장' : n === 1 ? '🌸 고쳐서 해낸 피부과 달인' : '🌸 끝까지 해낸 피부과 도전자';
    const sum = [
      '예약 확인 문자를 보고 접수하며 모바일 건강보험증 QR로 본인 확인했어요',
      '⚡ 돌발: 약 알레르기 문진표를 정확히 작성했어요 (페니실린 → 발진)',
      '진료실에서 두드러기·눈 충혈 증상과 알레르기를 설명했어요',
      '수납 후 처방전과 진료비 세부내역서를 챙겼어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '피부·안과 진료 완료!', sum: sum });
  },
};

window.L05_SIM_CTRL.F04 = F04;
