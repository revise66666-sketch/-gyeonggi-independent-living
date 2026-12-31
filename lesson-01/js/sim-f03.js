/* ============================================================
   실전 3 (F03) · [학교] 비 오는 날 체육관 이동과 응급 알림
   컷: a 복도 출발 → b 체육관 입구 안으로·단서 → c 입구 바닥 대화
       → d 돌발(다친 학생 발견) → e 오선택(멈춘 복도) → f 안전 행동 점검 보드 → g 안전한 곳에서 대기
   ============================================================ */
'use strict';

const F03 = {
  id: 'F03', badge: '실전 3', short: '비 오는 날 체육관',
  title: '비 오는 날 체육관 이동과 응급 알림',
  loc: '진솔고 복도 → 체육관 입구', time: '체육 시간 13:10',
  world: 'img/w-f03.jpg',
  cuts: { a: 'img/w-f03.jpg', b: 'img/f03-b.jpg', c: 'img/f03-c.jpg', d: 'img/f03-d.jpg', e: 'img/f03-e.jpg', f: 'img/f03-f.jpg', g: 'img/f03-g.jpg' },
  cutBad: 'e', cutBoard: 'f', cutWin: 'g',
  cutNames: {
    a: '① 출발 · 비 오는 복도', b: '② 안으로 · 체육관 입구', c: '③ 대화 · 젖은 바닥과 입구',
    d: '④ 돌발 · 다친 학생 발견', e: '⑤ 오선택 · 멈춘 복도', f: '⑥ 안전 확인 · 응급 후 행동 점검', g: '⑦ 마무리 · 안전한 곳에서 기다리기',
  },
  entryText: '체육 시간, 비 오는 복도에서 체육관 입구를 바라보고 있어요. 문 앞 바닥이 번쩍이고, 노란 미끄럼 주의 표지가 서 있어요. 안으로 들어가며 주변을 살펴요.',
  exploreText: '체육관 입구 안으로 들어가요. 문에 붙은 체육관 안내도와 노란 주의 표지를 눌러 크게 확인해요.',
  boardText: '다친 학생을 발견한 뒤 안전하게 행동했는지 점검표로 확인해요.',
  intro: {
    situation: '비 오는 날 체육 시간, 체육관으로 이동해요. 입구 바닥이 젖어 미끄러워요. 안으로 들어서자 학생이 넘어져 있고, 선생님이 계신데요. 다친 학생을 마음대로 움직이지 말고, 선생님께 위치와 상태를 정확하게 알리고, 안전한 곳에서 기다려요.',
    missions: [
      '비 오는 복도 출발점에서 체육관 입구로 이동하기',
      '안으로 들어가 단서(체육관 이용 안내도·우천 입구 안내)를 눌러 확인하기',
      '젖은 입구 바닥을 살피며 안전하게 들어가기',
      '⚡ 돌발! 다친 학생 발견 → 위험을 살피고 선생님께 알리기',
      '위치·상태를 정확하게 말로 알리기',
      '안전 행동 점검표를 확인하고 안전한 곳에서 기다리기',
    ],
  },
  items: {
    'f03-guide': { icon: '🗺️', name: '체육관 이용 안내도' },
    'f03-wet': { icon: '⚠️', name: '우천 입구 안전 안내' },
  },
  surpriseItem: 'f03-wet',
  surpriseFlash: '다친 학생이 있어요! 젖은 바닥에서 넘어진 것 같아요.',
  actors: [
    { id: 'mteacher', name: '민준 선생님', pic: 'mteacher' },
    { id: 'fteacher', name: '하은 선생님', pic: 'fteacher' },
    { id: 'boy', name: '민준', pic: 'boy' },
    { id: 'girl', name: '서하', pic: 'girl' },
    { id: 'wheel', name: '도윤', pic: 'wheel' },
  ],
  ambient: {
    mteacher: '민준 선생님: “비 오는 날 체육관 입구는 미끄러워요.”',
    fteacher: '하은 선생님: “넘어지거나 다친 사람이 있으면 저에게 알려 주세요.”',
    boy: '민준: “바닥이 번쩍거려. 천천히 걸어야 해.”',
    girl: '서하: “우산은 입구 밖 우산꽂이에 두고 들어가자.”',
    wheel: '도윤: “젖은 바닥에서는 바퀴가 미끄러워. 조심하자.”',
  },

  turns: {
    t1: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🤔',
      text: '“체육관 입구 바닥이 젖어 있어요. 어떻게 들어갈까요?”',
      tip: '젖은 입구 바닥, 어떻게 들어가야 할까요?',
      opts: [
        G('미끄럼 주의 표지를 따라 천천히 걷고, 우산은 입구 밖 우산꽂이에 둘게요.', '좋아요. 뛰지 않고 천천히 걸어요.', 't2'),
        B('빨리 가려고 젖은 바닥을 뛰어서 들어갈게요.',
          { whoId: 'mteacher', expr: '😨', text: '젖은 바닥에서 뛰면 미끄러져요!' },
          ['미안해요. 천천히 걸어 들어갈게요.', '네, 천천히 걸을게요.', '금방 안이에요.', '미끄러지면 크게 다쳐요.', '그럼 안 들어갈게요.', '천천히 걸어가면 돼요.']),
        B('우산을 들고 젖은 채로 뛰어 들어갈게요.',
          { whoId: 'mteacher', expr: '😟', text: '우산의 물이 바닥에 떨어지면 더 미끄러워져요.' },
          ['우산은 밖에 두고 천천히 들어갈게요.', '네, 우산을 두고 갈게요.', '우산은 금방 말라요.', '우산 물이 바닥을 더 미끄럽게 해요.', '그럼 우산을 버릴게요.', '우산꽂이에 두면 돼요.']),
      ],
    },
    t2: {
      whoId: 'fteacher', who: '하은 선생님', expr: '😨',
      text: '“잠깐! 안쪽에 학생이 넘어져 있어요. 젖은 바닥에서 미끄러진 것 같아요. 어떻게 할까요?”',
      tip: '⚡ 돌발! 다친 학생을 발견했어요. 먼저 무엇을 할까요?',
      opts: [
        G('주변에 또 위험한 곳이 없는지 살피고, 선생님께 어디에서 누가 어떻게 다쳤는지 알릴게요.', '좋아요. 그럼 제가 정확히 알 수 있게 말해 줄래요?', 't3'),
        B('다친 학생을 일으켜 세워요.',
          { whoId: 'fteacher', expr: '😟', text: '다친 부위를 마음대로 움직이면 더 크게 다칠 수 있어요.' },
          ['미안해요. 일으키지 않고 선생님께 알릴게요.', '네, 움직이지 않을게요.', '일으켜야 빨리 나아요.', '다친 사람은 마음대로 움직이지 않아요.', '그럼 그냥 둘게요.', '선생님께 알리면 도움을 받을 수 있어요.']),
        B('사진부터 찍어서 친구들에게 보낼게요.',
          { whoId: 'fteacher', expr: '😠', text: '사진보다 선생님께 알리는 게 먼저예요!' },
          ['맞아요. 사진은 찍지 않고 선생님께 알릴게요.', '네, 바로 알릴게요.', '사진을 찍어 둬야 해요.', '지금은 알리는 일이 먼저예요.', '그럼 아무것도 안 할게요.', '위치와 상태를 말해요.']),
      ],
    },
    t3: {
      whoId: 'mteacher', who: '민준 선생님', expr: '😟',
      text: '“제가 도와주러 갈게요. 어디에서, 누가, 어떻게 다쳤는지 정확하게 말해 줄래요?”',
      tip: '위치 + 상태 + 필요한 도움을 한 번에 말해요.',
      opts: [
        G('체육관 입구 안쪽에서, 학생이 젖은 바닥에 미끄러져 넘어져 발목을 다쳤어요. 움직이지 않고 있어요.', '확인했어요. 지금 바로 갈게요. 거기서 안전하게 기다려요.', 't4'),
        B('어딘가에서 누가 다쳤어요.',
          { whoId: 'mteacher', expr: '😟', text: '어디인지 알려야 빨리 찾아갈 수 있어요.' },
          ['체육관 입구 안쪽이에요. 학생이 넘어져 발목을 다쳤어요.', '네, 정확하게 다시 말할게요.', '아까 그쪽이에요.', '위치를 말해야 빨리 찾아요.', '그럼 찾아보세요.', '함께 위치를 확인해요.']),
        B('그냥 넘어졌어요. 괜찮을 거예요.',
          { whoId: 'mteacher', expr: '😟', text: '괜찮은지 아닌지는 선생님이 확인해야 해요.' },
          ['학생이 발목을 잡고 움직이지 못해요. 확인해 주세요.', '네, 다시 말할게요.', '별일 아닐 거예요.', '다친 정도를 정확히 말해요.', '그럼 가지 마세요.', '작은 다침도 심해질 수 있어요.']),
      ],
    },
    t4: {
      whoId: 'mteacher', who: '민준 선생님', expr: '🙂',
      text: '“제가 다친 학생을 확인하러 가요. 나는 이제 무엇을 할까요?”',
      tip: '알린 뒤에는 안전한 곳에서 기다려요.',
      opts: [
        G('통행을 막지 않는 안전한 곳에서 기다리고, 다른 친구들이 젖은 곳에 오지 않게 알릴게요.', '좋아요! 그럼 안전 행동을 점검표로 확인해요.', '@board'),
        B('다친 학생 옆에 바짝 붙어서 계속 물어봐요.',
          { whoId: 'mteacher', expr: '😟', text: '선생님이 확인하는 데 방해가 돼요. 통행을 막지 않는 곳에서 기다려요.' },
          ['미안해요. 안전한 곳에서 기다릴게요.', '네, 비켜서 기다릴게요.', '옆에 있어야 해요.', '선생님이 다칠 학생을 살필 수 있게 비켜요.', '그럼 밖으로 나갈게요.', '안전한 곳에서 기다리면 돼요.']),
        B('혼자 다른 곳으로 뛰어가서 놀게요.',
          { whoId: 'mteacher', expr: '😟', text: '선생님이 찾을 수 있는 안전한 곳에 있어야 해요.' },
          ['미안해요. 안전한 곳에서 기다릴게요.', '네, 여기서 기다릴게요.', '금방 돌아올게요.', '선생님이 찾기 어려워져요.', '그럼 교실에 있을게요.', '여기서 기다리는 게 안전해요.']),
      ],
    },
  },

  board: {
    type: 'check', title: '응급 상황 후 안전 행동 점검표',
    hint: '안전하게 행동한 항목만 모두 체크해요.',
    q: '다친 학생을 발견한 뒤 안전하게 행동했는지 확인할 항목을 모두 체크해요.',
    checks: [
      { t: '주변에 또 다른 위험이 없는지 먼저 살폈다', ok: true },
      { t: '다친 학생을 마음대로 일으키거나 움직이지 않았다', ok: true },
      { t: '선생님께 위치와 상태를 정확하게 말로 알렸다', ok: true },
      { t: '통행을 막지 않는 안전한 곳에서 기다렸다', ok: true },
      { t: '다친 학생을 혼자 업어서 보건실로 데려갔다', ok: false, why: '다친 부위를 움직이면 더 다칠 수 있어요.' },
      { t: '영상부터 찍어 친구들에게 보냈다', ok: false, why: '촬영보다 선생님께 알리는 일이 먼저예요.' },
    ],
    go: '이대로 확인!',
    doneMsg: '다친 학생을 발견했을 때의 안전 행동을 모두 확인했어요!',
  },

  init(s) {
    s.mood = 70; s.agree = 45; s.tint = 'ok'; s.cut = 'a'; s.bag = []; s.mistakes = [];
    s.exprs = { '민준 선생님': '🤔', '하은 선생님': '🙂', '민준': '🙂', '서하': '🙂', '도윤': '🙂' };
    s.turnMode = 'entry'; s.turnId = null; s.talk = null;
    s.surpriseDone = false; s.phase = 'start'; s.bst = null; s.boardDone = false;
  },
  cluesLeft(s) { const has = id => (s.bag || []).some(b => b.id === id); return ['f03-guide', 'f03-wet'].filter(id => !has(id)).length; },
  goals(s) {
    return [
      { t: '① 비 오는 복도에서 출발하기', done: s.turnMode !== 'entry' },
      { t: '② 체육관 입구 안으로·단서 2개 확인', done: this.cluesLeft(s) === 0 },
      { t: '③ 젖은 입구를 살피며 들어가기', done: s.surpriseDone || ['t2', 't3', 't4'].indexOf(s.turnId) >= 0 },
      { t: '④ ⚡ 돌발! 다친 학생 발견', done: s.surpriseDone },
      { t: '⑤ 위치·상태 정확하게 알리기', done: s.turnId === 't4' || s.boardDone },
      { t: '⑥ 응급 후 안전 행동 점검', done: !!s.boardDone },
      { t: '⑦ 안전한 곳에서 기다리기', done: s.phase === 'final' || s.phase === 'finished' },
    ];
  },
  hots(s) {
    const has = id => (s.bag || []).some(b => b.id === id);
    if (s.cut === 'b') return [
      { id: 'f03-guide', x: 49.5, y: 55, label: '체육관 이용 안내도', icon: '🗺️', done: has('f03-guide'), urgent: !has('f03-guide') },
      { id: 'f03-wet', x: 34, y: 79, label: '우천 입구 안전 안내', icon: '⚠️', done: has('f03-wet'), urgent: !has('f03-wet') },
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
      return { title: '🛡️ 안전 확인 보드', body: `<div class="dock-wait"><div class="dw-ic">🚑</div><b>응급 후 안전 행동 점검표</b><p>대화를 마치면 여기서<br>안전하게 행동했는지 확인해요.</p></div>`, note: '' };
    }
    return { title: '✅ 응급 후 안전 행동 점검표', body: BOARD.html(), note: '안전한 항목을 눌러 체크하고 [이대로 확인]을 눌러요' };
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
      SIM.flash('⚡ ' + this.surpriseFlash, 'bad');
      SIM.giveItem(this.surpriseItem);
      SIM.refresh();
    }
    return false;
  },
  onBoardDone(msg) {
    const s = SIM.s;
    s.boardDone = true; s.phase = 'final';
    SIM.setCut(this.cutWin);
    SIM.setExpr('민준 선생님', '🤝'); SIM.setExpr('하은 선생님', '😊'); SIM.setExpr('민준', '😊'); SIM.setExpr('서하', '😊'); SIM.setExpr('도윤', '😊');
    s.tint = 'happy';
    s.talk = { pic: 'fteacher', whoId: 'fteacher', who: '하은 선생님', expr: '😊',
      text: '다친 학생은 안전한 벤치에서 안정을 찾았어요. 위치와 상태를 정확히 알려 줘서 빨리 도울 수 있었어요.',
      tip: '복도 출발 → 입구 확인 → 다친 학생 발견 → 위치·상태 알리기 → 안전하게 기다리기까지 해냈어요!', opts: [{ t: '🎉 안전하게 기다린 결과 확인하기' }] };
    SIM.refresh();
  },
  finish() {
    const s = SIM.s; if (s.phase === 'finished') return;
    s.phase = 'finished';
    const n = s.mistakes.length;
    const stars = SIM.starsFor(n);
    const title = n === 0 ? '🛡️ 응급 알림 달인' : n === 1 ? '🛡️ 고쳐서 정확히 알린 도우미' : '🛡️ 끝까지 해낸 안전 도우미';
    const sum = [
      '비 오는 날 젖은 입구를 천천히 살피며 들어갔어요',
      '다친 학생을 마음대로 움직이지 않았어요',
      '선생님께 위치와 상태를 정확하게 말했어요',
      '통행을 막지 않는 안전한 곳에서 기다렸어요',
      n === 0 ? '실수 없이 한 번에 정확하게 알렸어요!' : `수습 기록: ${s.mistakes.join(' / ')}`,
    ];
    SIM.result({ stars: stars, title: title, heading: '체육관 응급 알림 완료!', sum: sum });
  },
};

window.L01_SIM_CTRL = window.L01_SIM_CTRL || {};
window.L01_SIM_CTRL.F03 = F03;
