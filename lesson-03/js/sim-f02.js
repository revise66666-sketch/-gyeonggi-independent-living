/* ============================================================
   실전 2 (F02) · 우리 반 작은 전시·발표 준비
   시작(교실) → 안내문·태블릿 확인 → 선생님과 도구·준비 대화 → 발표 연습
   → ⚡ 태블릿 방전 → 사진 카드로 계획 수정 + 알림 → 발표 → 정리
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const F02 = window.L03_SIM_CTRL.F02 = {
  id: 'F02', badge: '실전 2', short: '전시·발표 준비', title: '우리 반 작은 전시·발표 준비',
  loc: '1학년 3반 교실', time: '오후 2:10', world: 'img/w-f02.jpg',
  intro: {
    situation: '다음 주 금요일 5교시에 우리 반 작은 전시·발표회가 있어요. 내 역할은 모둠 발표(3분)예요. 발표 도구로 태블릿을 골랐는데, 연습하다가 태블릿이 꺼져 버렸어요!',
    missions: ['전시·발표 안내문에서 역할·준비물 확인하기', '표현 도구와 준비물을 선생님께 말씀드리기', '태블릿 방전 → 사진 카드로 계획 수정하고 알리기', '발표를 마치고 도구 정리까지 하기'],
  },
  scenes: {
    start: { img: 'img/w-f02.jpg', label: '1학년 3반 교실 · 오후 2:10' },
    notice: { img: 'img/f02-notice.jpg', label: '게시판 앞 · 전시·발표 안내문' },
    tablet: { img: 'img/f02-tablet.jpg', label: '책상 위 태블릿 · 배터리 15%' },
    dead: { img: 'img/f02-dead.jpg', label: '태블릿 화면이 꺼졌어요!' },
    cards: { img: 'img/f02-cards.jpg', label: '사진 카드를 펼쳐 정리해요' },
    present: { img: 'img/f02-present.jpg', label: '모둠 발표 · 3분!' },
    done: { img: 'img/f02-done.jpg', label: '발표 후 정리' },
  },
  CLUES: {
    notice: { icon: '📋', name: '전시·발표 안내문', img: 'img/doc-f02-notice.jpg', sub: '금요일 5교시, 모둠별 3분. 표현 도구는 말·태블릿·사진 카드 중 내게 편한 것 하나. 준비물: 태블릿, 사진 카드, 스피커.' },
    tablet: { icon: '🔋', name: '태블릿 (배터리 15%)', img: 'img/f02-tablet.jpg', sub: '발표 자료를 켜 두었는데 배터리가 15%밖에 없어요. 충전기는 집에 두고 왔어요.' },
    dead: { icon: '🪫', name: '태블릿 배터리 0%', img: 'img/f02-dead.jpg', sub: '화면이 꺼져서 다시 켜지지 않아요. 그런데 사진 카드는 미리 뽑아 두었어요.' },
  },
  PLAN_ROWS: [
    { time: '준비', t: '태블릿 켜서 발표 자료 띄우기', changed: true, reason: '태블릿이 꺼졌어요 (배터리 0%)' },
    { time: '발표', t: '키워드 보며 발표하기' },
    { time: '발표', t: '질문 받기' },
    { time: '정리', t: '도구 정리하기' },
  ],
  SWAPS: [
    { t: '사진 카드 꺼내서 보여 주기', em: '🖼️', ok: true },
    { t: '스피커를 연결해 자료 띄우기', em: '🔊', ok: false, why: '스피커도 전원이 있어야 켜져요.' },
    { t: '태블릿을 다시 켜기', em: '📱', ok: false, why: '배터리가 없어서 켜지지 않아요.' },
  ],
  BUBBLES: [
    { t: '선생님, 태블릿이 꺼져서 오늘 발표 자료는 사진 카드로 바꿔서 할게요.', ok: true },
    { t: '발표는 그냥 안 해요.', ok: false, why: '바뀐 계획을 알려야 선생님도 다음 준비를 할 수 있어요.' },
    { t: '나중에 말할게요.', ok: false, why: '바뀐 것은 바로 알려요.' },
  ],
  CLEAN: [
    { t: '사진 카드를 순서대로 정리해 제자리에 둔다', ok: true },
    { t: '태블릿을 충전기에 꽂아 둔다', ok: true },
    { t: '사진 카드를 책상 위에 그냥 둔다', ok: false, why: '다음 모둠이 쓸 수 있게 제자리에 정리해요.' },
    { t: '태블릿을 가방에 대충 넣는다', ok: false, why: '기기는 조심히 다루고 충전해 둬요.' },
  ],

  init(s) {
    s.phase = 'explore'; s.scene = 'start';
    s.seen = { notice: false, tablet: false };
    s.dead = false; s.swapped = null; s.notified = null;
    s.clean = [false, false, false, false]; s.msg = '';
    s.sd = 72; s.plan = 70; s.bag = []; s.mistakes = 0;
  },

  hud(s) {
    const time = s.phase === 'present' ? '오후 2:50' : (s.phase === 'clean' || s.phase === 'end' ? '오후 3:00' : (s.dead ? '오후 2:35' : '오후 2:10'));
    return {
      time, sd: s.sd, plan: s.plan, bag: s.bag.map(b => Object.assign({}, b)),
      tint: s.dead && !s.swapped ? 'warn' : (s.phase === 'end' ? 'happy' : 'ok'),
      goals: [
        { t: '전시·발표 안내문 확인하기', done: s.seen.notice },
        { t: '태블릿 배터리 확인하기', done: s.seen.tablet },
        { t: '선생님과 표현 도구·준비물 이야기하기', done: s.dead },
        { t: '태블릿 방전 → 사진 카드로 계획 바꾸기', done: s.swapped != null },
        { t: '바뀐 계획을 선생님께 알리기', done: s.notified != null },
        { t: '발표 마치고 도구 정리하기', done: s.phase === 'end' },
      ],
    };
  },

  hots(s) {
    if (s.phase === 'explore') {
      return [
        { id: 'notice', x: 95, y: 40, label: '게시판 · 전시·발표 안내문', done: s.seen.notice },
        { id: 'tablet', x: 33, y: 55, label: '태블릿 · 발표 자료', done: s.seen.tablet },
      ];
    }
    if (s.phase === 'fix' && s.swapped != null && s.notified == null) {
      return [{ id: 'notice2', x: 95, y: 40, label: '게시판 안내문 다시 보기' }];
    }
    return [];
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'notice') {
      const first = !s.seen.notice; s.seen.notice = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.notice)); s.plan += 6; Snd.ok(); }
      SIM.scene('notice', true); SIM.upd();
      SIM.item(this.CLUES.notice, first ? '단서 획득 · 기기가 안 되면 사진 카드로!' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'tablet') {
      const first = !s.seen.tablet; s.seen.tablet = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.tablet)); Snd.ok(); }
      SIM.scene('tablet', true); SIM.upd();
      SIM.item(this.CLUES.tablet, first ? '단서 획득 · 배터리가 15%밖에 없어요' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'notice2') {
      SIM.scene('notice', true); SIM.upd();
      SIM.item(this.CLUES.notice, '', () => SIM.scene('start', true));
    }
  },
  checkExplore() {
    const s = SIM.s;
    if (s.phase === 'explore' && s.seen.notice && s.seen.tablet) {
      s.phase = 'prep'; SIM.upd();
      SIM.talk(this.prepTalk());
    }
  },
  prepTalk() {
    return {
      who: '김하람 선생님', face: simFace('fteacher'), role: '1학년 3반 담임',
      steps: [
        { say: '발표 준비는 어디까지 했니?',
          choices: [
            { t: '발표 도구는 태블릿으로 정했어요. 키워드를 띄워 두고 발표할게요.', after: '좋아요. 내게 편한 도구를 고른 게 중요해요.' },
            { t: '아직 아무것도 안 했어요.', bad: '안내문에 할 일이 나와 있어요. 자료 찾기부터 해 봐요.' },
            { t: '친구가 다 해 줄 거예요.', bad: '내 발표는 내가 준비해야 해요.' },
          ] },
        { say: '준비물은 챙겼니?',
          choices: [
            { t: '네, 태블릿과 사진 카드를 챙겼어요. 지금 한 번 연습해 볼게요.', after: '좋아요. 그럼 지금 연습해 봐요.' },
            { t: '태블릿만 있으면 다 돼요.', bad: '기기가 안 될 때를 위해 사진 카드도 함께 챙겨요.' },
            { t: '아직 안 챙겼어요.', bad: '발표 전에 미리 챙겨 둬요.' },
          ] },
      ],
      closing: '그럼 지금 태블릿으로 발표 연습을 해 봐요.',
      endNote: '준비물을 함께 챙겨 두면 갑자기 기기가 안 돼도 괜찮아요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => this.startPractice(),
    };
  },
  startPractice() {
    const s = SIM.s; s.phase = 'practice';
    SIM.scene('tablet', true); SIM.upd();
    SIM.later(() => {
      if (SIM.ctrl !== this) return;
      SIM.dlg({
        face: '⚡', who: '잠깐!', cls: 'warn',
        text: '연습을 시작하자마자 <b>태블릿 화면이 꺼졌어요!</b> 배터리 0%. 충전기는 집에 두고 왔어요.',
        buttons: [{ t: '어떻게 하지?', pri: true, fn: () => { SIM.closeDlg(); this.setDead(); } }],
      });
    }, 900);
  },
  setDead() {
    const s = SIM.s;
    s.dead = true; s.phase = 'twist';
    s.bag.push(Object.assign({ pop: true }, this.CLUES.dead));
    SIM.scene('dead', true); SIM.upd();
    SIM.later(() => { if (SIM.ctrl === this) SIM.talk(this.recoverTalk()); }, 500);
  },
  recoverTalk() {
    return {
      who: '김하람 선생님', face: simFace('fteacher'), role: '1학년 3반 담임',
      steps: [
        { say: '태블릿이 꺼졌구나. 어떻게 할까?',
          choices: [
            { t: '미리 뽑아 둔 사진 카드로 발표 자료를 바꿀게요.', after: '좋아요. 사진 카드면 태블릿 없이도 보여 줄 수 있어요.' },
            { t: '충전될 때까지 기다리겠습니다.', bad: '충전기가 없어요. 기다려도 해결되지 않아요.' },
            { t: '오늘은 발표를 안 하겠습니다.', bad: '사진 카드가 있으니 바꿔서 할 수 있어요.' },
          ] },
        { say: '바뀐 계획을 누구에게 알려야 할까?',
          choices: [
            { t: '선생님께 바로 말씀드리고, 모둠 친구들에게도 도구가 바뀐 걸 알릴게요.', after: '그래요. 미리 알려 주면 모둠도 준비를 맞출 수 있어요.' },
            { t: '발표할 때 알게 될 거예요.', bad: '미리 알려야 함께 준비를 맞출 수 있어요.' },
          ] },
      ],
      closing: '그럼 오른쪽 계획표에서 바뀐 칸을 바꿔 봐요.',
      endNote: '기기가 안 되면 다른 자료로 바꾸고, 바뀐 계획은 바로 알려요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'fix';
        SIM.scene('start', true); SIM.upd();
        SIM.dlg({
          face: '💡', who: '내 계획표', text: '<b>태블릿 켜기</b> 칸이 막혔어요. 오른쪽 계획표에서 바뀐 칸을 바꾸고, 선생님께 알림을 보내요.',
          buttons: [{ t: '계획표 고치기', pri: true, fn: () => SIM.closeDlg() }],
        });
      },
    };
  },

  /* ---------------- board ---------------- */
  board(s) {
    if (s.phase === 'explore' || s.phase === 'prep' || s.phase === 'practice' || s.phase === 'twist') {
      return `<div class="sb-head"><b>🎤 발표 준비 노트</b><small>교실의 단서를 찾고 선생님과 이야기해요</small></div>
        <div class="sb-check">
          <div class="${s.seen.notice ? 'done' : ''}"><i>${s.seen.notice ? '✓' : '○'}</i> 전시·발표 안내문 확인</div>
          <div class="${s.seen.tablet ? 'done' : ''}"><i>${s.seen.tablet ? '✓' : '○'}</i> 태블릿 배터리 확인</div>
          <div class="${s.dead ? 'done' : ''}"><i>${s.dead ? '✓' : '○'}</i> 선생님과 준비 이야기</div>
          <div class="${s.dead ? 'done' : ''}"><i>${s.dead ? '✓' : '○'}</i> 태블릿 방전 확인</div>
        </div>
        <div class="sb-hintline">${s.dead ? '이제 오른쪽 계획표에서 바뀐 칸을 바꿔요.' : (s.seen.notice && s.seen.tablet ? '선생님과 이야기를 이어 가요.' : '왼쪽 장면에서 반짝이는 곳을 눌러 보세요.')}</div>`;
    }
    if (s.phase === 'fix') return this.boardFix(s);
    if (s.phase === 'clean') return this.boardClean(s);
    if (s.phase === 'end') {
      return `<div class="sb-head"><b>🌙 오늘의 돌아보기</b><small>발표를 마치고 정리까지!</small></div>
        <div class="sb-note">태블릿이 꺼져서 사진 카드로 바꿔 발표했어요. 미리 뽑아 둔 카드가 큰 도움이 됐어요.</div>
        <button class="xp-go" onclick="F02.finish()">결과 보기</button>`;
    }
    return '';
  },
  boardFix(s) {
    const rows = this.PLAN_ROWS.map((r, i) => {
      if (!r.changed) return `<div class="xp-prow"><span class="xp-ptime">${simEsc(r.time)}</span><span class="xp-ptask">${simEsc(r.t)}</span></div>`;
      const sw = s.swapped != null ? this.SWAPS[s.swapped] : null;
      return `<div class="xp-prow changed ${sw ? 'fixed' : ''}">
        <span class="xp-ptime">${simEsc(r.time)}</span>
        <span class="xp-ptask">${sw
          ? `<span class="xp-old">${simEsc(r.t)}</span><span class="xp-new">${sw.em} ${simEsc(sw.t)}</span><span class="xp-changed-tag">✓ 수정 완료</span>`
          : `<span class="xp-ptask-old">${simEsc(r.t)}</span><span class="xp-reason has-note"><img class="xp-note-ic" src="img/3d/prop-sticky-note.webp" alt=""><b>${simEsc(r.reason)}</b></span>`}</span>
        ${sw ? '' : '<span class="xp-empty-slot"><img class="xp-clock-ic" src="img/3d/prop-change-clock.webp" alt="">바꿔요</span>'}
      </div>`;
    }).join('');
    let swap = '';
    if (s.swapped == null) {
      swap = `<div class="xp-swap-h">바뀐 칸에 무엇을 넣을까요?</div>
        <div class="xp-swaps">${this.SWAPS.map((c, i) => `<button class="xp-swapcard" onclick="F02.act('swap',${i})"><em>${c.em}</em><b>${simEsc(c.t)}</b></button>`).join('')}</div>`;
    } else if (s.notified == null) {
      swap = `<div class="xp-notify"><div class="xp-notify-h">💬 선생님께 알림 말풍선</div>
        <div class="xp-bubbles">${this.BUBBLES.map((b, i) => `<button class="xp-bubble" onclick="F02.act('notify',${i})">${simEsc(b.t)}</button>`).join('')}</div></div>`;
    } else {
      swap = `<div class="xp-notify"><div class="xp-notify-h">💬 선생님께 알림 말풍선</div>
        <div class="xp-bub me sent">${simEsc(this.BUBBLES[s.notified].t)}</div><div class="xp-sent-tag">✓ 전송했어요</div></div>`;
    }
    const ready = s.swapped != null && s.notified != null;
    return `<div class="sb-head"><b>✏️ 발표 계획표</b><small>바뀐 칸을 바꾸고, 선생님께 알려요</small></div>
      <div class="xp-plan">${rows}</div>${swap}
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${ready ? '' : 'off'}" onclick="F02.act('confirmPlan')">계획 확정</button>`;
  },
  boardClean(s) {
    const items = this.CLEAN.map((c, i) => `<button class="xp-citem ${s.clean[i] ? 'on' : ''}" onclick="F02.act('clean',${i})"><i>${s.clean[i] ? '✓' : ''}</i><span>${simEsc(c.t)}</span></button>`).join('');
    const okAll = this.CLEAN.every((c, i) => !c.ok || s.clean[i]);
    return `<div class="sb-head"><b>🧹 발표 후 정리</b><small>발표가 끝났어요. 쓴 도구를 정리해요</small></div>
      <div class="xp-citems solo">${items}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${okAll ? '' : 'off'}" onclick="F02.act('confirmClean')">정리 완료</button>`;
  },

  act(a, b) {
    const s = SIM.s;
    if (a === 'swap') {
      const c = this.SWAPS[+b];
      if (!c.ok) { s.msg = c.why; s.mistakes += 1; s.sd -= 4; Snd.err(); SIM.board(); return; }
      s.swapped = +b; s.msg = ''; s.plan += 8; Snd.pop(); SIM.board(); return;
    }
    if (a === 'notify') {
      const c = this.BUBBLES[+b];
      if (!c.ok) { s.msg = c.why; s.mistakes += 1; s.sd -= 4; Snd.err(); SIM.board(); return; }
      s.notified = +b; s.msg = ''; s.sd += 6; Snd.send(); SIM.board(); return;
    }
    if (a === 'confirmPlan') {
      if (s.swapped == null || s.notified == null) { s.msg = '바뀐 칸을 바꾸고 알림도 보내요.'; Snd.err(); SIM.board(); return; }
      s.phase = 'present';
      SIM.scene('present', true); SIM.upd();
      SIM.dlg({
        pic: 'fteacher', who: '김하람 선생님',
        text: '사진 카드를 한 장씩 넘기며 <b>3분 발표</b>를 멋지게 마쳤어요. 질문에도 차분히 대답했어요!',
        buttons: [{ t: '발표 후 정리하기', pri: true, fn: () => { SIM.closeDlg(); s.phase = 'clean'; SIM.scene('done', true); SIM.upd(); } }],
      });
      return;
    }
    if (a === 'clean') {
      const c = this.CLEAN[+b];
      if (!c.ok) { s.msg = c.why; s.mistakes += 1; Snd.err(); SIM.board(); return; }
      s.clean[+b] = !s.clean[+b]; s.msg = ''; Snd.tap(); SIM.board(); return;
    }
    if (a === 'confirmClean') {
      const okAll = this.CLEAN.every((c, i) => !c.ok || s.clean[i]);
      if (!okAll) { s.msg = '정리할 것을 아직 다 안 했어요.'; Snd.err(); SIM.board(); return; }
      s.phase = 'end'; SIM.scene('done', true); SIM.upd();
      SIM.dlg({
        pic: 'boy', who: '지훈', text: '사진 카드를 순서대로 정리하고, 태블릿도 충전해 뒀어요. 오늘 발표 준비 완료!',
        buttons: [{ t: '결과 보기 →', pri: true, fn: () => { SIM.closeDlg(); this.finish(); } }],
      });
      return;
    }
  },

  finish() {
    const s = SIM.s;
    const stars = s.mistakes === 0 ? 3 : (s.mistakes <= 2 ? 2 : 1);
    s.sd = Math.max(30, Math.min(100, s.sd + (stars === 3 ? 10 : 4)));
    s.plan = Math.max(30, Math.min(100, s.plan + (stars === 3 ? 10 : 4)));
    SIM.upd();
    const sum = [
      '안내문에서 역할·표현 도구·준비물을 확인했어요.',
      '태블릿이 꺼지자 미리 뽑아 둔 사진 카드로 발표 자료를 바꿨어요.',
      '바뀐 계획을 선생님께 바로 알리고, 발표 후 도구를 정리했어요.',
    ];
    if (s.mistakes > 0) sum.push('준비물을 챙기지 않거나 남에게 맡기려던 부분을 결과를 보고 고쳤어요.');
    SIM.result({ stars, title: stars === 3 ? '계획을 바꾸는 발표자' : '다시 준비하는 발표자', heading: '태블릿이 꺼져도 발표를 해냈어요!', sum });
  },
};
