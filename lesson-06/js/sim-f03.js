/* ============================================================
   실전 3 (F03) · [실수 예방] 약을 먹었는지 헷갈릴 때
   컷: a 아침 식탁 → b 약 보관함(약봉투·기록지 단서) → c 전화(고민)
       → d 약국 약사님 통화 → [안전 수칙 체크 보드] → w 마무리
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '약 먹었는지 헷갈릴 때',
  title: '약을 먹었는지 헷갈릴 때',
  loc: '우리 집 · 거실', time: '오전 8:40',
  world: 'img/f03-a.jpg',
  cuts: { a: 'img/f03-a.jpg', b: 'img/f03-b.jpg', c: 'img/f03-c.jpg', d: 'img/counter.jpg', w: 'img/f03-a.jpg' },
  cutBoard: 'd', cutWin: 'w',
  cutNames: {
    a: '① 입장 · 아침 식탁', b: '② 단서 확인 · 약 보관함', c: '③ 확인 · 전화하기',
    d: '④ 약국 · 약사님 통화', w: '⑤ 마무리 · 안전하게 확인',
  },
  entryText: '아침에 약을 먹었는지 기억이 나지 않아요. 식탁 위에는 약봉투와 물컵이 놓여 있어요. 약 보관함 쪽을 살펴볼까요?',
  exploreText: '약 보관함 옆의 약봉투와 복용 기록지를 눌러 확인해요.',
  entryOpt: '🔎 약 보관함 쪽을 살펴봐요 →',
  exploreOpt: '💬 이제 어떻게 할지 생각해요 →',
  exploreDoneTip: '약봉투와 기록지를 봤어요. 이제 생각해 봐요',
  intro: {
    situation: '아침에 약을 먹었는지 기억이 나지 않아요. 식탁 위에는 약봉투와 물컵이 있고, 거실 약 보관함 옆에 복용 기록지가 있어요. 기록지를 보니 오늘 아침 칸이 비어 있어요. 약을 또 먹어야 할까요, 말아야 할까요?',
    missions: [
      '약 보관함의 약봉투와 복용 기록지(실물)를 눌러 확인하기',
      '먹었는지 헷갈릴 때 어떻게 해야 하는지 고르기',
      '⚡ 돌발! 약을 또 먹을 뻔한 순간 멈추기',
      '약사님께 전화로 확인하고 안전 수칙 체크하기',
    ],
  },
  items: {
    'env-minjun': { icon: '💌', name: '약봉투 · 민준 님' },
    'record': { icon: '📝', name: '복용 기록지' },
  },
  actors: [{ id: 'pharm', name: '약사님', pic: 'pharm' }, { id: 'me', name: '민준', pic: 'boy' }],
  ambient: { pharm: '약사님: “전화로도 확인해 드려요. 편하게 물어보세요.”', me: '민준: (생각해 봐요)' },

  turns: {
    t1: {
      whoId: 'me', who: '민준', expr: '🤔',
      text: '기록지를 보니 오늘 아침 칸이 비어 있어요. 아침 약을 먹었는지 기억이 안 나요. 어떻게 할까요?',
      tip: '먹었는지 헷갈릴 때는 다시 먹기 전에 먼저 확인해요.',
      opts: [
        G('먹었는지 확실하지 않으니 다시 먹지 않고, 먼저 확인한다', '맞아요! 헷갈릴 때 두 번 먹으면 위험해요.', 't2', '😌'),
        B('빨리 낫도록 한 포 더 먹는다',
          { whoId: 'me', who: '민준', expr: '😨', text: '잠깐! 아침에 이미 먹었다면 같은 약을 두 번 먹게 돼요.' },
          ['다시 먹지 않고 먼저 확인한다', '좋아요. 확인이 먼저예요.', '두 배로 먹어도 괜찮겠지 하고 먹는다', '두 배로 먹으면 위험해요. 확인해요.', '약을 반만 먹는다', '반만 먹어도 겹칠 수 있어요. 확인해요.']),
        B('어제 먹었으니까 오늘 아침은 그냥 건너뛴다',
          { whoId: 'me', who: '민준', expr: '😟', text: '건너뛰어도 되는지도 혼자 정하면 안 돼요.' },
          ['먼저 기록지와 약사님께 확인한다', '좋아요. 확인이 먼저예요.', '그냥 건너뛴다', '건너뛰는 것도 약사님과 상의해요.', '두 포를 먹는다', '두 포는 절대 안 돼요.']),
      ],
    },
    t2: {
      whoId: 'me', who: '민준', expr: '🤔',
      text: '누구에게 먼저 확인할까요?',
      tip: '혼자 정하지 말고, 함께 확인할 수 있어요.',
      opts: [
        G('가족·지원 선생님께 묻고, 해결이 안 되면 약사님께 전화해요', '좋아요. 함께 확인하면 안전해요.', 't3', '🙂'),
        B('아무에게도 묻지 않고 혼자 정해요', '혼자 정하면 틀릴 수 있어요. 함께 확인해요.',
          ['가족·지원 선생님께 묻고, 약사님께도 전화해요', '좋아요. 함께 확인하면 안전해요.', '인터넷에 물어봐요', '내 약은 약사님께 확인하는 게 정확해요.', '기록지만 다시 봐요', '기록지만으로 애매하면 꼭 물어봐요.']),
        B('약 봉투를 냄새 맡아 보고 정해요', '냄새로는 알 수 없어요. 함께 확인해요.',
          ['가족·지원 선생님께 묻고, 약사님께도 전화해요', '좋아요. 함께 확인하면 안전해요.', '그냥 두 번 먹어요', '두 번 먹으면 위험해요. 확인해요.', '그냥 안 먹어요', '확인하고 정해요.']),
      ],
    },
    t3: {
      whoId: 'me', who: '민준', expr: '😨',
      text: '생각하다 잠깐 한눈을 팠더니, <b>손에 약 한 포가 들려 있어요.</b> 또 먹으려는 순간 기록지가 눈에 들어와요.',
      tip: '⚡ 돌발! 무심코 또 먹을 뻔했어요. 어떻게 할까요?',
      opts: [
        G('손에 쥔 약을 내려놓고, 기록지와 약사님께 먼저 확인한다', '잘했어요! 확인 전에는 먹지 않아요.', 't4', '😌'),
        B('이대로 그냥 먹는다', '잠깐! 또 먹지 않았는지 먼저 확인해요.',
          ['내려놓고 먼저 확인한다', '좋아요. 확인이 먼저예요.', '물만 마시고 다시 생각한다', '약은 내려놓고 확인해요.', '반만 먹는다', '반만도 안 돼요. 확인해요.']),
        B('약을 반만 먹는다', '반만 먹어도 겹칠 수 있어요. 먼저 확인해요.',
          ['내려놓고 먼저 확인한다', '좋아요. 확인이 먼저예요.', '그냥 다 먹는다', '두 번 먹으면 위험해요.', '약을 버린다', '버리지 말고 확인해요.']),
      ],
    },
    t4: {
      whoId: 'pharm', who: '약사님', expr: '🙂',
      text: '“민준 님, 아침 약이 기억이 안 나세요? 복용 기록지와 약봉투를 함께 확인해 보세요. 기록지에 아침 체크가 없다면 지금 한 포 드셔도 돼요. 다만 저녁 약은 정해진 시간에 드세요.”',
      tip: '약사님이 알려 주셨어요. 확인한 내용을 정리해요.',
      opts: [
        G('“기록지를 보고 지원 선생님과 함께 확인한 뒤에 먹을게요. 감사합니다.”', '좋아요. 확인하고 드세요. 헷갈리면 또 전화 주세요.', '@board'),
        B('“그러면 두 포를 먹어도 되죠?”', '두 포는 안 돼요. 확인한 뒤 한 포만요.',
          ['“아, 한 포만이군요. 확인하고 먹을게요.”', '네, 확인하고 한 포만 드세요.', '“그냥 안 먹을게요.”', '확인하고 정해요. 약사님과 상의해요.', '“기록지는 안 볼게요.”', '기록지를 꼭 확인해요.']),
        B('“전화 끊고 그냥 먹을게요.”', '확인을 먼저 해요.',
          ['“기록지를 먼저 확인할게요.”', '좋아요. 확인하고 드세요.', '“급해요, 빨리요.”', '급해도 확인이 먼저예요.', '“기록지는 나중에 볼게요.”', '지금 기록지를 봐요.']),
      ],
    },
  },

  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'env-minjun', x: 45, y: 68, label: '약봉투 · 민준 님', icon: '💌', done: has('env-minjun'), urgent: !has('env-minjun') },
      { id: 'record', x: 65, y: 68, label: '복용 기록지', icon: '📝', done: has('record'), urgent: !has('record') },
    ];
    return [];
  },
  boardAt(s) {
    if (s.ruleDone) return null;
    return {
      type: 'check', title: '헷갈릴 때 안전 수칙 체크',
      hint: '꼭 지켜야 할 안전 수칙을 모두 체크하고 [확인!]을 눌러요.',
      q: '약을 먹었는지 헷갈릴 때 지켜야 할 안전 수칙을 모두 체크해요.',
      checks: [
        { t: '먹었는지 헷갈리면 다시 먹지 않는다', ok: true },
        { t: '복용 기록지와 약봉투를 확인한다', ok: true },
        { t: '가족·지원 선생님·약사님께 먼저 확인한다', ok: true },
        { t: '기억이 안 나면 두 배로 먹는다', ok: false, why: '두 배로 먹으면 위험해요.' },
        { t: '확인 없이 오늘 약을 그냥 건너뛴다', ok: false, why: '건너뛰는 것도 약사님과 상의해요.' },
      ],
      go: '안전 수칙 확인!', doneMsg: '헷갈릴 때 안전 수칙을 다 챙겼어요!',
    };
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '약사님': '🙂', '민준': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.ruleDone = false; s.bst = null; s.phase = 'start';
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['env-minjun', 'record'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 아침 식탁 확인', done: s.turnMode !== 'entry' },
      { t: '② 약봉투 · 복용 기록지 단서 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 헷갈릴 때 어떻게 할지 고르기', done: !!s.turnId && s.turnId !== 't1' },
      { t: '④ 누구에게 확인할지 고르기', done: ['t3', 't4'].indexOf(s.turnId) >= 0 || s.ruleDone || s.phase === 'final' || s.phase === 'finished' },
      { t: '⑤ ⚡ 또 먹을 뻔 → 멈추고 확인', done: !!s.surpriseDone },
      { t: '⑥ 약사님께 전화 확인 · 안전 수칙 체크', done: !!s.ruleDone || s.phase === 'final' || s.phase === 'finished' },
      { t: '⑦ 결과 확인', done: s.phase === 'finished' },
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
      return { title: '✅ ' + (bd.title || '안전 수칙 체크'), body: BOARD.html(), note: '항목을 눌러 체크해요' };
    }
    return {
      title: '✅ 안전 수칙 체크',
      body: `<div class="dock-wait"><div class="dw-ic">✅</div><b>헷갈릴 때 안전 수칙 체크</b><p>약사님과 통화한 뒤<br>여기서 안전 수칙을 체크해요.</p></div>`,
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
    if (next === 't3' && !s.surpriseDone) {
      s.surpriseDone = true;
      Snd.alarm();
      SIM.flash('⚡ 돌발! 손에 약 한 포가 들려 있어요 — 또 먹을 뻔했어요!', 'bad');
    }
    if (next === 't4') SIM.setCut('d');
    return false;
  },
  onBoardDone() {
    const s = SIM.s;
    s.bst = null; s.ruleDone = true;
    this.onAllTurns();
  },
  onAllTurns() {
    const s = SIM.s;
    s.phase = 'final'; s.turnMode = 'done';
    SIM.setCut(this.cutWin); s.tint = 'happy';
    SIM.setExpr('약사님', '😊');
    s.talk = {
      pic: 'pharm', whoId: 'pharm', who: '약사님', expr: '😊',
      text: '헷갈릴 때는 다시 먹지 않고 기록지·약봉투를 확인하고, 가족·지원 선생님·약사님께 물었어요. 오늘은 확인한 뒤 한 포만 드세요. 기록지에 먹을 때마다 체크해 두면 다음엔 헷갈리지 않아요!',
      tip: '다시 먹지 않기 · 기록지 확인 · 함께 확인 · 약사님 상담',
      opts: [{ t: '🎉 확인 결과 보기' }],
    };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '📝 꼼꼼하게 확인한 안전 달인' : n === 1 ? '📝 고쳐서 확인한 약국 손님' : '📝 끝까지 확인한 도전자';
    const sum = [
      '약봉투와 복용 기록지를 확인했어요 — 오늘 아침 칸이 비어 있었어요',
      '먹었는지 헷갈릴 때 다시 먹지 않고 먼저 확인했어요',
      '⚡ 손에 약이 들려 있어도 내려놓고 확인했어요',
      '가족·지원 선생님과 약사님께 확인한 뒤 한 포만 드세요',
      '복용 기록지에 먹을 때마다 체크하면 다음엔 헷갈리지 않아요',
      n === 0 ? '실수 없이 한 번에 해냈어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '헷갈림 해결 완료!', sum: sum });
  },
};

window.L06_SIM_CTRL = window.L06_SIM_CTRL || {};
window.L06_SIM_CTRL.F03 = F03;
