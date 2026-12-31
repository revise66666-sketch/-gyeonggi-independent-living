/* ============================================================
   실전 1 (F01) · [학교] 도윤과 도서관 안전하게 다녀오기
   컷: a 교실 문 앞 출발 → b 교실 안·단서 → c 도윤에게 먼저 묻기
       → d 돌발(비) → e 오선택(멈춘 대화) → f 복귀 경로 보드 → g 교실로 돌아오기
   ============================================================ */
'use strict';

const F01 = {
  id: 'F01', badge: '실전 1', short: '도윤과 도서관',
  title: '도윤과 도서관 안전하게 다녀오기',
  loc: '진솔고 교실 → 도서관', time: '점심시간 12:30',
  world: 'img/w-f01.jpg',
  cuts: { a: 'img/w-f01.jpg', b: 'img/f01-b.jpg', c: 'img/f01-c.jpg', d: 'img/f01-d.jpg', e: 'img/f01-e.jpg', f: 'img/f01-f.jpg', g: 'img/f01-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 출발 · 교실 문 앞', b: '② 안으로 · 교실 통로와 게시판', c: '③ 대화 · 도윤에게 먼저 묻기',
    d: '④ 돌발 · 비가 쏟아져요', e: '⑤ 오선택 · 통로에서 멈춘 대화', f: '⑥ 안전 확인 · 복귀 경로 정하기', g: '⑦ 마무리 · 교실로 돌아오기',
  },
  entryText: '점심시간, 교실 문 앞에 섰어요. 도윤이와 도서관에 책을 반납하러 갈 거예요. 안을 보니 통로에 가방과 의자가 나와 있어요. 먼저 주변을 살펴볼까요?',
  exploreText: '교실 안으로 들어가요. 게시판의 도서관 이용 안내와 문에 붙은 강우 안내를 눌러 크게 확인해요.',
  boardText: '비 오는 날 도윤이와 교실로 돌아갈 길을 안전한 순서대로 놓아요.',
  intro: {
    situation: '점심시간, 도윤이와 도서관에 책을 반납하러 가요. 도윤은 휠체어를 직접 조작해요. 그런데 교실 통로에 가방과 의자가 나와 있고, 비가 온다는 소식도 들려요. 출발 전에 살피고, 도윤에게 먼저 묻고, 돌아올 길까지 안전하게 다녀와요.',
    missions: [
      '교실 문 앞에서 출발해 통로의 위험 요소를 살피기',
      '안으로 들어가 단서(도서관 이용 안내·오후 강우 안내)를 눌러 크게 확인하기',
      '도윤에게 필요한 도움을 먼저 묻고, 서하에게 가방 정리를 부탁하기',
      '⚡ 돌발! 비가 쏟아져 복귀 길이 젖음 → 돌아갈 길 다시 확인하기',
      '안전 확인 보드로 복귀 경로 4단계 완성하기',
      '젖은 길을 피해 교실로 안전하게 돌아오기',
    ],
  },
  items: {
    'f01-guide': { icon: '📖', name: '도서관 이용 안내' },
    'f01-weather': { icon: '🌧️', name: '오후 강우 안내' },
  },
  surpriseItem: 'f01-weather',
  surpriseFlash: '오후 강우! 도서관 입구 바닥이 벌써 젖었대요.',
  actors: [
    { id: 'wheel', name: '도윤', pic: 'wheel' },
    { id: 'girl', name: '서하', pic: 'girl' },
    { id: 'boy', name: '민준', pic: 'boy' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    wheel: '도윤: “통로가 좁아서 내가 먼저 나가야 해. 같이 가자.”',
    girl: '서하: “가방 주인은 나야. 말해 주면 바로 정리할게.”',
    boy: '민준: “가방끈이 바닥에 걸려 있어. 조심해.”',
    mteacher: '민준 선생님: “도서관 왕복은 10분이면 충분해요.”',
    fteacher: '하은 선생님: “오늘 오후부터 비가 온다고 해요.”',
  },

  turns: {
    t1: {
      whoId: 'wheel', who: '도윤', expr: '🤔',
      text: '“통로에 가방이 있어서 내 휠체어가 나가기 좁아. 어떻게 할까?”',
      tip: '휠체어를 움직이기 전에 도윤이에게 먼저 물어봐요.',
      opts: [
        G('도윤아, 내가 도와줄까? 뭐가 필요한지 먼저 물어볼게.', '고마워! 가방 주인에게 말해서 치워 달라고 하면 좋겠어.', 't2'),
        B('내가 말없이 휠체어를 밀어 줄게.',
          { whoId: 'wheel', expr: '😟', text: '잠깐! 밀기 전에 어디로 가는지 물어봐 줘.' },
          ['미안, 먼저 물어볼게. 어느 길로 가면 편해?', '그래, 넓은 복도로 가자.', '그냥 밀게.', '먼저 의사를 물어야 해요.', '그럼 안 가면 되지.', '함께 가기로 했잖아. 같이 정하자.']),
        B('도윤아 알아서 나와. 나 먼저 갈게.',
          { whoId: 'wheel', expr: '😞', text: '…나 혼자 나가기 어려운데.' },
          ['미안, 같이 갈게. 어떤 도움이 필요해?', '고마워, 같이 가자.', '알아서 나와.', '함께 가기로 했으면 같이 움직여요.', '그럼 도서관은 다음에 가자.', '다음엔 도윤이가 힘들어요.']),
      ],
    },
    t2: {
      whoId: 'girl', who: '서하', expr: '😟',
      text: '“아, 그 가방 내 거야… 통로에 두면 안 되는 거지?”',
      tip: '가방 주인 서하에게 알려 통로를 함께 정리해요.',
      opts: [
        G('응, 가방이 통로를 막고 있어. 가방과 의자를 책상 안쪽으로 넣어 줄래?', '응! 지금 넣을게. 말해 줘서 고마워.', 't3'),
        B('그냥 밟고 지나가면 돼.',
          { whoId: 'girl', expr: '😮', text: '가방끈에 발이 걸려 넘어질 수 있어!' },
          ['맞다, 밟으면 위험해. 책상 안쪽으로 넣어 줄래?', '응, 그렇게 할게.', '알아서 하겠지.', '가방끈은 발에 걸려요.', '그럼 통로를 막은 채로 두자.', '그러면 도윤이가 못 나가요.']),
        B('네 가방이니까 내가 치울게.',
          { whoId: 'girl', expr: '😠', text: '허락도 없이 남의 가방을 옮기면 어쩌려고?' },
          ['미안, 먼저 물어봐야 했어. 내가 옮겨도 될까?', '응, 고마워. 같이 넣자.', '그냥 내가 치울게.', '남의 물건은 허락을 받아요.', '그럼 아무도 치우지 말자.', '통로가 막혀 있으면 모두가 위험해요.']),
      ],
      answers: {},
    },
    t3: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🙂',
      text: '“도서관에 가는 길이지? 비 소식이 있으니 돌아올 길도 생각해 두세요.”',
      tip: '갔다 올 때의 길도 미리 생각해요.',
      opts: [
        G('네, 돌아올 때 바닥이 젖을 수 있으니 마른 길을 미리 확인해 둘게요.', '좋아요. 도서관 입구에 안전 안내가 붙어 있으니 확인하고 가요.', 't4'),
        B('갔다가 올 때 생각할게요.',
          { whoId: 'mteacher', expr: '😟', text: '돌아올 때 바닥이 젖으면 그때는 늦어요.' },
          ['돌아올 길도 지금 확인할게요.', '좋아요, 지금 같이 봐요.', '그때 생각할게요.', '돌아올 때가 더 위험할 수 있어요.', '그럼 가지 말아요.', '가지 않으면 연습을 못 해요.']),
        B('비가 오면 도윤이를 업고 뛰면 돼요.',
          { whoId: 'mteacher', expr: '😨', text: '휠체어와 몸을 임의로 들면 둘 다 다칠 수 있어요.' },
          ['아, 안 돼요. 마른 길과 승강기를 미리 확인할게요.', '맞아요, 그렇게 하면 안 돼요.', '업고 가면 빠르잖아요.', '허락 없이 몸을 들면 위험해요.', '그냥 빠르게 뛰어요.', '젖은 바닥에서 뛰면 넘어져요.']),
      ],
    },
    t4: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 지금 밖에 비가 쏟아져요. 도서관 입구 바닥이 벌써 젖었다고 해요.”',
      tip: '⚡ 돌발! 돌아올 길이 젖었어요. 어떻게 할까요?',
      opts: [
        G('그럼 돌아올 때는 실내 마른 통로로 다니고, 젖은 곳은 표시할게요.', '좋아요! 그럼 지금 안전 확인 보드에서 돌아올 길을 정해요.', '@board'),
        B('비 오는데 그냥 뛰어가면 돼요.',
          { whoId: 'fteacher', expr: '😟', text: '젖은 바닥에서는 휠체어도 사람도 미끄러져요.' },
          ['미안, 그럼 마른 통로로 다닐게요.', '좋아요, 그렇게 해요.', '뛰면 금방 가요.', '미끄러지면 크게 다쳐요.', '그럼 오늘은 가지 않을게요.', '안전하게 갈 수 있는 길이 있어요.']),
        B('도윤이 휠체어는 제가 들고 가면 되죠.',
          { whoId: 'fteacher', expr: '😟', text: '휠체어와 몸을 임의로 들면 위험해요.' },
          ['안 돼요. 마른 통로와 승강기를 확인할게요.', '맞아요, 그렇게 하면 안 돼요.', '들면 되잖아요.', '허락 없이 몸을 들면 위험해요.', '그럼 교실에 있을게요.', '할 수 있는 방법을 찾아봐요.']),
      ],
    },
  },

  board: {
    type: 'route', title: '비 오는 날 복귀 경로 보드',
    hint: '젖은 곳 확인 → 마른 길 → 승강기 → 도착 확인 순서로 카드를 놓아요.',
    q: '비 오는 날, 도윤이와 도서관에서 교실로 돌아가는 길이에요. 안전한 순서대로 카드를 놓아요.',
    slots: ['① 도서관 입구', '② 1층 복도', '③ 경사로 대신', '④ 교실 도착'],
    cards: [
      { id: 'a', ic: '💧', t: '젖은 바닥 확인하고 표시하기' },
      { id: 'b', ic: '🚶', t: '마른 실내 통로로 우회하기' },
      { id: 'c', ic: '🛗', t: '미끄러운 경사로 대신 승강기 타기' },
      { id: 'd', ic: '🏫', t: '교실에 함께 도착했는지 확인하기' },
      { id: 'x', ic: '🏃', t: '젖은 지름길로 뛰어서 가기', why: '젖은 바닥을 뛰면 미끄러져요.' },
      { id: 'y', ic: '♿', t: '말없이 휠체어를 밀고 내려가기', why: '먼저 의사를 묻지 않고 휠체어를 밀면 위험해요.' },
    ],
    answer: ['a', 'b', 'c', 'd'],
    go: '이 순서로 돌아가기',
    doneMsg: '비 오는 날 안전한 복귀 경로를 완성했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '도윤': '🤔', '서하': '😟', '민준': '🙂', '민준 선생님': '🙂', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f01-guide', 'f01-weather'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 교실 문 앞에서 출발하기', done: s.turnMode !== 'entry' },
      { t: '② 안으로 들어가 단서 2개 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 도윤에게 먼저 묻고 통로 정리', done: s.surpriseDone || ['t3', 't4'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 강우 안내 확인', done: s.surpriseDone },
      { t: '⑤ 안전 확인 보드: 복귀 경로 완성', done: !!s.boardDone },
      { t: '⑥ 교실로 안전하게 돌아오기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f01-guide', x: 26, y: 34, label: '도서관 이용 안내', icon: '📖', done: has('f01-guide'), urgent: !has('f01-guide') },
      { id: 'f01-weather', x: 8, y: 58, label: '오후 강우 안내', icon: '🌧️', done: has('f01-weather'), urgent: !has('f01-weather') },
    ];
    return [];
  },
  faces(s) {
    const t = s.talk;
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖|😠/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(t && t.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '🛡️ 안전 확인 보드', body: `<div class="dock-wait"><div class="dw-ic">🛗</div><b>비 오는 날 복귀 경로 보드</b><p>대화를 마치면 여기서<br>안전한 복귀 순서를 놓아요.</p></div>`, note: '' };
    }
    return { title: '🗺️ 비 오는 날 복귀 경로 보드', body: BOARD.html(), note: '카드를 눌러 차례대로 놓거나, 슬롯으로 끌어다 놓아요' };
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
    if (next === 't4' && !s.surpriseDone) {
      s.surpriseDone = true;
      SIM.setCut('d');
      Snd.alarm();
      SIM.flash('⚡ 돌발! ' + this.surpriseFlash, 'bad');
      if (!(s.bag || []).some(b => b.id === this.surpriseItem)) SIM.giveItem(this.surpriseItem);
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true; s.phase = 'final';
    SIM.setCut(this.cutWin);
    SIM.setExpr('하은 선생님', '🤝'); SIM.setExpr('서하', '😊'); SIM.setExpr('민준', '😊'); SIM.setExpr('민준 선생님', '😊'); SIM.setExpr('도윤', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'wheel', whoId: 'wheel', who: '도윤', expr: '😊',
      text: '교실에 도착했어! 젖은 길을 피해 마른 통로로 오니까 안전했어. 먼저 물어봐 줘서 고마워.',
      tip: '출발 → 살피기 → 묻기 → 돌발 → 복귀 경로 → 도착 확인까지 해냈어요!', opts: [{ t: '🎉 교실 도착 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🛡️ 안전 동행 달인' : n === 1 ? '🛡️ 고쳐서 안전하게 동행한 해결사' : '🛡️ 끝까지 해낸 안전 도우미';
    const sum = [
      '교실 통로의 위험 요소를 찾아 주인에게 알리고 정리했어요',
      '도윤에게 “어떤 도움이 필요해?”라고 먼저 물었어요',
      '⚡ 돌발: 비가 쏟아져도 돌아올 길을 다시 확인했어요',
      '복귀 경로: 젖은 곳 확인 → 마른 통로 → 승강기 → 도착 확인',
      n === 0 ? '실수 없이 한 번에 안전하게 다녀왔어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '도서관 다녀오기 완료!', sum: sum });
  },
};

window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
window.L01_SIM_CTRL.F01 = F01;
