/* ============================================================
   실전 5 (F06) · [이상 반응] 약 먹고 발진·불편함이 생겼을 때
   컷: a 거실(늦은 오후) → b 팔의 붉은 반점 → c 전화(고민) → [119 vs 약사·병원 분류 보드]
       → 돌발(숨가쁨·입술 부음) → d 119 · 응급실 도착
   ============================================================ */
'use strict';

const F06 = {
  id: 'F06', badge: '⭐ 실전 적용 6', isGeneralization: true, short: '밤 복약 이상 반응',
  title: '밤에 약 먹고 발진·숨참이 생겼을 때',
  loc: '우리 집 · 거실(밤)', time: '밤 11:10',
  world: 'img/f05-a.jpg',
  cuts: { a: 'img/f05-a.jpg', b: 'img/f05-b.jpg', c: 'img/f05-c.jpg', d: 'img/f05-d.jpg' },
  cutBoard: 'c', cutWin: 'd',
  cutNames: {
    a: '① 입장 · 거실', b: '② 단서 · 팔의 붉은 반점', c: '③ 확인 · 전화하기',
    d: '④ 119 · 응급실 도착', w: '⑤ 마무리 · 안전하게 조치',
  },
  entryText: '아까 약을 먹었어요. 한참 뒤부터 팔이 근질근질하고 붉은 반점이 올라왔어요.',
  exploreText: '팔에 생긴 붉은 반점을 눌러 자세히 확인해요.',
  entryOpt: '💪 팔을 살펴봐요 →',
  exploreOpt: '💬 어떻게 해야 할지 생각해요 →',
  exploreDoneTip: '팔의 반점을 확인했어요. 이제 생각해 봐요',
  intro: {
    situation: '밤 11시, 약을 먹고 30분쯤 지나자 팔이 가렵고 붉은 반점이 생겼어요. 증상이 30분 만에 넓게 번지고, 숨이 차고 입술이 붓는 느낌이 들어요. 증상마다 연락할 곳이 달라요 — 숨가쁨 같은 심한 증상은 119, 가벼운 불편은 약사·병원 상담이에요.',
    missions: [
      '팔에 생긴 붉은 반점(실물 컷)을 눌러 확인하기',
      '증상마다 119와 약사·병원 상담을 구분하기',
      '⚡ 돌발! 숨이 차고 입술이 부었을 때 즉시 119 부르기',
      '119에 상황을 정확히 알리고 응급실에서 안전하게 조치받기',
    ],
  },
  items: {
    'rash': { icon: '🔴', name: '팔에 생긴 붉은 반점' },
  },
  actors: [{ id: 'me', name: '민준', pic: 'boy' }, { id: 'd119', name: '119 상황실 상담사', pic: 'd119' }, { id: 'doctor', name: '응급실 선생님', pic: 'doctor' }],
  ambient: { me: '민준: (증상을 확인해 봐요)', d119: '119 상황실 상담사: “어떤 약을 언제 먹었는지 알려 주세요.”', doctor: '응급실 선생님: “약 이름을 기억해 두세요.”' },

  turns: {
    t1: {
      whoId: 'me', who: '민준', expr: '😖',
      text: '팔에 붉은 반점이 생겼어요. 약을 먹고 30분쯤 뒤부터 가렵고요. 지금 어떻게 해야 할까요?',
      tip: '먼저 위험한 증상이 있는지 하나씩 확인해요.',
      opts: [
        G('증상을 하나씩 확인한다 — 숨이 차거나 붓는 곳이 있는지, 얼마나 심한지', '좋아요. 먼저 위험한 증상이 있는지 확인해요.', '@board', '🔎'),
        B('가려우니까 긁어요', '긁으면 피부가 더 상할 수 있어요. 먼저 증상을 확인해요.',
          ['증상을 하나씩 확인한다', '좋아요. 먼저 위험한 증상이 있는지 확인해요.', '그냥 참아요', '참지 말고 증상을 확인해요.', '약을 한 번 더 먹어요', '약을 더 먹으면 안 돼요. 증상을 확인해요.']),
        B('시간이 지나면 괜찮겠지 하고 잠을 자요', '약을 먹고 생긴 증상은 지켜보기만 하면 위험할 수 있어요.',
          ['증상을 하나씩 확인한다', '좋아요. 먼저 위험한 증상이 있는지 확인해요.', '괜찮겠지 하고 잠을 자요', '혼자 잠들면 위험할 수 있어요. 확인해요.', '약을 한 번 더 먹어요', '약을 더 먹으면 안 돼요.']),
      ],
    },
    t2: {
      whoId: 'me', who: '민준', expr: '😨',
      text: '밤 11시, 갑자기 <b>숨이 차고 입술이 붓는 느낌</b>이 들어요. 이런 때는 어디에 연락할까요?',
      tip: '⚡ 돌발! 숨이 차고 입술이 붓는 건 심한 증상이에요.',
      opts: [
        G('숨이 차고 입술이 부으면 즉시 119에 전화해요!', '119 구급대에 바로 알려요. 어떤 약을 언제 먹었는지, 언제부터 증상이 생겼는지 말해요.', 't3', '🚑'),
        B('편의점 안전상비의약품을 사 먹어요', '숨이 차고 입술이 붓는 건 응급 상황이에요. 119에 전화해요.',
          ['119에 즉시 전화해요', '좋아요. 119에 알려요.', '약국이 문 닫았으니 내일 가요', '기다리면 위험해요. 즉시 119예요.', '물을 많이 마셔요', '물로는 해결되지 않아요. 119에 전화해요.']),
        B('약국이 문 닫았으니 아침까지 기다려요', '숨이 차고 입술이 부는 건 기다릴 수 없는 응급 상황이에요.',
          ['119에 즉시 전화해요', '좋아요. 119에 알려요.', '아침까지 참아요', '기다리면 위험해요. 즉시 119예요.', '가족에게만 말해요', '가족에게 말하고 바로 119에 전화해요.']),
      ],
    },
    t3: {
      whoId: 'd119', who: '119 상황실 상담사', expr: '🎧',
      text: '“119입니다. 어디가 불편하세요? 어떤 약을 언제 먹었는지, 증상이 언제부터 생겼는지 알려 주세요.”',
      tip: '119에는 어떤 약을 언제 먹었고 언제부터 증상이 생겼는지 말해요.',
      opts: [
        G('“약을 먹고 30분쯤 뒤부터 팔에 발진이 생겼고, 숨이 차고 입술이 부었어요.”', '상황을 정확히 알렸어요. 구급대가 출동했어요. 응급실에서 진료를 받아요.', 't4'),
        B('“그냥 아파요.”', '어떤 약을 언제 먹었는지 말해야 빨리 도와줄 수 있어요.',
          ['“약 먹고 30분 뒤부터 발진이 생겼고, 숨이 차요.”', '상황을 정확히 알렸어요. 구급대가 출동했어요.', '“빨리 와 주세요.”', '어떤 약을 언제 먹었는지도 말해요.', '“모르겠어요.”', '기억나는 대로 말해요. 약 이름과 시간이 중요해요.']),
        B('“모르겠어요.”', '기억나는 대로 말해야 해요.',
          ['“약을 먹고 30분 뒤부터 발진이 생겼고, 숨이 차요.”', '상황을 정확히 알렸어요. 구급대가 출동했어요.', '“그냥 아파요.”', '어떤 약을 언제 먹었는지 말해요.', '전화를 끊어요', '끊지 말고 상황을 말해요.']),
      ],
    },
    t4: {
      whoId: 'doctor', who: '응급실 선생님', expr: '🏥',
      text: '“약 때문에 생긴 알레르기 반응이에요. 잘 왔어요. 오늘은 이 약을 다시 먹지 말고, <b>이 약 이름을 기억해 두세요.</b> 다음에 병원·약국에서 꼭 말해요.”',
      tip: '약 이름을 기억해 두고 다음에 약사님께 말해요.',
      opts: [
        G('“네, 약 이름을 메모해서 다음에 약사님께도 말할게요. 감사합니다.”', '좋아요. 이제 안전해요. 이 약은 다시 먹지 않아요.', '@end'),
        B('“네, 다음에 또 먹어 봐야죠.”', '안 돼요. 알레르기 반응이 다시 생길 수 있어요.',
          ['“다시는 안 먹을게요. 약 이름을 기억할게요.”', '좋아요. 이제 안전해요.', '“약 이름은 안 기억해도 돼요.”', '약 이름을 꼭 기억해 두세요.', '“오늘 밤에 또 먹을게요.”', '오늘은 이 약을 다시 먹지 마세요.']),
        B('“약 이름은 기억이 안 나요.”', '약봉투와 약 상자에서 약 이름을 찾아 메모해요.',
          ['“약봉투에서 약 이름을 찾아 메모할게요.”', '좋아요. 이제 안전해요.', '“그냥 넘어갈게요.”', '약 이름을 꼭 남겨 두세요.', '“집에 가서 찾아볼게요.”', '지금 이름을 확인해 두세요.']),
      ],
    },
  },

  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'rash', x: 45, y: 57, label: '팔에 생긴 붉은 반점', icon: '🔴', done: has('rash'), urgent: !has('rash') },
    ];
    return [];
  },
  boardAt(s) {
    if (s.sortDone) return null;
    return {
      type: 'sort', title: '증상마다 어디에 연락할까요?',
      hint: '증상 카드를 119 또는 약사·병원 상담 중 알맞은 곳에 넣어요.',
      q: '증상마다 어디에 연락해야 할까요?',
      bins: [
        { id: 'ems', ic: '🚑', t: '119 (바로!)' },
        { id: 'help', ic: '🏥', t: '약사·병원 상담' },
      ],
      cards: [
        { id: 'breath', ic: '😮‍💨', t: '숨이 차고 입술이 부어요', need: 'ems', why: '숨가쁨·입술 부음은 즉시 119예요!' },
        { id: 'chest', ic: '💔', t: '가슴이 조여요', need: 'ems', why: '가슴이 조이는 증상은 즉시 119예요!' },
        { id: 'itch', ic: '🔴', t: '팔에 가려움이 조금 있어요', need: 'help', why: '가벼운 가려움은 약사님·병원에 상담해요.' },
        { id: 'tummy', ic: '🫄', t: '속이 살짝 불편해요', need: 'help', why: '가벼운 불편은 약사님·병원에 상담해요.' },
      ],
      go: '연락처 확인!', doneMsg: '심한 증상은 119, 가벼운 불편은 약사·병원 상담이에요!',
    };
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '민준': '🙂', '119 상황실 상담사': '🎧', '응급실 선생님': '🏥' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.sortDone = false; s.bst = null; s.phase = 'start';
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['rash'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 팔에 생긴 붉은 반점 확인', done: s.turnMode !== 'entry' && this.cluesLeft(s) === 0 },
      { t: '② 증상마다 119 vs 약사·병원 구분', done: !!s.sortDone },
      { t: '③ ⚡ 숨가쁨 · 입술 부음 → 즉시 119', done: !!s.surpriseDone },
      { t: '④ 119에 약 · 시간 · 증상 정확히 알리기', done: s.turnId === 't4' || s.phase === 'final' || s.phase === 'finished' },
      { t: '⑤ 응급실에서 안전하게 조치', done: s.phase === 'final' || s.phase === 'finished' },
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
      return { title: '🚑 ' + (bd.title || '연락처 분류'), body: BOARD.html(), note: '카드를 끌어다 놓거나 눌러서 넣어요' };
    }
    return {
      title: '🚑 119 vs 약사·병원',
      body: `<div class="dock-wait"><div class="dw-ic">🚑</div><b>증상마다 어디에 연락할까요?</b><p>증상을 확인한 뒤<br>여기서 카드를 알맞은 곳에 넣어요.</p></div>`,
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
      Snd.alarm();
      SIM.flash('⚡ 돌발! 갑자기 숨이 차고 입술이 부는 느낌이 들어요!', 'bad');
      s.tint = 'warn';
      SIM.updWorld();
    }
    if (next === 't3') SIM.setCut('d');
    return false;
  },
  onBoardDone() {
    const s = SIM.s;
    s.bst = null; s.sortDone = true;
    SIM.turn('t2');
  },
  onAllTurns() {
    const s = SIM.s;
    s.phase = 'final'; s.turnMode = 'done';
    SIM.setCut(this.cutWin); s.tint = 'happy';
    s.talk = {
      pic: null, whoId: 'doctor', who: '응급실 선생님', expr: '🏥',
      text: '숨가쁨·입술 부음 같은 심한 증상은 즉시 119, 가벼운 불편은 약사·병원 상담이에요. 오늘은 119에 정확히 말하고 응급실에서 치료를 받았어요. 이 약은 다시 먹지 말고, 약 이름을 기억해 두세요!',
      tip: '숨가쁨=119 · 가벼운 불편=약사·병원 · 약 이름 기억하기',
      opts: [{ t: '🎉 조치 결과 보기' }],
    };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🚑 안전하게 119를 부른 대응왕' : n === 1 ? '🚑 고쳐서 대응한 약국 손님' : '🚑 끝까지 대응한 도전자';
    const sum = [
      '약을 먹고 30분 뒤 팔에 생긴 붉은 반점을 확인했어요',
      '증상마다 119(숨가쁨·가슴 조임)와 약사·병원 상담(가벼운 불편)을 구분했어요',
      '⚡ 숨이 차고 입술이 부었을 때 즉시 119에 전화했어요',
      '119에 약 이름·먹은 시간·증상 시작을 정확히 알렸어요',
      '응급실에서 약 이름을 기억하고 다시 먹지 않기로 했어요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '이상 반응 대응 완료!', sum: sum });
  },
};

window.L06_SIM_CTRL = window.L06_SIM_CTRL || {};
window.L06_SIM_CTRL.F06 = F06;
