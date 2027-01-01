/* ============================================================
   실전 2 (F02) · [발목] 체육 시간 접질린 발목 — 정형외과에서 X-ray까지
   a 입구 → b 무인 키오스크 → c 대기실(돌발: X-ray 먼저!) → [안내도 보드]
     → d X-ray 촬영실 → e 진료실(결과) → f 수납·처방전 출력
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '발목 · 정형외과 X-ray',
  title: '접질린 발목 — 정형외과에서 X-ray까지',
  loc: '튼튼정형외과의원 · 1층', time: '오후 1:40',
  world: 'img/f02-a.jpg',
  cuts: { a: 'img/f02-a.jpg', b: 'img/f02-b.jpg', c: 'img/f02-c.jpg', d: 'img/f02-d.jpg', e: 'img/f02-e.jpg', f: 'img/f02-f.jpg' },
  cutBoard: 'c', cutWin: 'f',
  cutNames: {
    a: '① 입구 · 정형외과 도착', b: '② 무인 키오스크 · 접수', c: '③ 대기실 · X-ray 먼저!',
    d: '④ X-ray 촬영실', e: '⑤ 진료실 · 결과 듣기', f: '⑥ 수납 · 처방전 출력',
  },
  entryText: '체육 시간에 발목을 접질려 부었어요. 튼튼정형외과의원 입구에 도착했어요. 오늘은 혼자 와서 접수하고 촬영까지 해야 해요.',
  exploreText: '무인 키오스크 앞이에요. 키오스크 화면과 벽의 층별 안내도를 눌러 크게 확인해요.',
  boardText: '층별 안내도에서 X-ray 촬영실과 무인 수납기를 찾아 눌러요.',
  intro: {
    situation: '체육 시간에 점프하다 발목을 접질렸어요. 부어 오르고 걸을 때 아파요. 어머니와 통화해 오늘 오후 튼튼정형외과의원에 가기로 했고, 혼자 도착했어요. 무인 키오스크로 접수하고 X-ray도 찍어야 해요.',
    missions: [
      '무인 키오스크 화면과 층별 안내도 확인하기',
      '키오스크로 접수하기 (예약 확인 → 생년월일 → 번호표)',
      '⚡ 돌발! 진료 전에 X-ray 촬영실부터 찍어야 해요 → 안내도에서 찾기',
      'X-ray 촬영실에서 촬영 받기',
      '진료실에서 결과 듣고 → 수납·처방전 챙기기',
    ],
  },
  items: {
    'f02-kiosk': { icon: '🖥️', name: '무인 접수기 화면', cap: '접수기' },
    'f02-guide': { icon: '🗺️', name: '층별 안내도', cap: '안내도' },
    'f02-rx': { icon: '📄', name: '처방전', cap: '처방전' },
  },
  actors: [
    { id: 'desk', name: '접수 직원', pic: 'desk' },
    { id: 'nurse', name: '간호사', pic: 'nurse' },
    { id: 'radi', name: '방사선사', pic: 'radi' },
    { id: 'doctor', name: '정형외과 선생님', pic: 'ortho' },
  ],
  ambient: {
    desk: '접수 직원: “키오스크에서 예약 확인을 먼저 눌러요.”',
    nurse: '간호사: “부기가 있으면 X-ray부터 찍어야 해요.”',
    radi: '방사선사: “찍을 때는 움직이지 말아 주세요.”',
    doctor: '정형외과 선생님: “X-ray 결과를 같이 볼까요?”',
  },

  turns: {
    t1: {
      whoId: 'desk', who: '접수 직원', expr: '🙂',
      text: '“무인 접수기로 오셨네요. 화면에서 <b>‘예약 확인’</b>을 누르고 <b>생년월일</b>을 입력하면 돼요.”',
      tip: '키오스크 화면에서 알맞은 버튼을 고르는 순서를 말해요.',
      opts: [
        G('네, ‘예약 확인’ 누르고 생년월일을 입력할게요.', '잘하셨어요! 접수 완료! 번호표가 나오면 대기실에서 기다려 주세요.', 't2', '😊'),
        B('그냥 창구에서 접수해 주세요.',
          { expr: '😕', text: '창구는 수납·문의를 봐요. 접수는 저 키오스크로 하시면 돼요.' },
          ['아, 키오스크로 해 볼게요. 예약 확인 누르고 생년월일 넣을게요.', '좋아요! 접수 완료예요. 번호표를 받아 주세요.', '여기서 해 주시면 안 돼요?', '키오스크 접수 연습을 해 보는 게 좋아요.', '그럼 안 할게요.', '접수는 키오스크에서 할 수 있어요.']),
        B('아무 버튼이나 누르면 되나요?',
          { expr: '🤔', text: '화면에 보이는 글자를 잘 읽고 눌러야 해요.' },
          ['화면을 읽어 볼게요. ‘예약 확인’을 누르고 생년월일을 입력할게요.', '네, 접수 완료! 번호표를 받아 주세요.', '글자가 작아서 잘 모르겠어요.', '화면을 잘 읽고 눌러야 해요.', '아무거나 누를게요.', '잘못 누르면 처음부터 다시 해야 해요.']),
      ],
    },
    t2: {
      whoId: 'nurse', who: '간호사', expr: '😮',
      text: '“⚡ 잠깐요! 발목이 많이 부었네요. 진료 전에 <b>X-ray 촬영실</b>부터 찍고 와야 해요. 어느 층 어디에 있는지 안내도에서 찾아볼까요?”',
      tip: '⚡ 돌발! 진료 전 촬영 — 층별 안내도에서 찾아요.',
      opts: [
        G('네, 안내도에서 X-ray 촬영실과 나중에 수납할 무인 수납기 위치를 찾아볼게요.', '좋아요! 안내도에서 두 곳을 찾으면 바로 촬영실로 보내 드릴게요.', '@board', '🙂'),
        B('그냥 아무 문이나 열어 볼게요.',
          { expr: '😟', text: '병원이 넓어서 헤매기 쉬워요. 안내도부터 봐요.' },
          ['안내도에서 X-ray 촬영실부터 찾아볼게요.', '그래요, 찾으면 촬영실로 안내해 드릴게요.', '아무 문이나 열어 볼게요.', '안내도를 보면 빨리 찾을 수 있어요.', '물어보면서 갈게요.', '안내도에서 찾는 연습을 해 봐요.']),
        B('X-ray는 아파서 싫어요. 안 찍을래요.',
          { expr: '😟', text: '뼈가 다쳤는지 확인하려면 촬영이 꼭 필요해요.' },
          ['아파도 뼈가 괜찮은지 확인해야 하니 찍을게요.', '그래요. 촬영을 보면 정확히 알 수 있어요.', '아프면 안 찍어도 되지 않나요?', '촬영은 아프지 않고 잠깐이면 돼요.', '그럼 진료도 안 받을게요.', '원인을 알아야 제대로 치료할 수 있어요.']),
      ],
    },
    t3: {
      whoId: 'radi', who: '방사선사', expr: '🙂',
      text: '“X-ray 촬영실입니다. 발을 여기 올려 주세요. 찍을 때는 <b>움직이지 말고</b> 잠깐 숨을 참아 주세요.”',
      tip: '촬영할 때는 가만히 있어야 흔들리지 않아요.',
      opts: [
        G('네, 발을 올리고 움직이지 않고 가만히 있을게요.', '잘 찍혔어요! 결과는 진료실 선생님이 설명해 주세요. 진료실로 가세요.', 't4', '😊'),
        B('찍는 동안 발을 움직여 볼게요.',
          { expr: '😣', text: '움직이면 사진이 흔들려서 다시 찍어야 해요.' },
          ['미안해요. 이번엔 가만히 있을게요.', '이번엔 깨끗하게 찍혔어요! 진료실로 가세요.', '조금만 움직일게요.', '움직이면 다시 찍어야 해요.', '빨리 찍어 주세요.', '잠깐이면 되니까 가만히 있어요.']),
        B('빨리 찍어 주세요. 자세는 대충 할게요.',
          { expr: '😟', text: '자세가 흐트러지면 뼈가 잘 안 보여요.' },
          ['죄송해요. 발을 바르게 올리고 가만히 있을게요.', '네, 잘 찍혔어요. 진료실로 가세요.', '빨리만 찍어 주세요.', '바른 자세여야 정확히 보여요.', '그냥 대충 찍어요.', '다시 찍어야 해요. 정확하게 찍어요.']),
      ],
    },
    t4: {
      whoId: 'doctor', who: '정형외과 선생님', expr: '🙂',
      text: '“X-ray를 보니 뼈는 괜찮고 <b>인대가 살짝 늘어났어요(염좌)</b>. 오늘은 얼음찜질을 하고 며칠 쉬어야 해요.”',
      tip: '치료 방법과 주의사항을 물어봐요.',
      opts: [
        G('네, 얼음찜질은 어떻게 해야 하나요? 비급여 치료도 꼭 해야 하나요?', '하루 3~4번, 15분씩 수건을 대고 해요. 발목을 높게 올려 쉬어요. 주사·깁스 같은 비급여 치료는 안 해도 괜찮아요.', '@end', '🤝'),
        B('네, 알겠어요. (아무것도 묻지 않고 나간다)',
          { expr: '🤔', text: '치료 방법을 궁금해하지 않나요? 모르면 물어보세요.' },
          ['얼음찜질은 어떻게 해야 하는지 궁금해요.', '하루 3~4번, 15분씩 수건을 대고 해요. 발목을 높게 올려 쉬어요.', '알아서 하면 되죠.', '모르는 건 물어봐야 해요.', '주사를 놔 주세요.', '상태에 맞는 치료를 먼저 정해요.']),
        B('그냥 주사 놔 주세요.',
          { expr: '🤔', text: '주사는 상태에 따라 필요할 때만 해요.' },
          ['상태에 맞는 치료가 뭔지 알려 주세요.', '인대 염좌는 휴식·얼음찜질이 먼저예요. 주사는 필요할 때만 해요.', '주사가 빨라요.', '주사는 상태를 보고 결정해요.', '그럼 깁스 해 주세요.', '깁스는 비급여이고 필요할 때만 해요.']),
      ],
    },
  },

  board: {
    type: 'spots', icon: '🗺️', title: '층별 안내도에서 찾기',
    hint: '안내도 위 점을 눌러 두 곳을 찾아요',
    img: 'prop-floor-guide.png',
    find: ['xray', 'kiosk'],
    spots: [
      { key: 'desk', x: 9.4, y: 30.9, label: '접수·수납 창구' },
      { key: 'kiosk', x: 20.4, y: 30.9, label: '무인 수납기' },
      { key: 'ticket', x: 31.5, y: 30.9, label: '번호표 발급기' },
      { key: 'ent', x: 57.5, y: 30.9, label: '이비인후과' },
      { key: 'xray', x: 79.6, y: 30.9, label: 'X-ray 촬영실' },
      { key: 'lounge', x: 57.5, y: 55.3, label: '대기실' },
    ],
    wrong: '찾는 곳이 아니에요. 다시 찾아봐요!',
    doneMsg: 'X-ray 촬영실(2층)과 무인 수납기(1층)를 찾았어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 40; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = []; s.repairedOnce = false;
    s.exprs = { '접수 직원': '🙂', '간호사': '🙂', '방사선사': '🙂', '정형외과 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f02-kiosk', 'f02-guide'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 병원 입구에 도착해 둘러보기', done: s.turnMode !== 'entry' },
      { t: '② 단서(무인 접수기 화면·층별 안내도) 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 무인 키오스크로 접수하기', done: ['t2', 't3', 't4'].indexOf(s.turnId) >= 0 || s.surpriseDone },
      { t: '④ ⚡ 돌발! X-ray 먼저 → 안내도에서 촬영실·수납기 찾기', done: !!s.boardDone },
      { t: '⑤ X-ray 촬영실에서 촬영 받기', done: ['t4'].indexOf(s.turnId) >= 0 || s.phase === 'final' || s.phase === 'finished' },
      { t: '⑥ 진료실에서 결과·치료 방법 듣기', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑦ 수납·처방전 챙기기', done: s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f02-kiosk', x: 49, y: 39, label: '무인 접수기 화면', icon: '🖥️', done: has('f02-kiosk'), urgent: !has('f02-kiosk') },
      { id: 'f02-guide', x: 16, y: 36, label: '층별 안내도', icon: '🗺️', done: has('f02-guide'), urgent: !has('f02-guide') },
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
      return { title: '🗺️ 층별 안내도', body: BOARD.html(), note: '안내도 위 점을 눌러 찾아요' };
    }
    if (!s.boardDone) {
      return { title: '🗺️ 층별 안내도 보드', body: `<div class="dock-wait"><div class="dw-ic">🧭</div><b>층별 안내도에서 찾기</b><p>대기실에서 돌발 상황이 생기면<br>여기서 안내도 위에서 찾아요.</p></div>`, note: '' };
    }
    return { title: '🗺️ 층별 안내도', body: BOARD.html(), note: '안내도 위 점을 눌러 찾아요' };
  },
  onFace(id) {
    const s = SIM.s, a = this.actors.find(x => x.id === id) || {};
    if (s.turnMode === 'entry' || s.turnMode === 'board' || (s.turnMode === 'done' && !s.talk)) return;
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
      SIM.flash('⚡ 돌발! 발목이 부어서 진료 전에 X-ray 촬영실부터 가야 해요!', 'bad');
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
    SIM.setCut('f');
    SIM.setExpr('정형외과 선생님', '🤝');
    s.tint = 'happy';
    SIM.giveItem('f02-rx');
    s.talk = { pic: 'desk', whoId: 'desk', who: '접수 직원', expr: '😊',
      text: '수납 끝났어요! 여기 <b>처방전</b>이에요. 발목을 높게 올려 쉬고, 처방전은 <b>3일 안에</b> 약국에 내세요.',
      tip: '수납 → 처방전 챙기기 → 약국(6차시)으로!', opts: [{ t: '🏥 처방전 챙겨 약국으로 출발' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🦵 X-ray 담력왕 · 발목 박사' : n === 1 ? '🦵 고쳐서 해낸 발목 달인' : '🦵 끝까지 해낸 정형외과 도전자';
    const sum = [
      '무인 키오스크에서 예약 확인 → 생년월일 → 번호표로 접수했어요',
      '⚡ 돌발: 진료 전 X-ray → 안내도에서 X-ray 촬영실(2층)·무인 수납기(1층)를 찾았어요',
      'X-ray 촬영실에서 움직이지 않고 촬영을 받았어요',
      '진료실에서 결과(인대 염좌)와 치료 방법을 물어봤어요',
      '수납하고 처방전을 챙겼어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '정형외과 진료 완료!', sum: sum });
  },
};

window.L05_SIM_CTRL.F02 = F02;
