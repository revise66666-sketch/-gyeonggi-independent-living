/* ============================================================
   실전 1 (F01) · 방과 후 2시간, 어떻게 쓸까?
   시작(책상) → 할 일·마감 확인 → 시간표 짜기 → ⚡ 6시 반 세탁소 심부름
   → 엄마와 대화 → 계획표 수정 → 7시 저녁 (돌아보기)
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const F01 = window.L03_SIM_CTRL.F01 = {
  id: 'F01', badge: '실전 1', short: '방과 후 2시간', title: '방과 후 2시간, 어떻게 쓸까?',
  loc: '우리 집 책상', time: '오후 5:00', world: 'img/w-f01.jpg',
  intro: {
    situation: '방과 후 집에 왔더니 오후 5시. 7시 저녁 전까지 2시간이 내 시간이에요. 내일 1교시 수학 수행평가, 목요일 마감인 동아리 영상 편집, 그리고 쉬고 싶은 마음이 있어요.',
    missions: ['오늘 할 일과 마감 시간 확인하기', '남은 2시간에 맞게 시간표 짜기', '갑자기 생긴 심부름에 맞게 계획 다시 고치기', '저녁 전까지 계획대로 했는지 돌아보기'],
  },
  scenes: {
    start: { img: 'img/w-f01.jpg', label: '우리 집 책상 · 오후 5시' },
    memo: { img: 'img/f01-memo.jpg', label: '책상 위 오늘 할 일 메모' },
    club: { img: 'img/f01-club.jpg', label: '동아리 영상 편집 마감 안내' },
    phone: { img: 'img/f01-phone.jpg', label: '엄마한테서 문자가 왔어요' },
    done: { img: 'img/f01-done.jpg', label: '저녁 7시 · 계획대로 끝!' },
    fail: { img: 'img/f01-fail.jpg', label: '밤 11시 · 아직 과제 중' },
  },
  TIMES: ['5:00', '5:20', '5:40', '6:00', '6:20'],
  CARDS: [
    { id: 'math', t: '수학 수행평가 준비', em: '📝', len: 2 },
    { id: 'club', t: '동아리 영상 편집', em: '🎬', len: 1 },
    { id: 'bag', t: '내일 가방 싸기', em: '🎒', len: 1 },
    { id: 'rest', t: '쉬는 시간 (영상 20분)', em: '📱', len: 1 },
  ],
  CLUES: {
    todo: { icon: '📝', name: '오늘 할 일 메모', img: 'img/doc-f01-todo.jpg', sub: '마감이 빠른 수학 수행평가(40분), 동아리 영상 편집(20분), 가방 싸기(20분), 쉬는 시간(20분).' },
    club: { icon: '🎬', name: '동아리 영상 편집 마감 안내', img: 'img/doc-f01-club.jpg', sub: '목요일 오후 6시 마감. 오늘은 컷 편집 20분이면 충분해요.' },
    msg: { icon: '💬', name: '엄마 문자', img: 'img/doc-f01-msg.jpg', sub: '6시 반에 세탁소에서 옷을 찾아와 달라고 해요. 왕복 15분, 7시에 저녁.' },
  },
  card(id) { return this.CARDS.find(c => c.id === id); },

  init(s) {
    s.phase = 'explore'; s.scene = 'start';
    s.seen = { memo: false, club: false, msg: false };
    s.slots = [null, null, null, null, null];
    s.sel = null; s.msg = ''; s.fix = null; s.fixed = false;
    s.sd = 72; s.plan = 70; s.bag = []; s.mistakes = 0; s.ended = false;
  },

  hud(s) {
    const bag = s.bag.map(b => Object.assign({}, b));
    const time = s.phase === 'end' ? '오후 7:00' : (s.phase === 'twist' || s.phase === 'fix' ? '오후 6:25' : '오후 5:00');
    return {
      time, sd: s.sd, plan: s.plan, bag,
      tint: s.phase === 'end' ? 'happy' : ((s.mistakes > 0 && s.phase !== 'end') ? 'warn' : 'ok'),
      goals: [
        { t: '오늘 할 일 메모 확인하기', done: s.seen.memo },
        { t: '동아리 마감 시간 확인하기', done: s.seen.club },
        { t: '방과 후 2시간 시간표 짜기', done: s.phase === 'twist' || s.phase === 'fix' || s.phase === 'end' },
        { t: '6시 반 엄마 문자 확인하기', done: s.seen.msg },
        { t: '바뀐 계획표 다시 정하기', done: s.fixed },
        { t: '저녁 전에 한 일 돌아보기', done: s.ended },
      ],
    };
  },

  hots(s) {
    if (s.phase === 'explore') {
      return [
        { id: 'memo', x: 21, y: 82, label: '오늘 할 일 메모', done: s.seen.memo },
        { id: 'club', x: 84, y: 86, label: '노트북 · 동아리 영상 편집', done: s.seen.club },
      ];
    }
    if (s.phase === 'twist' && !s.seen.msg) {
      return [{ id: 'phone', x: 72, y: 78, label: '엄마 문자 확인', urgent: true }];
    }
    return [];
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'memo') {
      const first = !s.seen.memo; s.seen.memo = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.todo)); s.plan += 6; Snd.ok(); }
      SIM.scene('memo', true); SIM.upd();
      SIM.item(this.CLUES.todo, first ? '단서 획득 · 마감이 빠른 것부터!' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'club') {
      const first = !s.seen.club; s.seen.club = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.club)); s.plan += 6; Snd.ok(); }
      SIM.scene('club', true); SIM.upd();
      SIM.item(this.CLUES.club, first ? '단서 획득 · 오늘 20분만 하면 돼요' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'phone') {
      this.readMsg();
    }
  },
  checkExplore() {
    const s = SIM.s;
    if (s.phase === 'explore' && s.seen.memo && s.seen.club) {
      s.phase = 'build';
      SIM.upd();
      SIM.dlg({
        face: '💡', who: '시간표 노트', text: '단서를 다 확인했어요. 이제 <b>5시~6시 30분</b> 남은 2시간에 맞게 시간표를 짜 볼까요? 오른쪽 노트에서 카드를 놓아요.',
        buttons: [{ t: '시간표 짜기', pri: true, fn: () => SIM.closeDlg() }],
      });
    }
  },

  readMsg() {
    const s = SIM.s;
    if (!s.seen.msg) { s.seen.msg = true; s.bag.push(Object.assign({ pop: true }, this.CLUES.msg)); }
    SIM.scene('phone', true); SIM.upd();
    SIM.dlg({
      face: '👩', who: '엄마', text: '지훈아, <b>6시 반</b>에 세탁소에서 옷 좀 찾아다 줄래? 왕복 15분이면 돼. 7시에 저녁 먹자 😊',
      buttons: [{ t: '문자 보며 답하기', pri: true, fn: () => { SIM.closeDlg(); SIM.talk(this.momTalk()); } }],
    });
  },
  momTalk() {
    return {
      who: '엄마', face: '<span class="talk-emo">👩</span>', role: '집 · 가족 문자',
      steps: [
        { say: '6시 반에 세탁소 좀 다녀와 줄래? <b>왕복 15분</b>이면 돼.',
          choices: [
            { t: '네, 6시 20분까지 하던 일을 마치고 다녀올게요.', after: '그래, 그럼 7시에 저녁 먹자.' },
            { t: '네, 그럼 오늘 과제는 내일 아침에 할게요.', bad: '아침에 하면 급해져요. 과제는 지금 끝내고 쉬는 시간을 줄여요.' },
            { t: '오늘은 못 가요. 숙제가 많아요.', bad: '15분이면 다녀올 수 있어요. 시간표를 다시 짜 보면 돼요.' },
          ] },
        { say: '7시까지 수학 숙제 다 끝낼 수 있겠니?',
          choices: [
            { t: '네, 수학을 먼저 40분 하고, 영상 편집·가방 싸기까지 하고 쉬는 시간은 저녁 후로 옮길게요.', after: '좋아. 그럼 다녀와서 저녁 먹자.' },
            { t: '몰라요, 해 보고 할게요.', bad: '시간표를 정해 두면 마음이 편해요. 순서를 정해 보자.' },
          ] },
      ],
      closing: '6시 30분에 다녀올 수 있게, 남은 시간표를 다시 짜 보자.',
      endNote: '상황이 바뀌면 계획표를 고치고, 바뀐 것을 서로 알려요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'fix';
        SIM.scene('start', true); SIM.upd();
        SIM.dlg({
          face: '💡', who: '바뀐 시간표', text: '<b>6시 20분~6시 45분</b>은 세탁소에 다녀와요. 20분짜리 한 칸이 사라졌어요. 무엇을 바꿀까요? 오른쪽 노트에서 골라요.',
          buttons: [{ t: '계획 고치기', pri: true, fn: () => SIM.closeDlg() }],
        });
      },
    };
  },

  /* ---------------- board ---------------- */
  board(s) {
    if (s.phase === 'explore' || s.phase === 'twist') {
      return `<div class="sb-head"><b>🗓 내 시간표 노트</b><small>책상 위 단서를 먼저 찾아보세요</small></div>
      <div class="sb-check">
        <div class="${s.seen.memo ? 'done' : ''}"><i>${s.seen.memo ? '✓' : '○'}</i> 오늘 할 일 메모 확인</div>
        <div class="${s.seen.club ? 'done' : ''}"><i>${s.seen.club ? '✓' : '○'}</i> 동아리 영상 편집 마감 확인</div>
      </div>
      <div class="sb-hintline">${s.seen.memo && s.seen.club ? '두 단서를 다 확인했어요!' : '왼쪽 장면에서 반짝이는 곳을 눌러 단서를 찾아요.'}</div>`;
    }
    if (s.phase === 'build') return this.boardBuild(s);
    if (s.phase === 'fix') return this.boardFix(s);
    if (s.phase === 'end') {
      return `<div class="sb-head"><b>🌙 오늘의 돌아보기</b><small>7시 저녁 식탁</small></div>
        <div class="sb-note">수학을 먼저 끝내고, 영상 편집·가방 싸기까지 했어요. 세탁소 심부름도 다녀왔어요.</div>
        <button class="xp-go" onclick="F01.finish()">결과 보기</button>`;
    }
    return '';
  },

  boardBuild(s) {
    const used = {}; s.slots.forEach(id => { if (id) used[id] = true; });
    const slots = s.slots.map((id, i) => {
      const c = id ? this.card(id) : null;
      const cont = c && c.len === 2 && i > 0 && s.slots[i - 1] === id;
      const startMath = c && c.len === 2 && !cont;
      return `<button class="tt-slot ${c ? 'has' : ''} ${cont ? 'cont' : ''} ${c && c.len === 2 ? 'wide' : ''} ${s.sel && !c ? 'ready' : ''}" onclick="F01.act('slot',${i})">
        <span class="tt-time">${this.TIMES[i]}</span>
        ${c ? `<span class="tt-card"><em>${cont ? '↳' : (c.em || '📌')}</em><b>${cont ? '이어서' : c.t}</b>${startMath ? '<small>40분</small>' : ''}</span>` : '<span class="tt-empty">＋</span>'}
      </button>`;
    }).join('');
    const tray = this.CARDS.filter(c => !used[c.id]).map(c => `<button class="tt-cardbtn ${s.sel === c.id ? 'sel' : ''}" onclick="F01.act('pick','${c.id}')">
      <em>${c.em}</em><span>${c.t}</span><small>${c.len === 2 ? '40분 · 2칸' : '20분 · 1칸'}</small></button>`).join('');
    const all = this.CARDS.every(c => used[c.id]);
    return `<div class="sb-head"><b>🗓 방과 후 시간표 (5:00 ~ 6:30)</b><small>카드를 눌러 고른 뒤, 시간 칸을 눌러요</small></div>
      <div class="tt">${slots}</div>
      <div class="sb-tray-h">${s.sel ? '이제 놓을 시간 칸을 눌러요' : (all ? '다 놓았어요! 순서를 확인해요' : '놓을 카드를 눌러요')}</div>
      <div class="tt-tray">${tray || '<span class="tt-empty">모든 카드를 다 놓았어요</span>'}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${all ? '' : 'off'}" onclick="F01.act('confirm')">시간표 확정</button>`;
  },

  boardFix(s) {
    const opts = [
      { t: '쉬는 시간(영상 20분)을 저녁 후로 옮긴다', em: '📱', ok: true },
      { t: '수학 수행평가 준비를 뺀다', em: '📝', ok: false, why: '수학은 내일 1교시에 제출이라 뺄 수 없어요.' },
      { t: '동아리 영상 편집을 뺀다', em: '🎬', ok: false, why: '20분이면 되니 빼지 않고 해요.' },
    ];
    return `<div class="sb-head"><b>✏️ 바뀐 시간표 (오후 6:25)</b><small>6시 30분~6시 45분 세탁소 심부름이 생겼어요</small></div>
      <div class="tt after">
        <div class="tt-fixed"><span class="tt-time">5:00</span><b>수학 수행평가 준비</b><small>40분</small><em>✓</em></div>
        <div class="tt-fixed"><span class="tt-time">5:40</span><b>동아리 영상 편집</b><small>20분</small><em>✓</em></div>
        <div class="tt-fixed"><span class="tt-time">6:00</span><b>내일 가방 싸기</b><small>20분</small><em>✓</em></div>
        <div class="tt-fixed newchg"><span class="tt-time">6:30</span><b>세탁소 심부름</b><small>15분</small><em>⚡</em></div>
      </div>
      <div class="sb-tray-h">20분이 사라졌어요. 어떻게 바꿀까요?</div>
      <div class="fix-opts">${opts.map((o, i) => `<button class="fix-opt ${s.fix === i && o.ok ? 'ok' : ''}" onclick="F01.act('fix',${i})"><em>${o.em}</em><span>${o.t}</span>${s.fix === i && o.ok ? '<b>✓</b>' : ''}</button>`).join('')}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${s.fixed ? '' : 'off'}" onclick="F01.act('confirmFix')">계획 확정</button>`;
  },

  act(a, b) {
    const s = SIM.s;
    if (a === 'pick') { s.sel = (s.sel === b) ? null : b; s.msg = ''; Snd.tap(); SIM.board(); return; }
    if (a === 'slot') {
      const i = +b;
      if (s.sel) {
        const c = this.card(s.sel);
        if (s.slots[i]) { s.msg = '이미 카드가 있는 칸이에요. 먼저 그 카드를 눌러 되돌려요.'; Snd.err(); SIM.board(); return; }
        if (c.len === 2) {
          if (i + 1 >= s.slots.length || s.slots[i + 1]) { s.msg = '40분 카드는 두 칸이 이어져야 해요. 5:00이나 5:20부터 놓을 수 있어요.'; Snd.err(); SIM.board(); return; }
          s.slots[i] = c.id; s.slots[i + 1] = c.id;
        } else { s.slots[i] = c.id; }
        s.sel = null; s.msg = ''; Snd.pop(); SIM.board(); return;
      }
      if (s.slots[i]) {
        const id = s.slots[i];
        for (let k = 0; k < s.slots.length; k++) if (s.slots[k] === id) s.slots[k] = null;
        s.sel = id; s.msg = ''; Snd.tap(); SIM.board(); return;
      }
      s.msg = '먼저 놓을 카드를 눌러요.'; Snd.err(); SIM.board(); return;
    }
    if (a === 'confirm') {
      const all = this.CARDS.every(c => s.slots.indexOf(c.id) >= 0);
      if (!all) { s.msg = '아직 놓지 않은 카드가 있어요.'; Snd.err(); SIM.board(); return; }
      if (s.slots[0] !== 'math') {
        // 오선택 분기: 결과 체험
        s.mistakes += 1; s.sd -= 8; s.plan -= 8;
        SIM.scene('fail', true);
        SIM.dlg({
          pent: false, face: '💡', who: '이렇게 되면…', cls: 'warn',
          text: '수학을 나중에 하면? <b>저녁 7시에 과제가 절반만</b> 끝나요. 밤 11시까지 쫓기듯 하게 돼요. 마감이 내일인 수학부터 먼저 놓아요.',
          buttons: [{ t: '다시 시간표 놓기', pri: true, fn: () => { SIM.scene('start', true); s.slots = [null, null, null, null, null]; s.sel = null; s.msg = ''; SIM.closeDlg(); SIM.upd(); } }],
        });
        SIM.upd();
        return;
      }
      s.plan += 10; s.sd += 6; s.phase = 'twist';
      SIM.scene('start', true); SIM.upd();
      SIM.flash('시간표 완성! 이제… 문자가 왔어요', 'good');
      SIM.later(() => { if (SIM.ctrl === this && SIM.s.phase === 'twist') this.readMsg(); }, 900);
      return;
    }
    if (a === 'fix') {
      const o = +b;
      if (o === 0) { s.fix = 0; s.fixed = true; s.msg = ''; s.plan += 8; Snd.ok(); SIM.board(); }
      else if (o === 1) { s.msg = '수학은 내일 1교시에 제출이라 뺄 수 없어요.'; s.mistakes += 1; s.sd -= 4; Snd.err(); SIM.board(); }
      else { s.msg = '영상 편집은 20분이면 되니 빼지 않고 해요.'; s.mistakes += 1; s.sd -= 4; Snd.err(); SIM.board(); }
      return;
    }
    if (a === 'confirmFix') {
      if (!s.fixed) { s.msg = '바꿀 방법을 먼저 골라요.'; Snd.err(); SIM.board(); return; }
      SIM.scene('start', true); SIM.upd();
      SIM.talk(this.friendTalk());
      return;
    }
  },

  friendTalk() {
    return {
      who: '정도윤', face: simFace('wheel'), role: '영상 편집 동아리 친구 · 문자',
      steps: [
        { say: '지훈아, 나 오늘 6시에 편집실 가. 영상 편집 어디까지 했어?',
          choices: [
            { t: '나 6시 반에 심부름이 생겨서 6시 20분까지 컷 편집만 해 둘게. 나머지는 내일 같이 하자.', after: '좋아! 그럼 내가 이어서 할게. 내일 같이 마무리하자.' },
            { t: '나 오늘은 못 해. 내일 몰아서 할게.', bad: '내일은 시간이 없을지도 몰라. 20분만 해 두면 훨씬 가벼워.' },
            { t: '지금 영상 보느라 바빠. 나중에 할게.', bad: '쉬는 시간을 줄이면 20분은 충분히 나와. 먼저 컷 편집만 해 둬.' },
          ] },
        { say: '그럼 오늘 쉬는 시간은 포기한 거야?',
          choices: [
            { t: '응, 쉬는 시간은 저녁 후로 미뤘어. 지금은 할 일부터 하자.', after: '멋지다! 그럼 6시 20분에 편집실에서 보자.' },
            { t: '아니, 쉬는 시간도 꼭 챙길 거야.', bad: '오늘은 시간이 20분 모자라. 쉬는 시간을 저녁 후로 미루면 다 할 수 있어.' },
          ] },
      ],
      closing: '그럼 6시 20분에 편집실에서 보자!',
      endNote: '바뀐 계획을 친구에게도 알려 주면, 함께 다음 계획을 맞출 수 있어요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'end'; s.ended = true; s.sd += 6;
        SIM.scene('done', true); SIM.upd();
        SIM.dlg({
          pic: 'boy', who: '지훈', text: '7시! 수학도 끝내고, 영상 컷 편집도 했고, 세탁소에도 다녀왔어요. 쉬는 시간은 저녁 후로 미뤘어요.',
          buttons: [{ t: '결과 보기 →', pri: true, fn: () => { SIM.closeDlg(); this.finish(); } }],
        });
      },
    };
  },

  finish() {
    const s = SIM.s;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    const sd = Math.max(30, Math.min(100, s.sd + (stars === 3 ? 12 : 4)));
    const plan = Math.max(30, Math.min(100, s.plan + (stars === 3 ? 12 : 4)));
    s.sd = sd; s.plan = plan; SIM.upd();
    const sum = [
      '할 일 메모에서 마감이 빠른 수학을 맨 앞에 두었어요.',
      '6시 반 세탁소 심부름이 생기자 20분 쉬는 시간을 저녁 후로 옮겼어요.',
      '바뀐 계획을 엄마께 말씀드리고 시간표를 다시 맞췄어요.',
    ];
    if (s.mistakes > 0) sum.push('처음에는 순서를 잘못 놓아 밤 11시까지 하는 상황을 겪었어요. 결과를 보고 고쳤어요.');
    SIM.result({ stars, title: stars === 3 ? '시간 설계자' : '계획을 고치는 사람', heading: '방과 후 2시간을 알차게 썼어요!', sum });
  },
};
