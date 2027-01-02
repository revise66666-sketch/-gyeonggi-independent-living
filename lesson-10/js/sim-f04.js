/* ============================================================
   실전 4 (F04) · [동아리실] 동아리 점심·간식 배달 메뉴 정하기
   · 매운맛 못 먹는 지우 배려 + 최소 주문 금액 15,000원
   컷: a 입장 → b 단서(배달 메뉴판·지난 영수증) → c 대화(메뉴 의견 대립) → d 돌발(2인 세트 품절)
       → e 오선택(어색한 점심) → f 합의 보드(주문 조합) → g 마무리(다섯이 함께 배달 음식)
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '동아리실 배달 메뉴',
  title: '동아리실 점심·간식 배달 메뉴 정하기',
  loc: '동아리실 · 점심시간', time: '오후 12:35',
  world: 'img/gen/l10-f04.jpg',
  cuts: { a: 'img/w-f04.jpg', b: 'img/f04-b.jpg', c: 'img/f04-c.jpg', d: 'img/f04-d.jpg', e: 'img/f04-e.jpg', f: 'img/f04-f.jpg', g: 'img/f04-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 동아리실 점심시간', b: '② 단서 확인 · 배달 메뉴판', c: '③ 대화 · 메뉴 의견 대립', d: '④ 돌발 · 2인 세트 품절',
    e: '⑤ 오선택 · 어색한 점심', f: '⑥ 합의 보드 · 주문 조합', g: '⑦ 마무리 · 다섯이 함께 점심',
  },
  entryText: '점심시간 동아리 활동이 끝나고, 다섯 명이 동아리실 책상에 둘러앉아 배달 음식을 시키려고 해요. 가은이는 매운 떡볶이, 지우는 매운 것을 못 먹어요.',
  exploreText: '책상 위 배달 메뉴판과 지난번 주문 영수증을 눌러 크게 확인해요. 가격과 매운맛 표시, 최소 주문 금액을 먼저 살펴봐요.',
  boardText: '매운맛 1인분과 안 매운 메뉴를 합쳐 최소 주문 금액 15,000원을 넘기도록, 주문 블록 4개를 골라 담아요.',
  intro: {
    situation: '점심시간, 동아리실에서 다섯 명(가은·도윤·지우·나·하은 선생님)이 배달 음식을 시키려고 해요. 가은이는 매운 떡볶이 2인 세트를 먹고 싶고, 지우는 매운 것을 먹으면 속이 아파서 안 매운 김밥·우동이 필요해요. 최소 주문 금액은 15,000원이에요.',
    missions: [
      '배달 메뉴판·지난 주문 영수증을 눌러 실물로 크게 확인하기',
      '가은·지우·도윤·민준 선생님과 메뉴 이유 주고받기',
      '⚡ 돌발! 매운 떡볶이 2인 세트가 품절됐어요',
      '합의 보드로 매운맛 + 안 매운 메뉴 조합을 만들어 최소 주문 15,000원 넘기기',
      '다섯 명이 함께 웃으며 점심 먹는 모습 확인하기',
    ],
  },
  items: {
    'f04-menu': { icon: '📋', name: '배달 메뉴판' },
    'f04-receipt': { icon: '🧾', name: '지난 주문 영수증' },
    'f04-soldout': { icon: '⛔', name: '품절 알림' },
  },
  surpriseItem: 'f04-soldout',
  surpriseFlash: '배달 앱에 품절 알림이 떴어요 — 매운 떡볶이 2인 세트가 품절이래요!',
  actors: [
    { id: 'girl', name: '가은', pic: 'gen10' },
    { id: 'wheel', name: '지우', pic: 'wheel' },
    { id: 'boy', name: '도윤', pic: 'boy' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    girl: '가은: “나는 매운 떡볶이 2인 세트 먹고 싶어!”',
    wheel: '지우: “나는 매운 거 못 먹어… 김밥이나 우동 있으면 좋겠어.”',
    boy: '도윤: “최소 주문 금액이 15,000원이래.”',
    mteacher: '민준 선생님: “다 같이 먹을 수 있는지, 가격은 얼마인지 같이 봐요.”',
    fteacher: '하은 선생님: “앱에 품절 알림이 떴어요!”',
  },

  turns: {
    t1: {
      whoId: 'girl', who: '가은', expr: '😄',
      text: '“점심 배달 시키자! 나는 매운 떡볶이 2인 세트 먹고 싶어. 라면에 튀김도 들어 있대.”',
      tip: '가은이는 매운 떡볶이 세트를 원해요. 어떻게 말할까요?',
      opts: [
        G('좋아! 그런데 지난번에 지우가 매운 거 못 먹어서 아무것도 못 먹었잖아. 같이 먹을 메뉴도 찾자.', '아, 맞다… 지난번 영수증에도 적혀 있네. 미안, 같이 찾아보자.', 't2'),
        B('그래, 우리는 매운 떡볶이 세트만 시키자.',
          { whoId: 'wheel', expr: '😞', text: '…나는 먹을 게 없네.' },
          ['미안, 안 매운 메뉴도 같이 찾자. 김밥이나 우동 어때?', '그래, 같이 찾아보자.', '세트만 시키자.', '지우가 아무것도 못 먹어요.', '지우는 나중에 먹자.', '같이 먹는 점심이 아니에요.']),
        B('지우는 매운 거 아니어도 괜찮지? 그냥 세트로 가자.',
          { whoId: 'wheel', expr: '😟', text: '매운 건 먹으면 속이 아파…' },
          ['미안, 지우가 먹을 수 있는 안 매운 메뉴도 같이 시키자.', '그래, 같이 찾아보자.', '그냥 세트로 가자.', '지우가 속이 아파요.', '그럼 물만 마셔.', '같이 먹고 싶어 하는데 아쉬워요.']),
      ],
    },
    t2: {
      whoId: 'wheel', who: '지우', expr: '😟',
      text: '“나는 매운 거 먹으면 속이 아파서 못 먹어. 김밥이나 우동 같은 게 있으면 좋겠어.”',
      tip: '지우는 안 매운 메뉴가 필요해요.',
      opts: [
        G('그럼 안 매운 김밥이나 우동도 같이 시키자. 네가 먹을 수 있어야 같이 먹지.', '고마워! 그럼 나도 같이 먹을 수 있겠다.', 't3'),
        B('매운 떡볶이에서 떡만 건져 먹으면 되잖아.',
          { whoId: 'wheel', expr: '😟', text: '양념이 배어 있어서 나는 못 먹어…' },
          ['아, 미안. 그럼 안 매운 김밥이나 우동을 같이 시키자.', '그래, 그렇게 하자.', '떡만 건져 먹어.', '매운 양념이 배어 있어요.', '그럼 매운 건 빼자.', '가은이와 도윤이가 아쉬워해요.']),
        B('그럼 지우 몫은 빼고 우리끼리 시키자.',
          { whoId: 'wheel', expr: '😞', text: '같이 먹자고 한 건데…' },
          ['같이 먹어야지! 안 매운 메뉴도 같이 시키자.', '그래, 같이 시키자.', '우리끼리 시키자.', '지우가 빠지면 같이 먹는 게 아니에요.', '다음에 같이 먹자.', '오늘 점심이 아쉬워져요.']),
      ],
    },
    t3: {
      whoId: 'boy', who: '도윤', expr: '🤔',
      text: '“그런데 최소 주문 금액이 15,000원이래. 싸게 시키면 배달이 안 된대.”',
      tip: '주문 금액이 15,000원을 넘어야 배달돼요.',
      opts: [
        G('그럼 매운 떡볶이 1인분에 안 매운 김밥·우동·튀김을 더해서 15,000원을 넘겨 보자.', '좋아! 4,500 + 4,000 + 5,500 + 3,000이면… 17,000원이네!', 't4'),
        B('그럼 최소 주문은 무시하고 그냥 조금만 시키자.',
          { whoId: 'boy', expr: '😟', text: '그러면 주문이 안 돼.' },
          ['최소 주문을 넘기도록 메뉴를 더해 보자.', '그래, 계산해 보자.', '그냥 조금만 시키자.', '주문이 안 되면 아무것도 못 먹어요.', '그럼 다음에 시키자.', '지금 같이 정하는 게 좋아요.']),
        B('배달비 아까우니 2인 세트 하나만 시키자.',
          { whoId: 'wheel', expr: '😞', text: '그러면 나는 또 못 먹어…' },
          ['세트 대신 1인분에 안 매운 메뉴를 같이 더하자.', '그래, 같이 찾아보자.', '세트 하나만 시키자.', '지우가 또 못 먹어요.', '세트에 없는 걸 추가하자.', '세트는 매운맛뿐이에요.']),
      ],
    },
    t4: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🙂',
      text: '“메뉴를 고를 때는 다섯 명이 다 먹을 수 있는지, 가격은 얼마인지 함께 보면 좋아요.”',
      tip: '민준 선생님이 기준을 알려 줘요.',
      opts: [
        G('네! 매운맛은 가은·도윤이 먹고, 안 매운 메뉴는 지우와 함께 나눠 먹을게요.', '좋아요. 그렇게 주문을 정리해 봐요.', 't5'),
        B('네, 그냥 제일 싼 것만 시키면 돼요.',
          { whoId: 'mteacher', expr: '😟', text: '싼 것만으로는 최소 주문 금액도 못 채워요. 같이 보고 정해요.' },
          ['먹을 수 있는지도 같이 보고 정할게요.', '좋아요, 같이 봐요.', '싼 것만 시키자.', '싼 것만으로는 최소 주문도 안 돼요.', '그럼 아무거나 시키자.', '같이 먹을 수 있는지 봐야 해요.']),
        B('매운맛 메뉴만 시키면 돼요.',
          { whoId: 'mteacher', expr: '😟', text: '지우가 먹을 수 있는 메뉴도 같이 챙겨야 해요.' },
          ['안 매운 메뉴도 같이 챙기겠습니다.', '좋아요, 그렇게 해요.', '매운맛만 시키자.', '지우가 못 먹어요.', '그럼 지우는 따로 먹어.', '같이 먹는 점심이 아니에요.']),
      ],
    },
    t5: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 배달 앱에 <b>품절 알림</b>이 떴어요. <b>매운 떡볶이 2인 세트가 품절</b>이래요!”',
      tip: '⚡ 돌발! 2인 세트가 품절이에요. 최소 주문 15,000원도 넘겨야 해요.',
      opts: [
        G('그럼 떡볶이 1인분(4,500원)에 김밥(4,000원)·우동(5,500원)·튀김(3,000원)을 더해서 17,000원으로 맞추자.', '좋아! 매운맛도 있고 안 매운 메뉴도 있고, 최소 주문도 넘겼어! 주문 조합을 보드에서 만들어 보자.', '@board'),
        B('세트가 없으니 그냥 떡볶이 1인분만 시키자.',
          { whoId: 'fteacher', expr: '😟', text: '4,500원은 최소 주문 15,000원보다 적어요.' },
          ['최소 주문을 넘기도록 메뉴를 더해 보자.', '좋아요, 계산해 보아요.', '떡볶이 1인분만 시키자.', '최소 주문에 못 미쳐서 배달이 안 돼요.', '그럼 하나도 안 시키자.', '배달될 수 있게 맞춰 봐요.']),
        B('그럼 매운 떡볶이 3인분만 시키자.',
          { whoId: 'wheel', expr: '😞', text: '그러면 나는 또 못 먹어…' },
          ['안 매운 메뉴도 같이 넣자. 지우 몫이 필요해.', '그래, 같이 넣자.', '매운 것만 시키자.', '지우가 또 못 먹어요.', '그럼 지우는 따로 먹어.', '같이 먹는 점심이 아니에요.']),
      ],
    },
  },

  board: {
    type: 'balance', title: '주문 조합 절충안 보드',
    left: { who: '매운맛파 · 가은·도윤', av: '🌶️', want: '매운 떡볶이를 먹고 싶어요' },
    right: { who: '안 매운파 · 지우', av: '🍙', want: '매운 것 없이 편하게 먹을 게 필요해요' },
    hint: '매운맛 1인분 + 안 매운 메뉴를 합쳐 15,000원을 넘겨요. (4,500 + 4,000 + 5,500 + 3,000 = 17,000원)',
    blocks: [
      { t: '떡볶이 1인분 (4,500원) — 매운맛은 가은·도윤이 먹어요', ok: true },
      { t: '참치마요 김밥 (4,000원) — 지우가 편하게 먹는 안 매운 메뉴', ok: true },
      { t: '가쓰오 우동 (5,500원) — 따뜻하고 안 매운 메뉴', ok: true },
      { t: '모둠튀김 5개 (3,000원) — 모두 나눠 먹고 최소 주문 15,000원 채우기', ok: true },
      { t: '매운 떡볶이 2인 세트만 (12,900원)', ok: false, why: '품절된 메뉴예요. 지우도 못 먹어요.' },
      { t: '지우 몫은 빼고 4명만 주문한다', ok: false, why: '함께 먹는 점심이 아니에요.' },
    ],
    go: '이 조합으로 주문하기', doneMsg: '매운맛도, 안 매운 메뉴도, 최소 주문 금액도 모두 채웠어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '가은': '😄', '지우': '😟', '도윤': '🤔', '민준 선생님': '🙂', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f04-menu', 'f04-receipt'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 동아리실 점심시간 입장', done: s.turnMode !== 'entry' },
      { t: '② 배달 메뉴판에서 가격·매운맛 확인', done: (s.bag || []).some(b => b.id === 'f04-menu') },
      { t: '③ 지난 영수증으로 지우가 못 먹은 것 확인', done: (s.bag || []).some(b => b.id === 'f04-receipt') },
      { t: '④ 가은·지우·도윤·민준 선생님과 의견 나누기', done: s.surpriseDone || ['t4', 't5'].indexOf(s.turnId) >= 0 },
      { t: '⑤ ⚡ 돌발! 2인 세트 품절 확인', done: s.surpriseDone },
      { t: '⑥ 기분 상하지 않게 말하기', done: s.mistakes.length === 0 || !!s.repairedOnce },
      { t: '⑦ 주문 조합 보드 완성 (최소 15,000원)', done: !!s.boardDone },
      { t: '⑧ 다섯이 함께 점심 먹기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f04-menu', x: 36, y: 63, label: '배달 메뉴판', icon: '📋', done: has('f04-menu'), urgent: !has('f04-menu') },
      { id: 'f04-receipt', x: 48, y: 77, label: '지난 주문 영수증', rev: true, icon: '🧾', done: has('f04-receipt'), urgent: !has('f04-receipt') },
    ];
    if (s.cut === 'd' && s.surpriseDone) return [
      { id: 'f04-soldout', x: 51, y: 55, label: '품절 알림', icon: '⛔', done: has('f04-soldout'), urgent: !has('f04-soldout') },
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
      return { title: '🤝 합의 보드', body: `<div class="dock-wait"><div class="dw-ic">🍱</div><b>주문 조합 절충안 보드</b><p>친구들과 이야기를 마치면<br>여기서 주문 블록을 골라 담아요.</p></div>`, note: '' };
    }
    return { title: '🍱 주문 조합 절충안 보드', body: BOARD.html(), note: '블록을 끌어다 놓거나 눌러서 바구니에 담아요' };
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
    SIM.setExpr('하은 선생님', '😊'); SIM.setExpr('지우', '😄'); SIM.setExpr('가은', '😊'); SIM.setExpr('도윤', '😊'); SIM.setExpr('민준 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '떡볶이 1인분은 가은·도윤이, 김밥·우동·튀김은 지우와 다 같이 나눠 먹었어요. 17,000원으로 최소 주문도 넘겼고, 다섯 명 모두 배불리 먹었어요!',
      tip: '매운맛 1인분 + 안 매운 메뉴 3가지 = 17,000원 · 최소 주문 15,000원 충족!', opts: [{ t: '🎉 다섯이 함께 점심 먹는 결과 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🍱 모두의 입맛을 맞춘 주문 달인' : n === 1 ? '🍱 고쳐서 맞춘 주문 조율 달인' : '🍱 끝까지 해낸 주문 도전자';
    const sum = [
      '지난번 영수증을 보고 지우가 매운 것을 못 먹는다는 걸 먼저 확인했어요',
      '⚡ 돌발: 매운 떡볶이 2인 세트 품절 → 1인분으로 바꿨어요',
      '주문: 떡볶이 1인분(4,500) + 김밥(4,000) + 우동(5,500) + 튀김(3,000) = 17,000원',
      '최소 주문 금액 15,000원을 넘겼고, 다섯 명 모두 먹을 수 있었어요',
      n === 0 ? '실수 없이 한 번에 합의했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '다섯이 함께 점심!', sum: sum });
  },
};

window.L10_SIM_CTRL.F04 = F04;
