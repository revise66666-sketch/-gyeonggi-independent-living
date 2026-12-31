/* ============================================================
   실전 2 (F02) · [학교] 학교 축제 부스 안전 관람
   컷: a 축제 입구 출발 → b 안으로·부스 복도 단서 → c 혼잡 줄·전선 대화
       → d 돌발(전선 불꽃) → e 오선택(멈춘 복도) → f 안전 점검 보드 → g 집결 확인
   ============================================================ */
'use strict';

const F02 = {
  id: 'F02', badge: '실전 2', short: '축제 부스 안전 관람',
  title: '학교 축제 부스 안전 관람',
  loc: '진솔고 · 축제 복도와 광장', time: '점심시간 12:40',
  world: 'img/w-f02.jpg',
  cuts: { a: 'img/w-f02.jpg', b: 'img/f02-b.jpg', c: 'img/f02-c.jpg', d: 'img/f02-d.jpg', e: 'img/f02-e.jpg', f: 'img/f02-f.jpg', g: 'img/f02-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 출발 · 축제 입구', b: '② 안으로 · 부스 복도와 게시물', c: '③ 대화 · 혼잡한 줄과 전선',
    d: '④ 돌발 · 준비 구역 전선 불꽃', e: '⑤ 오선택 · 멈춘 축제 복도', f: '⑥ 안전 확인 · 축제 안전 점검', g: '⑦ 마무리 · 집결 장소 확인',
  },
  entryText: '축제 입구에 도착했어요. 가랜드와 풍선이 가득하고, 부스마다 학생들이 길게 줄을 서 있어요. 먼저 안으로 들어가 어떤 곳이 이용 가능한지 확인해요.',
  exploreText: '부스 복도 안으로 들어가요. 벽의 운영 시간표와 입간판 안내를 눌러 크게 확인해요.',
  boardText: '축제를 안전하게 관람했는지 점검표로 하나씩 확인해요.',
  intro: {
    situation: '점심시간, 학교 축제 부스에 왔어요. 부스마다 사람이 몰려 줄이 길고, 복도 바닥에는 전선이 놓여 있고, 준비 중인 구역도 있어요. 운영 시간표와 안전 안내를 확인하고, 안전하게 관람한 뒤 집결 장소에서 친구와 만나요.',
    missions: [
      '축제 입구에서 출발해 부스 복도 안으로 들어가기',
      '단서(부스 운영 시간표·준비 구역 안내판)를 눌러 크게 확인하기',
      '혼잡한 줄에서 밀지 않고, 전선을 피해 옆 통로로 이동하기',
      '준비 구역으로 가자는 제안을 거절하기',
      '⚡ 돌발! 준비 구역 전선에서 불꽃이 튐 → 멀리 떨어져 알리기',
      '안전 점검표를 확인하고 집결 장소에서 친구와 만나기',
    ],
  },
  items: {
    'f02-schedule': { icon: '🕒', name: '축제 부스 운영 시간표' },
    'f02-notice': { icon: '🚧', name: '준비 구역 출입 금지 안내판' },
  },
  surpriseItem: 'f02-notice',
  surpriseFlash: '준비 구역 전선에서 불꽃이 튀었어요! 다들 멀리 떨어져요.',
  actors: [
    { id: 'girl', name: '서하', pic: 'girl' },
    { id: 'boy', name: '민준', pic: 'boy' },
    { id: 'wheel', name: '도윤', pic: 'wheel' },
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
  ],
  ambient: {
    girl: '서하: “A 부스는 사진 찍는 부스래. 줄이 엄청 길어!”',
    boy: '민준: “저쪽 준비 구역은 아직 아무도 없어 보이는데?”',
    wheel: '도윤: “전선이 바닥에 있어. 내 바퀴가 걸릴 수도 있어.”',
    mteacher: '민준 선생님: “전선은 만지지 말고 옆 통로로 우회하세요.”',
    fteacher: '하은 선생님: “준비 구역은 안전선 안이에요. 들어가면 안 돼요.”',
  },

  turns: {
    t1: {
      whoId: 'girl', who: '서하', expr: '😟',
      text: '“줄이 엄청 길어! 앞사람을 지나쳐 먼저 들어가면 안 될까?”',
      tip: '사람이 몰린 줄에서는 어떻게 해야 할까요?',
      opts: [
        G('사람이 많을 때는 밀지 말고 줄 끝에서 차례를 기다리자.', '응, 그렇게 하자. 밀면 앞사람이 넘어질 수 있지?', 't2'),
        B('내가 먼저 들어가 볼게.',
          { whoId: 'girl', expr: '😮', text: '잠깐! 밀고 들어가면 앞사람이 넘어질 수 있어!' },
          ['맞다, 밀지 말고 줄 끝에서 기다릴게.', '응, 같이 차례대로 기다리자.', '금방 빠질 건데 뭐.', '밀치면 다치는 사람이 생겨요.', '그럼 줄을 서지 말자.', '줄을 서면 안전하게 들어갈 수 있어요.']),
        B('책상 위로 올라가서 줄을 건너뛸게.',
          { whoId: 'girl', expr: '😨', text: '책상 위는 넘어져요! 내려와서 줄을 서!' },
          ['미안, 내려올게. 줄 끝에서 기다릴게.', '응, 같이 차례대로 기다리자.', '이렇게 하면 금방이야.', '높은 곳에서 넘어지면 크게 다쳐요.', '그럼 축제 안 볼게.', '차례대로 기다리면 볼 수 있어요.']),
      ],
    },
    t2: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🤔',
      text: '“부스 앞 복도 바닥에 전선이 놓여 있어요. 어떻게 지나갈까요?”',
      tip: '바닥의 전선을 어떻게 피할까요?',
      opts: [
        G('전선은 밟지 않고, 옆 통로로 돌아갈게요.', '좋아요. 전선은 만지지 말고 옆 통로로 우회해요.', 't3'),
        B('전선을 발로 밀어서 옆으로 치울게요.',
          { whoId: 'mteacher', expr: '😨', text: '전선은 만지면 안 돼요! 연결된 기기가 떨어지거나 불꽃이 튈 수 있어요.' },
          ['알겠어요. 만지지 않고 옆 통로로 돌아갈게요.', '네, 옆 통로로 가요.', '살짝만 밀 건데요.', '전선은 만지지 말고 선생님께 알려요.', '그럼 그냥 지나갈게요.', '밟으면 발이 걸려요.']),
        B('전선 위를 뛰어넘어 가면 돼요.',
          { whoId: 'mteacher', expr: '😟', text: '뛰어넘다 발이 걸리거나 옆 사람과 부딪칠 수 있어요.' },
          ['맞아요, 옆 통로로 돌아갈게요.', '네, 옆 통로로 가요.', '한 번에 넘을 수 있어요.', '전선은 넘지 말고 피해 가요.', '그럼 축제를 그만둘게요.', '우회하면 안전하게 볼 수 있어요.']),
      ],
    },
    t3: {
      whoId: 'boy', who: '민준', expr: '😅',
      text: '“야, 저쪽 준비 구역에 아직 사람 없어. 몰래 가서 구경하자!”',
      tip: '준비 구역으로 가자는 제안, 어떻게 할까요?',
      opts: [
        G('저기는 준비 중이래. 들어가지 말고 이용 가능한 부스로 가자.', '…그래, 말해 줘서 고마워. 안내대로 가자.', 't4'),
        B('좋아, 아무도 안 보니까 같이 가자.',
          { whoId: 'boy', expr: '😨', text: '어… 근데 바닥에 전선이랑 공구가 있잖아!' },
          ['위험해! 돌아 나오자. 이용 가능한 부스로 가자.', '응, 안전선 밖으로 나오자.', '이미 들어왔으니 돌아보자.', '안전선 안은 들어가면 안 돼요.', '그럼 더 안쪽으로 가자.', '안쪽은 공사 중이에요. 나와요.']),
        B('들어가서 사진만 찍고 나오면 돼.',
          { whoId: 'boy', expr: '😟', text: '안전선 안은 출입 금지래. 들어가면 혼나겠지?' },
          ['맞아, 들어가지 말고 이용 가능한 부스로 가자.', '응, 안내대로 가자.', '한 장만 찍고 나오자.', '안전선 안은 들어가면 안 돼요.', '그럼 축제를 다 그만두자.', '다른 부스는 이용 가능해요.']),
      ],
    },
    t4: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 준비 구역 전선에서 불꽃이 튀었어요! 다들 전선에서 <b>멀리 떨어져요</b>.”',
      tip: '⚡ 돌발! 전선에서 불꽃이 튀었어요. 어떻게 할까요?',
      opts: [
        G('전선에서 멀어져 옆 통로로 이동하고, 선생님께 알릴게요.', '좋아요! 다친 사람은 없는지 확인해요. 안전 점검표로 넘어가요.', '@board'),
        B('가까이 가서 불이 꺼졌는지 볼게요.',
          { whoId: 'fteacher', expr: '😨', text: '가까이 가면 안 돼요! 불꽃이 다시 튈 수 있어요.' },
          ['미안, 멀어져 있을게요. 옆 통로로 이동할게요.', '네, 멀리 떨어질게요.', '조금만 보고 올게요.', '불꽃이 튀는 곳에는 가까이 가지 않아요.', '그럼 축제를 집에 가요.', '안전 점검을 하고 집결하면 돼요.']),
        B('괜찮아요. 그냥 축제 계속 볼게요.',
          { whoId: 'fteacher', expr: '😟', text: '전선 근처는 위험해요. 떨어져서 확인해요.' },
          ['알겠어요. 멀리 떨어져 옆 통로로 이동할게요.', '네, 멀어질게요.', '별일 없을 거예요.', '작은 불꽃도 큰 위험이 될 수 있어요.', '그럼 그냥 나가요.', '안전한 곳에서 확인해야 해요.']),
      ],
    },
  },

  board: {
    type: 'check', title: '축제 안전 점검표',
    hint: '안전하게 관람했는지 확인할 항목만 모두 체크해요.',
    q: '축제를 안전하게 즐겼는지 확인할 항목을 모두 체크해요.',
    checks: [
      { t: '전선이 있는 곳을 피해 옆 통로로 다녔다', ok: true },
      { t: '준비 구역(안전선 안)에는 들어가지 않았다', ok: true },
      { t: '사람이 몰리면 밀지 않고 줄 끝에서 기다렸다', ok: true },
      { t: '돌아가기 전 집결 장소에서 친구와 함께 왔는지 확인했다', ok: true },
      { t: '전선이 안 보이면 뛰어넘어도 된다', ok: false, why: '전선은 보이지 않아도 발이 걸리거나 불꽃이 튈 수 있어요.' },
      { t: '준비 구역은 사람이 없으면 들어가도 된다', ok: false, why: '안전선 안은 들어가면 안 돼요.' },
    ],
    go: '이대로 확인!',
    doneMsg: '축제 안전 점검을 모두 확인했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '서하': '😟', '민준': '😅', '도윤': '🙂', '민준 선생님': '🤔', '하은 선생님': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f02-schedule', 'f02-notice'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 축제 입구에서 출발하기', done: s.turnMode !== 'entry' },
      { t: '② 안으로 들어가 단서 2개 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 혼잡한 줄·전선에서 안전하게 행동', done: s.surpriseDone || ['t3', 't4'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 전선 불꽃 확인', done: s.surpriseDone },
      { t: '⑤ 안전 점검표 모두 확인', done: !!s.boardDone },
      { t: '⑥ 집결 장소에서 친구와 만나기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f02-schedule', x: 10.5, y: 42, label: '부스 운영 시간표', icon: '🕒', done: has('f02-schedule'), urgent: !has('f02-schedule') },
      { id: 'f02-notice', x: 31, y: 72, label: '준비 구역 안내판', icon: '🚧', done: has('f02-notice'), urgent: !has('f02-notice') },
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
      return { title: '🛡️ 안전 확인 보드', body: `<div class="dock-wait"><div class="dw-ic">✅</div><b>축제 안전 점검표</b><p>대화를 마치면 여기서<br>안전 항목을 하나씩 확인해요.</p></div>`, note: '' };
    }
    return { title: '✅ 축제 안전 점검표', body: BOARD.html(), note: '안전한 항목을 눌러 체크하고 [이대로 확인]을 눌러요' };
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
      SIM.giveItem(this.surpriseItem);
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true; s.phase = 'final';
    SIM.setCut(this.cutWin);
    SIM.setExpr('하은 선생님', '🤝'); SIM.setExpr('서하', '😊'); SIM.setExpr('민준', '😊'); SIM.setExpr('도윤', '😊'); SIM.setExpr('민준 선생님', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '집결 장소에서 친구들이 모두 모였는지 확인했어요. 전선에서 멀리 떨어져 안전하게 축제를 즐겼어요!',
      tip: '입구 → 부스 복도 → 혼잡·전선 → 돌발 → 안전 점검 → 집결 확인까지 해냈어요!', opts: [{ t: '🎉 집결 확인 완료하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🎪 축제 안전 관람 달인' : n === 1 ? '🎪 고쳐서 안전하게 즐긴 관람객' : '🎪 끝까지 해낸 축제 안전 도우미';
    const sum = [
      '혼잡한 줄에서 밀지 않고 차례를 기다렸어요',
      '바닥 전선은 만지지 않고 옆 통로로 우회했어요',
      '준비 구역으로 가자는 제안을 거절했어요',
      '⚡ 돌발: 전선 불꽃 → 멀리 떨어져 선생님께 알렸어요',
      '집결 장소에서 친구와 함께 왔는지 확인했어요',
      n === 0 ? '실수 없이 한 번에 안전하게 관람했어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '축제 안전 관람 완료!', sum: sum });
  },
};

window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
window.L01_SIM_CTRL.F02 = F02;
