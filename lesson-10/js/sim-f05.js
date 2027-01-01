/* ============================================================
   실전 5 (F05) · [실습실] 공동 작업 역할 나누기
   · “접는 건 싫어요” 역할 고집 + 마감 10분 앞당김 돌발
   컷: a 입장 → b 단서(작업 분담표) → c 대화(역할 고집) → d 돌발(마감 2:50)
       → e 오선택(어색한 침묵) → f 합의 보드(역할 순서표) → g 마무리(상자 20개 완성)
   ============================================================ */
'use strict';

const F05 = {
  id: 'F05', badge: '⭐ 실전 적용 5', isGeneralization: true, short: '2번 작업대 역할 나누기',
  title: '직업실습실 2번 작업대, 공동 작업 역할 나누기',
  loc: '직업실습실 · 2번 작업대', time: '오후 1:40',
  world: 'img/w-f05.jpg',
  cuts: { a: 'img/w-f05.jpg', b: 'img/f05-b.jpg', c: 'img/f05-c.jpg', d: 'img/f05-d.jpg', e: 'img/f05-e.jpg', f: 'img/f05-f.jpg', g: 'img/f05-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 실습실', b: '② 단서 확인 · 작업 분담표', c: '③ 대화 · 역할 고집', d: '④ 돌발 · 마감 2:50',
    e: '⑤ 오선택 · 어색한 침묵', f: '⑥ 합의 보드 · 역할 순서표', g: '⑦ 마무리 · 상자 20개 완성',
  },
  entryText: '실습실에서 모둠 작업을 해요. 오후 3시까지 상자 20개를 만들어야 하고, 지금은 6개를 만들었어요. 분담표에는 내가 자르기·접기, 예린이가 포장, 지우가 자르기만 맡았어요.',
  exploreText: '작업대 위의 모둠 작업 분담표를 눌러 크게 확인해요. 누가 무슨 일을 맡았는지 먼저 살펴봐요.',
  boardText: '서로 바꿔 가며 함께 하고, 마지막에 상자를 세어 차량에 싣는 순서로 카드를 놓아요.',
  intro: {
    situation: '직업실습실 2번 작업대에서 상자 20개를 3시까지 만들어야 해요. 지금은 6개를 만들었어요. 예린이는 “접는 건 싫어, 포장만 할래”라고 하고, 지우는 자르기만 맡아 있어서 일이 한곳에 몰렸어요. 마감도 빠듯해요.',
    missions: [
      '모둠 작업 분담표를 눌러 실물로 크게 확인하기',
      '예린·지우·도윤·민준 선생님과 역할 이유 이야기 나누기',
      '⚡ 돌발! 차량이 10분 빨리 와서 마감이 3:00 → 2:50으로 앞당겨졌어요',
      '합의 보드로 역할을 번갈아 하는 순서표 완성하기',
      '상자 20개를 다 만들고 웃는 모습 확인하기',
    ],
  },
  items: {
    'f05-task': { icon: '📋', name: '모둠 작업 분담표' },
    'f05-check': { icon: '⏰', name: '마감 시간 변경 메모' },
  },
  surpriseItem: 'f05-check',
  surpriseFlash: '차량이 10분 일찍 온대요! 마감이 3:00에서 2:50으로 앞당겨졌어요.',
  actors: [
    { id: 'girl', name: '예린', pic: 'girl' },
    { id: 'wheel', name: '지우', pic: 'wheel' },
    { id: 'boy', name: '도윤', pic: 'boy' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    girl: '예린: “나는 포장만 할래. 접는 건 손이 아파.”',
    wheel: '지우: “나는 자르기만 하고 있어. 접기도 도와줄까?”',
    boy: '도윤: “상자가 6개밖에 없어… 시간이 빠듯한데.”',
    mteacher: '민준 선생님: “분담표에서 일이 몰린 곳을 찾아봐요.”',
    fteacher: '하은 선생님: “차량이 10분 일찍 온대요!”',
  },

  turns: {
    t1: {
      whoId: 'girl', who: '예린', expr: '😤',
      text: '“나는 포장만 할래. 접는 건 손도 아프고 나랑 안 맞아.”',
      tip: '예린이는 접기가 싫대요. 어떻게 말할까요?',
      opts: [
        G('그럼 접기는 내가 더 하고, 예린이는 포장을 맡아 줘. 대신 중간에 한 번 바꿔 보자.', '…좋아. 한 번씩 바꿔서 하면 할 만할 것 같아.', 't2'),
        B('접는 것쯤이야, 네가 그냥 하면 되잖아.',
          { whoId: 'girl', expr: '😤', text: '싫다고 했잖아! 왜 내 말은 안 들어?' },
          ['미안, 네 말을 무시했어. 중간에 한 번씩 바꿔 하자.', '좋아, 그렇게 바꿔 하자.', '그냥 해.', '예린이가 계속 화가 나요.', '그럼 너는 아무것도 하지 마.', '함께 하는 작업이 아니에요.']),
        B('그럼 다 내가 할게. 너는 아무것도 하지 마.',
          { whoId: 'girl', expr: '😞', text: '그렇게 하면 너만 힘들잖아…' },
          ['같이 하자. 중간에 역할을 바꿔서 해.', '그래, 같이 나눠 하자.', '나 혼자 다 할게.', '혼자서는 시간 안에 못 해요.', '그럼 작업을 그만두자.', '할 수 있는 방법을 찾아봐요.']),
      ],
    },
    t2: {
      whoId: 'wheel', who: '지우', expr: '🙂',
      text: '“나는 자르기만 하고 있어. 내가 접는 것도 도와주면 빠를 것 같은데, 내가 도와도 돼?”',
      tip: '지우가 일을 도와주겠대요.',
      opts: [
        G('그래! 지우는 자르기와 접기를 반반씩 맡아 줘. 그게 훨씬 빠르겠다.', '좋아! 그럼 나는 자르기, 접기는 같이 나눠서 할게.', 't3'),
        B('아니, 분담표대로 자르기만 해.',
          { whoId: 'wheel', expr: '😟', text: '도와주고 싶었는데…' },
          ['미안, 도와줘! 접기도 같이 나눠 하자.', '좋아, 같이 하자.', '자르기만 해.', '지우가 도와주고 싶었는데 아쉬워해요.', '내가 다 할게.', '시간 안에 못 끝내요.']),
        B('그럼 지우가 다 접어 줘.',
          { whoId: 'wheel', expr: '😟', text: '자르기도 해야 해서 시간이 없어…' },
          ['미안, 자르기와 접기를 반반씩 나누자.', '그래, 반반씩 하자.', '다 접어 줘.', '지우가 혼자 다 하면 힘들어요.', '그럼 다 내가 할게.', '함께 나눠야 빨라요.']),
      ],
    },
    t3: {
      whoId: 'boy', who: '도윤', expr: '😟',
      text: '“지금 상자가 6개야. 20개를 3시까지 하려면 빠듯한데… 방법이 있을까?”',
      tip: '도윤이가 시간을 걱정해요. 어떻게 하면 빨라질까요?',
      opts: [
        G('자르기·접기·포장을 세 명이 번갈아 하면 한 곳에서 막히지 않아. 순서를 바꿔 보자.', '맞다! 한 사람이 막히지 않게 번갈아 하면 빨라지겠다.', 't4'),
        B('일단 해 보고 안 되면 그때 생각하자.',
          { whoId: 'boy', expr: '😟', text: '시간이 없는데…' },
          ['지금 순서를 바꿔 보자. 역할을 번갈아 하면 빨라져.', '그래, 지금 바꿔 보자.', '일단 해 보자.', '나중에 고치면 늦어요.', '그럼 오늘은 여기까지 하자.', '할 수 있는 방법을 찾아요.']),
        B('빨리 하려면 내가 혼자 다 하는 게 낫지.',
          { whoId: 'girl', expr: '😞', text: '그럼 우리는 뭐 해?' },
          ['같이 나눠서 하자. 셋이 번갈아 하면 빨라.', '그래, 같이 하자.', '나 혼자 할게.', '혼자서는 시간 안에 못 해요.', '그럼 구경만 해.', '함께 하는 작업이 아니에요.']),
      ],
    },
    t4: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🙂',
      text: '“분담표를 보니 한 사람에게 일이 몰린 곳이 있네요. 누가 어디서 막히는지 찾아봐요.”',
      tip: '민준 선생님이 분담표를 다시 보라고 해요.',
      opts: [
        G('네! 분담표에서 역할을 번갈아 하도록 다시 짜 볼게요.', '좋아요. 그럼 마무리 확인까지 잘 부탁해요.', 't5'),
        B('네, 그냥 지금 하던 대로 계속할게요.',
          { whoId: 'mteacher', expr: '😟', text: '한 사람에게 일이 몰려 있어요. 분담표를 다시 볼까요?' },
          ['잠깐, 분담표를 다시 볼게요. 역할을 바꿔 보겠습니다.', '좋아요, 같이 봐요.', '그냥 하던 대로 해요.', '일이 한곳에 몰려 있어요.', '아무렇게나 해요.', '어디서 막히는지 먼저 봐요.']),
        B('한 사람이 다 하는 게 제일 빨라요.',
          { whoId: 'mteacher', expr: '😟', text: '혼자서는 시간 안에 못 해요. 함께 나누는 게 더 빨라요.' },
          ['같이 나눠서 하는 게 더 빠를 것 같아요. 다시 짜 볼게요.', '좋아요, 그렇게 해 봐요.', '혼자 다 해야 빨라요.', '혼자서는 시간 안에 못 해요.', '그럼 그렇게 해 보죠.', '함께 하는 방법을 찾아봐요.']),
      ],
    },
    t5: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“얘들아, 잠깐! 차량이 <b>10분 일찍</b> 온대요. 마감이 <b>3시에서 2시 50분</b>으로 앞당겨졌어요!”',
      tip: '⚡ 돌발! 마감이 10분 앞당겨졌어요. 남은 역할을 어떻게 나눌까요?',
      opts: [
        G('그럼 남은 접기와 포장을 둘이 함께 나눠서 빨리 끝내자. 순서표를 다시 짜자!', '좋아! 마감 2시 50분에 맞춰 순서표를 만들어 보자.', '@board'),
        B('10분이면 별로 차이 없어. 원래대로 하자.',
          { whoId: 'fteacher', expr: '😟', text: '차량을 못 타면 오늘 못 보내요.' },
          ['10분도 큰 차이야. 순서를 다시 짜자.', '좋아, 다시 짜자.', '원래대로 하자.', '차량을 못 타면 상자를 못 보내요.', '그럼 다음에 보내자.', '오늘 실습 목표를 못 해요.']),
        B('그럼 한 사람이 다 끝내자.',
          { whoId: 'girl', expr: '😞', text: '혼자서는 못 해…' },
          ['같이 나눠서 빨리 끝내자.', '그래, 같이 하자.', '혼자 다 하자.', '혼자서는 10분 안에 못 끝내요.', '그럼 포기하자.', '방법을 찾아봐요.']),
      ],
    },
  },

  board: {
    type: 'route', title: '역할 순서표 보드',
    q: '마감 2시 50분까지 상자 20개! 역할 카드를 시간 순서대로 놓아요.',
    slots: ['1차 · 2:30~2:40', '2차 · 2:40~2:50', '2:50 · 마무리'],
    cards: [
      { id: 'swap', ic: '🔄', t: '역할 바꾸기 · 예린도 접기, 지우는 자르기' },
      { id: 'pack', ic: '📦', t: '둘이 함께 포장 · 테이프' },
      { id: 'check', ic: '✅', t: '상자 20개 세기 · 차량에 싣기' },
      { id: 'solo-cut', ic: '✂️', t: '한 사람만 계속 자르기' },
      { id: 'solo-fold', ic: '🪑', t: '한 사람만 계속 접기' },
    ],
    answer: ['swap', 'pack', 'check'],
    hint: '한 사람에게 일이 몰리지 않게, 역할을 바꾸고 둘이 함께 해요.',
    go: '순서표 완성!', doneMsg: '역할을 바꿔 함께 하고, 2시 50분에 상자 20개를 다 만들었어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '예린': '😤', '지우': '🙂', '도윤': '😟', '민준 선생님': '🙂', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f05-task'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 실습실 입장하기', done: s.turnMode !== 'entry' },
      { t: '② 모둠 작업 분담표 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 예린·지우·도윤과 역할 이유 나누기', done: s.surpriseDone || ['t4', 't5'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 마감 2:50 확인', done: s.surpriseDone },
      { t: '⑤ 역할 순서표 보드 완성', done: !!s.boardDone },
      { t: '⑥ 상자 20개 완성 확인', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f05-task', x: 37, y: 84, label: '모둠 작업 분담표', icon: '📋', done: has('f05-task'), urgent: !has('f05-task') },
    ];
    if (s.cut === 'd' && s.surpriseDone) return [
      { id: 'f05-check', x: 84, y: 40, label: '마감 시간 변경 메모', icon: '⏰', done: has('f05-check'), urgent: !has('f05-check') },
    ];
    return [];
  },
  faces(s) {
    const t = s.talk;
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(t && t.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '🤝 합의 보드', body: `<div class="dock-wait"><div class="dw-ic">🔄</div><b>역할 순서표 보드</b><p>친구들과 이야기를 마치면<br>여기서 역할 카드를 순서대로 놓아요.</p></div>`, note: '' };
    }
    return { title: '🔄 역할 순서표 보드', body: BOARD.html(), note: '카드를 눌러 차례대로 놓거나, 슬롯으로 끌어다 놓아요' };
  },
  onFace(id) {
    const s = SIM.s, a = this.actors.find(x => x.id === id);
    if (s.turnMode === 'explore') { Snd.tap(); SIM.flash(this.ambient[id] || (a.name + '이(가) 이야기를 기다려요.'), ''); return; }
    if (s.talk && s.talk.whoId === id) { Snd.tap(); return; }
    Snd.tap();
    SIM.flash(this.ambient[id] || (a.name + '이(가) 이야기를 기다려요.'), '');
  },
  onPick(i) {
    const s = SIM.s;
    if (s.phase === 'final' && s.turnMode === 'done') { this.finish(); return true; }
    return false;
  },
  onBeforeTurn(next) {
    const s = SIM.s;
    if (next === 't5' && !s.surpriseDone) {
      s.surpriseDone = true;
      SIM.setCut('d');
      Snd.alarm();
      SIM.flash('⚡ 돌발! ' + this.surpriseFlash, 'bad');
      SIM.giveItem(this.surpriseItem);
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true; s.phase = 'final';
    SIM.setCut(this.cutWin);
    SIM.setExpr('민준 선생님', '😊'); SIM.setExpr('예린', '😄'); SIM.setExpr('지우', '😄'); SIM.setExpr('도윤', '😊'); SIM.setExpr('하은 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'mteacher', whoId: 'mteacher', who: '민준 선생님', expr: '😊',
      text: '2시 50분! 상자 20개를 다 싣고 차량에 넘겼어요. 서로 역할을 바꿔 가며 하니 훨씬 빨랐어요. 다섯 명 모두 수고했어요!',
      tip: '역할 바꾸기 + 둘이 함께 포장 + 함께 세어 싣기 = 상자 20개 완성!', opts: [{ t: '🎉 상자 20개 완성 결과 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '📦 함께 나눈 작업 달인' : n === 1 ? '📦 고쳐서 나눈 작업 조율 달인' : '📦 끝까지 해낸 작업 도전자';
    const sum = [
      '“접는 건 싫어요”라는 말을 듣고 역할을 바꿔 하기로 했어요',
      '⚡ 돌발: 차량이 10분 일찍 → 마감 3:00 → 2:50',
      '순서: 역할 바꾸기 → 둘이 함께 포장 → 상자 세어 차량에 싣기',
      '한 사람에게 일이 몰리지 않게 나누니 2시 50분에 상자 20개 완성!',
      n === 0 ? '실수 없이 한 번에 합의했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '상자 20개 완성!', sum: sum });
  },
};

window.L10_SIM_CTRL.F05 = F05;
