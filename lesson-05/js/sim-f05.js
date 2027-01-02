/* ============================================================
   실전 5 (F05) · [검진·예방접종] 건강검진·예방접종 혼자 받기
   a 입구 → b 접수(안내문·예약 문자) → c 대기실(돌발: 공복 확인) → [검진 순서 보드]
     → d 검사실(혈압·채혈) → e 결과·예방접종실 → 마무리
   ============================================================ */
'use strict';

const F05 = {
  id: 'F05', badge: '⭐ 실전 적용 5', isGeneralization: true, short: '건강검진·예방접종(2층)',
  title: '푸른빛검진센터 2층, 건강검진·예방접종 혼자 받기',
  loc: '푸른빛검진센터 · 2층', time: '오전 9:20',
  world: 'img/f05-a.jpg',
  cuts: { a: 'img/f05-a.jpg', b: 'img/f05-b.jpg', c: 'img/f05-c.jpg', d: 'img/f05-d.jpg', e: 'img/f05-e.jpg' },
  cutBoard: 'c', cutWin: 'e',
  cutNames: {
    a: '① 입구 · 검진센터 도착', b: '② 접수 · 예약 확인', c: '③ 대기실 · 공복 확인 돌발',
    d: '④ 검사실 · 혈압·채혈', e: '⑤ 결과·예방접종실 · 마무리',
  },
  entryText: '오늘은 푸른빛검진센터에서 건강검진과 독감 예방접종을 받는 날이에요. 오전 9시 20분 예약이니, 혼자 와서 차근차근 해내야 해요.',
  exploreText: '접수대 앞이에요. 벽의 검진 안내문과 내 휴대폰의 예약 확인 문자를 눌러 크게 확인해요.',
  boardText: '오늘 검진 순서를 1번부터 차례대로 맞춰 봐요.',
  intro: {
    situation: '오늘 오전 9시 20분에 푸른빛검진센터 2층에서 건강검진과 독감 예방접종을 받아요. 검진 전에는 공복(금식)을 지켜야 하고, 신분증·문진표·예약 확인 문자가 필요해요. 혼자 왔어요.',
    missions: [
      '검진 안내문과 예약 확인 문자 확인하기',
      '접수하며 예약 확인·문진표 챙기기',
      '⚡ 돌발! 공복 확인 → 검진 순서 맞추기',
      '검사실에서 혈압·채혈 받기',
      '예방접종 후 15분 관찰 → 결과 안내 받고 마무리',
    ],
  },
  items: {
    'f05-check': { icon: '📋', name: '건강검진·예방접종 안내문', cap: '검진 안내' },
    'f05-sms': { icon: '📱', name: '예약 확인 문자', cap: '예약 문자' },
    'f05-form': { icon: '📝', name: '검진 문진표', cap: '문진표' },
  },
  actors: [
    { id: 'desk', name: '접수 직원', pic: 'desk' },
    { id: 'nurse', name: '간호사', pic: 'nurse' },
    { id: 'doctor', name: '검진 담당 정민호', pic: 'doctor' },
  ],
  ambient: {
    desk: '접수 직원: “예약 확인하고 문진표를 주세요.”',
    nurse: '간호사: “어젯밤 9시 이후에 드신 게 있나요?”',
    doctor: '검진 담당 정민호: “검진 결과와 예방접종을 알려 드릴게요.”',
  },

  turns: {
    t1: {
      whoId: 'desk', who: '접수 직원', expr: '🙂',
      text: '“어서 오세요. 건강검진 예약하셨나요? <b>예약 확인</b>과 <b>문진표</b>를 준비해 주세요.”',
      tip: '예약 시간과 예약 문자, 문진표를 챙겼다고 말해요.',
      opts: [
        G('네, 오전 9시 20분 예약이에요. 예약 확인 문자도 있고 문진표도 챙겼어요.', '확인됐어요! 오늘 검진과 예방접종 예약이 맞네요. 대기실에서 기다려 주세요.', 't2', '😊'),
        B('예약 문자를 안 가져왔어요.',
          { expr: '🤔', text: '예약 확인이 필요해요. 휴대폰에 문자가 있을 수도 있어요.' },
          ['아, 휴대폰에 문자가 있어요. 예약 확인 문자와 문진표를 드릴게요.', '확인됐어요! 대기실에서 기다려 주세요.', '문자가 없어요.', '휴대폰에 예약 문자가 있는지 찾아봐요.', '그냥 검진할게요.', '예약 확인이 먼저예요.']),
        B('그냥 왔어요.',
          { expr: '😕', text: '예약 없이 오시면 검진을 받기 어려워요.' },
          ['잠깐만요, 예약 문자를 찾아볼게요. 오전 9시 20분 예약이에요.', '네, 확인됐어요. 대기실에서 기다려 주세요.', '예약을 안 했어요.', '예약 확인이 꼭 필요해요.', '다음에 올게요.', '오늘 검진은 예약이 있어야 받을 수 있어요.']),
      ],
    },
    t2: {
      whoId: 'nurse', who: '간호사', expr: '😮',
      text: '“⚡ 잠깐요! 검진 전에 하나 확인할게요. 어젯밤 <b>9시 이후</b>에 드신 게 있나요? 아침에 <b>커피</b>는요?”',
      tip: '⚡ 돌발! 공복(금식)을 지켰는지 정확히 말해요.',
      opts: [
        G('어젯밤 8시에 저녁을 먹고, 그 뒤로는 물만 조금 마셨어요. 커피는 안 마셨어요.', '완벽해요! 공복이 확인됐어요. 오늘 검진 순서를 보드에서 맞춰 볼까요?', '@board', '🙂'),
        B('아침에 커피 한 잔 마셨어요.',
          { expr: '😟', text: '커피를 마셨으면 일부 검사가 안 될 수 있어요.' },
          ['말해 줘서 다행이에요. 커피를 마셨어요. 어떻게 해야 할까요?', '좋아요. 담당 선생님께 알리고, 오늘 할 수 있는 검사부터 할게요.', '아무 일도 없을 거예요.', '커피도 공복에 마시면 안 돼요.', '모르겠어요.', '솔직하게 말해야 검사 결과를 믿을 수 있어요.']),
        B('그냥 검사부터 하면 돼요.',
          { expr: '😟', text: '공복 확인이 꼭 필요해요. 정확한 검사를 위해서예요.' },
          ['아, 네. 어젯밤 8시에 먹고 그 뒤로 물만 마셨어요.', '완벽해요! 공복이 확인됐어요.', '그냥 검사할게요.', '공복을 지켰는지 꼭 확인해야 해요.', '배고파요.', '공복을 지켰는지 말해 주세요.']),
      ],
    },
    t3: {
      whoId: 'nurse', who: '간호사', expr: '🙂',
      text: '“혈압부터 잴게요. 팔을 올려 주세요. … 조금 높게 나왔네요. 5분 앉아 쉬었다가 다시 재요. 그다음 <b>혈액 검사</b>로 피를 조금 뽑을게요. 주먹 쥐었다가 풀어 주세요.”',
      tip: '채혈할 때 긴장하지 말고 안내를 따라요.',
      opts: [
        G('네, 주먹 쥐었다가 풀게요. 바늘이 조금 무섭지만 참아 볼게요.', '잘했어요! 채혈 끝났어요. 이제 예방접종실로 가요.', 't4', '😊'),
        B('바늘이 무서워서 못 하겠어요.',
          { expr: '🤔', text: '무서우면 눈을 감고 숨을 천천히 쉬어요. 금방 끝나요.' },
          ['눈을 감고 숨을 천천히 쉬어 볼게요. 해 주세요.', '네, 잘했어요! 채혈 끝났어요.', '안 할래요.', '잠깐이면 돼요. 호흡을 천천히 해요.', '그럼 검진을 그만둘게요.', '할 수 있는 방법을 찾아봐요.']),
        B('빨리 뽑아 주세요. 팔을 움직일게요.',
          { expr: '😟', text: '팔을 움직이면 멍이 들거나 다시 뽑아야 해요.' },
          ['죄송해요. 팔을 가만히 있을게요.', '좋아요. 이제 끝났어요. 예방접종실로 가요.', '빨리요.', '팔을 움직이면 안 돼요.', '그냥 뽑아요.', '안내를 따라 주세요.']),
      ],
    },
    t4: {
      whoId: 'doctor', who: '검진 담당 정민호', expr: '🙂',
      text: '“검진 결과는 모두 정상이에요. 이제 독감 <b>예방접종</b>을 할게요. 맞고 나면 <b>15분은 관찰실</b>에서 기다려야 해요.”',
      tip: '접종 후 주의사항을 확인해요.',
      opts: [
        G('네, 맞고 나서 15분은 기다릴게요. 오늘은 격한 운동은 피할게요.', '좋아요. 주사 맞은 팔은 잠깐 무거울 수 있어요. 결과는 문자로도 알려 드릴게요.', '@end', '🤝'),
        B('맞고 바로 집에 갈게요.',
          { expr: '😟', text: '접종 후에는 15분 관찰이 꼭 필요해요.' },
          ['아, 15분 기다릴게요.', '좋아요. 관찰실에서 기다려 주세요.', '바로 갈게요.', '부작용이 있는지 보려면 기다려야 해요.', '그럼 안 맞을게요.', '안전을 위해 관찰이 필요해요.']),
        B('오늘은 농구를 오래 할게요.',
          { expr: '🤔', text: '오늘은 격한 운동을 피하는 게 좋아요.' },
          ['아, 오늘은 쉬고 내일 운동할게요.', '좋아요. 주사 부위를 잘 살펴보세요.', '괜찮아요.', '접종한 날은 몸을 쉬게 해요.', '그럼 운동을 더 세게 할게요.', '주사 부위가 붓거나 아플 수 있어요.']),
      ],
    },
  },

  board: {
    type: 'order', icon: '🔢', title: '오늘 검진 순서 맞추기',
    hint: '1번부터 차례대로 눌러요',
    art: 'p-check', tip: '접수에서 시작해 결과 안내까지 순서대로 놓아요',
    doneMsg: '검진 순서를 바르게 놓았어요! 이제 검사실로 가요.',
    items: [
      { t: '접수하고 문진표·신분증 확인' },
      { t: '혈압·키·몸무게 재기' },
      { t: '채혈·소변 검사하기' },
      { t: '독감 예방접종 맞고 15분 관찰' },
      { t: '검진 결과 설명 듣기' },
    ],
  },

  init(s) {
    s.mood = 70; s.agree = 40; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = []; s.repairedOnce = false;
    s.exprs = { '접수 직원': '🙂', '간호사': '🙂', '검진 담당 정민호': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f05-check', 'f05-sms'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 검진센터 입구에 도착해 둘러보기', done: s.turnMode !== 'entry' },
      { t: '② 단서(검진 안내문·예약 문자) 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 접수하며 예약 확인·문진표 챙기기', done: ['t2', 't3', 't4'].indexOf(s.turnId) >= 0 || s.boardDone },
      { t: '④ ⚡ 돌발! 공복 확인 → 검진 순서 맞추기', done: !!s.boardDone },
      { t: '⑤ 검사실에서 혈압·채혈 받기', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑥ 예방접종 후 15분 관찰·결과 안내 받기', done: s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f05-check', x: 70, y: 56, label: '건강검진 안내문', icon: '📋', done: has('f05-check'), urgent: !has('f05-check') },
      { id: 'f05-sms', x: 50, y: 88, label: '내 휴대폰 · 예약 확인 문자', icon: '📱', done: has('f05-sms'), urgent: !has('f05-sms') },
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
      return { title: '🔢 오늘 검진 순서', body: BOARD.html(), note: '1번부터 차례대로 눌러요' };
    }
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '🔢 검진 순서 보드', body: `<div class="dock-wait"><div class="dw-ic">🔢</div><b>오늘 검진 순서</b><p>공복 확인이 끝나면<br>여기서 검진 순서를 맞춰요.</p></div>`, note: '' };
    }
    return { title: '🔢 오늘 검진 순서', body: BOARD.html(), note: '1번부터 차례대로 눌러요' };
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
      SIM.flash('⚡ 돌발! 검진 전 공복 확인 — 어젯밤 9시 이후 드신 게 없나요?', 'bad');
      SIM.refresh();
    }
    if (next === 't4') { SIM.setCut('e'); Snd.click(); }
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
    SIM.setExpr('검진 담당 정민호', '🤝');
    s.tint = 'happy';
    toItem(s, 'f05-form');
    s.talk = { pic: 'doctor', whoId: 'doctor', who: '검진 담당 정민호', expr: '🤝',
      text: '오늘 검진과 예방접종을 혼자서 모두 해냈어요! 검진 결과는 문자로 안내되고, 다음 검진은 내년 오늘 예약하면 돼요.',
      tip: '접수 → 검사 → 접종 → 관찰 → 결과 안내까지 완료!', opts: [{ t: '🎉 오늘 검진 마무리하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🩺 혼자 검진 완벽 달인' : n === 1 ? '🩺 고쳐서 해낸 검진 달인' : '🩺 끝까지 해낸 검진 도전자';
    const sum = [
      '검진 안내문으로 공복·준비물(신분증·문진표·예약 문자)을 확인했어요',
      '접수하며 예약 확인과 문진표를 챙겼어요',
      '⚡ 돌발: 공복 확인 → 검진 순서(접수→혈압→채혈→접종·관찰→결과)를 맞췄어요',
      '검사실에서 혈압(120/80)·채혈을 받았어요',
      '예방접종 후 15분 관찰하고 결과 안내를 받았어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '건강검진·예방접종 완료!', sum: sum });
  },
};

function toItem(s, id) { if (s && s.bag && !s.bag.some(b => b.id === id)) s.bag.push({ id: id, icon: '📝', name: '검진 문진표' }); }

window.L05_SIM_CTRL.F05 = F05;
