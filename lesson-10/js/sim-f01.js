/* ============================================================
   실전 1 (F01) · [학교] 축제 안내대 3:1 의견 충돌 해결하기
   컷: a 입장 → b 단서(운영표·그림 안내판) → c 대화(3:1 대립) → d 돌발(인쇄 5장)
       → e 오선택(얼어붙은 대화) → f 합의 보드(절충안) → g 모두가 웃는 안내대
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '축제 안내대 의견 충돌',
  title: '축제 안내대 3:1 의견 충돌 해결하기',
  loc: '학교 축제 복도 · 안내대', time: '오후 12:36',
  world: 'img/w-f01.jpg',
  cuts: { a: 'img/w-f01.jpg', b: 'img/f01-b.jpg', c: 'img/f01-c.jpg', d: 'img/f01-d.jpg', e: 'img/f01-e.jpg', f: 'img/f01-f.jpg', g: 'img/f01-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 축제 복도', b: '② 단서 확인 · 안내대', c: '③ 대화 · 3:1 의견 대립', d: '④ 돌발 · 인쇄 5장 제한',
    e: '⑤ 오선택 · 얼어붙은 대화', f: '⑥ 합의 보드 · 절충안', g: '⑦ 마무리 · 모두가 웃는 안내대',
  },
  entryText: '축제 복도에 있는 안내대예요. 점심시간 10분만 여는 안내대인데, 오늘은 4명이서 운영해요. 서연·도윤·지우는 “직접 말로 설명하자”고 하고, 나는 “그림 안내판”이 필요하다고 생각해요.',
  exploreText: '안내대 위의 단서를 눌러 크게 확인해요. 운영표와 그림 안내판 예시를 다 보면 친구들과 이야기를 시작할 수 있어요.',
  boardText: '그림과 설명, 질문 자리, 인쇄물을 모두 살리는 절충안 블록 4개를 골라 절충안 바구니에 담아요.',
  intro: {
    situation: '점심시간 축제 안내대를 운영해요. 친구 한 명이 빠져서 나까지 4명이에요. 서연·도윤·지우는 “직접 말로 설명하자”고 하고, 나는 “그림 안내판”이 필요하다고 생각해요. 안내대는 12:40~12:50, 딱 10분만 열어요.',
    missions: [
      '안내대 단서(운영표·그림 안내판 예시)를 눌러 실물로 크게 확인하기',
      '친구 셋과 내 의견의 이유를 차분히 주고받기 (3:1 의견 충돌)',
      '⚡ 돌발! 인쇄물 5장 제한 메모를 확인하고 방법 바꾸기',
      '절충안 보드로 그림·설명·질문 자리를 모두 살리는 안 만들기',
      '모두가 웃는 안내대 열기',
    ],
  },
  items: {
    'f01-plan': { icon: '📋', name: '축제 안내대 운영표' },
    'f01-guide': { icon: '🖼️', name: '그림 안내판 예시' },
    'f01-print': { icon: '📌', name: '인쇄 수량 제한 메모' },
  },
  surpriseItem: 'f01-print',
  surpriseFlash: '인쇄실에서 “오늘 안내물은 5장까지만”이라는 메모가 왔어요!',
  actors: [
    { id: 'girl', name: '서연', pic: 'girl' },
    { id: 'boy', name: '도윤', pic: 'boy' },
    { id: 'wheel', name: '지우', pic: 'wheel' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    girl: '서연: “설명만으로는 부족해. 이유를 말해 줘야 해.”',
    boy: '도윤: “짧은 시간에 누구나 볼 수 있어야 해.”',
    wheel: '지우: “질문하는 학생은 어디로 오지?”',
    mteacher: '민준 선생님: “남은 시간은 10분이에요.”',
    fteacher: '하은 선생님: “인쇄실 이야기가 있던데, 같이 들어 볼까요?”',
  },

  turns: {
    t1: {
      whoId: 'girl', who: '서연', expr: '😟',
      text: '“직접 설명해야 마음이 전해져. 그림만 걸어 두면 무슨 소린지 모르잖아.”',
      tip: '서연은 직접 설명을 원해요. 어떻게 말할까요?',
      opts: [
        G('그림 안내판도 옆에 두자. 지나가며 보는 친구한테 좋아.', '그건 좋아! 그런데 설명도 필요하잖아. 둘 다 할 수 있을까?', 't2'),
        B('우리 셋이 더 많으니까 직접 설명만 하자.',
          { whoId: 'girl', expr: '😤', text: '그래, 셋이 더 많으니까 우리 뜻대로 하자.' },
          ['잠깐, 내 이유도 들을 수 있을까? 지나가는 친구는 그림이 필요해.', '…그래, 네 이유부터 들어 볼게. 그림이 왜 필요해?', '됐어, 그냥 너희끼리 해.', '그렇게 말하면 친구들이 더 멀어져요. 내 이유를 차분히 말해요.', '내 말은 무시하고 셋이 정해.', '비난으로 들려요. “나”를 주어로 내 마음을 말해요.']),
        B('그림이 더 좋아. 직접 설명은 필요 없어.',
          { whoId: 'girl', expr: '😞', text: '…그럼 우리 셋은 빠질게.' },
          ['내가 말이 세게 나왔어. 그림과 설명을 둘 다 해 보자.', '좋아, 둘 다 할 방법을 찾아보자.', '그래도 그림이 더 좋아.', '한쪽만 고집하면 친구들은 빠진다고 느껴요.', '그럼 아무것도 하지 말자.', '포기하는 건 해결이 아니에요.']),
      ],
    },
    t2: {
      whoId: 'boy', who: '도윤', expr: '🤔',
      text: '“설명만 해서는 잠깐 들르는 학생은 못 들을걸? 시간도 10분뿐이야.”',
      tip: '도윤의 걱정을 함께 풀어 줘요.',
      opts: [
        G('그림은 계속 열어 두고, 정해진 때에 짧게 설명도 보여 주자.', '오, 그럼 바쁜 사람은 그림을 보고, 궁금한 사람은 설명을 들으면 되겠네!', 't3'),
        B('그림만 계속 걸어 두고 설명은 빼자.',
          { whoId: 'boy', expr: '😟', text: '…설명을 원한 우리는 어쩌고?' },
          ['미안, 설명도 함께 하자. 어떻게 나눌지 같이 보자.', '좋아, 같이 나눠 보자.', '설명은 필요 없어.', '한쪽만 고집하면 분위기가 얼어붙어요.', '시간이 없으니 그냥 그림만.', '그럼 친구들이 아쉬워해요.']),
        B('10분이면 설명만 해도 충분해.',
          { whoId: 'boy', expr: '😒', text: '그럼 잠깐 들르는 학생은 어쩌고?' },
          ['맞다, 잠깐 보는 사람도 생각해야지. 그림도 같이 두자.', '그래, 그림과 설명을 같이 두자.', '10분이면 충분해.', '도윤이가 냉랭해져요. 상대의 걱정을 인정해요.', '그럼 안내대를 열지 말자.', '포기하는 건 해결이 아니에요.']),
      ],
    },
    t3: {
      whoId: 'wheel', who: '지우', expr: '🙂',
      text: '“질문하는 학생이 어디로 와야 할지도 정해야 하지 않아?”',
      tip: '질문하는 학생을 위한 자리도 정해요.',
      opts: [
        G('그림 옆에 질문 자리 표지를 세우고, 내가 거기서 안내할게.', '좋아! 질문 표지가 있으면 헤매지 않겠다.', 't4', '🤝'),
        B('그건 나중에 생각하자.',
          { whoId: 'wheel', expr: '😞', text: '또 나중에… 그냥 하던 대로 하자.' },
          ['미안, 지금 정하자. 질문 자리 표지를 세울게.', '좋아, 그럼 질문 자리부터 정하자.', '나중에 하자.', '지우가 지쳐요. 지금 같이 정해요.', '표지는 필요 없어.', '질문하는 학생이 헤매게 돼요.']),
        B('표지는 필요 없어. 설명 들으면 알겠지.',
          { whoId: 'wheel', expr: '😒', text: '질문하는 학생은 어디로 가야 해?' },
          ['질문 표지도 세우자. 네 말이 맞아.', '좋아, 그렇게 하자.', '표지는 필요 없어.', '지우가 냉랭해져요. 상대의 의견을 살려요.', '그냥 서서 기다리게 하자.', '학생들이 헤매게 돼요.']),
      ],
    },
    t4: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🤔',
      text: '“안내대 준비는 잘 돼 가요? 남은 시간은 10분이에요. 그림과 설명을 어떻게 나눌지 정해 보세요.”',
      tip: '민준 선생님이 시간을 알려 줘요. 이제 마무리해요.',
      opts: [
        G('네! 그림은 계속 두고, 정해진 때에 짧게 설명하는 방법으로 맞춰 보고 있어요.', '좋아요. 그렇게 나누면 둘 다 살아나겠네요.', 't5'),
        B('아직 다 못 정했어요. 시간이 없으니까 그냥 설명만 할게요.',
          { whoId: 'mteacher', expr: '😟', text: '그림을 원한 이유도 있지 않았나요? 서두르지 말고 정리해요.' },
          ['잠깐, 그림도 같이 두자. 남은 시간에 정리할게.', '좋아요, 서두르지 말고 정리해요.', '설명만 하면 돼요.', '그림을 원한 이유가 사라져요.', '그럼 안내대를 쉬어요.', '쉬는 건 해결이 아니에요.']),
        B('시간이 없으니 안내대를 열지 않는 게 낫겠어요.',
          { whoId: 'mteacher', expr: '😟', text: '준비한 친구들이 아쉬워해요. 할 수 있는 방법을 찾아봐요.' },
          ['방법을 바꿔서라도 열어 보겠습니다. 같이 정리할게요.', '좋아요, 할 수 있는 방법을 찾아요.', '열지 않는 게 나아요.', '준비한 친구들이 아쉬워해요.', '그럼 다음에 해요.', '다음엔 이 친구들이 없어요.']),
      ],
    },
    t5: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 인쇄실에서 연락 왔어요. 오늘 안내물은 <b>5장까지만</b> 인쇄된대요. 나머지는 그림으로 채워야 해요.”',
      tip: '⚡ 돌발! 인쇄물이 5장뿐이에요. 남은 몫을 어떻게 채울까요?',
      opts: [
        G('그럼 남는 몫은 그림 안내판을 크게 그리고, 설명은 짧게 할게요.', '오, 그림과 짧은 설명이면 5장으로도 충분하겠는걸? 절충안을 보드로 만들어 볼까요?', '@board'),
        B('인쇄가 안 되면 어쩔 수 없죠.',
          { whoId: 'fteacher', expr: '😟', text: '안내물이 없으면 학생들이 못 봐요.' },
          ['그림 안내판으로 채우고, 설명은 짧게 할게요.', '좋아요, 그렇게 해 봐요.', '어쩔 수 없죠.', '하은 선생님이 걱정해요. 방법을 찾아요.', '그냥 5장만 나눠 주죠.', '5장으로는 모자라요. 그림으로 채워요.']),
        B('제가 집에서 다 인쇄해 올게요.',
          { whoId: 'fteacher', expr: '😟', text: '그건 오늘 수업 목표가 아니에요.' },
          ['지금 있는 재료로 방법을 찾아볼게요.', '좋아요, 그렇게 해 봐요.', '제가 다 인쇄해 올게요.', '지금 있는 것으로 해결해요.', '그럼 안내대를 쉬죠.', '쉬는 건 해결이 아니에요.']),
      ],
    },
  },

  board: {
    type: 'balance', title: '양쪽 입장 절충안 보드',
    left: { who: '직접 설명파 · 서연·도윤·지우', av: '🗣️', want: '이유와 순서를 직접 설명해 줘야 해요' },
    right: { who: '그림 안내파 · 나', av: '🖼️', want: '지나가며 금방 보는 그림 안내판도 필요해요' },
    hint: '그림·설명·질문 자리·인쇄물을 모두 살리는 블록 4개를 골라 절충안 바구니에 담아요.',
    blocks: [
      { t: '그림 안내판을 안내대 옆에 계속 둔다', ok: true },
      { t: '정해진 때에 짧게 직접 설명도 보여 준다', ok: true },
      { t: '질문 자리 표지를 세워 궁금한 학생을 안내한다', ok: true },
      { t: '인쇄물은 5장만 쓰고, 나머지는 그림 안내판으로 채운다', ok: true },
      { t: '그림은 치우고 직접 설명만 한다', ok: false, why: '그림 안내판이 사라져서 지나가는 학생이 못 봐요.' },
      { t: '인쇄가 안 되니 안내대를 열지 않는다', ok: false, why: '아무도 안내를 받지 못해요.' },
    ],
    go: '이 안으로 정하기', doneMsg: '그림·설명·질문 자리·인쇄물을 모두 살린 절충안을 만들었어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '서연': '😟', '도윤': '🤔', '지우': '🙂', '민준 선생님': '🙂', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f01-plan', 'f01-guide'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 입장하기', done: s.turnMode !== 'entry' },
      { t: '② 단서(운영표·그림 안내판) 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 친구 셋과 이유 주고받기 (3:1)', done: s.surpriseDone || ['t4', 't5'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 인쇄 5장 제한 확인', done: s.surpriseDone },
      { t: '⑤ 기분 상하지 않게 말하기', done: s.mistakes.length === 0 || !!s.repairedOnce },
      { t: '⑥ 절충안 보드 완성', done: !!s.boardDone },
      { t: '⑦ 모두가 웃는 안내대 열기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f01-plan', x: 25, y: 58, label: '축제 안내대 운영표', icon: '📋', done: has('f01-plan'), urgent: !has('f01-plan') },
      { id: 'f01-guide', x: 65, y: 46, label: '그림 안내판 예시', icon: '🖼️', done: has('f01-guide'), urgent: !has('f01-guide') },
    ];
    if (s.cut === 'd' && s.surpriseDone) return [
      { id: 'f01-print', x: 45, y: 31, label: '인쇄 수량 제한 메모', icon: '📌', done: has('f01-print'), urgent: !has('f01-print') },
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
      return { title: '🤝 합의 보드', body: `<div class="dock-wait"><div class="dw-ic">⚖️</div><b>양쪽 입장 절충안 보드</b><p>친구들과 이야기를 마치면<br>여기서 절충안 블록을 골라 담아요.</p></div>`, note: '' };
    }
    return { title: '⚖️ 양쪽 입장 절충안 보드', body: BOARD.html(), note: '블록을 끌어다 놓거나 눌러서 바구니에 담아요' };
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
    SIM.setExpr('하은 선생님', '🤝'); SIM.setExpr('서연', '😊'); SIM.setExpr('도윤', '😊'); SIM.setExpr('지우', '😊'); SIM.setExpr('민준 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '🤝',
      text: '짧게 지나가는 학생은 그림을 보고, 궁금한 학생은 질문 자리에서 설명을 들었어요. 5장 인쇄물도 알뜰히 썼네요! 모두가 웃는 안내대가 됐어요.',
      tip: '그림 + 짧은 설명 + 질문 자리 = 모두가 만족!', opts: [{ t: '🎉 모두가 웃는 안내대 결과 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🤝 모두가 웃는 타협왕' : n === 1 ? '🤝 고쳐서 합의한 조율 달인' : '🤝 끝까지 해낸 합의 도전자';
    const sum = [
      '3:1 의견 충돌에서 양쪽 이유를 모두 들었어요',
      '⚡ 돌발: 인쇄물 5장 제한 → 그림 안내판으로 채우는 절충안',
      '절충안: 그림 안내판 + 짧은 직접 설명 + 질문 자리 표지',
      '지나가는 학생은 그림을 보고, 궁금한 학생은 질문 자리에서 설명을 들었어요',
      n === 0 ? '실수 없이 한 번에 합의했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '축제 안내대 완성!', sum: sum });
  },
};

window.L10_SIM_CTRL.F01 = F01;
