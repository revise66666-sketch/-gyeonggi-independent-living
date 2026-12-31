/* ============================================================
   실전 2 (F02) · [야외] 공원 산책 경로 합의하기
   컷: a 입장 → b 단서(공원 안내 지도) → c 대화(경로 의견 대립) → d 돌발(쉼터 정비 중)
       → e 오선택(멀어진 마음) → f 합의 보드(경로 순서) → g 마무리(호수 데크 도착)
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '공원 산책 경로 합의',
  title: '공원 산책 경로 합의하기',
  loc: '공원 입구 · 산책로', time: '오후 2:10',
  world: 'img/w-f02.jpg',
  cuts: { a: 'img/w-f02.jpg', b: 'img/f02-b.jpg', c: 'img/f02-c.jpg', d: 'img/f02-d.jpg', e: 'img/f02-e.jpg', f: 'img/f02-f.jpg', g: 'img/f02-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 입장 · 공원 입구', b: '② 단서 확인 · 공원 안내 지도', c: '③ 대화 · 경로 의견 대립', d: '④ 돌발 · 쉼터 정비 중',
    e: '⑤ 오선택 · 멀어진 마음', f: '⑥ 합의 보드 · 산책 경로', g: '⑦ 마무리 · 호수 데크 도착',
  },
  entryText: '동아리 나들이로 공원에 왔어요. 지우는 휠체어를 타고, 호수 전망 데크를 꼭 보고 싶어 해요. 서연이는 그늘 쉼터에서 쉬고 싶고, 도윤이는 빨리 가고 싶어 해요.',
  exploreText: '입구의 공원 안내 지도를 눌러 크게 확인해요. 평지 길과 계단 길, 쉼터 위치를 먼저 살펴봐요.',
  boardText: '입구 그늘 쉼터와 호수 전망 데크, 출구를 순서대로 놓아 모두가 걸을 수 있는 경로를 만들어요.',
  intro: {
    situation: '휠체어를 쓰는 지우, 서연, 도윤, 선생님과 함께 공원에 왔어요. 지우는 호수를 빨리 보고 싶어 하고, 서연이는 그늘에서 쉬고 싶어 하고, 도윤이는 숲 계단 지름길이 빠르다고 해요. 지우는 턱 없는 평지 길과 중간에 쉴 곳이 필요해요.',
    missions: [
      '공원 안내 지도 단서를 눌러 실물로 크게 확인하기',
      '지우·서연·도윤의 이유를 함께 들으며 경로 이야기하기',
      '⚡ 돌발! 쉼터 정비 안내판을 확인하고 경로 바꾸기',
      '경로 배치 보드로 쉼터 → 호수 데크 → 출구 경로 완성하기',
      '모두 함께 호수 데크에 도착해 웃는 얼굴 확인하기',
    ],
  },
  items: {
    'f02-map': { icon: '🗺️', name: '공원 안내 지도' },
    'f02-sign': { icon: '🚧', name: '쉼터 정비 안내판' },
  },
  surpriseItem: 'f02-sign',
  surpriseFlash: '반대편 쉼터가 정비 중이래요! 안내판을 확인해요.',
  actors: [
    { id: 'wheel', name: '지우', pic: 'wheel' },
    { id: 'girl', name: '서연', pic: 'girl' },
    { id: 'boy', name: '도윤', pic: 'boy' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    wheel: '지우: “호수가 보고 싶어! 빨리 가자.”',
    girl: '서연: “햇빛이 따가워. 그늘에서 좀 쉬고 싶어.”',
    boy: '도윤: “숲 계단 지름길이 제일 빠르다니까!”',
    mteacher: '민준 선생님: “다들 이유가 있네요. 순서대로 정해 봐요.”',
    fteacher: '하은 선생님: “안내판에 뭐라고 적혀 있는지 같이 볼까요?”',
  },

  turns: {
    t1: {
      whoId: 'wheel', who: '지우', expr: '😄',
      text: '“나 호수 꼭 보고 싶어! 빨리 데크로 가자.”',
      tip: '지우는 빨리 가고 싶어 해요. 어떻게 말할까요?',
      opts: [
        G('좋아! 그런데 휠체어로 갈 수 있는 길인지 지도부터 보자.', '맞다, 안내 지도부터 같이 보자!', 't2'),
        B('호수는 나중에, 일단 계단 지름길로 가자.',
          { whoId: 'wheel', expr: '😨', text: '계단은… 내가 못 올라가.' },
          ['아, 미안! 안내 지도에서 턱 없는 길부터 찾자.', '좋아, 평지 길로 가자.', '그럼 지우는 여기서 쉬고 있어.', '지우가 소외감을 느껴요. 함께 갈 길을 찾아요.', '계단이 제일 빨라.', '빠른 길보다 함께 갈 수 있는 길이 먼저예요.']),
        B('빨리 가려면 지우는 여기서 좀 쉬고 있지?',
          { whoId: 'wheel', expr: '😞', text: '…그럼 나는 여기 있을게.' },
          ['같이 가자! 휠체어로 갈 수 있는 길을 찾아볼게.', '그래, 함께 가는 길을 찾아보자.', '아니, 여기 있을게.', '같이 못 가면 지우만 계속 빠져요.', '그럼 호수는 우리끼리 보고 올게.', '함께 가는 게 목표예요.']),
      ],
    },
    t2: {
      whoId: 'girl', who: '서연', expr: '🙁',
      text: '“나는 햇빛이 너무 따가워. 그늘 쉼터에서 좀 쉬었다 가면 안 될까?”',
      tip: '서연이는 그늘이 필요해요. 어떤 방법이 있을까요?',
      opts: [
        G('지도에 입구 그늘 쉼터가 있대. 거기서 먼저 쉬었다 가자.', '좋아! 입구 그늘 쉼터에서 쉬고 출발하자.', 't3'),
        B('쉴 시간에 갔다 오면 늦어. 그냥 가자.',
          { whoId: 'girl', expr: '😟', text: '그럼 나는 힘들면 혼자 쉴게…' },
          ['미안, 쉴 곳도 넣자. 입구 그늘 쉼터가 있대.', '그래, 쉬었다 가자.', '쉴 시간은 없어.', '서연이가 지쳐요. 쉬는 곳을 넣어요.', '그럼 쉼터는 빼고 가자.', '그럼 서연이만 계속 힘들어요.']),
        B('그럼 쉼터는 빼고 호수만 보고 오자.',
          { whoId: 'girl', expr: '😞', text: '…그래, 그럼 나는 참을게.' },
          ['같이 쉴 곳을 찾자. 지도에 그늘 쉼터가 있어.', '그래, 그렇게 하자.', '쉴 곳은 빼자.', '서연이가 계속 참아야 해요.', '그럼 오늘은 가지 말자.', '가는 방법을 찾으면 돼요.']),
      ],
    },
    t3: {
      whoId: 'boy', who: '도윤', expr: '🤔',
      text: '“쉼터에서 쉬면 시간이 없어. 숲 계단 지름길이 제일 빨라!”',
      tip: '도윤이는 빠른 길을 원해요. 지우도 갈 수 있어야 해요.',
      opts: [
        G('빠른 길도 좋지만, 지우가 갈 수 있는 평지 수변길로 가자. 호수 바로 옆이야.', '그래, 호수 옆 평지 길이면 나도 구경 잘 되겠다!', 't4'),
        B('그래, 계단 지름길이 제일 빠르니까 그걸로 가자.',
          { whoId: 'wheel', expr: '😟', text: '계단은… 내가 못 올라가.' },
          ['미안, 평지 길로 가자. 지도에 턱 없는 길이 있대.', '그래, 평지 길로 가자.', '계단이 빠르잖아.', '지우가 못 가요.', '그럼 지우는 여기서 기다려.', '함께 가야 해요.']),
        B('도윤이 혼자 계단으로 먼저 가.',
          { whoId: 'boy', expr: '😟', text: '같이 가려고 온 건데… 나 혼자 가면 무슨 재미야.' },
          ['같이 가자. 평지 수변길도 호수 옆이라 좋아.', '그래, 같이 가자.', '혼자 먼저 가.', '따로 가면 같이 노는 게 아니에요.', '그럼 계단은 빼고 다 같이 가자.', '그래, 함께 가는 길을 찾아요.']),
      ],
    },
    t4: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🙂',
      text: '“다들 이유가 있네요. 쉬는 곳과 가는 길, 가는 순서를 함께 정해 볼까요?”',
      tip: '민준 선생님이 정리를 도와줘요. 이제 순서를 정해요.',
      opts: [
        G('네! 그런데 그 전에 안내판에 뭐라고 적혀 있는지 확인해 볼게요.', '좋아요. 그럼 안내판부터 같이 확인해요.', 't5'),
        B('네, 그냥 계단 지름길로 가요.',
          { whoId: 'mteacher', expr: '😟', text: '잠깐, 지우가 갈 수 있는 길인지 먼저 확인해 볼까요?' },
          ['잠깐, 지우가 갈 수 있는 길인지 먼저 확인할게요.', '좋아요, 같이 확인해요.', '계단이 빠르니까요.', '지우가 못 가는 길이에요.', '그럼 다 같이 못 가요.', '모두 갈 수 있는 길을 찾아요.']),
        B('쉴 곳은 필요 없어요. 바로 데크로 가요.',
          { whoId: 'mteacher', expr: '😟', text: '서연이와 지우가 힘들어질 수 있어요. 쉴 곳도 한번 봐요.' },
          ['쉴 곳도 챙겨야 해요. 안내판을 같이 볼게요.', '좋아요, 같이 볼게요.', '쉴 곳은 빼요.', '서연이와 지우가 힘들어져요.', '그럼 다 같이 가지 말아요.', '방법을 찾아봐요.']),
      ],
    },
    t5: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 안내판에 <b>쉼터 정비 중</b>이라고 적혀 있어요! 오늘 12시부터 5시까지 반대편 쉼터는 못 써요.”',
      tip: '⚡ 돌발! 정비 중인 쉼터를 피해 경로를 다시 짜요.',
      opts: [
        G('그럼 입구 그늘 쉼터에서 쉬고, 호수 수변길로 데크까지 가자.', '좋아! 열린 쉼터로 경로를 바꾸자. 순서표를 만들자!', '@board'),
        B('그냥 정비 중인 쉼터에서 쉬자.',
          { whoId: 'fteacher', expr: '😟', text: '안전선이 쳐져 있어서 들어갈 수 없어요.' },
          ['그럼 열린 입구 그늘 쉼터에서 쉬어요.', '좋아요, 열린 쉼터로 가요.', '그냥 들어가서 쉬자.', '안전선 안에는 들어갈 수 없어요.', '쉴 곳은 빼고 가자.', '지우가 힘들어질 수 있어요.']),
        B('쉴 곳은 빼고 데크까지만 다녀오자.',
          { whoId: 'wheel', expr: '😟', text: '가는 길에 힘들면 어떡하지…' },
          ['열린 쉼터를 넣자. 입구 그늘 쉼터가 열려 있대.', '좋아, 열린 쉼터로 가자.', '쉴 곳 없이 가자.', '지우가 힘들어질 수 있어요.', '그럼 호수는 다음에 가자.', '다음에 가면 오늘은 아무것도 못 해요.']),
      ],
    },
  },

  board: {
    type: 'route', title: '산책 경로 배치 보드',
    q: '입구에서 출구까지, 모두가 걸을 수 있는 순서대로 놓아요.',
    slots: ['첫째', '둘째', '마지막'],
    cards: [
      { id: 'open', ic: '⛱️', t: '입구 그늘 쉼터' },
      { id: 'deck', ic: '🌊', t: '호수 전망 데크 (평지)' },
      { id: 'exit', ic: '🚪', t: '출구' },
      { id: 'closed', ic: '🚧', t: '반대편 쉼터 (정비 중)' },
      { id: 'stairs', ic: '🪜', t: '숲 계단 지름길' },
    ],
    answer: ['open', 'deck', 'exit'],
    hint: '정비 중인 곳과 계단은 빼요.',
    go: '경로 완성!', doneMsg: '모두가 쉬면서 호수를 보는 길을 정했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '지우': '😄', '서연': '🙁', '도윤': '🤔', '민준 선생님': '🙂', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f02-map'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 공원 입구 입장하기', done: s.turnMode !== 'entry' },
      { t: '② 안내 지도에서 평지 길·쉼터 찾기', done: this.cluesLeft(s) === 0 },
      { t: '③ 지우·서연·도윤과 경로 이야기', done: s.surpriseDone || ['t4', 't5'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 쉼터 정비 안내판 확인', done: s.surpriseDone },
      { t: '⑤ 산책 경로 배치 보드 완성', done: !!s.boardDone },
      { t: '⑥ 호수 데크 도착 확인하기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f02-map', x: 41, y: 38, label: '공원 안내 지도', icon: '🗺️', done: has('f02-map'), urgent: !has('f02-map') },
    ];
    if (s.cut === 'd' && s.surpriseDone) return [
      { id: 'f02-sign', x: 81, y: 50, label: '쉼터 정비 안내판', icon: '🚧', done: has('f02-sign'), urgent: !has('f02-sign') },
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
      return { title: '🤝 합의 보드', body: `<div class="dock-wait"><div class="dw-ic">🗺️</div><b>산책 경로 배치 보드</b><p>친구들과 이야기를 마치면<br>여기서 경로 카드를 순서대로 놓아요.</p></div>`, note: '' };
    }
    return { title: '🗺️ 산책 경로 배치 보드', body: BOARD.html(), note: '카드를 눌러 차례대로 놓거나, 슬롯으로 끌어다 놓아요' };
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
    SIM.setExpr('하은 선생님', '😊'); SIM.setExpr('지우', '😄'); SIM.setExpr('서연', '😊'); SIM.setExpr('도윤', '😊'); SIM.setExpr('민준 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '입구 그늘 쉼터에서 한숨 돌리고, 평지 수변길로 호수 전망 데크까지 왔어요. 지우도 서연이도 도윤이도 모두 웃는 산책이 됐어요!',
      tip: '열린 쉼터 + 평지 수변길 + 호수 데크 = 모두가 함께!', opts: [{ t: '🎉 호수 데크 도착 결과 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🗺️ 함께 길을 찾은 산책 달인' : n === 1 ? '🗺️ 고쳐서 함께 간 조율 달인' : '🗺️ 끝까지 해낸 산책 도전자';
    const sum = [
      '휠체어로 갈 수 있는 평지 길을 안내 지도에서 확인했어요',
      '⚡ 돌발: 반대편 쉼터 정비 중 → 입구 그늘 쉼터로 바꿨어요',
      '경로: 입구 그늘 쉼터 → 호수 전망 데크(평지 수변길) → 출구',
      '빠른 계단 대신 모두가 걸을 수 있는 수변길을 골랐어요',
      n === 0 ? '실수 없이 한 번에 합의했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '호수 데크 도착!', sum: sum });
  },
};

window.L10_SIM_CTRL.F02 = F02;
