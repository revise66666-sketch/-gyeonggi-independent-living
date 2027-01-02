/* ============================================================
   실전 4 (F04) · [지역사회] 처음 온 지역사회 주민센터 탐방
   컷: a 주민센터 입구 출발 → b 로비 안으로·안내도/공사 안내 → c 봉사자 김순자에게 길 묻기
       → d 돌발(2층 복도 공사·젖은 바닥) → e 오선택 → f 안전한 길 보드 → g 프로그램실 도착·나가기
   ============================================================ */
'use strict';

const F04 = {
  id: 'F04', badge: '⭐ 실전 적용 4', isGeneralization: true, short: '주민센터 탐방',
  title: '처음 온 주민센터 민원실 탐방',
  loc: '새솔동 주민센터 1층 민원실 → 2층 프로그램실', time: '오전 10:40',
  world: 'img/gen/l01-f04.jpg',
  cuts: { a: 'img/w-f04.jpg', b: 'img/f04-b.jpg', c: 'img/f04-c.jpg', d: 'img/f04-d.jpg', e: 'img/f04-e.jpg', f: 'img/f04-f.jpg', g: 'img/f04-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 출발 · 주민센터 입구', b: '② 안으로 · 로비 안내도', c: '③ 대화 · 봉사자 김순자에게 묻기',
    d: '④ 돌발 · 2층 복도 공사', e: '⑤ 오선택 · 멈춘 복도', f: '⑥ 안전 확인 · 주민센터 속 길', g: '⑦ 마무리 · 프로그램실 도착',
  },
  entryText: '처음 온 새솔동 주민센터 입구에 서 있어요. 밝은 로비에 안내 데스크가 있고, 벽면에 큰 안내도와 초록색 비상구 표지가 보여요. 안으로 들어가 주변을 살펴요.',
  exploreText: '로비 안으로 들어가요. 벽의 층별 안내도와 입간판의 공사 안내를 눌러 크게 확인해요.',
  boardText: '로비에서 2층 프로그램실까지 가는 안전한 길을 순서대로 놓아요.',
  intro: {
    situation: '처음 온 주민센터에 왔어요. 2층 프로그램실에 가야 하는데, 1층 안내도와 공사 안내를 확인하고 안내 자원봉사자에게 길을 물어야 해요. 2층 복도는 공사 중이고 엘리베이터도 점검 중이라 젖은 바닥과 안전선이 있어요.',
    missions: [
      '주민센터 입구에서 출발해 로비 안으로 들어가기',
      '단서(층별 안내도·2층 복도 공사 안내)를 눌러 크게 확인하기',
      '봉사자 김순자에게 어디에 있는지, 어디로 가는지 말하고 길 묻기',
      '⚡ 돌발! 2층 복도 공사·젖은 바닥 → 안전선 밖으로 우회하기',
      '안전한 길 보드로 이동 순서 4단계 완성하기',
      '프로그램실에 도착하고 안내에 따라 나오기',
    ],
  },
  items: {
    'f04-map': { icon: '🗺️', name: '주민센터 층별 안내도' },
    'f04-notice': { icon: '🚧', name: '2층 복도 공사 안내' },
  },
  surpriseItem: 'f04-notice',
  surpriseFlash: '2층 복도 공사 중에 엘리베이터까지 점검 중이에요! 안전선 밖 임시 경사로로 우회해야 해요.',
  actors: [
    { id: 'fteacher', name: '봉사자 김순자', pic: 'gen01' },
    { id: 'boy', name: '민준', pic: 'boy' },
    { id: 'girl', name: '서하', pic: 'girl' },
    { id: 'wheel', name: '도윤', pic: 'wheel' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
  ],
  ambient: {
    fteacher: '봉사자 김순자: “처음 오셨나요? 어디로 가시는지 말해 주세요.”',
    boy: '민준: “안내도가 있네. 2층 프로그램실은 어디 있지?”',
    girl: '서하: “비상구 표지가 저쪽 벽에 있어.”',
    wheel: '도윤: “승강기와 완만한 경사로가 있어. 같이 확인하자.”',
    mteacher: '민준 선생님: “모르는 곳에서는 직원에게 묻는 게 가장 빨라요.”',
  },

  turns: {
    t1: {
      whoId: 'fteacher', who: '봉사자 김순자', expr: '🙂',
      text: '“어서 와요, 학생. 처음 왔지요? 어디에 있다가 어디로 가려고 해요?”',
      tip: '어디에 있고 어디로 가는지 말하며 길을 물어요.',
      opts: [
        G('로비 안내 데스크 앞에 있고, 2층 프로그램실에 가려고 해요. 가는 길을 알려 주실 수 있나요?', '프로그램실은 2층 오른쪽 끝이에요. 그런데 가운데 복도는 공사 중이에요.', 't2'),
        B('그냥 혼자 찾아볼게요.',
          { whoId: 'fteacher', expr: '😟', text: '처음 오면 길을 잃기 쉬워요. 어디로 가는지 말해 주세요.' },
          ['2층 프로그램실에 가려고 해요. 길을 알려 주세요.', '네, 말씀드릴게요.', '괜찮아요, 혼자 갈래요.', '모르는 곳에서는 직원에게 물어요.', '그럼 아무 데나 가 볼게요.', '헤매지 않게 길을 물어요.']),
        B('여기가 어디예요? 아무 데나 가면 돼요.',
          { whoId: 'fteacher', expr: '🙂', text: '어디로 가는지 알려 주시면 정확히 안내해 드릴게요.' },
          ['2층 프로그램실에 가려고 해요. 알려 주세요.', '네, 다시 말씀드릴게요.', '아무 데나 가고 싶어요.', '목적지를 말해야 길을 안내해 줘요.', '그럼 그냥 나갈게요.', '가고 싶은 곳을 말해요.']),
      ],
    },
    t2: {
      whoId: 'fteacher', who: '봉사자 김순자', expr: '😨',
      text: '“2층 복도가 공사 중인데 엘리베이터도 오늘 점검 중이에요. 바닥도 젖어 있어요. 어떻게 갈까요?”',
      tip: '⚡ 돌발! 2층 복도 공사에 엘리베이터 점검까지. 어떻게 갈까요?',
      opts: [
        G('안전선 밖 우회 길로 돌아가고, 젖은 바닥은 천천히 조심해서 걷겠습니다.', '좋아요. 오른쪽 우회 길로 가면 프로그램실에 도착해요.', 't3'),
        B('가까우니까 안전선 안으로 그냥 지나갈게요.',
          { whoId: 'fteacher', expr: '😟', text: '안전선 안은 공사 구역이에요. 바닥이 젖고 자재가 있어요.' },
          ['알겠습니다. 안전선 밖으로 돌아갈게요.', '네, 우회할게요.', '살짝만 지나갈게요.', '안전선 안은 들어가면 안 돼요.', '그럼 가지 않을게요.', '우회 길이 있어요.']),
        B('빨리 가려고 젖은 바닥을 뛰어서 지나갈게요.',
          { whoId: 'fteacher', expr: '😟', text: '젖은 바닥에서 뛰면 미끄러져요.' },
          ['천천히 우회 길로 가겠습니다.', '네, 조심히 갈게요.', '금방이에요.', '미끄러지면 다쳐요.', '그럼 나중에 올게요.', '천천히 가면 돼요.']),
      ],
    },
    t3: {
      whoId: 'boy', who: '민준', expr: '😅',
      text: '“야, 안전선 안이 더 가까워 보여. 그냥 넘어가면 안 될까?”',
      tip: '가까워도 안전선 안으로 들어가면 안 돼요.',
      opts: [
        G('안전선은 들어가면 안 되는 경계야. 안내받은 우회 길로 가자.', '…그래, 말해 줘서 고마워. 우회 길로 가자.', 't4'),
        B('좋아, 아무도 없으니까 같이 넘어가자.',
          { whoId: 'boy', expr: '😨', text: '어… 바닥에 물이 고여 있고 자재가 있잖아!' },
          ['위험해! 돌아 나오자. 우회 길로 가자.', '응, 빨리 빠져나오자.', '이미 왔으니 지나가자.', '안전선 안은 공사 구역이에요.', '그럼 뛰어서 지나가자.', '뛰면 미끄러져요. 나와요.']),
        B('한 발만 걸치고 보고 오면 돼.',
          { whoId: 'boy', expr: '😟', text: '안전선은 넘으면 안 된대. 우회 길로 가자.' },
          ['맞아, 우회 길로 가자.', '응, 안내대로 가자.', '금방 보고 올게.', '안전선 안에는 들어가지 않아요.', '그럼 오늘은 그만두자.', '우회하면 프로그램실에 갈 수 있어요.']),
      ],
    },
    t4: {
      whoId: 'fteacher', who: '봉사자 김순자', expr: '😊',
      text: '“우회 길을 따라오니 프로그램실에 잘 도착했네요. 이제 안내대로 다시 로비로 나가요.”',
      tip: '도착 확인 → 안내에 따라 나가기.',
      opts: [
        G('네! 프로그램실에 도착한 걸 확인했어요. 이제 안내받은 길로 로비까지 안전하게 나갈게요.', '좋아요! 나가는 길도 우회 길로 천천히 가요.', '@board'),
        B('도착했으니 여기서 마음대로 뛰어놀게요.',
          { whoId: 'fteacher', expr: '😟', text: '공사 구간 근처에서는 뛰지 말아요. 안내를 따라요.' },
          ['미안해요. 안내를 따를게요.', '네, 조용히 따라갈게요.', '여긴 도착했잖아요.', '공사 구간 근처에서는 뛰면 위험해요.', '그럼 그냥 나갈게요.', '안전하게 나가는 것도 확인해요.']),
        B('나가는 길은 몰라도 그냥 아무 문으로나 나갈게요.',
          { whoId: 'fteacher', expr: '😟', text: '모르는 문은 위험할 수 있어요. 안내받은 길로 나가요.' },
          ['안내받은 길로 나갈게요.', '네, 우회 길로 나갈게요.', '아무 문이나 괜찮아요.', '모르는 곳은 안내를 따라요.', '그럼 못 나가요.', '안내를 따르면 나갈 수 있어요.']),
      ],
    },
  },

  board: {
    type: 'route', title: '주민센터 안전한 길 보드',
    hint: '안내도 확인 → 직원에게 묻기 → 우회 길 → 도착 확인 순서로 놓아요.',
    q: '주민센터 로비에서 2층 프로그램실까지 가는 안전한 순서대로 카드를 놓아요.',
    slots: ['① 로비 입구', '② 안내 데스크', '③ 2층 복도', '④ 프로그램실 도착'],
    cards: [
      { id: 'a', ic: '🧭', t: '층별 안내도로 비상구·승강기 확인하기' },
      { id: 'b', ic: '🙋', t: '봉사자 김순자에게 가는 길 묻기' },
      { id: 'c', ic: '🚧', t: '안전선 밖 우회 길로 돌아가기' },
      { id: 'd', ic: '🚪', t: '프로그램실 도착 확인하고 들어가기' },
      { id: 'x', ic: '⚠️', t: '안전선 안으로 지나가기', why: '안전선 안은 공사 구역이에요.' },
      { id: 'y', ic: '🔑', t: '문을 하나씩 열며 찾아보기', why: '허락 없이 방문을 열지 말고 직원에게 물어요.' },
    ],
    answer: ['a', 'b', 'c', 'd'],
    go: '이 순서로 이동!',
    doneMsg: '주민센터에서 안전하게 이동하는 순서를 완성했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '봉사자 김순자': '🙂', '민준': '😅', '서하': '🙂', '도윤': '🙂', '민준 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f04-map', 'f04-notice'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 주민센터 입구에서 출발하기', done: s.turnMode !== 'entry' },
      { t: '② 안으로 들어가 단서 2개 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 봉사자 김순자에게 길 묻기', done: s.surpriseDone || ['t2', 't3', 't4'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 2층 복도 공사·젖은 바닥', done: s.surpriseDone },
      { t: '⑤ 안전선 밖 우회 길로 이동', done: s.turnId === 't4' || s.boardDone },
      { t: '⑥ 안전한 길 보드 완성', done: !!s.boardDone },
      { t: '⑦ 프로그램실 도착·안내 따라 나가기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f04-map', x: 29, y: 36, label: '층별 안내도', icon: '🗺️', done: has('f04-map'), urgent: !has('f04-map') },
      { id: 'f04-notice', x: 39.5, y: 45, label: '2층 복도 공사 안내', icon: '🚧', done: has('f04-notice'), urgent: !has('f04-notice') },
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
      return { title: '🛡️ 안전 확인 보드', body: `<div class="dock-wait"><div class="dw-ic">🧭</div><b>주민센터 안전한 길 보드</b><p>대화를 마치면 여기서<br>이동 순서를 놓아요.</p></div>`, note: '' };
    }
    return { title: '🗺️ 주민센터 안전한 길 보드', body: BOARD.html(), note: '카드를 눌러 차례대로 놓거나, 슬롯으로 끌어다 놓아요' };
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
    if (next === 't2' && !s.surpriseDone) {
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
    SIM.setExpr('봉사자 김순자', '🤝'); SIM.setExpr('민준', '😊'); SIM.setExpr('서하', '😊'); SIM.setExpr('도윤', '😊'); SIM.setExpr('민준 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '봉사자 김순자', expr: '😊',
      text: '프로그램실에 도착했어요! 나갈 때도 우회 길로 천천히, 비상구 표지를 확인하며 로비로 나가요.',
      tip: '입구 → 로비 안내도 → 직원에게 묻기 → 돌발 공사 → 우회 길 → 도착·나가기까지 해냈어요!', opts: [{ t: '🎉 프로그램실 도착 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🧭 낯선 곳 탐방 달인' : n === 1 ? '🧭 고쳐서 길을 찾은 탐험가' : '🧭 끝까지 해낸 주민센터 탐험가';
    const sum = [
      '층별 안내도에서 비상구와 승강기를 확인했어요',
      '어디에 있고 어디로 가는지 말하며 직원에게 길을 물었어요',
      '⚡ 돌발: 2층 공사·젖은 바닥 → 안전선 밖 우회 길로 이동했어요',
      '프로그램실에 도착 확인하고 안내에 따라 나왔어요',
      n === 0 ? '실수 없이 한 번에 안전하게 탐방했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '주민센터 탐방 완료!', sum: sum });
  },
};

window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
window.L01_SIM_CTRL.F04 = F04;
