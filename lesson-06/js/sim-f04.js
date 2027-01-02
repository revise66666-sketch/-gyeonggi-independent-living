/* ============================================================
   실전 4 (F04) · [중복 복용] 감기약 + 두통약, 같이 먹어도 될까?
   컷: a 식탁(감기약 봉투 + 두통약) → b 성분표 클로즈업 → [같은 성분 찾기 보드]
       → c/d 돌발(DUR 중복 성분 · 약사 최은아 조정) → 마무리
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '할머니 댁 약 중복 확인',
  title: '할머니 댁 식탁, 감기약 + 두통약 같이 먹어도 될까?',
  loc: '외할머니 댁 · 식탁', time: '오후 7:10',
  world: 'img/gen/l06-f04.jpg',
  cuts: { a: 'img/f04-a.jpg', b: 'img/f04-b.jpg', c: 'img/counter.jpg', d: 'img/f04-d.jpg' },
  cutBoard: 'b', cutWin: 'd',
  cutNames: {
    a: '① 입장 · 식탁', b: '② 단서 · 두 약 성분표', c: '③ 카운터 · 약사 최은아께 확인',
    d: '④ 돌발 · DUR 중복 성분', w: '⑤ 마무리 · 조정 완료',
  },
  entryText: '감기약을 받아 먹고 있는데 머리가 아파요. 식탁 위에는 어제 산 두통약도 있어요. 두 약을 같이 먹어도 될까요?',
  exploreText: '식탁 위의 두 약을 눌러 확인해요 — 약봉투와 두 약의 성분표를 봐요.',
  entryOpt: '🔎 식탁 위 약을 살펴봐요 →',
  exploreOpt: '💬 성분을 비교해 봐요 →',
  exploreDoneTip: '두 약의 성분표를 봤어요. 이제 겹치는 성분을 찾아요',
  intro: {
    situation: '외할머니 댁에 왔는데 감기약을 받아 먹는 중이고 머리가 아파요. 약함에 있던 두통약을 같이 먹어도 될까요? 식탁 위에 감기약 약봉투와 두통약 상자가 있어요. 글자가 작아 사진으로 찍어 확대하고, 두 약의 성분표에서 겹치는 성분을 찾아봐요.',
    missions: [
      '식탁 위의 약봉투와 두 약의 성분표(실물)를 눌러 확인하기',
      '두 약에 모두 들어 있는 성분을 찾아내기',
      '⚡ 돌발! DUR에서 중복 성분이 확인됐을 때 약사 최은아와 조정하기',
      '같은 성분을 두 번 먹지 않게 안전하게 마무리하기',
    ],
  },
  items: {
    'env-minjun': { icon: '💌', name: '감기약 약봉투 · 민준 님' },
    'ingr': { icon: '🔬', name: '두 약 성분표' },
    'dur': { icon: '🖥️', name: 'DUR · 중복 성분 확인' },
  },
  actors: [{ id: 'pharm', name: '약사 최은아', pic: 'pharm' }, { id: 'me', name: '민준', pic: 'boy' }],
  ambient: { pharm: '약사 최은아: “다른 약을 같이 먹기 전에는 꼭 물어보세요.”', me: '민준: (성분표를 살펴봐요)' },

  turns: {
    t1: {
      whoId: 'me', who: '민준', expr: '🔬',
      text: '두 약의 성분표를 나란히 놓았어요. <b>두 약에 모두 들어 있는 성분</b>이 있을까요?',
      tip: '성분표를 하나씩 비교해 봐요.',
      opts: [
        G('두 약의 성분표에서 겹치는 성분을 찾아봐요', '좋아요. 성분표를 하나씩 비교해 보세요.', '@board', '🔎'),
        B('성분표는 필요 없어요. 그냥 둘 다 먹어요',
          { whoId: 'me', who: '민준', expr: '😨', text: '잠깐! 같은 성분이 겹치면 같은 약을 두 번 먹는 것과 같아요.' },
          ['성분표에서 겹치는 성분을 찾아봐요', '좋아요. 성분표를 하나씩 비교해 보세요.', '상자만 보고 먹어요', '상자 앞만으로는 성분을 알기 어려워요. 성분표를 봐요.', '한 알만 먹어요', '한 알이어도 겹칠 수 있어요. 성분표를 먼저 봐요.']),
        B('성분표는 안 보고 약 이름만 봐요', '약 이름이 달라도 성분이 겹칠 수 있어요. 성분표를 봐요.',
          ['성분표에서 겹치는 성분을 찾아봐요', '좋아요. 성분표를 하나씩 비교해 보세요.', '그냥 한 개만 먹어요', '성분표를 먼저 확인해요.', '약봉투만 봐요', '약봉투에는 성분이 다 안 적혀 있을 수 있어요. 성분표를 봐요.']),
      ],
    },
    t2: {
      whoId: 'me', who: '민준', expr: '😨',
      text: '<b>아세트아미노펜</b>이 두 약에 모두 들어 있어요! 같은 성분을 두 번 먹게 돼요. 이제 어떻게 할까요?',
      tip: '같은 성분이 겹치면 약사 최은아께 확인해요.',
      opts: [
        G('약사 최은아께 전화해서 같이 먹어도 되는지 확인해요', '좋아요. 같은 성분이 겹치니 약사 최은아께 확인하는 게 안전해요.', 't3'),
        B('같은 성분이니 한 번에 두 개를 먹어요', '같은 성분을 두 번 먹게 돼요. 확인해요.',
          ['약사 최은아께 전화해서 확인해요', '좋아요. 약사 최은아께 확인해요.', '한 개만 먹어요', '한 개를 먹어도 어느 약을 먹을지 확인해요.', '둘 다 반씩 먹어요', '반씩도 겹쳐요. 약사 최은아께 확인해요.']),
        B('두 약을 반씩 나눠 먹어요', '반씩 나눠도 같은 성분이 겹쳐요. 약사 최은아께 확인해요.',
          ['약사 최은아께 전화해서 확인해요', '좋아요. 약사 최은아께 확인해요.', '그냥 하나만 먹어요', '어느 약을 먹을지 약사 최은아와 정해요.', '아무것도 안 먹어요', '확인하고 정해요.']),
      ],
    },
    t3: {
      whoId: 'pharm', who: '약사 최은아', expr: '🤔',
      text: '“(DUR 확인 중) 민준 님, <b>DUR에서도 중복 성분이 나왔어요.</b> 두 약 모두 <b>아세트아미노펜</b>이 들어 있어요. 같이 먹으면 같은 성분을 두 번 먹게 돼요. 두통이 심하면 지금은 두통약 한 가지만 드시고, 감기약은 저녁에 시간을 두고 드세요. 헷갈리면 다시 전화 주세요.”',
      tip: '⚡ 돌발! DUR에서 중복 성분이 확인됐어요. 어떻게 할까요?',
      opts: [
        G('“네, 지금은 두통약 한 가지만 먹을게요. 감기약은 저녁에 먹어도 되나요?”', '네, 두통약을 먼저 드시고 감기약은 저녁 식후 30분에 드세요. 같은 성분을 두 번 먹지 않게 조심해요.', 't4'),
        B('“둘 다 먹어도 괜찮겠죠?”', '괜찮지 않아요. 같은 성분을 두 번 먹게 돼요.',
          ['“아, 한 가지만 먹을게요. 감기약은 언제 먹어요?”', '두통약을 드신 뒤 감기약은 저녁 식후 30분에 드세요.', '“한 알씩만 먹으면 괜찮죠?”', '한 알씩이어도 같은 성분이 겹쳐요. 한 가지만 드세요.', '“그럼 아무것도 안 먹을게요.”', '두통약 한 가지만 드셔도 돼요.']),
        B('“그럼 오늘은 둘 다 안 먹을게요.”', '두통이 심하면 두통약 한 가지만 드셔도 돼요. 약사 최은아와 정해요.',
          ['“그럼 두통약 한 가지만 먹을게요.”', '네, 두통약을 드시고 감기약은 저녁에 드세요.', '“내일 다시 전화할게요.”', '지금 정해 두는 게 좋아요. 두통약 한 가지만 드세요.', '“약봉투를 버릴게요.”', '약봉투는 보관하고 복용법을 확인해요.']),
      ],
    },
    t4: {
      whoId: 'pharm', who: '약사 최은아', expr: '🙂',
      text: '“이제 기억나죠? 다른 약을 같이 먹기 전에 꼭 확인해야 해요.”',
      tip: '오늘 배운 것을 확인해요.',
      opts: [
        G('“네, 같은 성분이 겹치면 약사 최은아께 먼저 확인할게요. 감사합니다.”', '좋아요. 조심히 드세요!', '@end'),
        B('“네, 다음엔 성분표는 안 보고 먹을게요.”', '아니요, 다음에도 성분표를 꼭 확인해요.',
          ['“아, 다음에도 성분표를 확인할게요.”', '좋아요. 조심히 드세요!', '“전화는 안 할게요.”', '헷갈리면 전화해요.', '“그냥 한 개만 먹으면 되죠?”', '어느 약을 먹을지 성분을 보고 정해요.']),
        B('“약사 최은아 말이 맞는지 인터넷으로 볼게요.”', '인터넷보다 약사 최은아와 성분표를 확인하는 게 정확해요.',
          ['“약사 최은아 말씀대로 할게요. 감사합니다.”', '좋아요. 조심히 드세요!', '“인터넷에 물어볼게요.”', '내 약은 약사 최은아께 확인해요.', '“그냥 먹지 않을게요.”', '두통약 한 가지만 드셔도 돼요.']),
      ],
    },
  },

  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'ingr', x: 55, y: 45, label: '두 약 성분표', icon: '🔬', done: has('ingr'), urgent: !has('ingr') },
      { id: 'env-minjun', x: 35, y: 55, label: '감기약 약봉투', icon: '💌', done: has('env-minjun'), urgent: !has('env-minjun') },
    ];
    return [];
  },
  boardAt(s) {
    if (s.findDone) return null;
    return {
      type: 'find', title: '같은 성분 찾기 보드',
      q: '두 약의 성분표를 비교해, 두 약에 모두 들어 있는 성분을 양쪽에서 하나씩 눌러요.',
      hint: '두 약에 모두 들어 있는 성분을 찾아요.',
      groups: [
        { id: 'g1', ic: '💊', t: '종합 감기약 성분', items: [
          { t: '아세트아미노펜', key: 'apa' }, { t: '클로르페니라민', key: 'cpm' }, { t: '덱스트로메토르판', key: 'dxm' },
        ] },
        { id: 'g2', ic: '💊', t: '두통약 성분', items: [
          { t: '아세트아미노펜', key: 'apa' }, { t: '카페인', key: 'caf' },
        ] },
      ],
      answerKeys: ['apa'],
      whyWrong: '그 성분은 한쪽 약에만 있어요. 두 약에 모두 있는 성분을 찾아요.',
      foundMsg: '맞아요! 아세트아미노펜이 두 약에 모두 들어 있어요.',
      go: '같은 성분 확인!', doneMsg: '아세트아미노펜이 두 약에 모두 들어 있어요!',
    };
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '약사 최은아': '🙂', '민준': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.findDone = false; s.bst = null; s.phase = 'start';
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['ingr', 'env-minjun'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 식탁 · 두 약 성분표 확인', done: s.turnMode !== 'entry' && this.cluesLeft(s) === 0 },
      { t: '② 두 약에 모두 있는 성분(아세트아미노펜) 찾기', done: !!s.findDone },
      { t: '③ ⚡ DUR 중복 성분 확인', done: !!s.surpriseDone },
      { t: '④ 약사 최은아와 조정', done: s.turnId === 't4' || s.phase === 'final' || s.phase === 'finished' },
      { t: '⑤ 같은 성분 두 번 먹지 않게 마무리', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑥ 결과 확인', done: s.phase === 'finished' },
    ];
  },

  faces(s) {
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖|😕/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(s.talk && s.talk.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (s.turnMode === 'board' || s.turnMode === 'done') {
      const bd = this.boardAt(s);
      if (!bd) return { title: '🎉 실전 활동 완료', body: `<div class="dock-wait"><div class="dw-ic">🎉</div><b>실전 활동을 마쳤어요</b><p>아래 결과 확인 버튼을 눌러 보세요.</p></div>`, note: '' };
      return { title: '🔬 ' + (bd.title || '같은 성분 찾기'), body: BOARD.html(), note: '성분을 눌러 찾아요' };
    }
    return {
      title: '🔬 같은 성분 찾기',
      body: `<div class="dock-wait"><div class="dw-ic">🔬</div><b>두 약의 같은 성분 찾기</b><p>성분표를 확인한 뒤<br>여기서 두 약에 모두 있는 성분을 찾아요.</p></div>`,
      note: '',
    };
  },
  onFace(id) { Snd.tap(); SIM.flash(this.ambient[id] || '약사 최은아가 기다리고 있어요.', ''); },
  onPick(i) {
    const s = SIM.s;
    if (s.phase === 'final' && s.turnMode === 'done') { this.finish(); return true; }
    return false;
  },
  onBeforeTurn(next) {
    const s = SIM.s;
    if (next === 't3' && !s.surpriseDone) {
      s.surpriseDone = true;
      SIM.setCut('d');
      Snd.alarm();
      SIM.flash('⚡ 돌발! DUR 확인에서 중복 성분이 발견됐어요!', 'bad');
      SIM.giveItem('dur');
    }
    return false;
  },
  onBoardDone() {
    const s = SIM.s;
    s.bst = null; s.findDone = true;
    SIM.turn('t2');
  },
  onAllTurns() {
    const s = SIM.s;
    s.phase = 'final'; s.turnMode = 'done';
    SIM.setCut(this.cutWin); s.tint = 'happy';
    SIM.setExpr('약사 최은아', '😊');
    s.talk = {
      pic: 'pharm', whoId: 'pharm', who: '약사 최은아', expr: '😊',
      text: '성분표에서 아세트아미노펜이 두 약에 모두 들어 있는 것을 찾았어요. DUR에서도 중복 성분이 확인됐고, 약사 최은아와 상의해 지금은 두통약 한 가지만 먹기로 했어요. 같은 성분이 겹치면 꼭 약사 최은아께 확인해요!',
      tip: '성분표 비교 · 아세트아미노펜 중복 · DUR 확인 · 한 가지만 먹기',
      opts: [{ t: '🎉 확인 결과 보기' }],
    };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🔬 성분 겹침을 막은 확인왕' : n === 1 ? '🔬 고쳐서 확인한 약국 손님' : '🔬 끝까지 확인한 도전자';
    const sum = [
      '두 약의 성분표를 나란히 놓고 비교했어요',
      '두 약에 모두 들어 있는 성분이 아세트아미노펜이라는 것을 찾았어요',
      '⚡ DUR에서도 중복 성분이 확인됐고, 약사 최은아께 전화로 확인했어요',
      '지금은 두통약 한 가지만, 감기약은 저녁 식후 30분에 — 같은 성분을 두 번 먹지 않아요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '중복 복용 예방 완료!', sum: sum });
  },
};

window.L06_SIM_CTRL = window.L06_SIM_CTRL || {};
window.L06_SIM_CTRL.F04 = F04;
