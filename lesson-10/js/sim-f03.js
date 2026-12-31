/* ============================================================
   실전 3 (F03) · [동아리실] 회의실 8명 → 10명 다시 배치하기
   컷: a 입장 → b 단서(자리 배치도) → c 대화(자리 의견 대립) → d 돌발(새 부원 2명)
       → e 오선택(어색한 침묵) → f 합의 보드(자리 배치) → g 마무리(10명 모두 착석)
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '회의실 8명→10명 재배치',
  title: '동아리 회의실 8명→10명 다시 배치하기',
  loc: '동아리 회의실', time: '오후 4:50',
  world: 'img/w-f03.jpg',
  cuts: { a: 'img/w-f03.jpg', b: 'img/f03-b.jpg', c: 'img/f03-c.jpg', d: 'img/f03-d.jpg', e: 'img/f03-e.jpg', f: 'img/f03-f.jpg', g: 'img/f03-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 동아리 회의실', b: '② 단서 확인 · 자리 배치도', c: '③ 대화 · 자리 의견 대립', d: '④ 돌발 · 새 부원 2명 합류',
    e: '⑤ 오선택 · 어색한 침묵', f: '⑥ 합의 보드 · 자리 배치', g: '⑦ 마무리 · 10명 모두 착석',
  },
  entryText: '오늘 동아리 회의가 있는 회의실이에요. 어제 짠 배치도는 8명용 — 의자 7개와 휠체어 자리 1곳이에요. 지우는 문 가까운 통로 쪽을, 서연이와 도윤이는 화면이 잘 보이는 앞자리를 원해요.',
  exploreText: '벽의 자리 배치도를 눌러 크게 확인해요. 화면, 문, 통로, 휠체어 자리가 어디인지 먼저 살펴봐요.',
  boardText: '문 가까운 휠체어 자리와 화면이 잘 보이는 자리를 점선 자리로 끌거나 눌러서 놓아요. 통로는 비워 둬요.',
  intro: {
    situation: '오늘 동아리 회의에 8명이 모여요. 어제 배치도를 짰는데, 지우는 문 가까운 통로 쪽 휠체어 자리가 편하다고 하고, 서연이와 도윤이는 화면이 잘 보이는 앞자리를 원해요. 민준 선생님은 문에서 화면까지 통로가 막히면 안 된다고 하셨어요.',
    missions: [
      '회의실 자리 배치도(8명) 단서를 눌러 실물로 크게 확인하기',
      '지우·서연·민준 선생님과 자리 이유 이야기 나누기',
      '⚡ 돌발! 새 부원 2명이 와서 8명 → 10명이 됐어요',
      '자리 배치 보드로 휠체어 자리와 화면 잘 보이는 자리 놓기',
      '10명 모두 앉아 화면을 보며 웃는 모습 확인하기',
    ],
  },
  items: {
    'f03-plan': { icon: '🪑', name: '회의실 자리 배치도 (8명)' },
    'f03-memo': { icon: '📝', name: '새 부원 2명 합류' },
  },
  surpriseItem: 'f03-memo',
  surpriseFlash: '새 부원 2명이 문을 열고 들어왔어요! 이제 10명이에요.',
  actors: [
    { id: 'wheel', name: '지우', pic: 'wheel' },
    { id: 'girl', name: '서연', pic: 'girl' },
    { id: 'boy', name: '도윤', pic: 'boy' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    wheel: '지우: “나는 문 가까운 통로 쪽이 들어오기 편해.”',
    girl: '서연: “나는 화면이 잘 보이는 앞자리가 좋아.”',
    boy: '도윤: “나도 앞쪽에 앉고 싶어.”',
    mteacher: '민준 선생님: “통로가 막히면 늦게 온 사람이 못 들어와요.”',
    fteacher: '하은 선생님: “문 앞에 새 부원이 왔어요!”',
  },

  turns: {
    t1: {
      whoId: 'wheel', who: '지우', expr: '🙂',
      text: '“나는 문 가까운 통로 쪽에 앉으면 들어오기 편해. 휠체어 자리를 통로 옆에 둘 수 있어?”',
      tip: '지우는 문과 통로가 가까운 자리가 필요해요.',
      opts: [
        G('그래, 통로 옆에 휠체어 자리를 두자. 문에서 가깝고 지나가기 편해.', '고마워! 그럼 통로는 비워 둬야 해.', 't2'),
        B('통로에 휠체어 자리를 놓으면 길이 막히지 않을까?',
          { whoId: 'wheel', expr: '😟', text: '…그럼 나는 어디에 앉지?' },
          ['미안, 배치도에서 통로 옆 넓은 곳을 같이 찾아보자.', '좋아, 같이 찾아보자.', '그럼 통로 끝에 두자.', '지우가 들어가기 어려워져요.', '뒤 구석에 두자.', '구석이면 들어가기도 어려워요.']),
        B('휠체어 자리는 맨 뒤 구석이 낫지 않을까?',
          { whoId: 'wheel', expr: '😞', text: '구석이면 들어가기도 어려워…' },
          ['미안, 문 가까운 통로 옆으로 하자. 배치도에서 확인해.', '그래, 그렇게 하자.', '구석이 안전할 거야.', '지우가 화면도 못 보고 들어가기도 어려워요.', '그럼 통로를 막고 앉자.', '통로를 막으면 다른 사람이 못 지나가요.']),
      ],
    },
    t2: {
      whoId: 'girl', who: '서연', expr: '🙁',
      text: '“나는 화면이 잘 보이는 앞자리가 좋아. 도윤이도 앞쪽에 앉고 싶어 해.”',
      tip: '서연이와 도윤이는 화면이 잘 보이는 자리를 원해요.',
      opts: [
        G('앞쪽 의자 둘을 비워 두자. 지우 휠체어 자리 옆이 화면도 잘 보여.', '좋아! 그럼 우리는 앞줄에 앉을게.', 't3'),
        B('자리는 나중에 정하고, 일단 아무렇게나 앉자.',
          { whoId: 'girl', expr: '😒', text: '그럼 또 자리 때문에 싸우잖아.' },
          ['미안, 지금 정하자. 화면 보이는 자리부터 같이 보자.', '그래, 지금 정하자.', '나중에 정하자.', '나중에 정하면 또 다투게 돼요.', '아무렇게나 앉자.', '화면이 안 보이면 회의를 못 들어요.']),
        B('화면은 잘 안 보여도 뒤에 앉아.',
          { whoId: 'girl', expr: '😞', text: '그건 좀… 회의 내용을 놓치잖아.' },
          ['미안, 배치도에서 화면이 잘 보이는 자리를 찾아보자.', '그래, 앞자리로 정하자.', '뒤에 앉아.', '서연이가 회의를 놓쳐요.', '그럼 화면을 옆으로 옮기자.', '화면은 벽에 고정돼 있어서 못 옮겨요.']),
      ],
    },
    t3: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🤔',
      text: '“한 가지 더 보자. 문에서 화면까지 통로가 막히면 늦게 오는 사람이 들어오기 어려워요.”',
      tip: '통로를 비워 두어야 모두가 들어올 수 있어요.',
      opts: [
        G('통로는 비워 두고, 의자 사이로 들어올 수 있게 배치할게요.', '좋아요. 통로만 비워 두면 안전해요.', 't4'),
        B('통로까지 의자로 꽉 채워서 더 앉자.',
          { whoId: 'mteacher', expr: '😟', text: '그러면 늦게 온 사람이 못 지나가요.' },
          ['통로는 비워 둘게요. 의자는 통로 옆에 놓으려고요.', '좋아요, 그렇게 해요.', '꽉 채워서 앉자.', '통로가 막히면 위험해요.', '그럼 문을 닫고 하자.', '문이 막히면 더 위험해요.']),
        B('통로는 나중에 생각하고 자리부터 정하죠.',
          { whoId: 'mteacher', expr: '😟', text: '통로를 나중에 보면 이미 자리가 다 찬 뒤예요.' },
          ['지금 같이 봐요. 통로를 먼저 비워 둘게요.', '좋아요, 통로부터 정해요.', '나중에 보죠.', '자리를 다 놓은 뒤엔 고치기 어려워요.', '통로는 필요 없어요.', '모두가 못 들어오면 회의를 못 해요.']),
      ],
    },
    t4: {
      whoId: 'boy', who: '도윤', expr: '🙂',
      text: '“자, 이제 다 정한 거지? 8명이면 이 배치도로 끝이네!”',
      tip: '도윤이가 마무리하려 해요. 이제 시작 준비를 해요.',
      opts: [
        G('응, 배치도를 벽에 붙이고 시작할 준비를 하자.', '좋아! 이제 시작하자!', 't5'),
        B('아직이야. 자리를 다시 처음부터 짜자.',
          { whoId: 'boy', expr: '😟', text: '시간이 없어… 지금 정한 걸로 시작하고, 바뀌면 다시 보자.' },
          ['일단 시작 준비를 하자. 바뀌는 게 있으면 다시 보자.', '그래, 그렇게 하자.', '처음부터 다시 짜자.', '시간이 없어요. 지금 정한 걸로 시작해요.', '그냥 하지 말자.', '시작도 못 해 보면 아쉬워요.']),
        B('응, 그런데 문은 왜 열려 있지?',
          { whoId: 'boy', expr: '😟', text: '그러게… 먼저 자리를 정하자고!' },
          ['잠깐, 문 앞에 누가 왔나 보다. 같이 볼까?', '그러게, 같이 볼까?', '신경 쓰지 말자.', '문 앞에 사람이 있으면 같이 봐야 해요.', '문을 닫자.', '문을 닫으면 못 들어와요.']),
      ],
    },
    t5: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😲',
      text: '“잠깐! 문 앞에 <b>새 부원 두 명</b>이 왔어요. 오늘부터 함께한대요. 이제 <b>10명</b>이에요!”',
      tip: '⚡ 돌발! 8명 → 10명. 의자가 2개 더 필요해요. 어떻게 할까요?',
      opts: [
        G('의자 2개를 더 가져와서, 통로는 비운 채로 뒤쪽에 놓을게요.', '좋아요! 의자 9개 + 휠체어 자리 1곳이면 10명이 딱 맞네요. 배치 보드에서 확인해요!', '@board'),
        B('의자가 부족하니 새 부원은 서서 들어야겠네요.',
          { whoId: 'fteacher', expr: '😟', text: '왔는데 서 있어야 해요?' },
          ['미안, 의자 2개를 더 가져와서 같이 앉자.', '좋아요, 의자를 더 가져와요.', '서서 들어요.', '새 부원이 계속 서 있어야 해요.', '다음 회의에 오라고 해요.', '오늘 함께 오겠다고 왔어요.']),
        B('그럼 휠체어 자리를 빼고 의자로 채우면 되죠.',
          { whoId: 'wheel', expr: '😨', text: '그럼 나는 어디에 앉아?' },
          ['미안, 휠체어 자리는 그대로 두고 의자 2개만 더 놓자.', '그래, 그렇게 하자.', '휠체어 자리는 빼자.', '지우가 앉을 곳이 없어요.', '지우는 다음에 오라고 해요.', '함께 회의하자고 정했잖아요.']),
      ],
    },
  },

  board: {
    type: 'seat', title: '회의실 자리 배치 보드 (10명)',
    q: '카드를 점선 자리로 끌거나, 카드를 누른 뒤 자리를 눌러 놓아요.',
    cols: 4, rows: 3,
    fixed: [{ r: 0, c: 0, ic: '🖥️', t: '화면' }, { r: 2, c: 0, ic: '🚪', t: '문' }],
    cards: [
      { id: 'wheel', ic: '♿', t: '휠체어 자리 (문 가까이)' },
      { id: 'view', ic: '👀', t: '화면 잘 보이는 자리' },
    ],
    slots: [
      { z: 'w', r: 1, c: 0, need: 'wheel' },
      { z: 'v', r: 0, c: 1, need: 'view' },
    ],
    blockers: {
      '1,2': '여기는 통로 한가운데예요. 의자를 놓으면 지나갈 수 없어요.',
      '2,3': '뒤 구석이라 화면이 가려요.',
      '0,3': '화면에서 너무 멀어요.',
      '1,3': '뒤쪽이라 화면이 잘 안 보여요.',
    },
    hint: '문 바로 앞 넓은 자리와 화면 정면 자리를 찾아요. 통로는 비워 둬요.',
    go: '배치 확인!', doneMsg: '문 가까운 휠체어 자리와 화면 앞자리를 정했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '지우': '🙂', '서연': '🙁', '도윤': '🙂', '민준 선생님': '🤔', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f03-plan'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 회의실 입장하기', done: s.turnMode !== 'entry' },
      { t: '② 자리 배치도 (8명) 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 자리 이유 이야기 나누기', done: s.surpriseDone || ['t4', 't5'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 새 부원 2명 → 10명', done: s.surpriseDone },
      { t: '⑤ 기분 상하지 않게 말하기', done: s.mistakes.length === 0 || !!s.repairedOnce },
      { t: '⑥ 자리 배치 보드 완성', done: !!s.boardDone },
      { t: '⑦ 10명 모두 앉은 모습 확인', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f03-plan', x: 47, y: 30, label: '회의실 자리 배치도 (8명)', icon: '🪑', done: has('f03-plan'), urgent: !has('f03-plan') },
    ];
    if (s.cut === 'd' && s.surpriseDone) return [
      { id: 'f03-memo', x: 11, y: 38, label: '새 부원 2명 합류', icon: '📝', done: has('f03-memo'), urgent: !has('f03-memo') },
    ];
    return [];
  },
  faces(s) {
    const t = s.talk;
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄|😲/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(t && t.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '🤝 합의 보드', body: `<div class="dock-wait"><div class="dw-ic">🪑</div><b>회의실 자리 배치 보드</b><p>친구들과 이야기를 마치면<br>여기서 자리 카드를 점선 자리에 놓아요.</p></div>`, note: '' };
    }
    return { title: '🪑 회의실 자리 배치 보드', body: BOARD.html(), note: '카드를 끌어다 놓거나, 카드를 누른 뒤 자리를 눌러요' };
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
    SIM.setExpr('민준 선생님', '😊'); SIM.setExpr('지우', '😄'); SIM.setExpr('도윤', '🤝'); SIM.setExpr('서연', '😊'); SIM.setExpr('하은 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'mteacher', whoId: 'mteacher', who: '민준 선생님', expr: '😊',
      text: '통로가 이어지고 화면이 잘 보여요. 의자 9개와 휠체어 자리 1곳으로 10명이 모두 앉았네요!',
      tip: '통로 비우기 + 문 가까운 휠체어 자리 + 화면 앞자리 완성!', opts: [{ t: '🎉 10명 모두 자리 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🪑 통로까지 생각한 배치 달인' : n === 1 ? '🪑 고쳐서 앉힌 배치 달인' : '🪑 끝까지 해낸 배치 도전자';
    const sum = [
      '8명 자리 준비 → ⚡ 돌발: 새 부원 2명이 와서 10명이 됐어요',
      '의자 9개 + 휠체어 자리 1곳으로 10명이 모두 앉을 수 있게 했어요',
      '문 바로 앞 넓은 곳에 휠체어 자리, 화면 정면에 화면 잘 보이는 자리',
      '통로는 비워 두어 출입구에서 모든 자리까지 갈 수 있어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '회의실 재배치 완료!', sum: sum });
  },
};

window.L10_SIM_CTRL.F03 = F03;
