/* ============================================================
   실전 6 (F06) · [지역사회] 학원 앞 낯선 제안과 안전한 이동
   컷: a 학원 정문 출발 → b 학원 앞길·안전 귀가 지도/편의점 안내 → c 낯선 제안 대화
       → d 돌발(계속 따라옴) → e 오선택(어두운 길) → f 편의점 도착·안전 점검 → g 안전 귀가 확인
   ============================================================ */
'use strict';

const F06 = {
  id: 'F06', badge: '⭐ 실전 적용 6', isGeneralization: true, short: '학원 앞 낯선 제안',
  title: '학원 앞길 낯선 제안과 안전한 이동',
  loc: '늘봄학원 정문 → 편의점 앞길', time: '밤 20:10',
  world: 'img/3d/bg-convenience-store.jpg',
  cuts: { a: 'img/3d/bg-convenience-store.jpg', b: 'img/f05-b.jpg', c: 'img/f05-c.jpg', d: 'img/f05-d.jpg', e: 'img/f05-e.jpg', f: 'img/f05-f.jpg', g: 'img/f05-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 출발 · 학원 정문', b: '② 학원 앞길 · 안전 귀가 지도', c: '③ 대화 · 낯선 사람의 제안',
    d: '④ 돌발 · 계속 따라와요', e: '⑤ 오선택 · 어두운 길', f: '⑥ 안전 확인 · 편의점 도착', g: '⑦ 마무리 · 안전 귀가 확인',
  },
  entryText: '밤 8시, 학원 정문 앞에 서 있어요. 가로등이 켜지고, 길 건너 편의점이 환하게 빛나요. 서하가 손을 흔들며 먼저 가고, 길 모퉁이에 낯선 사람이 서 있어요.',
  exploreText: '정문 옆 게시판의 안전 귀가 경로 지도와 편의점 창의 안내를 눌러 크게 확인해요.',
  boardText: '학원을 마치고 집에 가는 길에 안전하게 이동했는지 점검표로 하나씩 확인해요.',
  intro: {
    situation: '밤 8시, 학원을 마치고 집에 가는 길이에요. 길 모퉁이에서 낯선 사람이 “집까지 차로 데려다주겠다”며 다급하게 말을 걸어요. 거리를 두고 단호하게 거절한 뒤, 사람이 있는 밝은 편의점으로 이동해 보호자·선생님께 연락해요.',
    missions: [
      '학원 정문에서 출발해 안전 귀가 지도와 편의점 안내 확인하기',
      '낯선 사람의 제안에서 위험 신호를 알아차리고 거절하기',
      '⚡ 돌발! 계속 따라올 때: 뒤돌아보지 말고 거리를 두고 이동하기',
      '편의점 등 사람이 있는 밝은 곳으로 들어가기',
      '하굣길 안전 이동 점검표 확인하기',
      '편의점에서 보호자·선생님께 연락하고 안전하게 귀가하기',
    ],
  },
  items: {
    'f05-map': { icon: '🗺️', name: '안전 귀가 경로 지도' },
    'f05-store': { icon: '🏪', name: '편의점 안전 지킴이 안내' },
  },
  surpriseItem: 'f05-map',
  surpriseFlash: '낯선 사람이 계속 따라와요! 뒤돌아보지 말고 밝은 편의점 쪽으로 이동해요.',
  actors: [
    { id: 'stranger', name: '낯선 사람', pic: null, em: '🧍' },
    { id: 'girl', name: '서하', pic: 'girl' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'wheel', name: '도윤', pic: 'wheel' },
  ],
  ambient: {
    stranger: '낯선 사람: “학생, 잠깐만. 같이 갈 데가 있는데…”',
    girl: '서하: “편의점 쪽으로 가! 사람이 많아!”',
    fteacher: '하은 선생님: “어려우면 편의점 직원에게 도움을 요청해요.”',
    mteacher: '민준 선생님: “큰길과 편의점 쪽이 밝고 사람이 많아요.”',
    wheel: '도윤: “혼자 말다툼하지 말고 사람 있는 곳으로 가자.”',
  },

  turns: {
    t1: {
      whoId: 'stranger', who: '낯선 사람', face: '🧍', expr: '😊',
      text: '“학생, 잠깐. 내가 네 엄마 친구야. 밤에는 위험하니까 차로 집까지 데려다줄게. 어서 타.”',
      tip: '밤길, 모르는 사람의 “차로 데려다줄게” 제안 — 어떻게 할까요?',
      opts: [
        G('한 걸음 물러나 “싫어요. 저는 가지 않을게요.”라고 말하고, 편의점 쪽으로 갈게요.', '…왜 이렇게 겁이 많아? 잠깐만 오면 되는데.', 't2'),
        B('아는 사람이 누군데요? 같이 가 볼게요.',
          { whoId: 'stranger', expr: '😏', text: '그래, 이쪽으로 오면 돼.' },
          ['미안해요. 저는 가지 않을게요. 사람 많은 곳으로 갈게요.', '아, 그렇구나. 이쪽으로 가자.', '모르는 사람이 말한 차는 절대 타지 않아요.', '부모님이 모르는 차는 타지 않아요.', '그럼 차는 안 탈게요. 계속 걸을게요.', '그래도 혼자 따라가면 위험해요.']),
        B('차가 있으면 빠르니까 탈게요.',
          { whoId: 'stranger', expr: '😏', text: '좋아, 어서 타. 부모님께는 비밀로 해.' },
          ['“비밀로 하자”는 말은 위험 신호예요. 저는 안 탈게요.', '아, 비밀은 안 돼요. 안 탈게요.', '빠르니까 타는 게 나아요.', '비밀을 만들려는 사람은 조심해야 해요.', '그럼 조금만 태워 주세요.', '짧아도 허락 없는 차는 타지 않아요.']),
      ],
    },
    t2: {
      whoId: 'stranger', who: '낯선 사람', face: '🧍', expr: '😠',
      text: '“잠깐만 오면 되는데 왜 그래? 내가 화내기 전에 같이 가자.”',
      tip: '⚡ 돌발! 상대가 화를 내며 다가와요. 어떻게 할까요?',
      opts: [
        G('대답하지 않고 두 팔 길이 이상 떨어져 편의점으로 빠르게 걸어가요.', '…이, 이상한 애네.', 't3'),
        B('화가 날 것 같으니까 같이 가요.',
          { whoId: 'stranger', expr: '😏', text: '그래, 처음부터 그렇게 나오지.' },
          ['싫어요! 저는 가지 않아요. 편의점으로 갈게요.', '아, 그래도 갈게요.', '화가 나면 어쩌지.', '상대가 화를 내도 따라가지 않아요.', '그럼 큰 소리로 지를게요.', '사람 있는 곳으로 빠르게 가요.']),
        B('큰 소리로 화를 내며 상대를 밀쳐요.',
          { whoId: 'stranger', expr: '😡', text: '뭐야, 너!' },
          ['미안해요. 말다툼하지 않고 편의점으로 갈게요.', '…알았어. 이쪽으로 가자.', '밀쳐서 쫓아내야 해요.', '상대를 자극하면 다칠 수 있어요.', '그럼 가만히 서 있을게요.', '사람 있는 곳으로 가야 해요.']),
      ],
    },
    t3: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '“어? 여기까지 잘 왔구나. 편의점 안은 밝고 직원분이 계셔. 이제 어떻게 할까?”',
      tip: '편의점에 도착했어요. 이제 무엇을 할까요?',
      opts: [
        G('편의점 직원에게 상황을 말하고, 보호자께 연락해 주실 수 있는지 부탁할게요.', '물론이죠. 안쪽 안전한 곳에서 잠시 앉아 기다려요.', '@board'),
        B('괜찮아요. 연락은 안 해도 돼요.',
          { whoId: 'fteacher', expr: '😟', text: '보호자와 선생님은 네가 어디 있는지 꼭 알아야 해요.' },
          ['알겠어요. 보호자께 연락드릴게요.', '네, 연락할게요.', '별일 없을 거예요.', '어른이 안전한지 확인해 줘야 해요.', '그럼 그냥 집에 갈게요.', '혼자 가지 말고 연락해요.']),
        B('그 사람 얘기는 다 끝났어요. 그냥 집에 갈게요.',
          { whoId: 'fteacher', expr: '😟', text: '그 사람이 아직 근처에 있을 수 있어요. 연락하고 함께 가요.' },
          ['맞아요. 연락하고 안전하게 갈게요.', '네, 기다릴게요.', '금방 갈 수 있어요.', '혼자 가면 위험할 수 있어요.', '그럼 여기서 살게요.', '보호자께 연락해요.']),
      ],
    },
  },

  board: {
    type: 'check', title: '하굣길 안전 이동 점검표',
    hint: '안전하게 이동한 항목만 모두 체크해요.',
    q: '낯선 제안을 받은 뒤 안전하게 이동했는지 확인할 항목을 모두 체크해요.',
    checks: [
      { t: '낯선 사람의 제안을 “싫어요”라고 분명히 거절했다', ok: true },
      { t: '두 팔 길이 이상 거리를 두고 이동했다', ok: true },
      { t: '편의점처럼 사람이 있는 밝은 곳으로 이동했다', ok: true },
      { t: '편의점 직원에게 말하고 보호자·선생님께 연락했다', ok: true },
      { t: '아무도 없는 골목으로 가서 혼자 걸었다', ok: false, why: '사람이 없는 곳은 도움이 필요할 때 어려워요.' },
      { t: '상대를 밀치며 큰 소리로 따졌다', ok: false, why: '상대를 자극하면 다칠 수 있어요.' },
    ],
    go: '이대로 확인!',
    doneMsg: '하굣길 안전 이동 점검을 모두 확인했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '낯선 사람': '😊', '서하': '😊', '하은 선생님': '🙂', '민준 선생님': '🙂', '도윤': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f05-map', 'f05-store'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 학원 정문에서 출발하기', done: s.turnMode !== 'entry' },
      { t: '② 안전 귀가 지도·편의점 안내 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 낯선 제안 거절·거리 두기', done: s.surpriseDone || ['t2', 't3'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 계속 따라올 때 대처', done: s.surpriseDone },
      { t: '⑤ 편의점으로 이동·연락', done: s.boardDone || s.turnId === 't3' },
      { t: '⑥ 하굣길 안전 이동 점검', done: !!s.boardDone },
      { t: '⑦ 보호자 연락·안전 귀가 확인', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f05-map', x: 19.5, y: 47, label: '안전 귀가 경로 지도', icon: '🗺️', done: has('f05-map'), urgent: !has('f05-map') },
      { id: 'f05-store', x: 72, y: 40, label: '편의점 안전 지킴이 안내', icon: '🏪', done: has('f05-store'), urgent: !has('f05-store') },
    ];
    return [];
  },
  faces(s) {
    const t = s.talk;
    return this.actors.map(a => ({
      id: a.id, name: a.name, pic: a.pic, em: a.em || null,
      expr: s.exprs[a.name] || '🙂',
      tone: /😤|😒|😞|😟|😨|😰|😖|😠|😡/.test(s.exprs[a.name] || '') ? 'bad' : (/😊|🤝|😄/.test(s.exprs[a.name] || '') ? 'good' : ''),
      active: !!(t && t.whoId === a.id),
    }));
  },
  dlg(s) { return SIM.defaultDlg(this, s); },
  dock(s) {
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '🛡️ 안전 확인 보드', body: `<div class="dock-wait"><div class="dw-ic">🏪</div><b>하굣길 안전 이동 점검표</b><p>편의점에 도착하면 여기서<br>안전 항목을 확인해요.</p></div>`, note: '' };
    }
    return { title: '✅ 하굣길 안전 이동 점검표', body: BOARD.html(), note: '안전한 항목을 눌러 체크하고 [이대로 확인]을 눌러요' };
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
    if (next === 't3') {
      SIM.setCut('f');
      SIM.setExpr('서하', '😊'); SIM.setExpr('하은 선생님', '😊');
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true; s.phase = 'final';
    SIM.setCut(this.cutWin);
    SIM.setExpr('하은 선생님', '🤝'); SIM.setExpr('서하', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '보호자께 연락했어요. 밝은 편의점에서 직원분과 함께 기다려 준 덕분에 안전하게 집으로 갈 수 있어요.',
      tip: '정문 출발 → 귀가 지도 확인 → 제안 거절 → 거리 두기 → 편의점 이동·연락 → 안전 귀가까지 해냈어요!', opts: [{ t: '🎉 안전 귀가 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🛡️ 하굣길 안전 달인' : n === 1 ? '🛡️ 고쳐서 안전하게 귀가한 용기' : '🛡️ 끝까지 해낸 안전 귀가 도우미';
    const sum = [
      '모르는 사람의 “차로 태워 줄게·비밀로 하자” 제안을 거절했어요',
      '두 팔 길이 이상 거리를 두고 뒤돌아보지 않고 이동했어요',
      '편의점처럼 사람이 있는 밝은 곳으로 들어갔어요',
      '편의점 직원에게 말하고 보호자·선생님께 연락했어요',
      n === 0 ? '실수 없이 한 번에 안전하게 귀가했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '하굣길 안전 귀가 완료!', sum: sum });
  },
};

window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
window.L01_SIM_CTRL.F06 = F06;
