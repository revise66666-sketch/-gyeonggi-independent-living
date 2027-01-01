/* ============================================================
   실전 3 (F03) · [치과] 씹을 때 시린 이 — 치과 전화 예약 & 방문
   a 입구 → b 접수(전화 예약 메모) → c 대기실[문진표 보드] → d 진료실
     (돌발: 급여/비급여 안내문 → 진료·주의사항) → e 수납
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '치과 · 전화 예약',
  title: '씹을 때 시린 이 — 치과 전화 예약과 방문',
  loc: '하늘빛치과의원 · 1층', time: '오후 2:50',
  world: 'img/f03-a.jpg',
  cuts: { a: 'img/f03-a.jpg', b: 'img/f03-b.jpg', c: 'img/f03-c.jpg', d: 'img/f03-d.jpg', e: 'img/f03-e.jpg' },
  cutBoard: 'c', cutWin: 'e',
  cutNames: {
    a: '① 입구 · 치과 도착', b: '② 접수 · 예약 확인', c: '③ 대기실 · 문진표 작성',
    d: '④ 진료실 · 급여/비급여 안내', e: '⑤ 수납 · 영수증',
  },
  entryText: '오른쪽 어금니가 시려서 학교 끝나고 하늘빛치과의원에 왔어요. 어제 전화로 오후 3시 예약을 해 두었죠. 안으로 들어가요.',
  exploreText: '접수대 앞이에요. 어제 적어 둔 전화 예약 메모를 눌러 크게 확인해요.',
  boardText: '문진표에서 아픈 곳·언제부터·먹는 약·약 알레르기 칸을 알맞게 채워요.',
  intro: {
    situation: '일주일 전부터 오른쪽 어금니가 시려요. 어제 전화로 하늘빛치과의원 오후 3시 예약을 했어요. 오늘은 접수하고 문진표를 쓴 뒤 진료받고, 수납까지 해야 해요.',
    missions: [
      '전화 예약 메모(병원·시간·증상)를 확인하고 접수하기',
      '대기실에서 문진표 작성하기',
      '⚡ 돌발! 급여/비급여 안내문을 확인하고 동의하기',
      '진료 후 주의사항 듣기 → 수납·영수증 챙기기',
    ],
  },
  items: {
    'f03-memo': { icon: '📝', name: '전화 예약 메모', cap: '예약 메모' },
    'f03-cost': { icon: '📋', name: '급여·비급여 안내문', cap: '진료 안내' },
    'f03-receipt': { icon: '🧾', name: '진료비 영수증', cap: '영수증' },
  },
  actors: [
    { id: 'desk', name: '접수 직원', pic: 'desk' },
    { id: 'dent', name: '치과 선생님', pic: 'dent' },
  ],
  ambient: {
    desk: '접수 직원: “예약 시간과 성함을 알려 주세요.”',
    dent: '치과 선생님: “어느 이가 어떻게 불편한가요?”',
  },

  turns: {
    t1: {
      whoId: 'desk', who: '접수 직원', expr: '🙂',
      text: '“어서 오세요, 하늘빛치과입니다. 예약하셨나요? 성함이 어떻게 되세요?”',
      tip: '전화 예약 메모에서 시간과 이름을 확인해 말해요.',
      opts: [
        G('네, 오후 3시에 전화로 예약했어요. 김민준입니다.', '확인됐어요. 3시 김민준 님, 이가 시리다고 하셨죠? 문진표를 먼저 작성해 주세요.', '@board'),
        B('예약했는지 기억이 안 나요.',
          { expr: '🤔', text: '예약 문자나 메모를 확인해 볼까요?' },
          ['아, 메모가 있어요. 오후 3시, 김민준으로 예약했어요.', '확인됐어요. 3시 김민준 님. 문진표를 먼저 작성해 주세요.', '그냥 예약 없이 왔어요.', '예약을 확인하면 기다리지 않아도 돼요.', '다음에 다시 올게요.', '모르면 메모나 문자를 찾아봐요.']),
        B('예약 없이 왔어요.',
          { expr: '😕', text: '지금은 예약 환자가 많아서 오래 기다려야 해요.' },
          ['잠깐만요, 메모를 확인해 볼게요. 오후 3시 예약이에요.', '네, 예약이 확인됐어요. 문진표를 작성해 주세요.', '그럼 그냥 기다릴게요.', '예약하고 오면 기다리는 시간이 짧아요.', '그럼 안 받을게요.', '예약 확인이 먼저예요.']),
      ],
    },
    t2: {
      whoId: 'dent', who: '치과 선생님', expr: '🙂',
      text: '“문진표 잘 썼네요. 씹을 때 어느 이가 시리세요? <b>차갑거나 단 것</b> 먹을 때도 아픈가요?”',
      tip: '아픈 곳 · 어떻게 · 언제부터를 차례로 말해요.',
      opts: [
        G('오른쪽 어금니예요. 차가운 물을 마시면 시리고, 어제부터는 단 것도 아파요.', '그렇군요. 충치가 깊어서 신경 가까이까지 갔을 수 있어요. 잘 말해 줬어요.', 't3', '🙂'),
        B('그냥 이가 아파요.',
          { expr: '🤔', text: '어느 이가, 언제 아픈지 알려 주면 진료하기 쉬워요.' },
          ['오른쪽 어금니가 차가운 물 마실 때 시리고, 어제부터 단 것도 아파요.', '고마워요. 충치가 깊을 수 있어요.', '그냥 아파요.', '아픈 이를 구체적으로 말해 주세요.', '아무 이나 아파요.', '어느 이가 아픈지 알려 주세요.']),
        B('오른쪽이요. 딱히 언제 아픈지는 잘 모르겠어요.',
          { expr: '🤔', text: '어떤 때 아픈지 생각해 볼까요?' },
          ['차가운 물 마실 때 시리고, 어제부터는 단 것도 아파요.', '네, 그건 충치가 깊은 신호예요.', '잘 모르겠어요.', '차갑게·달게 먹을 때 아픈지 떠올려 봐요.', '그냥 아파요.', '생각나는 대로 말해 주세요.']),
      ],
    },
    t3: {
      whoId: 'dent', who: '치과 선생님', expr: '😮',
      text: '“⚡ 잠깐만요. 치료 방법이 두 가지예요. 건강보험이 적용되는 <b>급여</b> 치료와, 전액 본인부담인 <b>비급여</b> 심미 레진이 있어요. 앞의 <b>안내문</b>을 먼저 확인해 주세요.”',
      tip: '⚡ 돌발! 급여/비급여 안내문을 확인하고 내가 원하는 치료를 말해요.',
      opts: [
        G('안내문을 봤어요. 급여와 비급여 차이, 비급여 금액을 확인했어요. 오늘은 급여 치료로 해 주세요.', '좋아요. 비급여는 설명을 듣고 동의해야만 해요. 오늘은 급여 치료로 진행하고, 치료 뒤 주의사항을 알려 드릴게요.', 't4', '🤝'),
        B('안내문은 안 보고, 그냥 마음대로 해 주세요.',
          { expr: '😟', text: '비급여는 설명을 듣고 동의한 뒤에만 할 수 있어요.' },
          ['죄송해요. 안내문부터 읽어 볼게요.', '좋아요. 궁금한 것을 물어보고 정해요.', '안내문은 필요 없어요.', '안내문을 봐야 내가 선택할 수 있어요.', '비싼 걸로 해 주세요.', '가격과 내용을 먼저 확인해요.']),
        B('비급여가 뭐예요? 설명은 나중에 들을게요.',
          { expr: '🤔', text: '지금 설명을 들으면 선택하기 쉬워요.' },
          ['지금 설명해 주세요. 안내문도 같이 볼게요.', '좋아요. 급여는 건강보험 적용, 비급여는 전액 본인부담이에요. 원치 않으면 안 해도 돼요.', '나중에 들을게요.', '설명을 들은 뒤에 동의해요.', '그냥 급여로 해요.', '좋아요. 급여 치료로 진행해요.']),
      ],
    },
    t4: {
      whoId: 'dent', who: '치과 선생님', expr: '🙂',
      text: '“치료가 끝났어요. 오늘은 <b>2시간 동안</b> 음식과 물을 삼가지 말고, 뜨겁거나 딱딱한 음식은 피하세요. 양치는 부드럽게 해요.”',
      tip: '주의사항을 잘 듣고 확인해요.',
      opts: [
        G('네, 2시간 뒤에 물을 마시고, 오늘은 부드러운 음식을 먹을게요.', '정확해요! 이제 수납하러 가세요.', '@end', '😊'),
        B('치료 끝나자마자 매운 떡볶이를 먹을게요.',
          { expr: '😟', text: '뜨겁고 매운 음식은 치료한 이를 자극해요.' },
          ['아, 2시간 뒤에 부드러운 음식부터 먹을게요.', '좋아요. 오늘은 자극적인 음식은 피해요.', '괜찮아요, 먹어도 돼요.', '치료 직후에는 자극적인 음식을 피해요.', '바로 차가운 물을 마실게요.', '물도 2시간 뒤에 마셔요.']),
        B('주의사항은 괜찮아요. 다 잊어버릴게요.',
          { expr: '🤔', text: '주의사항을 기억해야 치료가 잘 돼요.' },
          ['죄송해요. 다시 말씀해 주세요.', '2시간 동안 음식·물 안 먹기, 부드러운 음식 먹기예요.', '잊어버려요.', '주의사항을 메모해 두면 좋아요.', '그냥 갈게요.', '들어서 기억해 두세요.']),
      ],
    },
  },

  board: {
    type: 'form', icon: '📝', title: '치과 진료 문진표 작성',
    hint: '각 칸에서 알맞은 답을 골라요',
    art: 'p-form', doneMsg: '문진표를 모두 채웠어요! 이제 진료실로 가요.',
    rows: [
      { label: '오늘 아픈 곳', opts: ['오른쪽 어금니가 시려요', '배가 아파요', '안 아파요'], ok: 0, okMsg: '아픈 곳을 구체적으로 적었어요.' },
      { label: '언제부터 아팠나요?', opts: ['일주일 전부터', '오늘 처음', '기억 안 나요'], ok: 0, okMsg: '언제부터인지 적었어요.' },
      { label: '먹는 약이 있나요?', opts: ['없어요', '비밀이에요', '아무거나'], ok: 0, okMsg: '먹는 약을 정확히 적었어요.' },
      { label: '약 알레르기가 있나요?', opts: ['없어요', '있어요 — 페니실린 주사 후 발진', '잘 모르겠어요'], ok: 1, okMsg: '약 알레르기를 꼭 적었어요.' },
    ],
  },

  init(s) {
    s.mood = 70; s.agree = 40; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = []; s.repairedOnce = false;
    s.exprs = { '접수 직원': '🙂', '치과 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f03-memo'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 치과 입구에 도착해 둘러보기', done: s.turnMode !== 'entry' },
      { t: '② 전화 예약 메모 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 접수하며 예약 확인 말하기', done: ['t2', 't3', 't4'].indexOf(s.turnId) >= 0 || s.boardDone },
      { t: '④ 대기실에서 문진표 작성하기', done: !!s.boardDone },
      { t: '⑤ ⚡ 돌발! 급여/비급여 안내문 확인·동의', done: s.surpriseDone },
      { t: '⑥ 진료 후 주의사항 듣기', done: s.phase === 'final' || s.phase === 'finished' },
      { t: '⑦ 수납·영수증 챙기기', done: s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f03-memo', x: 52, y: 86, label: '내 휴대폰 · 전화 예약 메모', icon: '📝', done: has('f03-memo'), urgent: !has('f03-memo') },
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
      return { title: '📝 치과 진료 문진표', body: BOARD.html(), note: '각 칸에서 알맞은 답을 골라요' };
    }
    if (!s.turnMode || s.turnMode === 'entry' || s.turnMode === 'explore' || s.turnMode === 'talk' || s.turnMode === 'repair') {
      return { title: '📝 문진표 보드', body: `<div class="dock-wait"><div class="dw-ic">📝</div><b>치과 진료 문진표</b><p>접수를 마치면<br>여기서 문진표를 채워요.</p></div>`, note: '' };
    }
    return { title: '📝 치과 진료 문진표', body: BOARD.html(), note: '각 칸에서 알맞은 답을 골라요' };
  },
  onFace(id) {
    const s = SIM.s, a = this.actors.find(x => x.id === id) || {};
    if (s.turnMode === 'entry' || s.turnMode === 'board' || s.turnMode === 'done') return;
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
    if (next === 't2') { SIM.setCut('d'); Snd.click(); }
    if (next === 't3' && !s.surpriseDone) {
      s.surpriseDone = true;
      Snd.alarm();
      SIM.flash('⚡ 돌발! 급여·비급여 진료 안내문을 확인해야 해요!', 'bad');
      SIM.giveItem('f03-cost');
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true;
    SIM.setCut('d');
    Snd.click();
    SIM.turn('t2');
  },
  onAllTurns() {
    const s = SIM.s;
    if (s.phase === 'final' || s.phase === 'finished') return;
    s.phase = 'final';
    s.turnMode = 'done';
    SIM.setCut('e');
    SIM.setExpr('치과 선생님', '🤝');
    s.tint = 'happy';
    SIM.giveItem('f03-receipt');
    s.talk = { pic: 'desk', whoId: 'desk', who: '접수 직원', expr: '😊',
      text: '수납 끝났어요! 오늘 수납금액은 11,300원이고, <b>진료비 영수증</b>이에요. 실비보험 청구에 쓸 수 있어요.',
      tip: '영수증을 챙기면 실비보험 청구에 써요.', opts: [{ t: '🧾 영수증 챙기고 나가기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🦷 치과 예약·진료 척척 달인' : n === 1 ? '🦷 고쳐서 해낸 치과 달인' : '🦷 끝까지 해낸 치과 도전자';
    const sum = [
      '전화 예약 메모로 예약 시간·이름을 확인해 접수했어요',
      '대기실에서 문진표(아픈 곳·언제부터·먹는 약·약 알레르기)를 작성했어요',
      '⚡ 돌발: 급여/비급여 안내문을 확인하고 급여 치료로 동의했어요',
      '진료 후 주의사항(2시간 금식·부드러운 음식)을 들었어요',
      '수납하고 진료비 영수증을 챙겼어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '치과 진료 완료!', sum: sum });
  },
};

window.L05_SIM_CTRL.F03 = F03;
