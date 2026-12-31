/* ============================================================
   실전 3 (F03) · 현장체험학습 장소와 준비물 정하기
   시작(교실) → 안내문·날씨 앱 확인 → 조건 비교판 체크 + 결정 도장
   → 선생님께 내 의견과 이유 표현 → 준비물 체크 → 버스 출발
   ============================================================ */
'use strict';

window.L03_SIM_CTRL = window.L03_SIM_CTRL || {};
const F03 = window.L03_SIM_CTRL.F03 = {
  id: 'F03', badge: '실전 3', short: '현장체험 장소·준비물', title: '현장체험학습 장소와 준비물 정하기',
  loc: '1학년 교실', time: '오전 9:20', world: 'img/w-f03.jpg',
  intro: {
    situation: '다음 달 1월 16일 현장체험학습이 있어요. 후보는 놀이공원과 과학관 두 곳. 그런데 그날 오후에 비 예보가 있고, 나는 휠체어를 타고 이동해요. 내가 가고 싶은 곳과 갈 수 있는 곳을 비교해요.',
    missions: ['현장체험 안내문에서 후보 2곳의 조건 확인하기', '날씨 앱에서 그날 날씨 확인하기', '조건 비교판에서 체크하고 결정 도장 찍기', '선생님께 내 선택과 이유를 표현하기', '정해진 장소의 준비물 챙기기'],
  },
  scenes: {
    start: { img: 'img/w-f03.jpg', label: '1학년 교실 · 오전 9:20' },
    notice: { img: 'img/f03-notice.jpg', label: '책상 위 현장체험 안내문' },
    compare: { img: 'img/f03-compare.jpg', label: '두 후보를 나란히 놓고 비교해요' },
    talk: { img: 'img/f03-talk.jpg', label: '선생님께 내 선택과 이유를 말해요' },
    pack: { img: 'img/f03-pack.jpg', label: '가방에 준비물을 챙겨요' },
    bus: { img: 'img/f03-bus.jpg', label: '버스를 타고 과학관으로 출발!' },
  },
  CLUES: {
    notice: { icon: '📋', name: '현장체험학습 장소 신청 안내', img: 'img/doc-f03-notice.jpg', sub: '후보 A 별빛 놀이공원(야외·계단 많은 언덕길·우천 시 운휴), 후보 B 새솔 과학관(실내·엘리베이터·경사로·우천에도 가능). 신청 조건: 날씨·이동·체험 2시간 이상.' },
    weather: { icon: '🌧️', name: '날씨 앱 · 1월 16일 금요일', img: 'img/doc-f03-weather.jpg', sub: '오후 12시부터 비, 강수 확률 80%. 오후 일정은 실내 장소가 안전해요.' },
  },
  CONDS: ['그날 오후 비 예보', '휠체어로 이동', '체험 시간 2시간 이상'],
  CANDS: [
    { name: '별빛 놀이공원', em: '🎢', items: [
      { t: '비가 와도 괜찮은가', ok: false },
      { t: '휠체어로 이동하기 편한가', ok: false },
      { t: '체험 시간이 2시간 이상인가', ok: true },
    ] },
    { name: '새솔 과학관', em: '🔬', items: [
      { t: '비가 와도 괜찮은가', ok: true },
      { t: '휠체어로 이동하기 편한가', ok: true },
      { t: '체험 시간이 2시간 이상인가', ok: true },
    ] },
  ],
  PACK: [
    { t: '우산', em: '☔', ok: true, why: '오후에 비 예보가 있어요.' },
    { t: '물통', em: '💧', ok: true },
    { t: '공책 · 필기구', em: '✏️', ok: true },
    { t: '도시락', em: '🍱', ok: false, why: '도시락은 학교에서 준비해요.' },
    { t: '교통카드', em: '💳', ok: false, why: '교통카드도 학교에서 준비해요.' },
    { t: '게임기', em: '🎮', ok: false, why: '체험학습 준비물에 없어요.' },
  ],

  init(s) {
    s.phase = 'explore'; s.scene = 'start';
    s.seen = { notice: false, weather: false };
    s.checked = this.CANDS.map(c => c.items.map(() => false));
    s.stamp = null; s.pack = this.PACK.map(() => false);
    s.msg = ''; s.sd = 72; s.plan = 70; s.bag = []; s.mistakes = 0;
  },

  hud(s) {
    const time = s.phase === 'bus' || s.phase === 'end' ? '1월 16일 오전 9:40' : (s.phase === 'pack' ? '오전 10:00' : '오전 9:20');
    return {
      time, sd: s.sd, plan: s.plan, bag: s.bag.map(b => Object.assign({}, b)),
      tint: s.phase === 'bus' || s.phase === 'end' ? 'happy' : 'ok',
      goals: [
        { t: '현장체험 안내문 확인하기', done: s.seen.notice },
        { t: '날씨 앱에서 그날 날씨 확인하기', done: s.seen.weather },
        { t: '조건 비교판에서 두 후보 체크하고 도장 찍기', done: s.stamp != null },
        { t: '선생님께 내 선택과 이유 말하기', done: s.phase === 'pack' || s.phase === 'bus' || s.phase === 'end' },
        { t: '준비물 챙기기', done: s.phase === 'bus' || s.phase === 'end' },
        { t: '버스를 타고 출발하기', done: s.phase === 'end' },
      ],
    };
  },

  hots(s) {
    if (s.phase === 'explore') {
      return [
        { id: 'notice', x: 58, y: 74, label: '현장체험 안내문', done: s.seen.notice },
        { id: 'weather', x: 43, y: 73, label: '태블릿 · 날씨 앱', done: s.seen.weather },
      ];
    }
    return [];
  },

  onHot(id) {
    const s = SIM.s;
    if (id === 'notice') {
      const first = !s.seen.notice; s.seen.notice = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.notice)); s.plan += 6; Snd.ok(); }
      SIM.scene('notice', true); SIM.upd();
      SIM.item(this.CLUES.notice, first ? '단서 획득 · 후보 두 곳의 조건을 비교해요' : '', () => { SIM.scene('start', true); this.checkExplore(); });
    } else if (id === 'weather') {
      const first = !s.seen.weather; s.seen.weather = true;
      if (first) { s.bag.push(Object.assign({ pop: true }, this.CLUES.weather)); s.plan += 6; Snd.ok(); }
      SIM.scene('start', true); SIM.upd();
      SIM.item(this.CLUES.weather, first ? '단서 획득 · 오후부터 비가 온대요!' : '', () => this.checkExplore());
    }
  },
  checkExplore() {
    const s = SIM.s;
    if (s.phase === 'explore' && s.seen.notice && s.seen.weather) {
      s.phase = 'compare';
      SIM.scene('compare', true); SIM.upd();
      SIM.dlg({
        face: '💡', who: '조건 비교', text: '안내문과 날씨를 확인했어요. 이제 오른쪽 <b>조건 비교판</b>에서 후보마다 맞는 조건을 체크하고, 결정 도장을 찍어요.',
        buttons: [{ t: '비교해 보기', pri: true, fn: () => SIM.closeDlg() }],
      });
    }
  },

  talkDef() {
    return {
      who: '이주호 선생님', face: simFace('mteacher'), role: '1학년 담당 선생님',
      steps: [
        { say: '어느 곳이 좋을까?',
          choices: [
            { t: '저는 과학관이 좋아요. 그날 비가 온대요. 실내라 괜찮고 엘리베이터가 있어서 이동하기도 편해요.', after: '조건을 잘 확인했구나. 이유까지 말해 줘서 좋아요.' },
            { t: '놀이공원이 좋아요. 재미있을 것 같아요.', bad: '재미도 중요하지만, 그날 날씨와 이동을 먼저 확인해 보자.' },
            { t: '아무 곳이나 상관없어요.', bad: '네 생각과 이유를 말해 주면 함께 정하기 좋아요.' },
          ] },
        { say: '놀이공원에 못 가서 아쉽지 않니?',
          choices: [
            { t: '아쉽지만 비 오는 날에는 과학관이 더 안전하고 재미있게 볼 수 있을 것 같아요.', after: '그렇게 생각했구나. 아쉬운 마음도 잘 말해 줬어.' },
            { t: '너무 아쉬워요. 아무 곳도 안 갈래요.', bad: '아쉬운 마음은 그렇지만, 과학관에서도 재미있는 체험이 있어요.' },
          ] },
        { say: '그럼 준비물은 무엇을 챙길까?',
          choices: [
            { t: '안내문에 있는 우산, 물통, 공책·필기구를 챙길게요.', after: '맞아요. 안내문에서 확인한 준비물만 챙기면 돼요.' },
            { t: '도시락이랑 교통카드요.', bad: '안내문을 보면 도시락과 교통카드는 학교에서 준비해요.' },
          ] },
      ],
      closing: '그럼 가방에 준비물을 챙겨 보자.',
      endNote: '가고 싶은 마음과 조건을 함께 말하면, 더 좋은 선택을 함께 찾을 수 있어요.',
      onBad: () => { SIM.s.mistakes += 1; SIM.s.sd -= 6; SIM.upd(); },
      onDone: () => {
        const s = SIM.s; s.phase = 'pack';
        SIM.scene('pack', true); SIM.upd();
        SIM.dlg({
          pic: 'mteacher', who: '이주호 선생님', text: '과학관으로 정해졌어요. 오른쪽에서 <b>준비물</b>을 안내문과 맞춰 챙겨 보세요.',
          buttons: [{ t: '준비물 챙기기', pri: true, fn: () => SIM.closeDlg() }],
        });
      },
    };
  },

  /* ---------------- board ---------------- */
  board(s) {
    if (s.phase === 'explore') {
      return `<div class="sb-head"><b>🔎 현장체험 탐색 노트</b><small>책상 위 단서를 먼저 찾아보세요</small></div>
        <div class="sb-check">
          <div class="${s.seen.notice ? 'done' : ''}"><i>${s.seen.notice ? '✓' : '○'}</i> 현장체험 안내문 확인</div>
          <div class="${s.seen.weather ? 'done' : ''}"><i>${s.seen.weather ? '✓' : '○'}</i> 날씨 앱 확인</div>
        </div>
        <div class="sb-hintline">왼쪽 장면에서 반짝이는 곳을 눌러 단서를 찾아요.</div>`;
    }
    if (s.phase === 'compare') return this.boardCompare(s);
    if (s.phase === 'pack') return this.boardPack(s);
    if (s.phase === 'bus' || s.phase === 'end') {
      return `<div class="sb-head"><b>🚌 출발 준비 완료</b><small>1월 16일 금요일</small></div>
        <div class="sb-note">과학관으로 잘 정했어요. 우산, 물통, 공책·필기구까지 챙겼어요.</div>
        <button class="xp-go" onclick="F03.finish()">결과 보기</button>`;
    }
    if (s.phase === 'talk') {
      return `<div class="sb-head"><b>🗣 선생님께 말해요</b><small>왼쪽 대화에서 선택과 이유를 말해요</small></div>
        <div class="sb-note">조건 비교판에서 과학관을 골랐어요. 이제 왜 과학관을 골랐는지 말해요.</div>`;
    }
    return '';
  },
  boardCompare(s) {
    let tot = 0, on = 0;
    this.CANDS.forEach((c, ci) => c.items.forEach((it, ii) => { if (it.ok) { tot++; if (s.checked[ci][ii]) on++; } }));
    const cands = this.CANDS.map((c, ci) => {
      const stamped = s.stamp === ci;
      const items = c.items.map((it, ii) => {
        const on2 = s.checked[ci][ii];
        return `<button class="xp-citem ${on2 ? 'on' : ''}" onclick="F03.act('cchk',${ci},${ii})"><i>${on2 ? '✓' : ''}</i><span>${simEsc(it.t)}</span></button>`;
      }).join('');
      return `<div class="xp-cand ${stamped ? 'stamped' : ''}">
        <div class="xp-cand-h"><span class="xp-cand-em">${c.em}</span><b>${simEsc(c.name)}</b></div>
        <div class="xp-citems">${items}</div>
        <button class="xp-stampbtn" onclick="F03.act('stamp',${ci})">${stamped ? '✓ 결정됨' : '이 후보로 결정'}</button>
        ${stamped ? '<div class="xp-stamp">현장체험 장소는 이곳으로 결정</div>' : ''}
      </div>`;
    }).join('');
    return `<div class="sb-head"><b>✅ 조건 체크리스트 비교판</b><small>후보마다 맞는 조건을 체크하고 도장을 찍어요 (${on}/${tot})</small></div>
      <div class="xp-conds">${this.CONDS.map(c => `<span class="xp-cond-chip">${simEsc(c)}</span>`).join('')}</div>
      <div class="xp-cands">${cands}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}`;
  },
  boardPack(s) {
    const items = this.PACK.map((c, i) => `<button class="xp-pitem ${s.pack[i] ? 'on' : ''}" onclick="F03.act('pack',${i})"><i>${s.pack[i] ? '✓' : ''}</i><span>${c.em} ${simEsc(c.t)}</span></button>`).join('');
    const okAll = this.PACK.every((c, i) => !c.ok || s.pack[i]);
    return `<div class="sb-head"><b>🎒 가방 싸기</b><small>안내문을 보고 챙길 것만 체크해요</small></div>
      <div class="xp-pitems">${items}</div>
      ${s.msg ? `<div class="xp-msg t-bad">${simEsc(s.msg)}</div>` : ''}
      <button class="xp-go ${okAll ? '' : 'off'}" onclick="F03.act('confirmPack')">가방 싸기 완료</button>`;
  },

  act(a, b, c) {
    const s = SIM.s;
    if (a === 'cchk') {
      const it = this.CANDS[b].items[c];
      if (!it.ok) { s.msg = `‘${this.CANDS[b].name}’은(는) ‘${it.t}’ 조건에 맞지 않아요.`; s.sd -= 2; Snd.err(); SIM.board(); return; }
      s.checked[b][c] = !s.checked[b][c]; s.msg = ''; Snd.tap(); SIM.board(); return;
    }
    if (a === 'stamp') {
      let tot = 0, on = 0;
      this.CANDS.forEach((cc, ci) => cc.items.forEach((it, ii) => { if (it.ok) { tot++; if (s.checked[ci][ii]) on++; } }));
      if (on < tot) { s.msg = '후보마다 맞는 조건을 먼저 다 체크해요.'; Snd.err(); SIM.board(); return; }
      if (+b !== 1) {
        s.mistakes += 1; s.sd -= 6;
        SIM.dlg({
          face: '💡', who: '이렇게 되면…', cls: 'warn',
          text: '놀이공원을 고르면? 오후에 비가 와 <b>야외 놀이기구가 멈추고</b>, 계단이 많은 언덕길에서 이동이 어려워요.',
          buttons: [{ t: '다시 비교하기', pri: true, fn: () => { s.msg = ''; SIM.closeDlg(); SIM.upd(); } }],
        });
        SIM.upd();
        return;
      }
      s.stamp = 1; s.msg = ''; s.sd += 6; Snd.stamp(); SIM.board();
      SIM.later(() => { if (SIM.ctrl === this && SIM.s.phase === 'compare') { SIM.s.phase = 'talk'; SIM.scene('talk', true); SIM.upd(); SIM.talk(this.talkDef()); } }, 700);
      return;
    }
    if (a === 'pack') {
      const it = this.PACK[+b];
      if (!it.ok) { s.msg = it.why || '안내문에 없는 준비물이에요.'; s.mistakes += 1; s.sd -= 3; Snd.err(); SIM.board(); return; }
      s.pack[+b] = !s.pack[+b]; s.msg = ''; Snd.tap(); SIM.board(); return;
    }
    if (a === 'confirmPack') {
      const okAll = this.PACK.every((c2, i) => !c2.ok || s.pack[i]);
      if (!okAll) { s.msg = '아직 챙기지 않은 준비물이 있어요.'; Snd.err(); SIM.board(); return; }
      s.phase = 'bus'; s.plan += 8;
      SIM.scene('bus', true); SIM.upd();
      SIM.dlg({
        pic: 'boy', who: '지훈', text: '1월 16일 금요일. 우산을 챙기고 버스를 타고 <b>새솔 과학관</b>으로 출발했어요!',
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
      '안내문과 날씨 앱에서 세 가지 조건을 확인했어요.',
      '가고 싶은 놀이공원 대신, 조건을 모두 채운 과학관을 골랐어요.',
      '왜 과학관을 골랐는지 선생님께 이유까지 말했어요.',
      '안내문에 맞는 준비물(우산·물통·공책·필기구)만 챙겼어요.',
    ];
    if (s.mistakes > 0) sum.push('조건을 다 확인하지 않고 고르려던 부분을 결과를 보고 고쳤어요.');
    SIM.result({ stars, title: stars === 3 ? '조건을 읽는 결정가' : '이유를 말하는 결정가', heading: '조건에 맞는 장소를 함께 정했어요!', sum });
  },
};
