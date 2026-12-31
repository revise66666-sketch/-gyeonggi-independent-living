/* ============================================================
   실전 2 (F02) · [무처방] 처방전 없이 약사님께 상담하기
   컷: a 약국 앞 → b 진열대(정제·액상·파스 모양 확인) → c 카운터(상담)
       → [증상 카드 보드] → d 돌발(병원 진료 권유) → e 마무리(병원으로 가는 길)
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '처방전 없이 약사 상담',
  title: '처방전 없이 약사님께 상담하기',
  loc: '우리 동네 연습약국 · 약국 안', time: '오후 2:20',
  world: 'img/outside.jpg',
  cuts: { a: 'img/outside.jpg', b: 'img/f02-b.jpg', c: 'img/counter.jpg', d: 'img/f02-d.jpg', e: 'img/f02-e.jpg' },
  cutBoard: 'c', cutWin: 'e',
  cutNames: {
    a: '① 입장 · 약국 앞', b: '② 약국 안 · 일반의약품 진열대', c: '③ 카운터 · 약사님 상담',
    d: '④ 돌발 · 병원 진료 권유', e: '⑤ 마무리 · 병원으로 가는 길',
  },
  entryText: '어제 운동한 뒤부터 어깨가 뻐근해요. 처방전은 없지만 약사님께 상담받으러 약국에 왔어요.',
  exploreText: '진열대의 약 모양을 눌러 확인해요 — 먹는 정제, 먹는 액상약, 붙이는 파스가 있어요.',
  entryOpt: '🚪 약국 안으로 들어가요 →',
  exploreOpt: '💬 약사님께 상담해요 →',
  exploreDoneTip: '약 모양을 다 봤어요! 이제 약사님께 상담해요',
  intro: {
    situation: '어제 운동을 하고 나서 어깨가 뻐근해요. 처방전은 없지만 약국에 와서 약사님께 상담하려고 해요. 약사님께 어디가 어떻게 불편한지, 언제부터인지, 평소 먹는 약과 알레르기를 알려야 해요. 그런데 상담 중 약사님이 “병원 진료를 먼저 받아 보세요”라고 말씀하세요!',
    missions: [
      '진열대에서 정제·액상약·파스가 어떤 약인지 눌러 확인하기',
      '약사님께 어디가 불편한지 말하고 증상 전달 카드 만들기',
      '⚡ 돌발! 약사님이 병원 진료를 먼저 권할 때 바르게 대답하기',
      '약을 사지 않고 안전하게 병원으로 가기',
    ],
  },
  items: {
    'otc-tab': { icon: '💊', name: '정제(먹는 알약)' },
    'otc-liq': { icon: '🧴', name: '액상약(먹는 물약)' },
    'otc-patch': { icon: '🩹', name: '파스(붙이는 약)' },
  },
  actors: [{ id: 'pharm', name: '약사님', pic: 'pharm' }],
  ambient: { pharm: '약사님: “처방전이 없어도 상담은 얼마든지 돼요.”' },

  turns: {
    t1: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“안녕하세요! 어디가 불편하세요? 처방전이 없어도 약사 상담은 돼요.”',
      tip: '먼저 어디가 어떻게 불편한지 말해요.',
      opts: [
        G('“어제 운동하고 나서 어깨가 뻐근해요. 상담받고 싶어요.”', '그럼요. 어떤 증상인지 카드로 정리해서 알려 주세요.', '@board'),
        B('“그냥 아무 약이나 하나 주세요.”',
          { whoId: 'pharm', expr: '😕', text: '어디가 어떻게 불편한지 알아야 맞는 약을 안내해 드릴 수 있어요.' },
          ['“어제 운동하고 나서 어깨가 뻐근해요.”', '아, 어깨가 뻐근하시군요. 증상 카드로 정리해 봐요.', '“머리가 아파요.”', '어디가 불편한지 정확히 알려 주세요. 지금은 어깨가 불편하죠?', '“그냥 아파요.”', '어느 부위가 어떻게 아픈지 말해요.']),
        B('“처방전이 없으면 상담 안 되나요?”',
          { whoId: 'pharm', expr: '🙂', text: '아니요, 처방전이 없어도 약사 상담은 돼요. 어디가 불편하세요?' },
          ['“어제 운동하고 나서 어깨가 뻐근해요.”', '그럼요. 어떤 증상인지 카드로 정리해서 알려 주세요.', '“그럼 그냥 약 주세요.”', '어디가 불편한지 먼저 말해 주세요.', '“병원에 가야 하나요?”', '상담해 보고 함께 정해요. 어디가 불편하세요?']),
      ],
    },
    t2: {
      whoId: 'pharm', who: '약사님', expr: '😟',
      text: '“어깨가 어제 저녁부터 뻐근하고, 팔이 저리거나 열은 없다고 하셨죠? 어깨 통증이 이틀 넘게 가거나 팔이 저리면 <b>병원 진료가 먼저</b>예요. 오늘은 파스를 써 볼 수도 있지만, 병원에 가 보시는 게 안전해요.”',
      tip: '⚡ 돌발! 약사님이 병원 진료를 먼저 권해요. 어떻게 할까요?',
      opts: [
        G('“네, 알겠어요. 병원에 먼저 가 볼게요. 어디로 가면 될까요?”', '이 근처 정형외과가 걸어서 10분 거리에 있어요. 오늘 진료 시간이 남았으니 지금 가 보세요.', 't3'),
        B('“아니요, 그냥 파스 주세요.”',
          { whoId: 'pharm', expr: '😟', text: '파스로 해결되지 않을 수도 있어요. 그래서 병원 진료를 먼저 권해 드리는 거예요.' },
          ['“아, 그럼 병원에 먼저 가 볼게요. 어디로 가면 돼요?”', '이 근처 정형외과가 걸어서 10분 거리에 있어요. 지금 가 보세요.', '“파스는 안 아프게 해 주잖아요.”', '파스는 잠깐 편하게 해 줄 뿐이에요. 원인을 확인하는 게 먼저예요.', '“그럼 약은 뭐가 있어요?”', '지금은 병원 진료가 먼저예요.']),
        B('“그럼 다른 약은 뭐가 좋아요?”',
          { whoId: 'pharm', expr: '😕', text: '증상에 맞는 약은 안내해 드릴 수 있지만, 지금은 병원 진료를 먼저 받아 보시는 게 안전해요.' },
          ['“네, 알겠어요. 병원에 먼저 가 볼게요.”', '이 근처 정형외과가 걸어서 10분 거리에 있어요. 지금 가 보세요.', '“약만 사고 병원은 나중에 갈게요.”', '병원 진료가 먼저예요. 약국은 나중에 다시 와도 돼요.', '“병원은 어디 있어요?”', '이 근처 정형외과가 걸어서 10분 거리에 있어요.']),
      ],
    },
    t3: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“약은 사지 않고 병원에 가는 게 좋겠어요. 병원에 갈 때 신분증(모바일 건강보험증)을 챙기고 조심히 가세요.”',
      tip: '약을 사지 않고 병원으로 가요.',
      opts: [
        G('“네, 약은 안 사고 병원에 갈게요. 감사합니다.”', '조심히 가세요! 병원에서 진료받고 처방전을 받으면 다시 약국으로 오세요.', '@end'),
        B('“약값은 얼마예요? 그냥 살게요.”',
          { whoId: 'pharm', expr: '😕', text: '지금은 약을 사기보다 병원 진료가 먼저예요.' },
          ['“네, 알겠어요. 병원에 갈게요.”', '조심히 가세요!', '“파스만 하나 주세요.”', '지금은 병원 진료를 먼저 받아 보세요.', '“약값이 비싼 거예요?”', '값 문제가 아니라, 병원 진료가 먼저예요.']),
        B('“병원은 싫어요. 그냥 집에 갈게요.”',
          { whoId: 'pharm', expr: '😟', text: '어깨가 계속 아프면 일상생활이 힘들어져요. 병원에 가 보는 게 좋아요.' },
          ['“네, 병원에 가 볼게요. 감사합니다.”', '조심히 가세요!', '“집에서 쉴게요.”', '쉬어도 계속 아프면 병원에 가요. 지금 가 보세요.', '“다음에 갈게요.”', '오늘 진료 시간이 남았으니 지금 가 보세요.']),
      ],
    },
  },

  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'otc-tab', x: 19, y: 31, label: '정제(먹는 알약)', icon: '💊', done: has('otc-tab'), urgent: !has('otc-tab') },
      { id: 'otc-liq', x: 77, y: 30, label: '액상약(먹는 물약)', icon: '🧴', done: has('otc-liq'), urgent: !has('otc-liq') },
      { id: 'otc-patch', x: 44, y: 50, label: '파스(붙이는 약)', icon: '🩹', done: has('otc-patch'), urgent: !has('otc-patch') },
    ];
    return [];
  },
  boardAt(s) {
    if (s.cardDone) return null;
    return {
      type: 'make', title: '약사님께 전할 내 증상 카드',
      hint: '각 줄에서 오늘 내 증상에 맞는 말을 하나씩 골라요.',
      rows: [
        { id: 'r1', q: '어디가 어떻게 불편한가요?', opts: [
          { t: '“어깨가 뻐근해요. 어제 운동한 뒤부터요.”', ok: true },
          { t: '“머리가 아파요.”', ok: false, why: '오늘 불편한 곳은 어깨예요.' },
          { t: '“그냥 아파요.”', ok: false, why: '어느 부위가 어떻게 아픈지 말해요.' },
        ] },
        { id: 'r2', q: '언제부터 불편했나요?', opts: [
          { t: '“어제 저녁부터 불편했어요.”', ok: true },
          { t: '“오래됐어요.”', ok: false, why: '언제부터인지 구체적으로 말해요.' },
          { t: '“모르겠어요.”', ok: false, why: '기억나는 대로 말해요. “어제부터”예요.' },
        ] },
        { id: 'r3', q: '평소 먹는 약 · 약 알레르기가 있나요?', opts: [
          { t: '“먹는 약·영양제는 없고, 약 알레르기도 없어요.”', ok: true },
          { t: '“알려 주기 싫어요.”', ok: false, why: '함께 먹으면 안 되는 약을 찾으려면 꼭 알려요.' },
          { t: '“글쎄요, 없겠죠.”', ok: false, why: '보호자나 기록을 보고 확인해서 알려요.' },
        ] },
      ],
      go: '카드 완성!', doneMsg: '약사님께 전할 내 증상 카드를 만들었어요!',
    };
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '약사님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.cardDone = false; s.bst = null; s.phase = 'start';
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['otc-tab', 'otc-liq', 'otc-patch'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 약국 입장 · 진열대 약 모양(정제·액상·파스) 확인', done: s.turnMode !== 'entry' && this.cluesLeft(s) === 0 },
      { t: '② 약사님께 어디가 불편한지 말하기', done: s.cardDone || ['t2', 't3'].indexOf(s.turnId) >= 0 || s.phase === 'final' || s.phase === 'finished' },
      { t: '③ 내 증상 카드 만들기', done: !!s.cardDone },
      { t: '④ ⚡ 병원 진료 권유 확인', done: !!s.surpriseDone },
      { t: '⑤ 약 안 사고 병원으로 가기', done: s.phase === 'final' || s.phase === 'finished' },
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
      return { title: '🗣️ ' + (bd.title || '증상 카드'), body: BOARD.html(), note: '카드를 눌러 알맞은 말을 골라요' };
    }
    return {
      title: '🗣️ 내 증상 카드',
      body: `<div class="dock-wait"><div class="dw-ic">🗣️</div><b>약사님께 전할 증상 카드</b><p>약사님께 인사한 뒤<br>여기서 내 증상을 카드로 정리해요.</p></div>`,
      note: '',
    };
  },
  onFace(id) { Snd.tap(); SIM.flash(this.ambient[id] || '약사님이 기다리고 있어요.', ''); },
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
      SIM.flash('⚡ 돌발! 약사님이 병원 진료를 먼저 권해요 — 어떻게 할까요?', 'bad');
    }
    return false;
  },
  onBoardDone() {
    const s = SIM.s;
    s.bst = null; s.cardDone = true;
    SIM.turn('t2');
  },
  onAllTurns() {
    const s = SIM.s;
    s.phase = 'final'; s.turnMode = 'done';
    SIM.setCut(this.cutWin); s.tint = 'happy';
    SIM.setExpr('약사님', '😊');
    s.talk = {
      pic: 'pharm', whoId: 'pharm', who: '약사님', expr: '😊',
      text: '약을 사지 않고 병원으로 가는 게 오늘의 정답이었어요. 약사님께 증상을 정확히 말하고, “병원 진료가 먼저”라는 안내를 따랐어요. 병원에서 진료를 받고 처방전을 받으면 다시 약국으로 와요!',
      tip: '처방전 없이 상담 OK · 증상 카드로 말하기 · 병원 진료 권유를 따르기',
      opts: [{ t: '🎉 상담 결과 확인하기' }],
    };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🧭 안전하게 상담한 길잡이' : n === 1 ? '🧭 고쳐서 상담한 약국 손님' : '🧭 끝까지 상담한 도전자';
    const sum = [
      '진열대에서 정제·액상약·파스가 어떤 약인지 확인했어요',
      '약사님께 어디가 어떻게 불편한지, 언제부터인지, 먹는 약·알레르기를 말했어요',
      '⚡ 약사님이 병원 진료를 먼저 권했을 때 “네, 병원에 먼저 가 볼게요”라고 대답했어요',
      '약을 사지 않고 안전하게 병원으로 가요 — 병원 진료 뒤 처방전을 받으면 다시 약국으로!',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '약사님 상담 완료!', sum: sum });
  },
};

window.L06_SIM_CTRL = window.L06_SIM_CTRL || {};
window.L06_SIM_CTRL.F02 = F02;
